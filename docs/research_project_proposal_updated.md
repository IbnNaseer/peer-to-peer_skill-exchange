# FEDERAL UNIVERSITY DUTSE
## FACULTY OF COMPUTING
## DEPARTMENT OF SOFTWARE ENGINEERING

### RESEARCH PROJECT PROPOSAL

# Peer-to-Peer Skill Exchange Platform:
## A Web-Based System for Trading Skills Using a Virtual Credit System

**Submitted by:**  
Hussaini Nasir Shuaibu  
FCP/CSE/22/1060  

**Supervisor:**  
Engr. Shamsudden Abubakar  

Department of Software Engineering  
Faculty of Computing  
Federal University Dutse, Jigawa State, Nigeria  

June 2026  

---

## ABSTRACT

This research proposes the design, development, and enhancement of a Peer-to-Peer Skill Exchange Platform — a full-stack web application that enables university students to trade skills with one another through a virtual credit economy, eliminating monetary barriers to learning. The platform allows users to earn virtual credits by teaching skills to peers and spend those credits to receive instruction from others, creating a self-sustaining, community-driven educational ecosystem.

The system is implemented using the MEAN stack (MongoDB, Express.js 5, Angular 21, and Node.js), featuring **Single-Click Social Authentication (Google & GitHub)** alongside standard JWT session tokens, dynamic skill profiling, session booking with scheduled meeting links, **real-time status polling auto-synchronization**, **in-room file and image attachment sharing via Multer**, **learner cancellation credit penalties**, **Lucide vector SVG icon system**, and a **dual-database setup with background replication to MongoDB Atlas**. The study adopts a Design and Development Research (DDR) methodology guided by the Software Development Life Cycle (SDLC), covering planning, design, implementation, and functional testing.

The expected outcome is a production-ready web application supporting the complete skill exchange workflow across eleven screens, a secure RESTful API with seventeen endpoints, and a functional virtual credit ledger with automated atomic credit transfers and penalty rules. This study contributes a practical tool for accessible community-based learning and a reference implementation of credit-based exchange systems on modern full-stack web technologies.

**Keywords:** Peer-to-peer learning, skill exchange platform, virtual credit system, collaborative learning, Angular 21, Express 5, JWT & Social Authentication, MongoDB Atlas replication.

---

# CHAPTER ONE

## 1.0 INTRODUCTION

Access to quality education and skill development continues to be constrained by financial barriers, particularly among university students in resource-limited settings. The rapid proliferation of digital technologies has created new opportunities for peer-based learning, yet the majority of existing platforms continue to operate on monetary payment models that exclude large segments of potential learners (Chavan et al., 2026; Kale et al., 2025). This economic gatekeeping limits participation and perpetuates inequalities in knowledge access, particularly in developing-country university environments where learners may possess valuable expertise but lack resources to engage with formal training services.

Peer-to-peer (P2P) learning has been widely recognised as a viable and effective complement to formal education. Recent scholarship demonstrates that technology-mediated collaborative learning significantly improves student engagement, academic performance, and peer knowledge exchange (Noroozi et al., 2025; Iqlima et al., 2025). Ahmad et al. (2023) provided a systematic review of Social Exchange Theory across 3,649 studies, confirming that reciprocal benefit — the expectation that contributing value to others generates proportional return — is one of the most robust predictors of sustained participation in community-based exchange systems. This theoretical insight underpins the credit-based economy proposed in the present study.

Despite the demonstrated value of peer learning, existing digital skill exchange platforms present persistent structural gaps. Most platforms are transactional, requiring monetary payment and thereby excluding financially constrained learners (Revathi et al., 2026). Where non-monetary alternatives exist, they typically lack structured session management, accountability mechanisms, real-time status synchronization, or incentive systems to sustain active participation (Ajaykrishnan, 2026). Research by Noroozi et al. (2025) further documented that peer learning platforms in higher education frequently fail to achieve their potential because they do not adequately integrate analytics, accountability structures, and adaptive matching — precisely the gaps that motivate the present design.

