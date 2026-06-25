from fastapi import WebSocket
from typing import Dict, List
import json

class WebSocketManager:
    def __init__(self):
        # Map: user_id -> list of active websocket connections (e.g. multiple devices)
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: str):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: str):
        if user_id in self.active_connections:
            self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: str):
        if user_id in self.active_connections:
            for ws in self.active_connections[user_id]:
                await ws.send_json(message)

    async def broadcast_to_conversation(self, message: dict, member_ids: List[str], sender_id: str = None):
        """
        Sends a message to all members of a conversation.
        If sender_id is provided, it sends to the sender too (for optimistic UI sync across devices).
        """
        for user_id in member_ids:
            await self.send_personal_message(message, user_id)

# Singleton instance
ws_manager = WebSocketManager()