# Peer-to-Peer Skill Exchange Platform (SkillExchange)
## Technical & Architectural Specification

This document provides a comprehensive technical and architectural specification of the **SkillExchange** application, mapped directly from the implementation of both the frontend (Angular 21) and the backend (Node.js/Express 5).

---

## 1. System Architecture Overview

SkillExchange is built using a modern decoupled full-stack architecture:

- **Frontend**: A single-page application (SPA) built with [Angular 21](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/package.json), using standalone components, CSS variables for styling/theming, and Angular Material animations.
- **Backend**: A RESTful API built on [Node.js & Express 5](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/package.json).
- **Database**: MongoDB managed via [Mongoose ODM](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/models/User.js).
- **Authentication**: JWT-based session management with 7-day token expiration.
- **Storage**: Local disk storage for user photo uploads and session file sharing.

```mermaid
graph TD
    subgraph Frontend [Angular Client]
        A[Router] --> B[App Component Layout]
        B --> C[Pages / Guards]
        C --> D[Services]
    end
    
    subgraph Backend [Express API]
        D --> E[server.js]
        E --> F[Auth Middleware]
        F --> G[Routes]
    end
    
    subgraph Database [MongoDB]
        G --> H[(Mongoose Models)]
    end
```

---

## 2. Database Schema (Mongoose Models)

The data layer consists of five core models defined under the [models/](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/models) directory of the backend:

### 2.1. User Model
Defined in [User.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/models/User.js), stores credentials, user profile details, credit balance, and rating calculations.

- `name` (String, required)
- `email` (String, required, unique)
- `password` (String, required - stored as bcrypt hash)
- `photo` (String, default: `""`) - Relative path to the uploaded profile photo
- `bio` (String, default: `""`)
- `skillsHave` (Array of Strings, default: `[]`) - List of skills the user teaches
- `skillsWant` (Array of Strings, default: `[]`) - List of skills the user wants to learn
- `credits` (Number, default: `5`) - Starting exchange credits
- `rating` (Number, default: `0`) - Averaged user feedback rating
- `timestamps` (Mongoose Schema Option) - Tracks creation and update times

### 2.2. Session Model
Defined in [Session.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/models/Session.js), manages session schedules, status, and communication metadata between two users.

- `teacherId` (ObjectId, ref: `User`, required)
- `learnerId` (ObjectId, ref: `User`, required)
- `skill` (String, required) - The specific skill being exchanged
- `meetingLink` (String, default: `""`) - The link to join the online video conference room
- `meetingDate` (Date) - The scheduled date and time
- `message` (String, default: `""`) - Optional request description message
- `status` (String, enum: `['pending', 'confirmed', 'completed', 'cancelled']`, default: `'pending'`)

### 2.3. Review Model
Defined in [Review.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/models/Review.js), stores rating scores and textual feedback for completed sessions.

- `sessionId` (ObjectId, ref: `Session`, required)
- `reviewerId` (ObjectId, ref: `User`, required)
- `revieweeId` (ObjectId, ref: `User`, required)
- `rating` (Number, required, min: 1, max: 5)
- `comment` (String, required)

### 2.4. Message Model
Defined in [Message.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/models/Message.js), stores individual message records for the chat room per session.

- `sessionId` (ObjectId, ref: `Session`, required)
- `senderId` (ObjectId, ref: `User`, required)
- `content` (String, default: `""`) - Text contents of the chat message
- `fileUrl` (String, default: `""`) - Optional file attachment path (e.g. shared document or image)

### 2.5. Transaction Model
Defined in [Transaction.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/models/Transaction.js), maintains a history of credit exchanges.

- `fromUserId` (ObjectId, ref: `User`, required) - Learner who paid the credit
- `toUserId` (ObjectId, ref: `User`, required) - Teacher who earned the credit
- `sessionId` (ObjectId, ref: `Session`, required)
- `amount` (Number, default: `1`) - Credit cost per session
- `type` (String, enum: `['earned', 'spent']`, required)

---

