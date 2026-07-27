# Peer-to-Peer Skill Exchange Platform (SkillExchange)
## Technical & Architectural Specification

This document provides a comprehensive technical and architectural specification of the **SkillExchange** application, mapped directly from the implementation of both the frontend (Angular 21) and the backend (Node.js/Express 5).

---

## 1. System Architecture Overview

SkillExchange is built using a modern decoupled full-stack architecture:

- **Frontend**: A single-page application (SPA) built with [Angular 21](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/package.json), using standalone components, CSS custom properties for dual-theme (dark/light) rendering, Lucide SVG vector icon system, a pop-up navigation drawer, and explicit history back buttons.
- **Backend**: A RESTful API built on [Node.js & Express 5](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/package.json) with CORS, Multer file handling, and JWT security middleware.
- **Database**: MongoDB managed via [Mongoose ODM](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/models/User.js). Supports both local MongoDB deployment (`mongodb://127.0.0.1:27017/skillexchange`) and background dual-write replication to MongoDB Atlas.
- **Authentication**: Flexible authentication supporting standard JWT session tokens (7-day lifespan) and instant **Single-Click Social Authentication** (Google & GitHub).
- **Storage**: Disk storage (`backend/uploads/`) for user profile avatars and session chat file attachments (documents, images, slides).

```mermaid
graph TD
    subgraph Frontend [Angular 21 Client]
        A[Router & Auth Guards] --> B[Navbar & Popup Drawer]
        B --> C[Pages & Modals]
        C --> D[Angular Services & Icon Engine]
    end
    
    subgraph Backend [Express 5 API Server]
        D --> E[server.js & Router Stack]
        E --> F[JWT / Auth Middleware & Multer Storage]
        F --> G[Controller Routes]
    end
    
    subgraph Database [MongoDB Replication Layer]
        G --> H[(Local MongoDB Primary)]
        G --> I[(Cloud Atlas Replica/Backup)]
    end
```

---

## 2. Database Schema (Mongoose Models)

The data layer consists of five core models defined under the [backend/models/](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/models) directory:

### 2.1. User Model
Defined in [User.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/models/User.js), stores credentials, user profile details, credit balance, and rating calculations.

- `name` (String, required)
- `email` (String, required, unique)
- `password` (String, required - stored as bcrypt hash)
- `photo` (String, default: `""`) - Relative URL or Base64 string for profile photo
- `bio` (String, default: `""`)
- `skillsHave` (Array of Strings, default: `[]`) - List of skills the user teaches
- `skillsWant` (Array of Strings, default: `[]`) - List of skills the user wants to learn
- `credits` (Number, default: `5`) - Starting exchange credits
- `rating` (Number, default: `0`) - Averaged user feedback rating (1.0 to 5.0)
- `timestamps` (Mongoose Schema Option) - Tracks creation (`createdAt`) and update (`updatedAt`) times

### 2.2. Session Model
Defined in [Session.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/models/Session.js), manages session schedules, status, and meeting room metadata.

- `teacherId` (ObjectId, ref: `User`, required)
- `learnerId` (ObjectId, ref: `User`, required)
- `skill` (String, required) - The specific skill being exchanged
- `meetingLink` (String, default: `""`) - External conference room link (Google Meet, Zoom, Teams)
- `meetingDate` (Date) - Scheduled date and time
- `message` (String, default: `""`) - Initial booking message/notes
- `status` (String, enum: `['pending', 'confirmed', 'completed', 'cancelled']`, default: `'pending'`)
- `timestamps` (Mongoose Schema Option)

### 2.3. Review Model
Defined in [Review.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/models/Review.js), stores rating scores and textual feedback for completed sessions.

- `sessionId` (ObjectId, ref: `Session`, required)
- `reviewerId` (ObjectId, ref: `User`, required)
- `revieweeId` (ObjectId, ref: `User`, required)
- `rating` (Number, required, min: 1, max: 5)
- `comment` (String, required)
- `timestamps` (Mongoose Schema Option)

### 2.4. Message Model
Defined in [Message.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/models/Message.js), stores individual message records for the chat room per session.

- `sessionId` (ObjectId, ref: `Session`, required)
- `senderId` (ObjectId, ref: `User`, required)
- `content` (String, default: `""`) - Text contents of the chat message
- `fileUrl` (String, default: `""`) - Optional file attachment path (e.g. shared document or screenshot)
- `timestamps` (Mongoose Schema Option)

