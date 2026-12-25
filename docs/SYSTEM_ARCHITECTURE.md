# ORYN STUDIO — System Architecture

Overview of how the frontend website, 2D Konva editor, 3D React Three Fiber engine, Zustand state layer, and Node.js/MongoDB backend fit together.

## High-Level Data Flow

```mermaid
flowchart LR
  UI["React UI (Sidebar, Toolbar, Properties)"] --> Store["Zustand Store (editorStore.ts)"]
  Store <--> Konva["2D Floor Plan Editor (React Konva)"]
  Store <--> R3F["3D Engine (Three.js + R3F + Drei)"]
  Store --> Local["localStorage Draft Persistence"]
  Store --> API["API Client (services/api.ts)"]
  API --> Express["Node.js + Express API (server/)"]
  Express --> Mongo["MongoDB (Mongoose Models)"]
  Express --> Storage["Local Uploads (/uploads/*)"]
```

## Single Source of Truth (2D ↔ 3D Sync)

Both `DesignCanvas.tsx` (2D) and `Scene3D.tsx` (3D) read from and write to the **exact same Zustand store** (`client/src/design-studio/store/editorStore.ts`):

- Moving or rotating furniture in 2D immediately updates `rooms[].furniture[]`, which re-renders its 3D mesh at `(x + width/2, z, y + height/2)`.
- Double-clicking an object in 3D opens `TransformControls`. Releasing the gizmo commits `x`, `y`, `z`, `width`, `height`, `elevationHeight`, and `rotation` back to Zustand, updating the 2D plan instantaneously.
- Changing room dimensions, wall thickness, openings, or materials updates both the 2D segmented lines and the 3D cutout wall geometry.

## Coordinate Convention

| Concept | 2D Floor Plan (`ft`) | 3D World (`ft`, Three.js Y-up) |
| --- | --- | --- |
| Room Horizontal | `room.x`, `room.width` | World `X` |
| Room Depth | `room.y`, `room.height` | World `Z` |
| Elevation / Height | `elevationHeight`, `z`, `ceilingHeight` | World `Y` |
| Rotation | `rotation` (degrees CW) | `rotation.y = -deg * π / 180` |

## Frontend Routing

- `/` — ORYN Studio landing website (`Navbar`, `Hero`, `About`, `Services`, `AIStudio`, `Contact`, `Footer`)
- `/design-studio` — Interactive 2D/3D CAD Design Studio (also supports `?share=<token>`)
- `/design-studio/projects` — Saved MongoDB projects dashboard

## Key Design Studio Modules

- `canvas/DesignCanvas.tsx` — 2D Konva stage with drag-and-drop, wall drawing, snapping, and measurements.
- `three/Scene3D.tsx` — 3D R3F canvas, lighting presets, camera controller, raycast drop zone, and gizmo toolbar.
- `three/RoomMesh3D.tsx` — Segmented wall builder generating real door and window cutouts plus procedural PBR textures.
- `three/FurnitureModel3D.tsx` — Detailed procedural furniture models + `useGLTF` loader + `TransformControls` editing.
- `components/StudioSidebar.tsx` — Tabbed visual icon library, draggable openings/materials, scene controls, and GLB upload.
- `components/PropertiesPanel.tsx` — Context-sensitive inspector powered by `CustomColorPicker`.
- `components/CustomColorPicker.tsx` — Reusable HSV/spectrum, hue, opacity, HEX/RGB/RGBA, presets, and recent colors picker.
- `components/ExportModal.tsx` — 3D PNG/JPEG snapshots, 2D PNG, A4 PDF floor plan (`jsPDF`), and JSON export.
- `components/HelpGuideModal.tsx` & `HelpTip.tsx` — Onboarding walkthrough and contextual hover/click tips.
