# EventEase

EventEase is a Next.js and PostgreSQL application for publishing events, managing RSVPs, and coordinating event teams. See [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for the role policy and delivery status.

## ✨ Features

### 🎯 Core Features
- **Event Management**: Create, edit, delete, and manage events with comprehensive details
- **RSVP System**: Collect guest registrations and review attendee records
- **Dashboard Analytics**: Event and RSVP counts for the current role's scope
- **Role-Based Access**: Owners manage their events; Staff manage all events/attendees; Admins can also delete events
- **Public Event Pages**: Shareable public pages for event registration
- **Attendee Management**: Export attendee data and manage RSVPs

Admin users can assign Staff or Admin roles from `/admin/users`. Event Owners manage RSVP statuses for their own events; Staff and Admin can manage RSVP statuses across all events. Confirming an RSVP respects event capacity.

### 🔐 Authentication & Security
- **Secure Authentication**: JWT-based authentication, email verification, invitations, and password reset
- **Protected Routes**: Role-based route protection
- **Password Encryption**: bcrypt password hashing
- **Session Management**: HttpOnly cookie sessions with server-side identity checks

### 🎨 User Experience
- **Responsive Design**: Mobile-first, fully responsive interface
- **Modern UI**: Built with Tailwind CSS and Radix UI components
- **Public Event Discovery**: Browse published public events without an account
- **Loading States**: Loading indicators for account and event actions
- **Error Handling**: Form and API error feedback

## 🏗️ Technology Stack

### Frontend
- **Framework**: [Next.js 13](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Radix UI](https://www.radix-ui.com/)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/)
- **Forms**: [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) validation
- **Icons**: [Lucide React](https://lucide.dev/)
- **Notifications**: [Sonner](https://sonner.emilkowal.ski/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/)
- **API**: Next.js API Routes
- **Database**: [PostgreSQL](https://www.postgresql.org/) with [Prisma ORM](https://www.prisma.io/)
- **Authentication**: [JSON Web Tokens (JWT)](https://jwt.io/)
- **Password Hashing**: [bcryptjs](https://www.npmjs.com/package/bcryptjs)

### Development Tools
- **Type Checking**: TypeScript
- **Linting**: ESLint with Next.js config
- **Database Studio**: Prisma Studio
- **Package Manager**: npm

## 🚀 Quick Start

### Prerequisites

Ensure you have the following installed:
- **Node.js** 20 or later
- **npm** or **yarn**
- **PostgreSQL** database

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/eventease.git
   cd eventease
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   
   Create a `.env` file in the root directory (Prisma CLI reads this file):
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/eventease"
   DIRECT_URL="postgresql://username:password@localhost:5432/eventease"
   
   # Use at least 32 random characters
   JWT_SECRET="replace-with-at-least-32-random-characters"
   
   # Account emails: use a verified sender domain in Resend
   RESEND_API_KEY="your-resend-api-key"
   EMAIL_FROM="EventEase <events@example.com>"
   APP_URL="http://localhost:3000"
   ```

4. **Database setup**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Apply versioned migrations
   npx prisma migrate deploy
   
   # (Optional) Open Prisma Studio to view your database
   npm run db:studio
   ```

5. **Seed the database (Optional)**
   
   To populate your database with sample data for testing:
   ```bash
   ALLOW_SAMPLE_SEED=true npx prisma db seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### 🔑 Testing Credentials

After running the database seed, you can use these test accounts to explore the application:

| Role | Email | Password | Description |
|------|-------|----------|-------------|
| **Admin** | `admin@eventease.com` | `password123` | Can manage all events and assign user roles |
| **Event Owner** | `john@example.com` | `password123` | Can create and manage own events |
| **Event Owner** | `jane@example.com` | `password123` | Can create and manage own events |
| **Staff** | `staff@eventease.com` | `password123` | Limited access, can assist with event management |

> **Note:** The seed script preserves existing records and adds missing sample accounts and upcoming events. Run it only in a non-production environment. Public signup creates unverified Event Owner accounts and sends a verification link. Admins invite Staff and Admin accounts from `/admin/users`.

## 📁 Project Structure

```
eventease/
├── app/                     # Next.js App Router
│   ├── api/                 # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── events/         # Event management endpoints
│   │   └── dashboard/      # Dashboard data endpoints
│   ├── auth/               # Authentication pages
│   ├── dashboard/          # Dashboard page
│   ├── events/             # Event management pages
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Landing page
├── components/             # Reusable components
│   ├── auth/              # Authentication components
│   ├── dashboard/         # Dashboard components
│   ├── events/            # Event-related components
│   ├── layout/            # Layout components
│   └── ui/                # UI primitives
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
│   ├── store/             # Redux store configuration
│   ├── utils.ts           # Utility functions
│   └── validations.ts     # Zod schemas
├── prisma/                # Database schema and migrations
│   └── schema.prisma      # Database schema
├── public/                # Static assets
└── types/                 # TypeScript type definitions
```

## 🔧 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push schema to database |
| `npm run db:studio` | Open Prisma Studio |

## 📊 Database Schema

The application uses a PostgreSQL database with the following main entities:

### User
- **Fields**: id, email, name, password hash, role, verification and session version, timestamps
- **Roles**: ADMIN, STAFF, EVENT_OWNER
- **Relations**: One-to-many with Events

### Event
- **Fields**: id, title, description, location, dates, IANA timezone, capacity, status, visibility
- **Status**: DRAFT, PUBLISHED, CANCELLED, COMPLETED
- **Relations**: Many-to-one with User, One-to-many with RSVP

### RSVP
- **Fields**: id, name, email, phone, message, status, timestamps
- **Status**: PENDING, CONFIRMED, DECLINED
- **Relations**: Many-to-one with Event

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - Clear session
- `POST /api/auth/request-verification` and `/api/auth/verify` - Verify email
- `POST /api/auth/request-reset` and `/api/auth/reset` - Reset password
- `POST /api/auth/invite` - Accept an invitation

### Events
- `GET /api/events` - List events (with filters)
- `POST /api/events` - Create new event
- `GET /api/events/[id]` - Get specific event
- `PUT /api/events/[id]` - Update event
- `DELETE /api/events/[id]` - Delete event
- `POST /api/events/[id]/rsvp` - RSVP to event
- `GET /api/events/[id]/attendees/export` - Export attendees

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

### Administration
- `GET /api/admin/users` - Paginated user list (Admin only)
- `PATCH /api/admin/users/[id]` - Change a user's role (Admin only)
- `POST /api/admin/invitations` - Invite an account with a chosen role (Admin only)
- `GET /api/admin/audit` - Recent role and invitation audit history (Admin only)
- `PATCH /api/events/[id]/rsvp/[rsvpId]` - Change an RSVP status (authorized event managers)

## 🎨 UI Components

EventEase uses a comprehensive set of UI components built with Radix UI:

- **Forms**: Input, Textarea, Select, Checkbox, Radio
- **Navigation**: Navbar, Breadcrumbs, Tabs
- **Feedback**: Toast notifications, Loading skeletons, Error states
- **Overlays**: Modal dialogs, Alert dialogs, Popovers
- **Data Display**: Cards, Tables, Statistics

## 🔐 Authentication Flow

1. **Registration**: Users register with email, name, and password, then verify their email through Resend
2. **Login**: Verified users receive a JWT in an HttpOnly session cookie
3. **Authorization**: Protected API routes check the JWT and reload the user's role from the database
4. **Role-based Access**: Owners manage their events; Staff manage all events but cannot delete; Admins manage/delete all events
5. **Session Persistence**: Session token is stored in an HttpOnly, SameSite cookie (Secure in production); logout clears it

## 🌟 Key Features Walkthrough

### Event Creation
1. Navigate to `/events/create` or use the create dialog on `/events`
2. Fill in event details (title, description, location, dates)
3. Set capacity, visibility, and status (new events default to Draft)
4. Submit to create event

### Event Management
1. View all events in `/events`
2. Filter by status and search by title
3. Owners edit/delete their events; Staff edit any event; Admins edit/delete any event
4. View event details and attendee counts

### RSVP Management
1. Public users can RSVP via event page
2. Event creators can view all RSVPs
3. Export attendee data as CSV
4. Manage RSVP status (confirm/decline)

### Dashboard Analytics
1. View total events, RSVPs, and performance metrics
2. See recent events and activity
3. Quick actions for common tasks
4. Role-scoped event and attendance totals

## 🚀 Deployment

### Environment Variables
Ensure these are set in your production environment:

```env
DATABASE_URL="your-production-database-url"
DIRECT_URL="your-direct-production-database-url"
JWT_SECRET="your-production-jwt-secret"
RESEND_API_KEY="your-resend-api-key"
EMAIL_FROM="EventEase <events@your-verified-domain.com>"
APP_URL="https://yourdomain.com"
```

### Build and Deploy

1. **Back up the database and apply migrations**
   ```bash
   npx prisma migrate deploy
   npx prisma migrate status
   ```

2. **Build the application**
   ```bash
   npm run build
   ```

3. **Deploy to your preferred platform**
   - **Vercel**: Connect your GitHub repo
   - **Netlify**: Build command: `npm run build`
   - **Railway**: Automatic deployment from GitHub
   - **Containers**: Provide a Dockerfile and runtime configuration for the target platform

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Add tests** (if applicable)
5. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
6. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Development Guidelines
- Follow TypeScript best practices
- Use meaningful commit messages
- Add JSDoc comments for complex functions
- Ensure responsive design compatibility
- Test on multiple browsers

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. **Check the documentation** above
2. **Search existing issues** on GitHub
3. **Create a new issue** with detailed information
4. **Contact the maintainers** at support@eventease.com

## 🏆 Acknowledgments

- [Next.js team](https://nextjs.org/) for the amazing framework
- [Prisma team](https://www.prisma.io/) for the excellent ORM
- [Radix UI team](https://www.radix-ui.com/) for accessible components
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- All contributors and the open-source community



**Version**: 0.1.0  
**Last Updated**: Dec 2026  
**Maintainer**: EventEase Team

