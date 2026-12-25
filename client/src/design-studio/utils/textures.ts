import * as THREE from "three";
import type { MaterialPreset } from "../types/design.types";

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getProceduralTexture(
  preset: MaterialPreset | undefined,
  baseColor: string,
  scale = 1,
  rotationDeg = 0
): THREE.CanvasTexture | null {
  if (!preset || preset.pattern === "solid" || preset.pattern === "glass") {
    return null;
  }

  const key = `${preset.id}-${baseColor}-${scale}-${rotationDeg}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = baseColor || preset.color;
  ctx.fillRect(0, 0, size, size);

  const accent = preset.accentColor || "rgba(0,0,0,0.16)";

  if (preset.pattern === "wood") {
    // Plank lines + subtle wood grain
    ctx.strokeStyle = accent;
    for (let y = 0; y < size; y += 32) {
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        ctx.globalAlpha = 0.08 + (i % 3) * 0.03;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const oy = y + 4 + i * 4.5;
        ctx.moveTo(0, oy);
        ctx.bezierCurveTo(size * 0.3, oy + 2, size * 0.65, oy - 2, size, oy);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.stroke();
  } else if (preset.pattern === "marble") {
    ctx.strokeStyle = accent;
    for (let i = 0; i < 9; i++) {
      ctx.globalAlpha = 0.14 + (i % 3) * 0.05;
      ctx.lineWidth = 1 + (i % 2);
      ctx.beginPath();
      const startY = (i * 31) % size;
      ctx.moveTo(0, startY);
      ctx.bezierCurveTo(
        size * 0.33,
        (startY + 40 + i * 7) % size,
        size * 0.66,
        (startY - 35 + size) % size,
        size,
        (startY + 25) % size
      );
      ctx.stroke();
    }
  } else if (preset.pattern === "tiles") {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 2;
    const step = 64;
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  } else if (preset.pattern === "granite" || preset.pattern === "concrete") {
    ctx.fillStyle = accent;
    for (let i = 0; i < 650; i++) {
      ctx.globalAlpha = preset.pattern === "granite" ? 0.25 : 0.08;
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
      const px = Math.abs(x) * size;
      const py = Math.abs(y) * size;
      const r = preset.pattern === "granite" ? 1.5 : 2.2;
      ctx.fillRect(px, py, r, r);
    }
  } else if (preset.pattern === "fabric") {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < size; i += 6) {
      ctx.fillRect(i, 0, 2, size);
      ctx.fillRect(0, i, size, 2);
    }
  } else if (preset.pattern === "wallpaper") {
    ctx.fillStyle = accent;
    for (let x = 0; x < size; x += 16) {
      ctx.globalAlpha = 0.22;
      ctx.fillRect(x, 0, 5, size);
    }
  }

  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  const rep = Math.max(0.5, (preset.defaultScale ?? 2) * scale);
  texture.repeat.set(rep, rep);
  texture.rotation = (rotationDeg * Math.PI) / 180;
  texture.center.set(0.5, 0.5);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  textureCache.set(key, texture);
  return texture;
}
