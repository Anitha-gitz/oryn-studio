# ORYN STUDIO — 2D & 3D Interior Design Platform

A full-stack luxury interior design website and interactive **2D + 3D architectural Design Studio** built with React, TypeScript, Konva, Three.js / React Three Fiber, Zustand, Node.js, Express, and MongoDB.

## Architecture

- **`client/`**: React 19 + Vite + TypeScript + Tailwind CSS v4 + React Router + Zustand
  - Marketing site at `/` (preserving the ORYN Studio palette: deep maroon `#860239`, powder blue `#BFD8EF` / `#67b3ff`, golden yellow `#f8be38`, dark wine `#21151B`).
  - **2D Floor Plan Editor** (`react-konva` / `konva`): Multi-room floor plans, wall drawing tool, measurement annotations, doors/windows with swing arcs, draggable furniture, grid & snapping, multi-units (`ft`, `in`, `m`, `cm`), layers, undo/redo.
  - **Interactive 3D Engine** (`three` / `@react-three/fiber` / `@react-three/drei`): Real-time 3D rooms generated directly from the shared Zustand state, walls with real thickness and door/window cutouts, procedural PBR materials & textures, GLB/GLTF upload support, shadows, lighting presets (`Day`, `Gold`, `Dusk`, `Night`), Orbit/Top/Front/Side camera presets, and WASD first-person walkthrough.
  - **Synchronized Split View**: Switch seamlessly between `2D`, `Split`, and `3D` modes.
  - **Exports**: 3D PNG/JPEG snapshots, 2D PNG export, PDF floor plan with room schedule (`jsPDF`), and JSON project export.
- **`server/`**: Node.js + Express + MongoDB / Mongoose REST API
  - JWT Authentication (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`)
  - Project CRUD, Duplicate & Share (`/api/projects/*`, `/api/projects/shared/:token`)
  - Local development asset storage for GLB/GLTF models, textures, and renders (`/api/assets/upload/:folder`)
  - MongoDB models: `User`, `DesignProject`, `Room`, `Furniture`, `Material`, `ProjectSettings`

## Getting Started

### 1. Start the Backend (`server/`)
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
> Note: Ensure MongoDB is running locally (or set `MONGODB_URI` in `server/.env`). If MongoDB is offline, the API still runs in standby mode and reports `dbConnected: false` on `/api/health`.

### 2. Start the Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Visit `http://localhost:5173` for the main website, and `http://localhost:5173/design-studio` for the 2D/3D Design Studio.
