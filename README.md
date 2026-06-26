# BuildStax - Client Project Management Platform

A full-stack client management platform for agencies and freelancers to manage projects, research work, invoices, and client communication with real-time chat.

---

## 🏗️ Project Structure

```
BuildStax/
├── backend/                 # Express.js + MongoDB API
│   ├── controllers/         # 15 route controllers
│   ├── models/              # 14 MongoDB models
│   ├── routes/              # 16 API route groups
│   ├── middleware/          # Auth & admin middleware
│   ├── utils/               # Scheduler, mailer utilities
│   └── uploads/             # File storage (S3 integration)
│
├── buildstax-frontend/      # Next.js 16 + TypeScript
│   ├── app/                 # App router pages
│   │   ├── admin/           # Admin dashboard (14 modules)
│   │   ├── dashboard/       # Client dashboard (7 sections)
│   │   ├── blog/            # Public blog listing
│   │   └── blogs/[slug]/    # Individual blog posts
│   ├── components/          # UI components
│   │   ├── sections/        # 13 landing page sections
│   │   ├── admin/           # 12 admin dialog components
│   │   ├── dashboard/       # 13 dashboard components
│   │   └── ui/              # 51 Radix UI primitives
│   └── services/            # 9 API service modules
```

---

## 🔧 Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Express.js 5** | REST API framework |
| **MongoDB + Mongoose** | Database & ODM |
| **Socket.io** | Real-time chat |
| **JWT** | Authentication |
| **AWS S3** | File uploads (multer-s3) |
| **PDFKit** | Invoice PDF generation |
| **Nodemailer** | Email notifications |
| **node-cron** | Meeting reminder scheduler |

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework (App Router) |
| **TypeScript** | Type safety |
| **TailwindCSS 4** | Styling |
| **Radix UI** | 25+ accessible UI primitives |
| **Framer Motion + GSAP** | Animations |
| **Socket.io-client** | Real-time chat |
| **React Query** | Server state management |
| **React Hook Form + Zod** | Form validation |

---

## 🔐 Authentication System

### OTP-Based Email Authentication
BuildStax uses passwordless OTP authentication for security and simplicity.

**Flow:**
1. User enters email → Server sends 6-digit OTP via email
2. User enters OTP → Server validates and issues JWT
3. JWT stored in cookie for subsequent requests

### API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/send-otp` | Send OTP to email | Public |
| `POST` | `/api/auth/verify-otp` | Verify OTP, return JWT | Public |
| `GET` | `/api/auth/me` | Get current user | Protected |

### User Roles
- **`client`** - Can view their projects, documents, payments, and chat
- **`admin`** - Full access to all features + management capabilities

---

## 📊 Data Models

### User Model
```javascript
{
  name: String,
  email: String (unique, required),
  role: ['client', 'admin'],
  company: String,
  phone: String,
  status: ['Active', 'Inactive', 'Completed'],
  avatar: String (URL),
  otp: String,
  otpExpires: Date,
  bankDetails: {
    accountName, accountNumber, bankName, ifscCode, branchName
  }
}
```

### Project Model
```javascript
{
  name: String (required),
  type: ['Development', 'Research', 'Design', 'Consulting'],
  client: ObjectId → User,
  status: ['In Progress', 'In Review', 'Delivered', 'On Hold', 'Completed'],
  progress: Number (0-100),
  nextStep: String,
  manager: String,
  deadline: Date,
  budget: Number,
  technologies: [String],
  description: String,
  implementationPlan: String (Markdown),
  meetings: [{
    topic, date, time, link, status, notes,
    reminderSent24h, reminderSent1h
  }],
  documents: [{
    name, url, type, size, uploadedBy, uploadedAt
  }]
}
```

### Invoice Model
```javascript
{
  client: ObjectId → User,
  project: ObjectId → Project,
  invoiceNumber: String (unique),
  amount: Number,
  paidAmount: Number,
  subtotal: Number,
  taxRate: Number,
  taxAmount: Number,
  status: ['Paid', 'Pending', 'Overdue'],
  dueDate: Date,
  issuedDate: Date,
  items: [{ description, amount }]
}
```

### Payment Model
```javascript
{
  invoice: ObjectId → Invoice,
  client: ObjectId → User,
  amount: Number,
  method: ['Stripe', 'PayPal', 'Bank Transfer', 'Cash', 'UPI'],
  transactionId: String,
  status: ['Pending', 'Verified', 'Rejected'],
  proof: String (URL),
  notes: String
}
```