## 3. Backend API Endpoints & Routes

The routes are orchestrated in [server.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/server.js) and mapped to specific endpoint routers. Protected endpoints require the [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/middleware/auth.js) middleware to verify authorization headers.

| Method | Endpoint | Authorization | Source Code Reference | Description |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/auth.js) | Registers a new user, hashes password, returns JWT token + user details. |
| **POST** | `/api/auth/login` | Public | [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/auth.js) | Authenticates credentials, returns JWT token + user details. |
| **GET** | `/api/auth/me` | Protected | [auth.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/auth.js) | Fetches current user metadata (excluding password hash). |
| **GET** | `/api/users` | Public | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/users.js) | Lists all registered users, supports filtering via `?skill=` search query. |
| **GET** | `/api/users/:id` | Public | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/users.js) | Retrieves public profile details of a user by database ID. |
| **PUT** | `/api/users/:id` | Protected | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/users.js) | Updates user profile (name, bio, skills, profile photo url). |
| **GET** | `/api/users/:id/reviews`| Public | [users.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/users.js) | Gets all reviews left for a user, populating reviewer's name and photo. |
| **POST** | `/api/sessions` | Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/sessions.js) | Initiates a new pending session request from learner to teacher. |
| **GET** | `/api/sessions/my` | Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/sessions.js) | Returns all sessions where the caller is either learner or teacher. |
| **PUT** | `/api/sessions/:id/confirm`| Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/sessions.js) | Confirms a session, assigning a date and a video conference link. |
| **PUT** | `/api/sessions/:id/complete`| Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/sessions.js) | Completes a session and handles credit transfer and transaction logging. |
| **PUT** | `/api/sessions/:id/cancel`| Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/sessions.js) | Sets a session status to `'cancelled'`. |
| **PUT** | `/api/sessions/:id/link` | Protected | [sessions.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/sessions.js) | Allows the teacher to update the video meeting room link. |
| **POST** | `/api/reviews` | Protected | [reviews.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/reviews.js) | Submits rating feedback, recalculating and saving reviewee's average rating. |
| **GET** | `/api/reviews/:userId` | Public | [reviews.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/reviews.js) | Fetches user reviews by target ID. |
| **GET** | `/api/credits/my` | Protected | [credits.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/credits.js) | Fetches current user credit balance. |
| **GET** | `/api/credits/history`| Protected | [credits.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/credits.js) | Fetches a user's transaction ledger history sorted by newest first. |
| **GET** | `/api/messages/:sessionId`| Protected | [messages.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/messages.js) | Gets all message threads for a session room (restricted to session members).|
| **POST** | `/api/messages/:sessionId`| Protected | [messages.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/messages.js) | Appends a new message (text and/or file URL attachment) to the room thread.|
| **POST** | `/api/upload` | Protected | [upload.js](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange-backend/routes/upload.js) | Uploads profile photos or chat attachments. Max file size: 10MB. |

---

## 4. Frontend Architecture & Core Elements

The Angular frontend relies on standalone components and direct API integrations through tailored services.

### 4.1. Routing & Security Guards
The routing tree is configured in [app.routes.ts](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/app.routes.ts) and secured using guards from [auth.guard.ts](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/guards/auth.guard.ts):

- **`publicGuard`**: Restricts logged-in users from viewing `/login` and `/register` pages, auto-redirecting them to `/dashboard`.
- **`authGuard`**: Protects dashboard, profiles, browse, sessions, and review routes, redirecting unauthenticated users to `/login`.

### 4.2. Angular Services
The services handle all backend communication and state synchronization:

1. **[AuthService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/auth.ts)**: Handles register/login, saves JWT token and user info into local storage, manages current user state via a `BehaviorSubject` (`currentUser$`).
2. **[UserService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/user.ts)**: Interacts with user catalogs, queries details, searches skills.
3. **[SessionService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/session.ts)**: Handles requests, confirmation, completions, cancellations, and meeting links.
4. **[ReviewService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/review.ts)**: Deals with review postings and histories.
5. **[CreditService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/credit.ts)**: Queries wallet credits and ledgers.
6. **[MessageService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/message.ts)**: Fetches and publishes chat session records.
7. **[UploadService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/upload.ts)**: Uploads attachments using FormData to the backend uploads server.
8. **[ThemeService](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/services/theme.ts)**: Toggles styling states between `dark` and `light`, storing selection in local storage.