This study addresses those gaps by proposing the design and development of a Peer-to-Peer Skill Exchange Platform for university students. The platform employs a virtual credit economy as its transactional medium: users earn credits by teaching skills and spend credits to learn from others, creating a fair and self-sustaining exchange cycle. Built on Angular 21, Express.js 5, Node.js, and MongoDB (with dual local and Cloud Atlas replication), the system provides single-click social authentication, dynamic skill profiles, session booking, real-time status auto-sync polling, in-room file sharing, automated credit transfer with cancellation penalty protection, and peer reviews.

### 1.1 Statement of the Problem

University students frequently possess specialised skills that their peers could benefit from, yet no structured, free, and accountable platform exists within Nigerian academic communities to facilitate organised, incentivised skill exchange. Four inter-related problems have been identified from both empirical literature and direct observation:

First, the financial barrier to skill acquisition remains pervasive. Most existing e-learning and skill-sharing platforms operate on subscription or payment models, making them inaccessible to students with limited financial resources (Kale et al., 2025; Chavan et al., 2026). This economic exclusion is particularly acute in Nigerian public universities, where a significant proportion of students cannot access paid online learning services.

Second, existing informal peer learning channels — including social media groups and messaging platforms — lack the structural features necessary for reliable knowledge exchange. Without session booking, real-time status synchronization, credit incentives, or accountability mechanisms, informal arrangements frequently dissolve before learning outcomes are achieved (Revathi et al., 2026).

Third, there is an absence of trust mechanisms in most peer learning environments. Without transparent rating systems and reputation scores, users cannot evaluate the credibility of potential learning partners, leading to low platform engagement and poor participant retention (Ajaykrishnan, 2026; Othman et al., 2023).

Fourth, no incentive structure exists in current free platforms to motivate students to actively contribute their knowledge or honor booked schedules. Platforms that depend entirely on voluntarism have consistently recorded low participation rates, while platforms without cancellation penalties suffer from high no-show rates (Noroozi et al., 2025).

This study proposes a solution to these four problems through a platform where skills function as currency, virtual credits reward teaching contribution, structured sessions ensure accountability, learner cancellation penalties protect teachers' time, and peer reviews build community trust.

### 1.2 Aim and Objectives of the Study

#### Aim
The aim of this study is to design and develop a web-based Peer-to-Peer Skill Exchange Platform that enables university students to trade skills through a fair, transparent, and structured virtual credit system.

#### Objectives
In pursuit of this aim, the following four objectives are established:
1. To design and implement a secure user registration, single-click social authentication (Google & GitHub), and skill profile system that enables users to specify skills offered and skills wanted.
2. To develop a virtual credit economy and session booking mechanism supporting automated credit transfers upon session completion, along with learner cancellation penalty rules.
3. To implement a real-time virtual Session Room featuring status auto-sync polling, chat messaging, and file/image attachment uploads via Multer.
4. To implement a rating and review module that enables users to evaluate session quality, thereby building community trust and ensuring platform accountability.

### 1.3 Research Questions
The following research questions guide this investigation:
1. How can a virtual credit system effectively replace monetary payment as the primary transactional medium in a peer-to-peer skill exchange platform?
2. What platform features and UX elements (such as social authentication, vector SVG icons, history back navigation, and off-canvas drawers) are necessary to establish trust and seamless usability?
3. How can session status tracking and credit transfers be automated and synchronized in real time to ensure fairness, transparency, and sustained user participation?

### 1.4 Significance of the Study
- **For Students**: Provides a free, structured avenue to acquire new skills without financial cost, democratising access to practical knowledge.
- **For Educational Institutions**: Fosters a peer-driven learning culture that supplements formal university curricula without extra instructor resources.
- **For Researchers**: Contributes empirical insights into non-monetary educational exchanges, virtual credit economies, and modern full-stack web architectures.
- **For Software Developers**: Serves as a reference implementation of Angular 21 standalone components, Express 5 RESTful APIs, JWT & Social Auth, and background MongoDB replication.

### 1.5 Scope and Delimitation of the Study

#### Scope
This study covers the design, implementation, and functional testing of a web-based Peer-to-Peer Skill Exchange Platform for the Federal University Dutse academic community. The platform supports user registration, single-click Google/GitHub auth, profile setup, skill discovery, session booking/confirmation, live session room chat with file attachments, real-time status auto-sync, virtual credit transfers with cancellation penalties, and post-session reviews.