### Research Model
```javascript
{
  title: String,
  client: ObjectId → User,
  project: ObjectId → Project (optional),
  status: ['In Review', 'On Hold', 'In Progress', 'Completed'],
  deadline: Date,
  plagiarismScore: Number,
  progress: Number (0-100),
  stages: [{ name, status: ['pending', 'current', 'completed'] }],
  documents: [{ name, url, type, uploadedAt }]
}
```

### Task Model
```javascript
{
  project: ObjectId → Project,
  milestone: ObjectId → Task (for subtasks),
  name: String,
  isMilestone: Boolean,
  status: ['Pending', 'In Progress', 'Completed'],
  dueDate: Date,
  assignee: String,
  assigneeInitials: String
}
```

### Chat & Message Models
```javascript
// Chat
{
  chatName: String,
  isGroupChat: Boolean,
  users: [ObjectId → User],
  latestMessage: ObjectId → Message,
  groupAdmin: ObjectId → User
}

// Message
{
  sender: ObjectId → User,
  content: String,
  chat: ObjectId → Chat,
  project: ObjectId → Project,
  readBy: [ObjectId → User],
  attachments: [{ type: ['image', 'video', 'file'], url, name }],
  isDeleted: Boolean,
  isEdited: Boolean
}
```

### Supporting Models
| Model | Key Fields |
|-------|------------|
| **Blog** | title, slug, content, excerpt, coverImage, author, tags, isPublished |
| **Notification** | user, message, type, isRead, relatedId |
| **Inquiry** | name, email, projectType, description, status |
| **Testimonial** | name, role, company, content, rating, image, isPublished |
| **Newsletter** | email |
| **ActivityLog** | user, action, entity, entityId, details, ipAddress |

---

## 🛠️ API Reference

### Projects API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/projects` | Get all projects (filtered by role) | Protected |
| `POST` | `/api/projects` | Create new project | Protected |
| `GET` | `/api/projects/:id` | Get project by ID | Protected |
| `PUT` | `/api/projects/:id` | Update project | Protected |
| `DELETE` | `/api/projects/:id` | Delete project | Admin |
| `POST` | `/api/projects/:id/meetings` | Add meeting | Protected |
| `PUT` | `/api/projects/:id/meetings/:meetingId` | Update meeting | Protected |
| `DELETE` | `/api/projects/:id/meetings/:meetingId` | Delete meeting | Protected |
| `POST` | `/api/projects/:id/documents` | Add document | Protected |
| `DELETE` | `/api/projects/:id/documents/:documentId` | Delete document | Protected |

### Billing API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/billing/invoices` | Get all invoices | Admin |
| `POST` | `/api/billing/invoices` | Create invoice | Admin |
| `GET` | `/api/billing/invoices/:id/download` | Download invoice PDF | Protected |
| `GET` | `/api/billing/my-invoices` | Get client's invoices | Protected |
| `POST` | `/api/billing/payments` | Record payment (admin) | Admin |
| `GET` | `/api/billing/payments` | Get all payments | Admin |
| `GET` | `/api/billing/my-payments` | Get client's payments | Protected |
| `POST` | `/api/billing/pay` | Submit payment with proof | Protected |
| `PUT` | `/api/billing/payments/:id/verify` | Verify/reject payment | Admin |
| `GET` | `/api/billing/stats` | Get billing statistics | Admin |

### Chat API (Real-time)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/chat` | Access or create chat | Protected |
| `GET` | `/api/chat` | Get all user chats | Protected |
| `POST` | `/api/chat/message` | Send message | Protected |
| `PUT` | `/api/chat/message/:messageId` | Edit message | Protected |
| `DELETE` | `/api/chat/message/:messageId` | Delete message | Protected |
| `GET` | `/api/chat/:chatId` | Get all messages in chat | Protected |

#### Socket.io Events
| Event | Direction | Description |
|-------|-----------|-------------|
| `setup` | Client → Server | Initialize user's socket room |
| `join chat` | Client → Server | Join a chat room |
| `new message` | Client → Server | Send new message |
| `message received` | Server → Client | Receive new message |
| `typing` | Both | Typing indicator |
| `stop typing` | Both | Stop typing indicator |

