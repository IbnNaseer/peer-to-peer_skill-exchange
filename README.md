# SkillExchange

A full-stack web application that lets users teach what they know and learn what they don't — by exchanging skills using a credit-based system.

---

## Overview

SkillExchange connects people who want to share knowledge. A user offers skills they have (e.g. "Guitar, Python") and lists skills they want to learn (e.g. "Spanish, Photoshop"). They can browse other users, request sessions, meet in a session room, exchange credits, and leave reviews — all in one place.

### Key Features

- **Authentication** — Register / login with JWT-based sessions (7-day tokens)
- **Profile setup** — Upload a photo, write a bio, list skills you offer and want
- **Browse & discover** — Search and filter users by skill
- **Session requests** — Send a request to another user with a proposed date, meeting link, and message
- **My Sessions** — Track pending, confirmed, completed, and cancelled sessions
- **Session room** — In-app chat with file sharing per session
- **Credit system** — Users start with 5 credits; credits transfer when a session completes
- **Reviews** — Rate and comment on a session partner after completion
- **Public profiles** — View any user's skills, rating, and reviews
- **Dark / light theme** — Toggle via navbar

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 21 (standalone components), Angular Material, SCSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (jsonwebtoken), bcryptjs |
| File uploads | Multer (local disk → `uploads/`) |
| Testing | Vitest (frontend unit tests) |

---

## Project Structure

```
skill-exchange/               ← repo root
├── skill-exchange/           ← Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── guards/       ← authGuard, publicGuard
│   │   │   ├── pages/        ← login, register, dashboard, browse-skills,
│   │   │   │                    user-detail, profile-setup, public-profile,
│   │   │   │                    session-request, my-sessions, session-room,
│   │   │   │                    leave-review
│   │   │   ├── services/     ← auth, user, session, review, credit,
│   │   │   │                    message, upload, theme
│   │   │   └── shared/       ← navbar, footer
│   │   └── styles.scss
│   └── angular.json
│
└── skill-exchange-backend/   ← Express API
    ├── middleware/
    │   └── auth.js           ← JWT verification middleware
    ├── models/               ← User, Session, Review, Message, Transaction
    ├── routes/               ← auth, users, sessions, reviews, credits,
    │                            messages, upload
    ├── server.js
    └── .env.example          ← copy to .env and fill in values
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

### 1 — Clone the repository

```bash
git clone https://github.com/IbnNaseer/peer-to-peer_skill-exchange.git
cd peer-to-peer_skill-exchange
```

### 2 — Set up the backend

```bash
cd skill-exchange-backend
cp .env.example .env          # then edit .env with your values
npm install
npm run dev                   # starts on http://localhost:5000
```

`.env` variables:

| Variable | Description |
|---|---|
| `PORT` | Port the API listens on (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |

### 3 — Set up the frontend

```bash
cd ../skill-exchange
npm install
npm start                     # starts on http://localhost:4200
```

Open `http://localhost:4200` in your browser.

---

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ✗ | Register a new user |
| POST | `/api/auth/login` | ✗ | Login, receive JWT |
| GET | `/api/auth/me` | ✓ | Get current user |
| GET | `/api/users` | ✓ | List / search users |
| GET | `/api/users/:id` | ✓ | Get a user by ID |
| PUT | `/api/users/:id` | ✓ | Update profile |
| GET | `/api/sessions` | ✓ | List my sessions |
| POST | `/api/sessions` | ✓ | Request a session |
| PUT | `/api/sessions/:id` | ✓ | Update session status |
| GET | `/api/messages/:sessionId` | ✓ | Get session messages |
| POST | `/api/messages` | ✓ | Send a message |
| POST | `/api/reviews` | ✓ | Leave a review |
| GET | `/api/reviews/:userId` | ✓ | Get reviews for a user |
| GET | `/api/credits` | ✓ | Get credit balance |
| POST | `/api/upload` | ✓ | Upload a file |

---

## Running Tests

```bash
# Frontend unit tests
cd skill-exchange
npm test
```

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push and open a pull request

---

## License

MIT
