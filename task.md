# Backend Development Tasks & Specification

This document outlines the backend requirements for the BuildStax application, based on the frontend architecture. The goal is to build a robust Node.js/Express backend with MongoDB.

## 1. Authentication & Users
**Purpose**: Manages user access, roles (Admin/Client), and profiles.

### Schema: `User`
- `name`: String
- `email`: String (Unique)
- `role`: Enum ['admin', 'client']
- `avatar`: String (URL)
- `otp`: String (for login)
- `otpExpires`: Date

### API Endpoints
- `POST /api/auth/send-otp`: Send login OTP.
- `POST /api/auth/verify-otp`: Verify OTP and issue JWT.
- `GET /api/auth/me`: Get current user profile.
- `PUT /api/users/profile`: Update profile details.

---

## 2. Projects Management
**Purpose**: Core entity linking clients to their construction/design projects.

### Schema: `Project`
- `title`: String
- `description`: String
- `clientId`: ObjectId (User)
- `status`: Enum ['Active', 'In Progress', 'Completed', 'Delayed']
- `progress`: Number (0-100)
- `startDate`: Date
- `dueDate`: Date
- `nextStep`: String (Short text for dashboard card)

### API Endpoints
- `GET /api/projects`: List all projects (Admin sees all, Client sees theirs).
- `GET /api/projects/:id`: Get project details.
- `POST /api/projects`: Create new project.
- `PUT /api/projects/:id`: Update project.
- `DELETE /api/projects/:id`: Delete project.

---

## 3. Milestones & Deliverables
**Purpose**: Tracks progress within a project.

### Schema: `Milestone`
- `projectId`: ObjectId (Project)
- `title`: String
- `status`: Enum ['Pending', 'In Progress', 'Completed']
- `dueDate`: Date
- `approvalDate`: Date
- `deliverables`: Array of Objects
    - `name`: String
    - `status`: Enum ['Pending', 'In Progress', 'Done']
    - `link`: String (URL)

### API Endpoints
- `GET /api/projects/:projectId/milestones`: Get milestones for a project.
- `POST /api/milestones`: Add a milestone.
- `PUT /api/milestones/:id`: Update milestone status/deliverables.

---

## 4. Documents Center
**Purpose**: Central repository for project files (PDFs, Designs, Contracts).

### Schema: `Document`
- `projectId`: ObjectId (Project)
- `uploaderId`: ObjectId (User)
- `title`: String
- `type`: Enum ['PDF', 'Figma', 'Image', 'Contract']
- `fileUrl`: String
- `fileSize`: String
- `version`: String (e.g., "v1.0")

### API Endpoints
- `GET /api/projects/:projectId/documents`: List documents.
- `POST /api/documents/upload`: Upload file (Multer/S3) and create record.
- `DELETE /api/documents/:id`: Remove document.

---

## 5. Communications (Chat)
**Purpose**: Real-time or persistent, project-contextual messaging.

### Schema: `Message`
- `projectId`: ObjectId (Project)
- `senderId`: ObjectId (User)
- `content`: String
- `timestamp`: Date

### API Endpoints
- `GET /api/projects/:projectId/messages`: Get chat history.
- `POST /api/messages`: Send a message.

---

## 6. Notifications
**Purpose**: System updates for users.

### Schema: `Notification`
- `userId`: ObjectId (User)
- `type`: Enum ['success', 'payment', 'message', 'document']
- `title`: String
- `description`: String
- `isUnread`: Boolean

### API Endpoints
- `GET /api/notifications`: List user notifications.
- `PUT /api/notifications/:id/read`: Mark as read.

---

## 7. Blog Module
**Purpose**: Manage news, articles, and company updates.

### Schema: `Blog`
- `title`: String
- `slug`: String (Unique)
- `content`: String
- `excerpt`: String
- `coverImage`: String (URL)
- `author`: String
- `tags`: Array of Strings
- `isPublished`: Boolean
- `publishedAt`: Date

### API Endpoints
- `GET /api/blogs`: Public list of published blogs.
- `GET /api/blogs/:slug`: Public details of a blog.
- `POST /api/blogs`: Create new blog (Admin).
- `PUT /api/blogs/:id`: Update blog (Admin).
- `DELETE /api/blogs/:id`: Delete blog (Admin).

---

## 7. Development Checklist

- [ ] **Setup**: Initialize project structure, DB config, and basics. (Done)
- [/] **Auth**: Complete user profile & updates APIs. (Done)
- [ ] **Project Module**: Create Project model, controller, and routes.
- [ ] **Milestone Module**: Create Milestone model and endpoints.
- [ ] **Document Module**: Implement file upload logic (Local or Cloud).
- [ ] **Communication**: Implement basic chat message storage.
- [ ] **Notifications**: Implement notification creation triggers and fetching.
- [x] **Inquiry System**: Implement Contact Form, Backend API, Email Notification, and Admin Dashboard.
- [x] **Blog Module**: Create Blog model, CRUD APIs, Admin UI, and Landing Page section.
- [ ] **Seed Script**: Create a seeding script to populate DB with dummy data for frontend testing.