### Research API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/research` | Get all research projects | Admin |
| `POST` | `/api/research` | Create research project | Admin |
| `PUT` | `/api/research/:id` | Update research | Admin |
| `DELETE` | `/api/research/:id` | Delete research | Admin |
| `PUT` | `/api/research/:id/stage` | Update research stage | Admin |
| `POST` | `/api/research/:id/documents` | Add document | Admin |
| `DELETE` | `/api/research/:id/documents/:docId` | Delete document | Admin |
| `GET` | `/api/research/project/:projectId` | Get research by project | Protected |

### Tasks API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/tasks` | Create task/milestone | Admin |
| `GET` | `/api/tasks/project/:projectId` | Get project tasks | Protected |
| `PUT` | `/api/tasks/:id` | Update task | Admin |
| `DELETE` | `/api/tasks/:id` | Delete task | Admin |

### Clients API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/clients` | Get all clients | Admin |
| `POST` | `/api/clients` | Create client | Admin |
| `PUT` | `/api/clients/:id` | Update client | Admin |

### Users API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/users/profile` | Get user profile | Protected |
| `PUT` | `/api/users/profile` | Update profile | Protected |
| `PUT` | `/api/users/profile/bank-details` | Update bank details | Protected |
| `GET` | `/api/users/admins` | Get admin list | Protected |

### Blogs API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/blogs` | Get published blogs | Public |
| `GET` | `/api/blogs/:slug` | Get blog by slug | Public |
| `GET` | `/api/blogs/admin/all` | Get all blogs | Admin |
| `POST` | `/api/blogs` | Create blog | Admin |
| `PUT` | `/api/blogs/:id` | Update blog | Admin |
| `DELETE` | `/api/blogs/:id` | Delete blog | Admin |

### Inquiries API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/inquiries` | Submit inquiry | Public |
| `GET` | `/api/inquiries` | Get all inquiries | Admin |
| `PUT` | `/api/inquiries/:id/status` | Update status | Admin |
| `DELETE` | `/api/inquiries/:id` | Delete inquiry | Admin |

### Notifications API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/notifications` | Get user notifications | Protected |
| `PUT` | `/api/notifications/:id/read` | Mark as read | Protected |
| `PUT` | `/api/notifications/read-all` | Mark all as read | Protected |
| `POST` | `/api/notifications/broadcast` | Broadcast notification | Admin |
| `POST` | `/api/notifications/csv-campaign` | Send CSV email campaign | Admin |

### Testimonials API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/testimonials` | Get published testimonials | Public |
| `GET` | `/api/testimonials/admin/all` | Get all testimonials | Admin |
| `POST` | `/api/testimonials` | Create testimonial | Admin |
| `PUT` | `/api/testimonials/:id` | Update testimonial | Admin |
| `DELETE` | `/api/testimonials/:id` | Delete testimonial | Admin |

### Newsletter API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/newsletter/subscribe` | Subscribe email | Public |
| `GET` | `/api/newsletter` | Get subscribers | Admin |

### Upload API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/upload` | Upload file to S3 | None |

**Supported file types:** JPEG, PNG, PDF, DOC, DOCX, TXT, MP4, MKV, WEBM, ZIP, XLS, XLSX, CSV  
**Max file size:** 500MB

### Dashboard API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/dashboard/stats` | Get dashboard statistics | Protected |

### Activity Logs API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/activity` | Get activity logs | Admin |

---

## 🎨 Frontend Features

### Public Landing Page (13 Sections)
1. **HeroSection** - Main hero with CTA
2. **ServicesSection** - Service offerings
3. **ProcessSection** - How it works
4. **DashboardSection** - Feature showcase
5. **WhyUsSection** - Value propositions
6. **AudienceSection** - Target audience
7. **TrustSection** - Trust indicators
8. **TestimonialSection** - Client reviews (API-driven)
9. **FAQSection** - Frequently asked questions
10. **BlogSection** - Latest blog posts (API-driven)
11. **CTASection** - Call to action
12. **ContactSection** - Contact form (creates Inquiry)
13. **NewsletterSection** - Email subscription

### Admin Dashboard (14 Modules)

