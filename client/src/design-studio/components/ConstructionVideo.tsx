import { useEffect, useRef } from "react";

interface ConstructionVideoProps {
  /** Optional external/local MP4/WebM URL; falls back seamlessly to the procedural architectural time-lapse. */
  src?: string;
  durationSec?: number;
  className?: string;
  onProgress?: (progress: number, phaseLabel: string) => void;
  onComplete?: () => void;
  loop?: boolean;
}

const PHASES = [
  { at: 0.0, label: "Laying Foundation" },
  { at: 0.2, label: "Raising Structural Frame" },
  { at: 0.42, label: "Building Architectural Walls" },
  { at: 0.64, label: "Installing Glazing & Roof Slab" },
  { at: 0.82, label: "Finishing Interiors & Lighting" },
  { at: 0.96, label: "Ready to Design" },
];

function getPhaseLabel(p: number): string {
  let label = PHASES[0].label;
  for (const ph of PHASES) {
    if (p >= ph.at) label = ph.label;
  }
  return label;
}

/**
 * Renders a smooth, lightweight 10-13s house construction time-lapse.
 * Uses a real <video> element when `src` is provided, and a crisp 60fps
 * procedural architectural HTML5 canvas animation so playback is always
 * instant, muted, autoplay-safe, and reliable on GitHub Pages & mobile.
 */
