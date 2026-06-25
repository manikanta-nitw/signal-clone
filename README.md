Signal Clone — Secure Messaging Platform
A production-grade, real-time clone of Signal Messenger built with Next.js, FastAPI, and WebSockets. This project focuses on pixel-accurate UI, robust real-time message delivery, and a scalable database schema.

🚀 Tech Stack
Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand (State Management)
Backend: Python, FastAPI, SQLAlchemy
Database: SQLite (Designed to be easily migratable to PostgreSQL)
Real-time: Native WebSockets
✨ Core Features Implemented
Authentication: Mocked OTP flow (use code 123456), JWT-based sessions, profile creation.
Real-time Messaging: 1-on-1 and Group chats powered by WebSockets. Instant delivery without polling.
Message Statuses: Sending -> Sent (✓) -> Delivered (✓✓) -> Read (Blue ✓✓) state machine.
Typing Indicators: Real-time "typing..." UI synced across devices.
Conversation Management: Create direct chats, create groups, search contacts.
Signal UI/UX: Pixel-accurate light/dark mode, message bubbles, layout, and empty states.
🏗️ Architecture & Database Design
The database is designed for scalability. Instead of a boolean is_read flag on the Message table (which breaks in group chats), we use a MessageDelivery table. This tracks the status of every message for every recipient individually, mirroring how WhatsApp/Signal actually scale.

Schema Overview:
User: Stores credentials, display name, and online status.
Contact: Junction table mapping users to their saved contacts.
Conversation: Stores chat metadata (type: direct/group, title).
ConversationMember: Maps users to conversations with roles (admin/member) and last_read_message_id.
Message: The message content, sender, and timestamp.
MessageDelivery: Tracks status (sent/delivered/read) per user per message.
⚙️ Setup & Run Locally
1. Backend Setup
cd backendpython -m venv venvsource venv/bin/activate  # On Windows: .\venv\Scripts\activatepip install -r requirements.txt# Seed the database with mock users (Alice, Bob, Charlie, Diana)python seed.py# Start the serveruvicorn main:app --reload --port 8000
2. Frontend Setup
bash

cd frontend
npm install
npm run dev
3. Access the App
Open http://localhost:3000.
Login with Phone: 1234567890, Password: password123
OTP: 123456
🧪 Testing Real-Time Features
Open http://localhost:3000 in Browser A (User: 1234567890).
Open http://localhost:3000 in an Incognito Window (Browser B).
In Browser B, register a new account (e.g., phone 9999999999).
In Browser B, click the + icon and search for 1234567890 to start a chat.
Send a message from B to A. Watch it appear instantly in A.
Start typing in B. Watch the "typing..." indicator appear in A.
text


