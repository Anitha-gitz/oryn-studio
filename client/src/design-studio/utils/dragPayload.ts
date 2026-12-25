import type { FurnitureCatalogItem, MaterialPreset } from "../types/design.types";

export const DRAG_MIME = "application/x-oryn-asset";

export type DragPayload =
  | { kind: "furniture"; item: FurnitureCatalogItem }
  | { kind: "material"; material: MaterialPreset }
  | { kind: "opening"; openingType: "door" | "window"; width: number };

export function setDragPayload(
  e: React.DragEvent,
  payload: DragPayload
) {
  e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
  e.dataTransfer.effectAllowed = "copy";
}

export function getDragPayload(e: React.DragEvent): DragPayload | null {
  try {
    const raw = e.dataTransfer.getData(DRAG_MIME);
    if (!raw) return null;
    return JSON.parse(raw) as DragPayload;
  } catch {
    return null;
  }
}
