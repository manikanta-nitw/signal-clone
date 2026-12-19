# One message, three readers

**Next.js · FastAPI · SQLAlchemy · WebSockets**

A group message can be delivered to one person while another has already read it. This project stores each recipient’s state separately.

```mermaid
erDiagram
  CONVERSATION ||--o{ MESSAGE : contains
  MESSAGE ||--o{ MESSAGE_DELIVERY : tracks
  USER ||--o{ MESSAGE_DELIVERY : receives
  CONVERSATION ||--o{ CONVERSATION_MEMBER : includes
  USER ||--o{ CONVERSATION_MEMBER : joins
```

### An example from a group chat

| Message | Recipient | State |
|---|---|---|
| 42 | A | Read |
| 42 | B | Delivered |
| 42 | C | Sent |

*Illustrative rows.* A single read flag on message 42 would lose this distinction.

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

---

[Manikanta Mommileti](https://github.com/manikanta-nitw) · [Project directory](https://github.com/manikanta-nitw#project-directory)
