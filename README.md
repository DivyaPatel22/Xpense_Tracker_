# Xpense Tracker v2.0 – Premium Finance Management

A full-stack personal expense tracker with **PostgreSQL**, **Google OAuth**, and a clean **backend/frontend** separation.

## 📁 Project Structure

```
Xpense_Tracker_new/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI entry point
│   │   ├── config.py         # Settings (PostgreSQL, Google OAuth)
│   │   ├── database.py       # Engine & sessions
│   │   ├── dependencies.py   # Auth middleware
│   │   ├── models/           # SQLAlchemy models
│   │   ├── schemas/          # Pydantic schemas
│   │   ├── routes/           # API endpoints
│   │   ├── services/         # Business logic
│   │   └── utils/            # Helpers (auth, security)
│   ├── alembic/              # DB migrations
│   ├── requirements.txt
│   ├── seed.py               # Database seeder
│   └── .env
├── frontend/                  # React + Vite app
└── README.md
```

## 🚀 Quick Start (Local Setup)

**1. Install PostgreSQL** and create the database:
```sql
CREATE DATABASE expenseiq;
```

**2. Backend setup:**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env       # Edit with your settings
python seed.py             # Create admin user & categories
uvicorn app.main:app --reload
```

**3. Frontend setup:**
```bash
cd frontend
npm install
npm run dev
```

## 🔐 Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create OAuth 2.0 Client ID (Web application)
3. Add authorized redirect URI: `http://localhost:8000/api/v1/auth/google/callback`
4. Copy Client ID and Secret to your `.env`

## 📡 API Docs

Once running, visit: **http://localhost:8000/docs**

## 👤 Default Admin

- **Email:** admin@expenseiq.com
- **Password:** Admin@123

