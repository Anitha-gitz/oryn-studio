# ORYN STUDIO — REST API Documentation

Base URL (local development): `http://localhost:5000/api`  
Frontend configuration: `VITE_API_URL` in `client/.env` (defaults to `http://localhost:5000/api`).

Protected endpoints require the header:
```http
Authorization: Bearer <jwt_token>
```

---

## 1. Health Check

### `GET /api/health`
Returns API status and MongoDB connectivity.

**Response `200 OK`:**
```json
{
  "status": "ok",
  "service": "ORYN Studio API",
  "timestamp": "2026-12-25T05:30:00.000Z",
  "dbConnected": true
}
```

---

## 2. Authentication (`/api/auth`)

Requires MongoDB (`503` if disconnected).

### `POST /api/auth/register`
Creates a new user account and returns a JWT token.

**Request Body:**
```json
{
  "name": "Designer Name",
  "email": "designer@example.com",
  "password": "minimum-6-characters"
}
```
**Response `201 Created`:**
```json
{
  "token": "<jwt>",
  "user": {
    "id": "...",
    "name": "Designer Name",
    "email": "designer@example.com",
    "role": "designer",
    "avatarUrl": "",
    "createdAt": "..."
  }
}
```

### `POST /api/auth/login`
Authenticates an existing user.

**Request Body:**
```json
{
  "email": "designer@example.com",
  "password": "your-password"
}
```
**Response `200 OK`:** Same `{ token, user }` shape as register.

### `GET /api/auth/me` *(Protected)*
Returns the currently authenticated user profile.

**Response `200 OK`:** `{ "user": { ... } }`

---

## 3. Projects (`/api/projects`)

Requires MongoDB. All routes except `/shared/:token` require JWT auth and are scoped to `req.user._id`.

### `GET /api/projects` *(Protected)*
Lists all projects owned by the signed-in user, sorted by `updatedAt` descending.  
**Response `200 OK`:** `{ "projects": [ ... ] }`

### `POST /api/projects` *(Protected)*
Creates a new design project and its paired `ProjectSettings` document.

**Request Body:**
```json
{
  "name": "Modern Living Suite",
  "description": "",
  "rooms": [],
  "customWalls": [],
  "annotations": [],
  "settings": {}
}
```
**Response `201 Created`:** `{ "project": { ... } }`

### `GET /api/projects/:id` *(Protected)*
Retrieves a single project by ID.  
**Response `200 OK`:** `{ "project": { ... } }`

### `PUT /api/projects/:id` *(Protected)*
Updates any subset of `name`, `description`, `rooms`, `customWalls`, `annotations`, `settings`, `thumbnailUrl`. Also syncs `ProjectSettings` when `settings` is included.  
**Response `200 OK`:** `{ "project": { ... } }`

### `DELETE /api/projects/:id` *(Protected)*
Deletes the project and its associated `ProjectSettings`.  
**Response `200 OK`:** `{ "deleted": true, "id": "..." }`

### `POST /api/projects/:id/duplicate` *(Protected)*
Creates a copy named `<original> (Copy)`.  
**Response `201 Created`:** `{ "project": { ... } }`

### `POST /api/projects/:id/share` *(Protected)*
Enables or disables read-only sharing and generates a random `shareToken`.

**Request Body:** `{ "isShared": true }`  
**Response `200 OK`:**
```json
{
  "isShared": true,
  "shareToken": "a1b2c3d4...",
  "sharePath": "/design-studio?share=a1b2c3d4..."
}
```

### `GET /api/projects/shared/:token` *(Public)*
Retrieves a shared project without exposing `ownerId`.  
**Response `200 OK`:** `{ "project": { ... } }`

---

## 4. Assets (`/api/assets`)

### `POST /api/assets/upload/:folder`
Uploads a file (`multipart/form-data`, field name: `file`).  
Allowed folders: `models`, `textures`, `renders`.  
Allowed extensions: `.glb`, `.gltf`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.json` (max 25 MB).

**Response `201 Created`:**
```json
{
  "filename": "1735100000-chair.glb",
  "originalName": "chair.glb",
  "size": 124800,
  "folder": "models",
  "url": "http://localhost:5000/uploads/models/1735100000-chair.glb"
}
```

### `GET /api/assets/furniture`
Returns custom furniture records from MongoDB (`[]` if DB is offline).

### `GET /api/assets/materials`
Returns custom material records from MongoDB (`[]` if DB is offline).