export default function ConstructionVideo({
  src,
  durationSec = 11.5,
  className = "",
  onProgress,
  onComplete,
  loop = true,
}: ConstructionVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (src) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();
    const durationMs = durationSec * 1000;

    const easeOut = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
    const seg = (p: number, a: number, b: number) =>
      easeOut((p - a) / (b - a));

    const drawIsoBox = (
      cx: number,
      cy: number,
      w: number,
      d: number,
      h: number,
      topColor: string,
      leftColor: string,
      rightColor: string,
      strokeColor = "rgba(191,216,239,0.22)"
    ) => {
      const isoX = (x: number, y: number) => cx + (x - y) * 0.86;
      const isoY = (x: number, y: number, z: number) =>
        cy + (x + y) * 0.44 - z;

      const x0 = -w / 2;
      const x1 = w / 2;
      const y0 = -d / 2;
      const y1 = d / 2;

      // Left face
      ctx.beginPath();
      ctx.moveTo(isoX(x0, y1), isoY(x0, y1, 0));
      ctx.lineTo(isoX(x1, y1), isoY(x1, y1, 0));
      ctx.lineTo(isoX(x1, y1), isoY(x1, y1, h));
      ctx.lineTo(isoX(x0, y1), isoY(x0, y1, h));
      ctx.closePath();
      ctx.fillStyle = leftColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Right face
      ctx.beginPath();
      ctx.moveTo(isoX(x1, y0), isoY(x1, y0, 0));
      ctx.lineTo(isoX(x1, y1), isoY(x1, y1, 0));
      ctx.lineTo(isoX(x1, y1), isoY(x1, y1, h));
      ctx.lineTo(isoX(x1, y0), isoY(x1, y0, h));
      ctx.closePath();
      ctx.fillStyle = rightColor;
      ctx.fill();
      ctx.stroke();

      // Top face
      ctx.beginPath();
      ctx.moveTo(isoX(x0, y0), isoY(x0, y0, h));
      ctx.lineTo(isoX(x1, y0), isoY(x1, y0, h));
      ctx.lineTo(isoX(x1, y1), isoY(x1, y1, h));
      ctx.lineTo(isoX(x0, y1), isoY(x0, y1, h));
      ctx.closePath();
      ctx.fillStyle = topColor;
      ctx.fill();
      ctx.stroke();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const raw = elapsed / durationMs;
      const p = loop ? raw % 1 : Math.min(1, raw);

      if (onProgress) onProgress(p, getPhaseLabel(p));
      if (!loop && p >= 1 && !completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      const cx = w * 0.5;
      const cy = h * 0.62;
      const s = Math.min(w, h) / 480;

      // Background atmospheric gradient
      const bg = ctx.createRadialGradient(cx, cy - 80 * s, 20, cx, cy, Math.max(w, h) * 0.78);
      bg.addColorStop(0, "#3a2130");
      bg.addColorStop(0.55, "#21151B");
      bg.addColorStop(1, "#120a0e");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle perspective blueprint grid
      ctx.strokeStyle = "rgba(191,216,239,0.065)";
      ctx.lineWidth = 1;
      const gStep = 40 * s;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * gStep, cy - 180 * s);
        ctx.lineTo(cx + i * gStep * 1.4, cy + 200 * s);
        ctx.stroke();
      }
      for (let j = -5; j <= 5; j++) {
        ctx.beginPath();
        ctx.moveTo(0, cy + j * gStep * 0.62);
        ctx.lineTo(w, cy + j * gStep * 0.62);
        ctx.stroke();
      }

      // Phase 1: Concrete foundation slab rises (0.00 - 0.22)
      const fProg = seg(p, 0.0, 0.22);
      if (fProg > 0) {
        drawIsoBox(
          cx,
          cy + 20 * s,
          250 * s,
          170 * s,
          18 * s * fProg,
          "#6f636a",
          "#4a4046",
          "#362e33"
        );
      }

      // Phase 2: Structural columns & beams (0.18 - 0.44)
      const colProg = seg(p, 0.18, 0.44);
      if (colProg > 0) {
        const colH = 92 * s * colProg;
        const pts = [
          [-105, -68],
          [0, -68],
          [105, -68],
          [-105, 68],
          [0, 68],
          [105, 68],
        ];
        pts.forEach(([px, py]) => {
          drawIsoBox(
            cx + (px - py) * 0.86 * s,
            cy + 2 * s + (px + py) * 0.44 * s,
            10 * s,
            10 * s,
            colH,
            "#d9c3a5",
            "#a88c6c",
            "#7a634c"
          );
        });
      }

      // Phase 3: Ground floor walls & maroon feature accent (0.36 - 0.64)
      const wallProg = seg(p, 0.36, 0.64);
      if (wallProg > 0) {
        drawIsoBox(
          cx,
          cy + 2 * s,
          224 * s,
          144 * s,
          88 * s * wallProg,
          "#f3efe8",
          "#dfd7cc",
          "#c2b7aa"
        );
        // Feature maroon architectural wing
        drawIsoBox(
          cx - 38 * s,
          cy - 12 * s,
          96 * s,
          120 * s,
          92 * s * wallProg,
          "#ad084d",
          "#860239",
          "#5e0127"
        );
      }

      // Phase 4: Second floor cantilever & roof slab (0.56 - 0.82)
      const roofProg = seg(p, 0.56, 0.82);
      if (roofProg > 0) {
        const levelY = cy - 86 * s;
        // Mid slab
        drawIsoBox(
          cx,
          levelY + 4 * s,
          258 * s,
          168 * s,
          12 * s * roofProg,
          "#f8f7f5",
          "#d8d0c6",
          "#b6ada2"
        );
        // Upper suite
        drawIsoBox(
          cx + 16 * s,
          levelY - 8 * s,
          184 * s,
          122 * s,
          72 * s * roofProg,
          "#f8f7f5",
          "#e5ded5",
          "#c6bbb0"
        );
        // Flat luxury roofline
        if (roofProg > 0.6) {
          const cap = seg(p, 0.72, 0.88);
          drawIsoBox(
            cx + 16 * s,
            levelY - 80 * s,
            212 * s,
            148 * s,
            10 * s * cap,
            "#f8be38",
            "#d9a024",
            "#a87812"
          );
        }
      }

      // Phase 5: Illuminated architectural windows & golden ambient glow (0.76 - 1.0)
      const lightProg = seg(p, 0.76, 0.96);
      if (lightProg > 0) {
        ctx.save();
        ctx.globalAlpha = lightProg;
        // Warm glow behind house
        const glow = ctx.createRadialGradient(
          cx + 10 * s,
          cy - 55 * s,
          10,
          cx + 10 * s,
          cy - 55 * s,
          210 * s
        );
        glow.addColorStop(0, "rgba(248, 190, 56, 0.28)");
        glow.addColorStop(0.55, "rgba(191, 216, 239, 0.08)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Ground & upper glowing glass panes
        drawIsoBox(
          cx + 38 * s,
          cy - 4 * s,
          68 * s,
          10 * s,
          52 * s,
          "#ffe6a3",
          "#ffd275",
          "#e3b14a",
          "#f8f7f5"
        );
        drawIsoBox(
          cx + 34 * s,
          cy - 98 * s,
          96 * s,
          10 * s,
          44 * s,
          "#DCEBFA",
          "#BFD8EF",
          "#67b3ff",
          "#f8f7f5"
        );
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [src, durationSec, loop, onProgress, onComplete]);

  if (src) {
    return (
      <video
        src={src}
        autoPlay
        muted
        loop={loop}
        playsInline
        preload="auto"
        onEnded={onComplete}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label="House construction time-lapse from foundation to finished home"
      className={`block h-full w-full ${className}`}
    />
  );
}
