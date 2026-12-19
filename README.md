![Message delivery · Next.js · FastAPI · WebSockets](./docs/portfolio-cover.svg)

# Real-time messaging and delivery receipts

**Who has read a group message?**

A single flag cannot represent several recipients. The MessageDelivery table gives each recipient a separate state. This learning project uses a simulated sign-in flow.

[Manikanta Mommileti](https://github.com/manikanta-nitw)  ·  [Project directory](https://github.com/manikanta-nitw#project-directory)

---

## Tech Stack
- **Frontend** — Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand (State Management)
- **Backend** — Python, FastAPI, SQLAlchemy
- **Database** — SQLite (Designed to be easily migratable to PostgreSQL)
- **Real-time** — Native WebSockets
## Core Features Implemented
- **Authentication** — Mocked OTP flow (use code 123456), JWT-based sessions, profile creation.
- **Real-time Messaging** — 1-on-1 and Group chats powered by WebSockets. Instant delivery without polling.
- **Message Statuses** — Sending -> Sent (✓) -> Delivered (✓✓) -> Read (Blue ✓✓) state machine.
- **Typing Indicators** — Real-time "typing..." UI synced across devices.
- **Conversation Management** — Create direct chats, create groups, search contacts.
- **Signal UI/UX** — Pixel-accurate light/dark mode, message bubbles, layout, and empty states.
## Architecture & Database Design
The database is designed for scalability. Instead of a boolean is_read flag on the Message table (which breaks in group chats), we use a MessageDelivery table. This tracks the status of every message for every recipient individually, mirroring how WhatsApp/Signal actually scale.

Schema Overview:
- **User** — Stores credentials, display name, and online status.
- **Contact** — Junction table mapping users to their saved contacts.
- **Conversation** — Stores chat metadata (type: direct/group, title).
- **ConversationMember** — Maps users to conversations with roles (admin/member) and last_read_message_id.
- **Message** — The message content, sender, and timestamp.
- **MessageDelivery** — Tracks status (sent/delivered/read) per user per message.
## Run locally

Start the API in one terminal from the repository root.

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
# Optional on a fresh development database
python seed.py
uvicorn main:app --reload --port 8000
```

In PowerShell use `.\venv\Scripts\Activate.ps1` to activate the environment. Open a second terminal at the repository root.

```bash
cd frontend
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) in separate browser profiles. Use two mock accounts and the demo OTP `123456`. Send a message and compare the delivery indicators before and after opening it on the second account. Use synthetic messages only. This independent prototype makes no claim of Signal protocol compatibility.