### 2.5. Transaction Model
Defined in [Transaction.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/models/Transaction.js), maintains an audit ledger of credit transfers.

- `fromUserId` (ObjectId, ref: `User`, required) - User paying/penalty source
- `toUserId` (ObjectId, ref: `User`, required) - User receiving credit
- `sessionId` (ObjectId, ref: `Session`, required)
- `amount` (Number, default: `1`) - Credit quantity
- `type` (String, enum: `['earned', 'spent']`, required)
- `timestamps` (Mongoose Schema Option)

---

## 3. Backend API Endpoints & Routes

The routes are orchestrated in [server.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/server.js) and mapped to specific endpoint routers under [backend/routes/](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes). Protected endpoints require the [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/middleware/auth.js) middleware to verify Bearer JWT headers.

| Method | Endpoint | Authorization | Source Code Reference | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/auth.js) | Registers a new user, hashes password, returns JWT token + user details. |
| **POST** | `/api/auth/login` | Public | [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/auth.js) | Authenticates email & password credentials, returns JWT token. |
| **POST** | `/api/auth/social-login` | Public | [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/auth.js) | Single-click Google or GitHub social login with default profile generation. |
| **GET** | `/api/auth/me` | Protected | [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/auth.js) | Fetches current authenticated user metadata. |
| **GET** | `/api/users` | Public | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/users.js) | Lists registered users; supports skill search queries (`?skill=`). |
| **GET** | `/api/users/:id` | Public | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/users.js) | Retrieves public profile details by user ID. |
| **PUT** | `/api/users/:id` | Protected | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/users.js) | Updates profile (name, bio, skills, profile photo URL). |
| **GET** | `/api/users/:id/reviews`| Public | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/users.js) | Gets all reviews left for a user, populating reviewer info. |
| **POST** | `/api/sessions` | Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/sessions.js) | Initiates a pending session booking request from learner to teacher. |
| **GET** | `/api/sessions/my` | Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/sessions.js) | Returns all sessions where caller is learner or teacher. |
| **PUT** | `/api/sessions/:id/confirm`| Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/sessions.js) | Confirms session, setting schedule date & conference meeting link. |
| **PUT** | `/api/sessions/:id/complete`| Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/sessions.js) | Completes session, transfers 1 credit from learner to teacher, logs ledger. |
| **PUT** | `/api/sessions/:id/cancel`| Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/sessions.js) | Cancels session. If cancelled by learner after confirmation, applies 1 credit penalty to teacher. |
| **PUT** | `/api/sessions/:id/link` | Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/sessions.js) | Allows the teacher to update the video meeting room link. |
| **POST** | `/api/reviews` | Protected | [reviews.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/reviews.js) | Submits rating feedback (1-5 stars) and updates reviewee average rating. |
| **GET** | `/api/reviews/:userId` | Public | [reviews.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/reviews.js) | Fetches feedback reviews for a specific user ID. |
| **GET** | `/api/credits/my` | Protected | [credits.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/credits.js) | Fetches user's current credit balance. |
| **GET** | `/api/credits/history`| Protected | [credits.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/credits.js) | Fetches complete transaction audit log (spent and earned). |
| **GET** | `/api/messages/:sessionId`| Protected | [messages.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/messages.js) | Retrieves room chat thread (restricted to session members). |
| **POST** | `/api/messages/:sessionId`| Protected | [messages.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/messages.js) | Sends a text message or file attachment to the room thread. |
| **POST** | `/api/upload` | Protected | [upload.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/backend/routes/upload.js) | Uploads photo or chat file attachment (Max: 10MB). |

---

## 4. Frontend Architecture & Core Elements

The Angular frontend is built using Angular 21 standalone components, signals, and native control flow (`@if`, `@for`, `@switch`).

### 4.1. Routing & Security Guards
The routing tree is configured in [app.routes.ts](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/app.routes.ts) and secured using guards from [auth.guard.ts](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/guards/auth.guard.ts):

- **`publicGuard`**: Restricts logged-in users from viewing `/login` and `/register` pages, auto-redirecting them to `/dashboard`.
- **`authGuard`**: Protects dashboard, profile setup, browse skills, user details, sessions, session room, and review submission routes.

### 4.2. Angular Services
The services handle all backend communication and state synchronization:

1. **[AuthService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/auth.ts)**: Manages authentication state (`currentUser$`), standard login/registration, and single-click social authentication.
2. **[UserService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/user.ts)**: Handles user directory queries, skill filtering, and profile updates.
3. **[SessionService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/session.ts)**: Handles session creation, confirmations, completions, cancellations, and status checks.
4. **[ReviewService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/review.ts)**: Submits rating reviews and fetches review histories.
5. **[CreditService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/credit.ts)**: Queries credit wallet balance and ledger history.
6. **[MessageService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/message.ts)**: Manages in-room chat messages and attachment sending.
7. **[UploadService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/upload.ts)**: Uploads photos and chat documents via `FormData`.
8. **[ThemeService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/theme.ts)**: Manages dark/light theme switching with local storage persistence.
9. **[IconService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/services/icon.ts)**: Sanitizes and provides SVG vector icons (Lucide icon pack) via Angular `DomSanitizer`.

---

## 5. UI/UX Pages & Key Features

1. **[Login Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/login/login.ts)**: Standard credentials login + single-click Google & GitHub social auth.
2. **[Register Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/register/register.ts)**: Account creation form with initial skill preferences configuration.
3. **[Dashboard Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/dashboard/dashboard.ts)**:
   - Analytical KPI metric cards (Upcoming, Completed, Average Rating, Credit Balance).
   - Recent activity stream combining credit transactions and pending notifications.
   - Skill recommendation engine highlighting complementary user profiles.
4. **[BrowseSkills Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/browse-skills/browse-skills.ts)**: Interactive skill directory grid supporting real-time skill search filtering.
5. **[UserDetail Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/user-detail/user-detail.ts)**: Public teacher profile page displaying bio, skills offered/wanted, star ratings, reviews, and booking CTA.
6. **[SessionRequest Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/session-request/session-request.ts)**: Booking modal form for picking skills and composing introduction notes.
7. **[MySessions Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/my-sessions/my-sessions.ts)**: Tabbed session hub (Pending, Confirmed, Completed, Cancelled). Teachers schedule dates & video room links here.
8. **[SessionRoom Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/session-room/session-room.ts)**:
   - **Real-Time Auto Sync & Status Polling**: Continuously monitors session status every 3 seconds to immediately auto-redirect both users if a session is marked completed or cancelled.
   - Live text chat and file attachment viewer.
   - One-click launch meeting link button.
9. **[LeaveReview Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/pages/leave-review/leave-review.ts)**: Interactive 5-star rating and review submission screen.

---

## 6. Layout Configurations & Styling System

- **Navbar Header & Pop-up Drawer ([navbar.ts](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/app/shared/navbar/navbar.ts))**:
  - Top header navigation with explicit **History Back Button (`←`)** to jump back seamlessly to previous views.
  - Off-canvas **Pop-up Navigation Drawer** sliding in smoothly from the top left on hamburger menu toggle.
  - Modals for **Wallet Ledger**, **Active Chat Messages**, and **System Settings**.
  - User-scoped notification center with read-state persistence in local storage.
- **Design Tokens & Icons ([styles.scss](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/frontend/src/styles.scss))**:
  - CSS custom properties (`:root`, `[data-theme="dark"]`, `[data-theme="light"]`).
  - SVG utility classes mapping to Lucide vector icons (`.icon-svg`, `.icon-sm`, `.icon-lg`).

---

## 7. Operational Workflow Summary

```mermaid
sequenceDiagram
    autonumber
    actor Learner
    actor Teacher
    
    Learner->>Backend: 1. Request Session (/api/sessions)
    Note over Learner,Backend: Status: pending
    
    Teacher->>Backend: 2. Confirm Request & Set Link/Date (/api/sessions/:id/confirm)
    Note over Teacher,Backend: Status: confirmed
    
    par In-Session Collaboration & Status Sync
        Learner->>Backend: Poll Chat & Status (/api/messages/:id, /api/sessions/my)
        Teacher->>Backend: Poll Chat & Status (/api/messages/:id, /api/sessions/my)
    end
    
    alt Session Completed
        Learner->>Backend: Mark Completed (/api/sessions/:id/complete)
        Note over Learner,Backend: Transfers 1 credit from Learner to Teacher. Status: completed
        Note over Teacher: Auto-redirected to Leave Review / Dashboard via status sync
        Learner->>Backend: Submit Review (/api/reviews)
    else Learner Cancels Confirmed Session
        Learner->>Backend: Cancel Session (/api/sessions/:id/cancel)
        Note over Learner,Backend: Learner penalty: 1 credit transferred to Teacher. Status: cancelled
        Note over Teacher: Auto-redirected to Sessions list via status sync
    end
```
