# SkillExchange

A modern, full-stack peer-to-peer web application that empowers users to share knowledge and exchange skills using a credit-based economy. Teach what you know, learn what you need!

---

## 🌟 Key Features

- **🔐 Flexible Authentication**
  - Standard Register & Login with JWT session tokens (7-day lifespan).
  - **Google & GitHub Social Auth** single-click instant authentication.
- **🎨 Professional Modern UI & Design System**
  - Vector SVG icon system powered by **Lucide** icons (sanitized via Angular `DomSanitizer`).
  - **Collapsible Pop-up Navigation Drawer**: Hidden offscreen by default, slides out smoothly via top-left hamburger menu.
  - **Header Navigation with History Back Button**: Quick `←` navigation button to return directly to previous screens (e.g., jump back to active Session Room from notifications).
  - **Dark & Light Mode Support**: Instant theme switching powered by CSS custom properties.
- **💼 Peer-to-Peer Credit Economy**
  - Users start with **5 Credits** upon joining.
  - Earn credits by teaching sessions; spend credits by booking learning sessions.
  - Interactive **Transaction Ledger Modal** detailing spent and earned transactions.
- **📅 Session Booking & Synchronization**
  - Search, discover, and request sessions with teachers offering desired skills.
  - Confirmation workflow with date, time, and meeting link scheduling.
  - **Learner Cancellation with Penalty**: Cancelling a confirmed session deducts 1 credit from the learner and awards it to the scheduled teacher.
  - **Real-Time Status Polling**: Automatic sync redirects both learner and teacher as soon as a session is completed or cancelled.
- **💬 Real-Time Virtual Session Room**
  - In-room chat interface supporting text messages and file/image attachments.
  - Quick launch meeting link for Zoom, Google Meet, or Microsoft Teams.
  - Profile avatar verification supporting both Base64 and remote image URLs.
- **⭐ Review & Rating System**
  - Rate completed sessions with star ratings (1 to 5 stars) and feedback.
  - Dynamic user rating averages updated across public profile cards and user details.
- **🔔 Notification Center**
  - Scoped notification read-state isolation per user ID.
  - Instant alerts for pending requests, schedule confirmations, and session completions.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Angular 21 (Standalone Components), TypeScript, SCSS |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB & Mongoose ODM (supports Local MongoDB & MongoDB Atlas) |
| **Authentication** | JWT (`jsonwebtoken`), `bcryptjs` password hashing, Social Login |
| **File Handling** | `multer` for profile photo and session file attachments |
| **Testing** | Vitest for unit test suites |

---

## 📂 Project Structure

```
peer-to-peer_skill-exchange/
├── backend/                       ← Express 5 API Server
│   ├── middleware/
│   │   └── auth.js                ← JWT authentication middleware
│   ├── models/                    ← Mongoose Schemas (User, Session, Review, Message, Transaction)
│   ├── routes/                    ← API Endpoints (auth, users, sessions, reviews, credits, messages, upload)
│   ├── uploads/                   ← Static uploaded photos and chat files
│   ├── server.js                  ← Entry point & database connection
│   └── .env                       ← Environment configuration
│
└── frontend/                      ← Angular 21 Single Page Application
    ├── src/
    │   ├── app/
    │   │   ├── guards/            ← authGuard, publicGuard
    │   │   ├── pages/             ← Page Components:
    │   │   │   ├── browse-skills/ ← Skill search & discovery
    │   │   │   ├── dashboard/     ← User overview, stats, recent activities, recommended skills
    │   │   │   ├── leave-review/  ← Post-session review submission
    │   │   │   ├── login/         ← User login & social auth
    │   │   │   ├── my-sessions/   ← Pending, confirmed, and completed session management
    │   │   │   ├── profile-setup/ ← Edit bio, profile photo, and skills
    │   │   │   ├── public-profile/← Static preview layout
    │   │   │   ├── register/      ← Account registration
    │   │   │   ├── session-request/← Session booking form
    │   │   │   ├── session-room/  ← Live meeting room & chat
    │   │   │   └── user-detail/   ← Public teacher profile view
    │   │   ├── services/          ← AuthService, UserService, SessionService, CreditService, etc.
    │   │   └── shared/            ← Navbar & Footer components
    │   ├── styles.scss            ← Global CSS variables, design tokens, & SVG icon utility classes
    │   └── index.html             ← Entry HTML & font preloads
    └── angular.json
```

---

## ⚡ Getting Started

### Prerequisites

- **Node.js**: `≥ 18.x`
- **npm**: `≥ 9.x`
- **MongoDB**: Local MongoDB instance (running on `mongodb://127.0.0.1:27017`) or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/IbnNaseer/peer-to-peer_skill-exchange.git
cd peer-to-peer_skill-exchange
```

### 2. Configure & Start the Backend

```bash
cd backend
npm install
npm run dev
```

Create or verify your `backend/.env` file:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/skillexchange
JWT_SECRET=skillexchange_secret_key_2026
```

### 3. Start the Frontend

```bash
cd ../frontend
npm install
npm start
```

Open `http://localhost:4200` in your web browser.

---

## 📡 API Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| **POST** | `/api/auth/register` | ❌ | Register new account |
| **POST** | `/api/auth/login` | ❌ | Email & password login |
| **POST** | `/api/auth/social-login` | ❌ | Single-click Google / GitHub social login |
| **GET** | `/api/auth/me` | ✅ | Fetch current logged-in user profile |
| **GET** | `/api/users` | ✅ | List / search users by skill |
| **GET** | `/api/users/:id` | ✅ | Fetch specific user profile |
| **PUT** | `/api/users/:id` | ✅ | Update profile, bio, skills, photo |
| **GET** | `/api/sessions` | ✅ | Get user's sessions (pending, confirmed, completed) |
| **POST** | `/api/sessions` | ✅ | Send session request |
| **PUT** | `/api/sessions/:id` | ✅ | Update session status (confirm, complete, cancel with credit transfer) |
| **GET** | `/api/messages/:sessionId` | ✅ | Get chat messages for a session room |
| **POST** | `/api/messages` | ✅ | Send text or file attachment message |
| **GET** | `/api/credits` | ✅ | Fetch credit balance |
| **GET** | `/api/credits/history` | ✅ | Get transaction ledger history |
| **POST** | `/api/reviews` | ✅ | Submit review for completed session |
| **GET** | `/api/reviews/:userId` | ✅ | Get reviews received by a user |
| **POST** | `/api/upload` | ✅ | Upload photo or chat file attachment |

---

## 🧪 Running Tests

To run frontend service unit tests:

```bash
cd frontend
npx vitest run --passWithNoTests
```

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