---

## 5. UI/UX Pages & Features

1. **[Login Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/login/login.ts)**: Secure user sign-in forms with error feedback.
2. **[Register Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/register/register.ts)**: Multi-field onboarding registration form where users describe their skills right away.
3. **[Dashboard Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/dashboard/dashboard.ts)**: 
   - Unified control room showing statistical cards (Upcoming, Completed, Average Rating, New Requests).
   - Dynamic recent activities feed merging transaction histories and pending session alerts.
   - Algorithmic skill recommendation widget suggesting other users' skills.
4. **[BrowseSkills Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/browse-skills/browse-skills.ts)**: Visual board showing user cards. Supports query search.
5. **[UserDetail Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/user-detail/user-detail.ts)**: Public-facing detailed view displaying user bio, skills list, rating summary, and reviews. Includes a quick action to request a session.
6. **[SessionRequest Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/session-request/session-request.ts)**: Booking form specifying the requested skill and introduction message.
7. **[MySessions Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/my-sessions/my-sessions.ts)**: Tabbed manager displaying Pending, Confirmed, Completed, and Cancelled sessions. Allows teachers to input modal confirmation parameters (date, link).
8. **[SessionRoom Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/session-room/session-room.ts)**:
   - Polling engine that fetches chat logs every 3 seconds.
   - Inline meeting controllers to join conference links or update links (for teachers).
   - In-app file attachment sharing (max 10MB) for slides, codes, and screenshots.
9. **[LeaveReview Component](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/pages/leave-review/leave-review.ts)**: Interactive rating stars selector and comments reviewer.

---

## 6. Global Themes & Layout Configurations

All layout modules are configured within the main app canvas:

- **Root Layout ([app.ts](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/app/app.ts))**:
  - Sticky sidebar menu with quick access modals.
  - **Wallet Modal**: Quick overview of balance and transaction history items.
  - **Messages Modal**: Quick access list of active confirmed chat rooms.
  - **Settings Modal**: Accessibility buttons to toggle dark/light theme, clear cached notifications, and view logged-in details.
  - **Notifications Dropdown**: Dynamic dropdown tracking invitations and completions, utilizing local storage cache tags to remember read items.
- **Styling System ([styles.scss](file:///c:/Users/Yankari/peer-to-peer_skill-exchange/skill-exchange/src/styles.scss))**:
  - Uses CSS variable palettes mapped dynamically under selectors `:root`, `[data-theme="dark"]`, and `[data-theme="light"]`.
  - Configures animations, responsive grids, premium card containers, and scroll styles.

---

## 7. Operational Workflow Summary

```mermaid
sequenceDiagram
    autonumber
    actor Learner
    actor Teacher
    
    Learner->>Backend: Post Session Request (/api/sessions)
    Note over Learner,Backend: Status: pending
    
    Teacher->>Backend: Confirm request with Meeting link & Date (/api/sessions/:id/confirm)
    Note over Teacher,Backend: Status: confirmed
    
    Learner->>Backend: Joins Session Room Chat (/api/messages/:id)
    Teacher->>Backend: Joins Session Room Chat (/api/messages/:id)
    Note over Learner,Teacher: Chat polling & File attachment exchange (Multer uploads)
    
    Learner->>Backend: Complete Session (/api/sessions/:id/complete)
    Note over Learner,Backend: Deducts 1 credit from Learner, adds 1 credit to Teacher. Logs spent/earned transactions.
    Note over Learner,Backend: Status: completed
    
    Learner->>Backend: Submits 1-5 Star Review (/api/reviews)
    Note over Learner,Backend: Recalculates and updates Teacher's average rating profile field.
```
