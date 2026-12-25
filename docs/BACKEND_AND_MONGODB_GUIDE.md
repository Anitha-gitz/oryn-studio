# ORYN STUDIO — Backend & MongoDB Guide

A beginner-friendly walkthrough of the actual Node.js, Express.js, and MongoDB/Mongoose backend inside `server/`.

## 1. Directory Structure

```text
server/
├── .env.example                 # Template environment variables
├── package.json                 # Backend dependencies & scripts
└── src/
    ├── server.js                # Express app setup, CORS, static uploads, routes
    ├── config/
    │   ├── env.js               # Loads dotenv variables with safe dev defaults
    │   └── db.js                # MongoDB connection & live status helper
    ├── middleware/
    │   ├── auth.js              # requireDatabase & requireAuth (JWT verification)
    │   ├── upload.js            # Multer disk storage for models/textures/renders
    │   └── errorHandler.js      # 404 & global JSON error handler
    ├── models/
    │   ├── User.js              # Accounts (passwordHash, role)
    │   ├── DesignProject.js     # Complete saved interior design projects
    │   ├── Room.js              # Embedded roomSubSchema + standalone Room model
    │   ├── Furniture.js         # Custom catalog furniture metadata
    │   ├── Material.js          # Custom PBR material metadata
    │   └── ProjectSettings.js   # Units, grid, lighting, layers per project
    ├── controllers/
    │   ├── authController.js    # register, login, getMe
    │   ├── projectController.js # CRUD, duplicate, share, shared view
    │   └── assetController.js   # File uploads & custom library lists
    ├── routes/
    │   ├── authRoutes.js        # /api/auth/*
    │   ├── projectRoutes.js     # /api/projects/*
    │   └── assetRoutes.js       # /api/assets/*
    └── services/
        └── storageService.js    # Public URL builder (swap for S3/R2 later)
```

## 2. Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | HTTP port Express listens on |
| `NODE_ENV` | `development` | Environment mode |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/oryn-studio` | Local or MongoDB Atlas connection string |
| `JWT_SECRET` | *(dev fallback)* | Signing key for JWT tokens — **change in production** |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Comma-separated allowed CORS origins |
| `UPLOAD_DIR` | `uploads` | Local folder for uploaded GLB/GLTF/textures/renders |

Never commit `.env` or production secrets to Git.

## 3. MongoDB Connection & Standby Mode

In `server/src/config/db.js`, `connectDatabase()` attempts to connect to `MONGODB_URI` with a 4-second `serverSelectionTimeoutMS`.

- **When MongoDB is running:** `dbConnected` is `true` and all auth/project routes read and write directly to MongoDB.
- **When MongoDB is offline:** The server logs a warning and starts in **API standby mode** instead of crashing. Protected DB routes pass through `requireDatabase` middleware and return `503 Database unavailable` with a clear message.

## 4. Mongoose Collections & Schemas

1. **`users`** (`User.js`): `name`, `email` (unique, lowercase), `passwordHash` (bcryptjs), `role` (`designer` | `client` | `admin`), `avatarUrl`. `toSafeJSON()` strips `passwordHash` before returning to clients.
2. **`designprojects`** (`DesignProject.js`): `ownerId`, `name`, `description`, `shareToken`, `isShared`, `rooms[]` (using `roomSubSchema`), `customWalls[]`, `annotations[]`, `settings`, `thumbnailUrl`, `lastSavedAt`.
3. **`projectsettings`** (`ProjectSettings.js`): Separate settings document keyed by `projectId` (`unit`, `gridSize`, `snapToGrid`, `showGrid`, `showDimensions`, `showCeiling`, `lightingPreset`, `ambientIntensity`, `directionalIntensity`, `sunColor`, `pointLights`, `layers`).
4. **`rooms`** (`Room.js`): Exports `roomSubSchema` (embedded inside `DesignProject`) and the standalone `Room` model. Each room stores `id`, `name`, `x`, `y`, `width`, `length`, `ceilingHeight`, wall/floor/ceiling finishes, `doors[]`, `windows[]`, and `furniture[]`.
5. **`furnitures`** (`Furniture.js`): Custom uploaded furniture metadata (`assetKey`, `name`, `category`, `width`, `depth`, `height`, `modelUrl`, `isCustom`).
6. **`materials`** (`Material.js`): Custom PBR material presets (`slug`, `name`, `category`, `color`, `roughness`, `metalness`, `textureUrl`, `textureScale`, `textureRotation`).

## 5. Authentication & JWT Flow

1. User submits registration or login form in `AuthModal.tsx`.
2. `authController.js` validates input with `zod`, hashes passwords with `bcryptjs` (salt rounds: `10`), and signs a JWT containing `{ sub: userId }`.
3. Frontend stores the token in `localStorage` under `oryn_auth_token` via `client/src/design-studio/services/api.ts`.
4. Every protected request includes `Authorization: Bearer <token>`.
5. `requireAuth` verifies the JWT, loads the user from MongoDB, and attaches `req.user`.

## 6. How Projects Are Saved & Retrieved

- **Drafts (always active):** Zustand persists the current workspace to `localStorage` (`oryn-design-studio-project-v2`) automatically.
- **Cloud Save (when signed in):** Clicking **Save** (or pressing `Ctrl+S`) calls `api.createProject(...)` (`POST /api/projects`) or `api.updateProject(id, ...)` (`PUT /api/projects/:id`), sending `{ name, rooms, customWalls, annotations, settings }`.
- **Reopen:** Opening `/design-studio/projects` fetches `GET /api/projects` and loads the selected project back into Zustand with `loadProjectData(...)`.

## 7. Verifying Database Connectivity

1. Start the server:
   ```bash
   cd server
   npm run dev
   ```
2. Check the health endpoint:
   ```bash
   curl http://localhost:5000/api/health
   ```
   Expected response when MongoDB is connected:
   ```json
   {
     "status": "ok",
     "service": "ORYN Studio API",
     "timestamp": "...",
     "dbConnected": true
   }
   ```
   If `"dbConnected": false`, verify your local MongoDB service is running or update `MONGODB_URI` in `server/.env` with a MongoDB Atlas connection string.
