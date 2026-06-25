from app.database import SessionLocal, engine, Base
from app.models.user import User
from app.models.conversation import Conversation, ConversationMember
from app.models.message import Message, MessageDelivery
from app.auth.security import hash_password
from datetime import datetime, timezone

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Clear existing data (optional, but good for fresh starts)
db.query(MessageDelivery).delete()
db.query(Message).delete()
db.query(ConversationMember).delete()
db.query(Conversation).delete()
db.query(User).delete()
db.commit()

# Create Users
users_data = [
    {"phone": "1234567890", "display_name": "You", "password": "password123"},
    {"phone": "5550001111", "display_name": "Alice Johnson", "password": "password123"},
    {"phone": "5550002222", "display_name": "Bob Smith", "password": "password123"},
    {"phone": "5550003333", "display_name": "Charlie Davis", "password": "password123"},
    {"phone": "5550004444", "display_name": "Diana Prince", "password": "password123"},
]

created_users = {}
for u_data in users_data:
    user = User(
        phone=u_data["phone"],
        display_name=u_data["display_name"],
        password_hash=hash_password(u_data["password"]),
        is_online=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    created_users[u_data["display_name"]] = user

you = created_users["You"]
alice = created_users["Alice Johnson"]
bob = created_users["Bob Smith"]
charlie = created_users["Charlie Davis"]
diana = created_users["Diana Prince"]

# 1. Create a Direct Conversation (You & Alice)
conv1 = Conversation(type="direct", created_by=you.id)
db.add(conv1)
db.commit()
db.add_all([
    ConversationMember(conversation_id=conv1.id, user_id=you.id, role="member"),
    ConversationMember(conversation_id=conv1.id, user_id=alice.id, role="member")
])
db.commit()

msg1 = Message(conversation_id=conv1.id, sender_id=alice.id, body="Hey! How's the Signal clone coming along?")
db.add(msg1)
db.commit()
db.add(MessageDelivery(message_id=msg1.id, user_id=you.id, status="delivered"))

msg2 = Message(conversation_id=conv1.id, sender_id=you.id, body="It's going great! Real-time WebSockets are working.")
db.add(msg2)
db.commit()
db.add(MessageDelivery(message_id=msg2.id, user_id=alice.id, status="read"))

# 2. Create a Group Conversation (You, Bob, Charlie, Diana)
conv2 = Conversation(type="group", title="Project Team", created_by=you.id)
db.add(conv2)
db.commit()
db.add_all([
    ConversationMember(conversation_id=conv2.id, user_id=you.id, role="admin"),
    ConversationMember(conversation_id=conv2.id, user_id=bob.id, role="member"),
    ConversationMember(conversation_id=conv2.id, user_id=charlie.id, role="member"),
    ConversationMember(conversation_id=conv2.id, user_id=diana.id, role="member"),
])
db.commit()

msg3 = Message(conversation_id=conv2.id, sender_id=bob.id, body="Morning team! Ready for the sprint review?")
db.add(msg3)
db.commit()
db.add(MessageDelivery(message_id=msg3.id, user_id=you.id, status="delivered"))
db.add(MessageDelivery(message_id=msg3.id, user_id=charlie.id, status="delivered"))
db.add(MessageDelivery(message_id=msg3.id, user_id=diana.id, status="read"))

print("Database seeded successfully! You can log in with phone: 1234567890, password: password123")
db.close()