| Module | Path | Features |
|--------|------|----------|
| **Overview** | `/admin` | Stats, charts, quick actions |
| **Projects** | `/admin/projects` | CRUD, meetings, documents, progress tracking |
| **Clients** | `/admin/clients` | Client management, status updates |
| **Tasks** | `/admin/tasks` | Milestones & subtasks |
| **Research** | `/admin/research` | Research projects with stage tracking |
| **Invoices** | `/admin/invoices` | Create/manage invoices, PDF download |
| **Payments** | `/admin/payments` | Payment verification & history |
| **Messages** | `/admin/messages` | Real-time chat with clients |
| **Notifications** | `/admin/notifications` | Broadcast & manage notifications |
| **Blogs** | `/admin/blogs` | CMS for blog posts |
| **Testimonials** | `/admin/testimonials` | Testimonial management |
| **Inquiries** | `/admin/inquiries` | Lead management |
| **Documents** | `/admin/documents` | Document library |
| **Activity** | `/admin/activity` | System audit logs |
| **Bank Details** | `/admin/bank-details` | Configure payment info |

### Client Dashboard (7 Sections)

| Section | Path | Features |
|---------|------|----------|
| **Overview** | `/dashboard` | Project status, upcoming meetings, quick stats |
| **Projects** | `/dashboard/projects` | View projects, progress, milestones |
| **Milestones** | `/dashboard/milestones` | Task/milestone breakdown by project |
| **Documents** | `/dashboard/documents` | Download project documents |
| **Messages** | `/dashboard/messages` | Real-time chat with admins |
| **Payments** | `/dashboard/payments` | Invoice list, submit payments |
| **Profile** | `/dashboard/profile` | Update profile & bank details |
| **Notifications** | `/dashboard/notifications` | View notifications |

### Admin Components (Dialogs)
- **ProjectDialog** - Create/edit projects with full form
- **ClientDialog** - Manage client profiles
- **InvoiceDialog** - Multi-item invoice creation with tax
- **MeetingDialog** - Schedule meetings with reminders
- **TaskDialog** - Create tasks/milestones
- **MilestoneDialog** - Edit milestone details
- **BlogDialog** - Rich content blog editor
- **ResearchDialog** - Research project management
- **ResearchDocumentsDialog** - Upload research documents
- **ResearchStages** - Visual stage progress tracker

### Dashboard Components
- **ChatInterface** - Full-featured chat with attachments
- **ProjectCard** - Project summary card
- **MilestoneItem** - Expandable milestone with subtasks
- **DocumentCard/List** - Document display & download
- **StatCard** - Metric display card
- **NotificationItem** - Notification display
- **Sidebar/MobileSidebar** - Navigation components

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- AWS S3 bucket (for uploads)
- SMTP server (for emails)

### Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/buildstax
JWT_SECRET=your_jwt_secret

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=your_region
AWS_BUCKET_NAME=your_bucket_name

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email
EMAIL_PASS=your_app_password
```

Start the server:
```bash
npm run dev    # Development (nodemon)
npm start      # Production
```

### Frontend Setup

```bash
cd buildstax-frontend
npm install
```

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

Start development server:
```bash
npm run dev
```

---

## 📁 Key File Locations

| Purpose | Backend | Frontend |
|---------|---------|----------|
| Entry Point | `server.js` | `app/layout.tsx` |
| Auth Logic | `controllers/authController.js` | `components/LoginForm.tsx` |
| Project Logic | `controllers/projectController.js` | `services/projectService.ts` |
| Chat Logic | `controllers/chatController.js` | `services/chatService.ts` |
| Models | `models/*.js` | `types/index.ts` |
| Routes | `routes/*.js` | `app/` (file-based routing) |

---

## 🔒 Security Features

- **JWT Authentication** with HTTP-only cookie storage
- **Role-based access control** (admin/client)
- **OTP expiration** (configurable)
- **Protected routes** via middleware
- **File type validation** for uploads
- **CORS configuration** for cross-origin requests

---

## 📧 Automated Features

- **Meeting Reminders** - 24h and 1h before via email (node-cron scheduler)
- **Invoice PDF Generation** - PDFKit for downloadable invoices
- **Notification System** - In-app + email notifications
- **Activity Logging** - Audit trail for all actions

---

## 📱 Responsive Design

- **Mobile-first approach** with TailwindCSS
- **Adaptive navigation** (sidebar ↔ mobile drawer)
- **Touch-friendly** UI components
- **Progressive Web App** ready

---

## 🛡️ License

This project is proprietary software.

---

*Built with ❤️ using Next.js, Express, and MongoDB*
