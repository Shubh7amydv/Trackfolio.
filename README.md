
# AI-Assisted Job Application Tracker

Full-stack MERN-style job tracker with a React + TypeScript frontend, Node.js + Express + TypeScript backend, MongoDB, JWT auth, Tailwind CSS, and OpenAI-powered job description parsing.

The repo keeps the split layout:

- `Frontend/` for the React app
- `Backend/` for the API and AI services

## Features

- Email/password registration and login with JWT cookie sessions
- Persistent auth state after refresh
- Five-column Kanban board: Applied, Phone Screen, Interview, Offer, Rejected
- Drag-and-drop status changes
- Add, edit, and delete job applications
- AI job description parser that returns structured JSON
- AI resume suggestion generator with copy buttons
- Search, loading states, empty states, and API error handling

## Run Locally

### 1. Install dependencies

```bash
cd Backend
npm install

cd ../Frontend
npm install
```

### 2. Configure environment variables

Copy the root `.env.example` into the backend and frontend env files, or create them manually in each folder.

### 3. Start the backend

```bash
cd Backend
npm run dev
```

### 4. Start the frontend

```bash
cd Frontend
npm run dev
```

The frontend runs on Vite, usually at `http://localhost:5173`, and the backend runs on `http://localhost:5000` unless you change `PORT`.

## Environment Variables

Required backend variables:

- `PORT` - backend port
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `CLIENT_ORIGIN` - allowed frontend origin for cookies/CORS
- `OPENAI_API_KEY` - OpenAI API key
- `OPENAI_MODEL` - model name, for example `gpt-4.1-mini`

Required frontend variable:

- `VITE_API_URL` - backend base URL, for example `http://localhost:5000`

## Design Decisions

- AI logic lives in `Backend/src/services/ai.service.ts` instead of route handlers.
- OpenAI responses use JSON output mode with Zod validation and a fallback parser so bad output does not crash the app.
- Authentication uses httpOnly JWT cookies and a bootstrap request to `/api/auth/me` so the user stays signed in after refresh.
- React Query handles server state, while the board itself stays simple and predictable.
- Drag and drop uses `@hello-pangea/dnd` to keep the Kanban interaction stable.

## Project Structure

```text
├── Backend/
│   ├── src/
│   └── package.json
├── Frontend/
│   ├── src/
│   └── package.json
└── .env.example
```
