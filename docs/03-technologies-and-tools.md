# Oryn Studio – Technologies and Tools

## 1. Project Technology Stack

Oryn Studio uses the MERN stack with additional frontend, UI, AI, and development tools.

### 1.1 Frontend Technologies

| Technology | Purpose |
|---|---|
| React.js | Building reusable UI components |
| TypeScript | Static typing and improved code quality |
| Vite | Frontend development server and build tool |
| Tailwind CSS | Responsive styling |
| shadcn/ui | Reusable UI components |
| React Router | Client-side navigation |
| Axios | HTTP requests to backend APIs |
| TanStack Query | Server-state and API data management |
| Framer Motion | UI animations and transitions |

### 1.2 Backend Technologies

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework and REST API development |
| TypeScript | Backend type safety |
| Zod | Request data validation |
| JWT | Authentication if required in future features |
| bcrypt | Password hashing if authentication is introduced |

### 1.3 Database and Storage

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modelling |
| Cloudinary | Interior project image storage and delivery |

### 1.4 AI Integration

| Technology | Purpose |
|---|---|
| Claude API | AI-powered customer chatbot |
| Express.js API endpoint | Secure communication between frontend and Claude API |

The Claude API key will be stored in backend environment variables and will never be exposed in frontend code.

### 1.5 Deployment

| Platform | Purpose |
|---|---|
| Vercel | Frontend deployment |
| Render | Backend deployment |
| MongoDB Atlas | Hosted database |

## 2. Development Tools

| Tool | Purpose |
|---|---|
| Visual Studio Code | Code editor |
| Claude Code | AI-assisted development |
| Git | Version control |
| GitHub | Source code hosting |
| GitHub Projects | Development planning and tracking |
| GitHub Issues | Feature and bug tracking |
| GitHub Pull Requests | Code review and merging |
| Postman | API testing |
| Chrome DevTools | Browser debugging |
| npm | Package management |

## 3. Architecture

The application follows a client-server architecture.

- React handles the user interface.
- Express provides backend REST APIs.
- MongoDB stores application data.
- Claude API powers the customer chatbot through the backend.
- Cloudinary handles project images.

## 4. Technology Selection Notes

The selected technologies support:

- Component-based frontend development.
- Type-safe application code.
- Responsive and reusable UI design.
- RESTful backend architecture.
- Structured database operations.
- Secure AI API integration.
- Maintainable development and deployment.

## 5. Implementation Status

This document represents the planned technology stack.

The actual technologies and versions used will be updated during development if implementation decisions change.