#### Delimitation
The study does not develop built-in video conferencing codecs; video calls are coordinated via external links (Google Meet, Zoom, MS Teams). The platform operates exclusively on a non-monetary virtual credit economy. Database storage utilizes a local MongoDB primary instance backed up by background dual-write replication to MongoDB Atlas.

### 1.6 Limitations of the Study
1. **Connectivity Dependencies**: Backend services and background replication rely on stable network connectivity.
2. **User Base Scale**: Match diversity depends on active user adoption within the university environment.
3. **Evaluation Window**: Testing focuses on functional verification rather than long-term multi-year learning outcome tracking.

---

# CHAPTER TWO

## 2.0 LITERATURE REVIEW

### 2.1 Concept of Peer-to-Peer Learning
Peer-to-peer (P2P) learning is an established educational methodology where individuals learn from and with peers without formal instructor mediation. Technology-supported P2P environments consistently improve collaborative knowledge exchange and learning outcomes when structured accountability and feedback systems are embedded in platform design (Noroozi et al., 2025; Iqlima et al., 2025).

### 2.2 Skill Exchange Platforms: Review of Existing Systems
- **Kale et al. (2025)** presented *Skill Share*, a weighted algorithm matching platform (88.7% accuracy).
- **Revathi et al. (2026)** introduced *SkillBridge*, an AI-enabled skill exchange with reputation scores.
- **Chavan et al. (2026)** documented *SkillSwap*, a free P2P platform built with React, Express.js, and MongoDB featuring real-time chat.
- **Othman et al. (2023)** proposed *PeerLoom*, emphasizing rating/review systems for student trust.

### 2.3 Virtual Credit and Non-Monetary Exchange Systems
Ajaykrishnan (2026) demonstrated that credit-based barter economies produce higher session completion rates and commitment than passive consumption models. Point-based barter systems democratise access by enabling multilateral exchanges — where a student teaches one peer and spends credits learning from another (Nikumbh et al., 2025).

### 2.4 Trust and Reputation Mechanisms
Embedding peer reviews into core workflows significantly increases accountability and user preparation (Chavan et al., 2026). Rating transparency allows students to evaluate peer expertise before booking sessions.

### 2.5 Web-Based Platform Development in Educational Technology
The MEAN stack (MongoDB, Express.js, Angular, Node.js) offers single-language JavaScript/TypeScript development across client, server, and database schemas, reducing development overhead and context switching.

### 2.6 Research Gap
No existing system cohesively integrates a virtual credit economy, automated credit transfer with cancellation penalties, single-click social authentication, real-time status auto-sync, file sharing, and dual MongoDB replication within a single full-stack web application designed for university students.

### 2.7 Theoretical & Conceptual Framework
- **Social Exchange Theory (Ahmad et al., 2023)**: Predicts that reciprocal benefit drives sustained participation. Virtual credits institutionalise this reciprocity.
- **Constructivist Learning Theory (Vygotsky / Noroozi et al., 2025)**: Learning is optimal when scaffolding occurs through interactive peer collaboration.

### Table 2.1: Summary of Reviewed Studies

| Author(s) & Year | Platform | Focus Area | Key Findings | Gap / Limitation | Relevance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Noroozi et al. (2025)** | Theoretical Review | AI & analytics in peer learning | Platforms fail without accountability structures | Theoretical only; no implementation | Theoretical grounding |
| **Kale et al. (2025)** | Skill Share | Non-monetary matching algorithm | 88.7% matching accuracy; high completion | No virtual credit system or session booking | Matching & rating design |
| **Revathi et al. (2026)** | SkillBridge | AI matching & trust mechanisms | Verification features rated highest for value | No virtual credit system | Trust & reputation design |
| **Chavan et al. (2026)** | SkillSwap | Free P2P exchange (React/MongoDB) | Real-time chat reduced drop-off | No automated credit transfer | Tech stack & student focus |
| **Ajaykrishnan (2026)** | Skill Link | Blockchain credit-based learning | 100% credit transfer consistency | Blockchain adds complexity for universities | Credit economy architecture |
| **Othman et al. (2023)** | PeerLoom | Student skill marketplace | Rating systems essential for student trust | No credit economy or auto session management | Review system design |
| **Present Study (2026)** | SkillExchange | MEAN Stack + Social Auth + Credit Economy | Integrated credit system, status auto-sync, file sharing, cancellation penalties | Focuses on university environment | Comprehensive reference implementation |

