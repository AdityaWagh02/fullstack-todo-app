# 📝 Todo App — Spring Boot + React

Full-stack Todo application with JWT authentication.

## Tech Stack
| Layer      | Technology                          |
|------------|-------------------------------------|
| Backend    | Spring Boot 3, Spring Security, JPA |
| Database   | PostgreSQL                          |
| Auth       | JWT (JSON Web Tokens)               |
| Frontend   | React 18 + Vite                     |
| Deploy     | Railway (backend + DB) + Vercel (frontend) |

## Features
- ✅ Register & Login with JWT
- ✅ Create, Read, Update, Delete todos
- ✅ Priority levels (High / Medium / Low)
- ✅ Filter by status and priority
- ✅ Stats dashboard (total / pending / done)
- ✅ Per-user todo isolation

---

## 🏃 Run Locally

### Prerequisites
- Java 17+
- Maven
- Node.js 18+
- PostgreSQL running on port 5432

### 1. Create the database
```sql
CREATE DATABASE tododb;
```

### 2. Start Backend
```bash
cd backend
# Edit src/main/resources/application.properties with your DB password
mvn spring-boot:run
# Runs on http://localhost:8080
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## 🚀 Deploy to Railway + Vercel

### Backend on Railway
1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo**
3. Select the `backend` root directory (or set root to `backend/`)
4. Add a **PostgreSQL** plugin in Railway
5. Set these environment variables in Railway:
   ```
   SPRING_PROFILES_ACTIVE=railway
   DATABASE_URL=<auto-set by Railway Postgres plugin>
   JWT_SECRET=<pick a long random string>
   FRONTEND_URL=https://your-vercel-app.vercel.app
   ```
6. Railway will auto-build using Maven and start the app

### Frontend on Vercel
1. Go to [vercel.com](https://vercel.com) → **New Project → Import GitHub repo**
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   ```
   VITE_API_URL=https://your-railway-backend.up.railway.app/api
   ```
4. Deploy — Vercel auto-detects Vite

---

## 📡 API Endpoints

| Method | Endpoint              | Auth | Description          |
|--------|-----------------------|------|----------------------|
| POST   | /api/auth/register    | ❌   | Register new user    |
| POST   | /api/auth/login       | ❌   | Login, get JWT token |
| GET    | /api/todos            | ✅   | Get all todos        |
| POST   | /api/todos            | ✅   | Create todo          |
| PUT    | /api/todos/{id}       | ✅   | Update todo          |
| DELETE | /api/todos/{id}       | ✅   | Delete todo          |
| GET    | /api/todos/stats      | ✅   | Get todo statistics  |

