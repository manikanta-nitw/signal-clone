from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.auth.dependencies import get_current_user_ws
from app.models.user import User
from app.models.conversation import Conversation, ConversationMember
from app.models.message import Message, MessageDelivery
from app.websocket.manager import ws_manager
from datetime import datetime, timezone
import json

router = APIRouter(tags=["WebSocket"])

async def handle_ws_message(websocket: WebSocket, user: User, db: Session):
    while True:
        data = await websocket.receive_json()
        msg_type = data.get("type")
        
        if msg_type == "send_message":
            conv_id = data.get("conversation_id")
            body = data.get("body")
            
            # Verify membership
            member = db.query(ConversationMember).filter(
                ConversationMember.conversation_id == conv_id,
                ConversationMember.user_id == user.id
            ).first()
            
            if not member:
                await websocket.send_json({"type": "error", "message": "Not a member"})
                continue
            
            # Create message in DB
            new_msg = Message(
                conversation_id=conv_id,
                sender_id=user.id,
                body=body
            )
            db.add(new_msg)
            db.commit()
            db.refresh(new_msg)
            
            # Create delivery records for other members
            other_members = db.query(ConversationMember).filter(
                ConversationMember.conversation_id == conv_id,
                ConversationMember.user_id != user.id
            ).all()
            
            member_ids = [user.id] # Include sender for multi-device sync
            for m in other_members:
                delivery = MessageDelivery(
                    message_id=new_msg.id,
                    user_id=m.user_id,
                    status="sent"
                )
                db.add(delivery)
                member_ids.append(m.user_id)
            db.commit()
            
            # Broadcast to all members (including sender)
            broadcast_data = {
                "type": "new_message",
                "message": {
                    "id": new_msg.id,
                    "conversation_id": new_msg.conversation_id,
                    "sender_id": new_msg.sender_id,
                    "body": new_msg.body,
                    "created_at": new_msg.created_at.isoformat(),
                    "status": "sent"
                }
            }
            await ws_manager.broadcast_to_conversation(broadcast_data, member_ids)
        
        elif msg_type == "typing":
            conv_id = data.get("conversation_id")
            is_typing = data.get("is_typing", False)
            
            # Get other members to notify
            members = db.query(ConversationMember).filter(
                ConversationMember.conversation_id == conv_id,
                ConversationMember.user_id != user.id
            ).all()
            member_ids = [m.user_id for m in members]
            
            broadcast_data = {
                "type": "typing",
                "conversation_id": conv_id,
                "user_id": user.id,
                "is_typing": is_typing
            }
            await ws_manager.broadcast_to_conversation(broadcast_data, member_ids)
        
        elif msg_type == "read_receipt":
            conv_id = data.get("conversation_id")
            
            # Update last_read_message_id for this user
            member = db.query(ConversationMember).filter(
                ConversationMember.conversation_id == conv_id,
                ConversationMember.user_id == user.id
            ).first()
            
            if member:
                # Get latest message in conversation
                latest_msg = db.query(Message).filter(
                    Message.conversation_id == conv_id
                ).order_by(Message.created_at.desc()).first()
                
                if latest_msg and latest_msg.sender_id != user.id:
                    member.last_read_message_id = latest_msg.id
                    db.commit()
                    
                    # Update delivery records
                    db.query(MessageDelivery).filter(
                        MessageDelivery.user_id == user.id,
                        MessageDelivery.message_id.in_(
                            db.query(Message.id).filter(
                                Message.conversation_id == conv_id,
                                Message.sender_id != user.id
                            )
                        )
                    ).update({"status": "read", "read_at": datetime.now(timezone.utc)})
                    db.commit()
                    
                    # Notify sender that messages were read
                    sender_id = latest_msg.sender_id
                    broadcast_data = {
                        "type": "read_receipt",
                        "conversation_id": conv_id,
                        "reader_id": user.id
                    }
                    await ws_manager.send_personal_message(broadcast_data, sender_id)

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str = Query(...)):
    db = SessionLocal()
    user = get_current_user_ws(token=token, db=db)
    
    if not user:
        await websocket.close(code=1008)
        return
    
    await ws_manager.connect(websocket, user.id)
    try:
        await handle_ws_message(websocket, user, db)
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, user.id)
    finally:
        db.close()