---

# CHAPTER THREE

## 3.0 RESEARCH METHODOLOGY

### 3.1 Research Design
This study adopts a Design and Development Research (DDR) methodology following the Software Development Life Cycle (SDLC) across five phases: requirements analysis, system design, implementation, testing, and documentation.

### 3.2 System Architecture
The application uses a decoupled three-tier architecture:
- **Presentation Layer**: Angular 21 SPA with standalone components, Lucide SVG vector icon system, off-canvas drawer, and history back navigation.
- **Application Layer**: Express 5 & Node.js 24 RESTful API providing 17 endpoints, JWT & Social Auth authentication, Multer upload engine, and session status sync.
- **Data Layer**: Dual MongoDB architecture featuring a primary local database (`mongodb://127.0.0.1:27017/skillexchange`) and background dual-write replication to MongoDB Atlas.

### Table 3.1: System Implementation Technologies (Updated Scope)

| Component | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Angular | 21.2.13 | Component rendering & signals state management |
| **Backend Runtime** | Node.js | 24.16.0 | Asynchronous server-side JavaScript execution |
| **Backend Framework** | Express.js | 5.2.1 | REST API routing & CORS / auth middleware |
| **Database** | MongoDB / Atlas | 8.0.23 | Dual local primary & cloud replica database storage |
| **ODM Library** | Mongoose | 9.6.3 | Schema definition & validation |
| **Authentication** | JWT & Social Auth | 9.0.3 | Session tokens (7-day expiry) + Google/GitHub single-click auth |
| **File Handling** | Multer | 1.4.5 | Profile photo & session room chat file upload engine |
| **Icon System** | Lucide SVG Vector | Latest | Sanitized SVG vector icons via Angular `DomSanitizer` |
| **Password Hashing** | bcryptjs | 3.0.3 | Credential encryption |
| **Version Control** | Git / GitHub | Latest | Source control & team collaboration |
| **Package Manager** | npm | 11.13.0 | Dependency management |

### 3.4 Data Models
1. **User Collection**: Credentials, social auth IDs, biography, skillsHave, skillsWant, credit balance (default: 5), average rating.
2. **Session Collection**: Teacher ID, learner ID, skill, meeting link, date/time, status (`pending`, `confirmed`, `completed`, `cancelled`).
3. **Review Collection**: Session ID, reviewer ID, reviewee ID, 1-5 star rating, comment.
4. **Transaction Collection**: Audit log of earned and spent credit transfers including cancellation penalties.
5. **Message Collection**: Room chat thread storing text and file attachment URLs (`/uploads/`).

### 3.5 Testing Approach
Validated through end-to-end black-box functional testing across all 11 application pages: login (standard & social), register, profile setup, dashboard, browse skills, user details, session request, session room, my sessions, leave review, and notification drawer. Backend endpoints (17 APIs) were verified using unit test suites (Vitest) and server logging.

### 3.6 Ethical Considerations
Passwords are hashed using bcryptjs. JWT session tokens enforce a 7-day lifespan. Uploaded files are restricted to 10MB limits with type validation. Social authentication falls back securely to default user permissions.

### 3.7 Work Plan (Gantt Chart - 14 Weeks)

| Activity | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 | W9 | W10 | W11 | W12 | W13 | W14 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Project Planning & Scope Definition | X | X | | | | | | | | | | | | |
| Literature Review & Research Gap | | X | X | | | | | | | | | | | |
| Architecture, Schema & UI Wireframes | | | X | X | | | | | | | | | | |
| Frontend Development (Angular 21 & SVG Icons) | | | | | X | X | X | | | | | | | |
| Backend API & MongoDB Dual-Write Setup | | | | | | | X | X | | | | | | |
| Real-time Status Sync & Social Auth Integration | | | | | | | | X | X | X | | | | |
| Functional Testing & Vitest Suite | | | | | | | | | | X | X | | | |
| Documentation & Final Proposal Writing | | | | | | | | | | | X | X | X | |
| Defense Preparation & Submission | | | | | | | | | | | | | X | X |

