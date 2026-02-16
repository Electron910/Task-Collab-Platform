#  TASKCOLLAB — Real-Time Task Collaboration Platform

A full-stack real-time task collaboration platform (Trello/Notion hybrid) 
built with React, Node.js, PostgreSQL, and Socket.IO. Features a minimalist 
black & white design system with the Norway custom typeface.

## Live Demo Credentials

| User       | Email              | Password      |
|------------|--------------------|---------------|
| John Doe   | john@example.com   | password123   |
| Jane Smith | jane@example.com   | password123   |
| Bob Wilson | bob@example.com    | password123   |


## Table of Contents

1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Architecture](#-architecture)
4. [Database Schema](#-database-schema)
5. [API Documentation](#-api-documentation)
6. [Real-Time Sync Strategy](#-real-time-sync-strategy)
7. [Setup Instructions](#-setup-instructions)
8. [Running Tests](#-running-tests)
9. [Deployment Guide](#-deployment-guide)
10. [Scalability Considerations](#-scalability-considerations)
11. [Assumptions & Trade-offs](#-assumptions--trade-offs)
12. [Project Structure](#-project-structure)

## Features

### Core Functionality
-  **User Authentication** — Signup, login with JWT tokens
-  **Board Management** — Create, update, delete boards with color themes
-  **List Management** — Create multiple lists within boards
-  **Task CRUD** — Create, read, update, delete tasks inside lists
-  **Drag & Drop** — Drag tasks across lists with position persistence
-  **Member Management** — Invite users to boards via email, assign roles
-  **Task Assignment** — Assign board members to specific tasks
-  **Real-Time Updates** — See changes instantly across all connected users
-  **Activity History** — Full audit log of all board actions
-  **Search** — Search tasks within a board by title/description
-  **Pagination** — Paginated boards, activities, and search results
-  **Priority System** — 4-level priority: Low, Medium, High, Urgent
-  **Due Dates** — Set deadlines with overdue/upcoming indicators
-  **Labels** — Custom comma-separated labels on tasks
-  **Task Completion** — Mark tasks as complete/incomplete

### Design
-  **Black & White Theme** — Classic monochrome design system
-  **Norway Font** — Custom typeface throughout the application
-  **Responsive Layout** — Works on desktop browsers
-  **Brutalist UI Elements** — Bold borders, offset shadows, strong typography

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## 🛠 Tech Stack

### Frontend
| Technology          | Purpose                          |
|---------------------|----------------------------------|
| React 18            | UI Framework (SPA)               |
| Redux Toolkit       | State Management                 |
| React Router v6     | Client-side Routing              |
| @hello-pangea/dnd   | Drag and Drop                    |
| Socket.IO Client    | Real-time Communication          |
| Axios               | HTTP Client                      |
| React Icons         | Icon Library                     |
| CSS Custom Props    | Styling (zero runtime cost)      |
| Norway Typeface     | Custom Font                      |

### Backend
| Technology          | Purpose                          |
|---------------------|----------------------------------|
| Node.js             | Runtime Environment              |
| Express.js          | HTTP Framework                   |
| PostgreSQL          | Relational Database              |
| Sequelize           | ORM                              |
| Socket.IO           | WebSocket Server                 |
| JWT                 | Authentication                   |
| bcryptjs            | Password Hashing                 |
| Joi                 | Request Validation               |
| Helmet              | Security Headers                 |
| Express Rate Limit  | API Rate Limiting                |
| Jest + Supertest    | Testing                          |

### Infrastructure
| Technology          | Purpose                          |
|---------------------|----------------------------------|
| Docker              | Containerization                 |
| Docker Compose      | Multi-container Orchestration    |
| Nginx               | Frontend Static Server           |
| Redis (Optional)    | Caching & Socket.IO Adapter      |

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━


### Database Indexes

| Table          | Index                          | Type     | Purpose              |
|----------------|-------------------------------|----------|----------------------|
| users          | email                         | UNIQUE   | Login lookup         |
| boards         | owner_id                      | BTREE    | User's boards        |
| boards         | is_archived                   | BTREE    | Filter active boards |
| board_members  | (board_id, user_id)          | UNIQUE   | Prevent duplicates   |
| board_members  | user_id                       | BTREE    | User's memberships   |
| lists          | board_id                      | BTREE    | Board's lists        |
| lists          | (board_id, position)         | BTREE    | Ordered retrieval    |
| tasks          | list_id                       | BTREE    | List's tasks         |
| tasks          | board_id                      | BTREE    | Board's tasks        |
| tasks          | assignee_id                   | BTREE    | User's assignments   |
| tasks          | (list_id, position)          | BTREE    | Ordered retrieval    |
| tasks          | title (trigram)               | GIN      | Full-text search     |
| activities     | board_id                      | BTREE    | Board's activity     |
| activities     | (board_id, created_at)       | BTREE    | Paginated activity   |

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## 📡 API Documentation

### Base URL
Development: http://localhost:5000/api
Production: https://your-domain.com/api


### Authentication
All protected endpoints require:
Header: Authorization: Bearer <jwt_token>


### Response Format
```json
{
  "success": true,
  "message": "Description of result",
  "data": { ... },
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3,
    "hasMore": true
  }
}
```

###Error Response Format
```
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

### Real-Time Sync Strategy
## Connection Flow
1. User logs in → receives JWT token
2. Frontend creates Socket.IO connection with JWT in handshake
3. Server validates JWT in socket middleware
4. User navigates to board → client emits "join:board" with boardId
5. Server adds socket to board room: "board:{boardId}"
6. User leaves board → client emits "leave:board"

## Event Flow (Example: Creating a Task)
```
User A creates task
    │
    ├──► POST /api/tasks (REST API call)
    │        │
    │        ├──► Task saved to database
    │        ├──► Activity logged to database
    │        └──► SocketService.taskCreated(boardId, task)
    │                  │
    │                  └──► io.to("board:{id}").emit("task:created", task)
    │                              │
    │                              ├──► User B receives "task:created"
    │                              │        └──► dispatch(fetchBoardById(boardId))
    │                              │                 └──► UI re-renders with new task
    │                              │
    │                              └──► User C receives "task:created"
    │                                       └──► dispatch(fetchBoardById(boardId))
    │
    └──► Response returned to User A
              └──► Redux store updated → UI re-renders
```
## Socket Authentication
```
// Client
const socket = io(SOCKET_URL, {
  auth: { token: jwtToken },
  transports: ['websocket', 'polling']
});

// Server middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  const decoded = jwt.verify(token, JWT_SECRET);
  socket.userId = decoded.id;
  next();
});
```

### Setup Instructions
## Prerequisites
1. Node.js 18+ → https://nodejs.org/
2. PostgreSQL 14+ → https://www.postgresql.org/download/
3. npm (comes with Node.js)
4. Git → https://git-scm.com/

## Step 1: Clone Repository
```
git clone https://github.com/YOUR_USERNAME/task-collab-platform.git
cd task-collab-platform
```
## Step 2: Create Database
```
psql -U postgres
CREATE DATABASE task_collab;
\q
```

## Step 3: Setup Backend
```
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your PostgreSQL password
# DB_PASSWORD=your_actual_password

# Seed database (creates tables + demo data)
npm run seed

# Start backend server
npm run dev
```
## Step 4: Setup Frontend
Open a new terminal:
```
cd frontend

# Install dependencies
npm install

# Start frontend
npm start
```

## Step 5: Open Application
```
Browser: http://localhost:3000

Login: john@example.com / password123
```

## Quick Deploy Steps
# 1. Push to GitHub
```
git add .
git commit -m "Deploy"
git push origin main
```
# 2. Database → Neon.tech
- Create project → Copy connection string

# 3. Backend → Render.com
- New Web Service → Connect repo
- Root: backend
- Build: npm install
- Start: node seeders/seed.js && node server.js
- Env: DATABASE_URL, JWT_SECRET, CORS_ORIGIN

# 4. Frontend → Vercel.com
- Import repo
- Root: frontend
- Env: REACT_APP_API_URL, REACT_APP_SOCKET_URL

### Scalability Considerations

## Horizontal Scaling Path 
```
Current (Single Server):
  [Client] ←→ [Express + Socket.IO] ←→ [PostgreSQL]

Scaled (Multi-Server):
  [Client] ←→ [Load Balancer (Nginx)]
                    │
              ┌─────┼─────┐
              ▼     ▼     ▼
          [Server1][Server2][Server3]  ← Express + Socket.IO
              │     │     │
              └─────┼─────┘
                    ▼
              [Redis Pub/Sub]  ← Socket.IO Adapter
                    │
                    ▼
              [PostgreSQL]  ← Read Replicas possible

```
### Complete Project Structure
```task-collab-platform/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js        # PostgreSQL + Sequelize config
│   │   │   ├── redis.js           # Optional Redis client
│   │   │   └── socket.js          # Socket.IO server setup
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── boardController.js
│   │   │   ├── listController.js
│   │   │   ├── taskController.js
│   │   │   ├── activityController.js
│   │   │   └── searchController.js
│   │   ├── middleware/
│   │   │   ├── auth.js             # JWT authentication
│   │   │   ├── errorHandler.js     # Global error handler
│   │   │   ├── validate.js         # Joi validation
│   │   │   └── rateLimiter.js      # Rate limiting
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Board.js
│   │   │   ├── BoardMember.js
│   │   │   ├── List.js
│   │   │   ├── Task.js
│   │   │   ├── Activity.js
│   │   │   └── index.js            # Associations
│   │   ├── routes/
│   │   │   ├── index.js
│   │   │   ├── auth.js
│   │   │   ├── boards.js
│   │   │   ├── lists.js
│   │   │   ├── tasks.js
│   │   │   ├── activities.js
│   │   │   └── search.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── boardService.js
│   │   │   ├── listService.js
│   │   │   ├── taskService.js
│   │   │   ├── activityService.js
│   │   │   └── socketService.js
│   │   ├── validators/
│   │   │   ├── authValidator.js
│   │   │   ├── boardValidator.js
│   │   │   ├── listValidator.js
│   │   │   └── taskValidator.js
│   │   ├── utils/
│   │   │   ├── ApiError.js
│   │   │   ├── ApiResponse.js
│   │   │   └── helpers.js
│   │   └── app.js
│   ├── migrations/
│   │   └── 001_initial.js
│   ├── seeders/
│   │   └── seed.js
│   ├── tests/
│   │   ├── setup.js
│   │   ├── auth.test.js
│   │   ├── board.test.js
│   │   └── task.test.js
│   ├── .env
│   ├── .env.example
│   ├── jest.config.js
│   ├── package.json
│   ├── Dockerfile
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   ├── axiosInstance.js
│   │   │   ├── authApi.js
│   │   │   ├── boardApi.js
│   │   │   ├── listApi.js
│   │   │   ├── taskApi.js
│   │   │   ├── activityApi.js
│   │   │   └── searchApi.js
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Loading.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── ConfirmDialog.jsx
│   │   │   │   ├── Avatar.jsx
│   │   │   │   ├── SearchBar.jsx
│   │   │   │   ├── Pagination.jsx
│   │   │   │   └── Toast.jsx
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.jsx
│   │   │   │   ├── SignupForm.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── board/
│   │   │   │   ├── BoardCard.jsx
│   │   │   │   ├── BoardList.jsx
│   │   │   │   ├── BoardView.jsx
│   │   │   │   ├── BoardHeader.jsx
│   │   │   │   ├── BoardMembers.jsx
│   │   │   │   └── CreateBoardModal.jsx
│   │   │   ├── list/
│   │   │   │   ├── ListColumn.jsx
│   │   │   │   ├── CreateListForm.jsx
│   │   │   │   └── ListHeader.jsx
│   │   │   ├── task/
│   │   │   │   ├── TaskCard.jsx
│   │   │   │   ├── TaskDetail.jsx
│   │   │   │   ├── CreateTaskForm.jsx
│   │   │   │   ├── TaskAssignee.jsx
│   │   │   │   └── TaskPriorityBadge.jsx
│   │   │   ├── activity/
│   │   │   │   ├── ActivityFeed.jsx
│   │   │   │   └── ActivityItem.jsx
│   │   │   └── layout/
│   │   │       ├── Header.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── Layout.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── SocketContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useSocket.js
│   │   │   ├── useBoard.js
│   │   │   ├── useTasks.js
│   │   │   └── useDragAndDrop.js
│   │   ├── store/
│   │   │   ├── store.js
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.js
│   │   │   │   ├── boardSlice.js
│   │   │   │   ├── listSlice.js
│   │   │   │   ├── taskSlice.js
│   │   │   │   └── activitySlice.js
│   │   │   └── middleware/
│   │   │       └── socketMiddleware.js
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── BoardPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── styles/
│   │   │   ├── fonts/
│   │   │   │   └── Norway-Regular.ttf
│   │   │   ├── variables.css
│   │   │   ├── globals.css
│   │   │   ├── auth.css
│   │   │   ├── board.css
│   │   │   ├── list.css
│   │   │   ├── task.css
│   │   │   ├── common.css
│   │   │   └── layout.css
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── helpers.js
│   │   │   └── validators.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

### Author
Built as a full-stack demonstration project showcasing:

- Real-time WebSocket communication
- RESTful API design
- Drag-and-drop UI interactions
- JWT authentication flow
- PostgreSQL database modeling
- Redux state management
- Responsive monochrome design system