### 3.8 Project Budget (Estimated NGN)

| Item | Description | Cost (NGN) |
| :--- | :--- | :---: |
| **Internet / Data** | Cloud DB replication, development, testing | ₦15,000 |
| **MongoDB Atlas** | Cloud cluster (Free M0 tier) | ₦0 |
| **Software Tools** | VS Code, Node.js, Angular CLI, Git (Open source) | ₦0 |
| **Printing & Binding** | Proposal & final documentation printing | ₦20,000 |
| **Miscellaneous** | Contingency buffer | ₦10,000 |
| **TOTAL** | | **₦45,000** |

### 3.9 Expected Results and Contribution
1. **Fully Operational Web Application**: 11 screens supporting registration, social login, skill discovery, real-time session room chat with file sharing, credit ledger, and reviews.
2. **Secure RESTful API**: 17 Express 5 endpoints with JWT protection and Multer file upload handling.
3. **Automated Credit Economy**: Atomic credit transfers upon session completion and learner cancellation penalty enforcement.
4. **Dual MongoDB Architecture**: Local primary database with background dual-write replication to MongoDB Atlas.

---

# CONCLUSION

This research proposal outlines the technical rationale, design, and implementation methodology for a Peer-to-Peer Skill Exchange Platform at Federal University Dutse. Grounded in Social Exchange Theory and Constructivist Learning Theory, the platform addresses financial barriers in higher education by converting skills into a virtual credit currency. The updated scope incorporates single-click social authentication, real-time session status polling auto-sync, in-room file attachments, vector SVG iconography, learner cancellation penalty rules, and background cloud replication to MongoDB Atlas — offering a complete, production-grade reference implementation for community-based peer learning ecosystems.

---

# REFERENCES

- Ahmad, R., Nawaz, M. R., Ishaq, M. I., Khan, M. M., & Ashraf, H. A. (2023). Social exchange theory: Systematic review and future directions. *Frontiers in Psychology*, 13, 1015921.
- Ajaykrishnan, S. (2026). Skill Link: A blockchain-enabled credit-based skill learning platform. *Preprints.org*.
- Basnak, J., Ortynski, J., Chow, M., & Nzekwu, E. (2017). A digital peer-to-peer learning platform for clinical skills development. *Canadian Medical Education Journal*, 8(1), e59–e66.
- Chavan, S. S., Patil, S. S., Chandane, S. V., Jagatap, A. A., Dhepe, S. A., & Sayyad, N. A. (2026). Skill Swap: A peer-to-peer skill exchange platform using modern web technologies. *IJIRT*, 13(1), 4887–4895.
- Iqlima, I. A., Sudifta, M. R., Anam, C., Hafiz, I., & Mashuri, M. A. I. (2025). Design and implementation of SkillShare Campus. *Journal of Applied Informatics Research*, 1(2), 13–21.
- Kale, S. M., Shah, D., Kardile, R. A., Deshmukh, R., & Ghatge, P. (2025). Skill Share: A knowledge sharing platform. *IJASRET*, 9(3), 109–114.
- MongoDB Inc. (2024). *MongoDB Atlas documentation*. https://www.mongodb.com/docs/atlas/
- Noroozi, O., Schunn, C., Schneider, B., & Banihashem, S. K. (2025). Advancing peer learning with learning analytics and artificial intelligence. *International Journal of Educational Technology in Higher Education*, 22(1), Article 14.
- Othman, F., Kasim, S., Mohd Sharip, S., Md Kamdari, N., & Ab Wahab, S. A. (2023). PeerLoom: Peer-to-peer skill exchange platform for university students. *i-JaMCSIIX 2023*, 65.
- Revathi, S., Natchatraa, S. S., Sarojini, S., & Sharni, V. A. (2026). SkillBridge: AI enabled skill exchange platform. *IJNREFM*, 4(2), 1–10.
