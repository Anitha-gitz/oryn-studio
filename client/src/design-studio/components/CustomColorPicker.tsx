import { useEffect, useRef, useState } from "react";

interface CustomColorPickerProps {
  color: string;
  onChange: (hex: string) => void;
  label?: string;
  opacity?: number;
  onOpacityChange?: (opacity: number) => void;
}

const RECENT_KEY = "oryn_recent_colors";
const BRAND_PRESETS = [
  "#860239",
  "#ad084d",
  "#f8be38",
  "#BFD8EF",
  "#67b3ff",
  "#21151B",
  "#443c40",
  "#F8F7F5",
  "#E9E3DB",
  "#C4A47E",
  "#6B4E37",
  "#8C9A8B",
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: Number.isNaN(num) ? 134 : (num >> 16) & 255,
    g: Number.isNaN(num) ? 2 : (num >> 8) & 255,
    b: Number.isNaN(num) ? 57 : num & 255,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (h < 60) [rn, gn, bn] = [c, x, 0];
  else if (h < 120) [rn, gn, bn] = [x, c, 0];
  else if (h < 180) [rn, gn, bn] = [0, c, x];
  else if (h < 240) [rn, gn, bn] = [0, x, c];
  else if (h < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];
  return {
    r: Math.round((rn + m) * 255),
    g: Math.round((gn + m) * 255),
    b: Math.round((bn + m) * 255),
  };
}

export function CustomColorPicker({
  color,
  onChange,
  label,
  opacity = 1,
  onOpacityChange,
}: CustomColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(color.toUpperCase());
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const rgb = hexToRgb(color);
  const [hsv, setHsv] = useState(() => rgbToHsv(rgb.r, rgb.g, rgb.b));
  const svRef = useRef<HTMLDivElement | null>(null);
  const draggingSv = useRef(false);

  useEffect(() => {
    const nextRgb = hexToRgb(color);
    setHexDraft(color.toUpperCase());
    setHsv(rgbToHsv(nextRgb.r, nextRgb.g, nextRgb.b));
  }, [color]);

  const commitRecent = (hex: string) => {
    const upper = hex.toUpperCase();
    setRecent((prev) => {
      const next = [upper, ...prev.filter((c) => c !== upper)].slice(0, 8);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const applyHsv = (nextH: number, nextS: number, nextV: number) => {
    setHsv({ h: nextH, s: nextS, v: nextV });
    const c = hsvToRgb(nextH, nextS, nextV);
    const hex = rgbToHex(c.r, c.g, c.b);
    setHexDraft(hex);
    onChange(hex);
  };

  const updateSvFromPointer = (clientX: number, clientY: number) => {
    if (!svRef.current) return;
    const rect = svRef.current.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    applyHsv(hsv.h, s, v);
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingSv.current) return;
      updateSvFromPointer(e.clientX, e.clientY);
    };
    const onUp = () => {
      if (draggingSv.current) {
        draggingSv.current = false;
        commitRecent(color);
      }
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  });

  const handleHexChange = (val: string) => {
    setHexDraft(val);
    if (/^#[0-9A-Fa-f]{6}$/.test(val.trim())) {
      const upper = val.trim().toUpperCase();
      onChange(upper);
      commitRecent(upper);
    }
  };

  const handleRgbChange = (channel: "r" | "g" | "b", value: string) => {
    const num = Math.max(0, Math.min(255, Number(value) || 0));
    const next = { ...rgb, [channel]: num };
    const hex = rgbToHex(next.r, next.g, next.b);
    onChange(hex);
    commitRecent(hex);
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <span className="block text-[9px] font-medium text-white/55">{label}</span>
      )}

      {/* Trigger Row */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded border border-white/12 bg-[#1a1015] px-2 py-1.5 text-[10px] transition hover:border-[#f8be38]/60"
      >
        <span className="flex items-center gap-2">
          <span
            className="h-4 w-4 rounded border border-white/25"
            style={{ backgroundColor: color, opacity }}
          />
          <span className="font-mono text-white/85">{color.toUpperCase()}</span>
        </span>
        <span className="text-[9px] text-[#BFD8EF]">
          {open ? "Done" : "Edit"}
        </span>
      </button>

      {open && (
        <div className="space-y-2.5 rounded-lg border border-white/15 bg-[#180f14] p-2.5 shadow-xl">
          {/* Saturation / Value Spectrum */}
          <div
            ref={svRef}
            onMouseDown={(e) => {
              draggingSv.current = true;
              updateSvFromPointer(e.clientX, e.clientY);
            }}
            className="relative h-28 w-full cursor-crosshair overflow-hidden rounded border border-white/15"
            style={{
              background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h}, 100%, 50%))`,
            }}
          >
            <div
              className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
              }}
            />
          </div>

          {/* Hue Slider */}
          <div>
            <div className="mb-1 flex justify-between text-[8px] text-white/45">
              <span>Hue</span>
              <span>{Math.round(hsv.h)}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              value={hsv.h}
              onChange={(e) => applyHsv(Number(e.target.value), hsv.s, hsv.v)}
              className="h-2 w-full cursor-pointer appearance-none rounded"
              style={{
                background:
                  "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
              }}
            />
          </div>

          {/* Optional Opacity Slider */}
          {onOpacityChange && (
            <div>
              <div className="mb-1 flex justify-between text-[8px] text-white/45">
                <span>Opacity</span>
                <span>{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => onOpacityChange(Number(e.target.value))}
                className="w-full accent-[#f8be38]"
              />
            </div>
          )}

          {/* HEX & RGB Inputs */}
          <div className="grid grid-cols-4 gap-1">
            <div className="col-span-4">
              <label className="text-[8px] text-white/40">HEX</label>
              <input
                value={hexDraft}
                onChange={(e) => handleHexChange(e.target.value)}
                className="w-full rounded border border-white/12 bg-[#21151B] px-1.5 py-1 font-mono text-[10px] text-white outline-none focus:border-[#f8be38]"
              />
            </div>
            {(["r", "g", "b"] as const).map((ch) => (
              <div key={ch}>
                <label className="text-[8px] uppercase text-white/40">{ch}</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgb[ch]}
                  onChange={(e) => handleRgbChange(ch, e.target.value)}
                  className="w-full rounded border border-white/12 bg-[#21151B] px-1 py-1 text-[10px] text-white outline-none focus:border-[#BFD8EF]"
                />
              </div>
            ))}
            <div>
              <label className="text-[8px] uppercase text-white/40">A</label>
              <input
                type="number"
                min="0.1"
                max="1"
                step="0.1"
                value={Number(opacity.toFixed(1))}
                onChange={(e) => onOpacityChange?.(Math.max(0.1, Math.min(1, Number(e.target.value) || 1)))}
                disabled={!onOpacityChange}
                className="w-full rounded border border-white/12 bg-[#21151B] px-1 py-1 text-[10px] text-white outline-none disabled:opacity-50"
              />
            </div>
          </div>

          {/* Presets */}
          <div>
            <p className="mb-1 text-[8px] tracking-wider text-white/40 uppercase">
              ORYN Presets
            </p>
            <div className="grid grid-cols-6 gap-1">
              {BRAND_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  title={preset}
                  onClick={() => {
                    onChange(preset);
                    commitRecent(preset);
                  }}
                  className={`h-5 rounded border transition ${
                    color.toUpperCase() === preset.toUpperCase()
                      ? "scale-105 border-[#f8be38]"
                      : "border-white/20 hover:border-white"
                  }`}
                  style={{ backgroundColor: preset }}
                />
              ))}
            </div>
          </div>

          {/* Recently Used */}
          {recent.length > 0 && (
            <div>
              <p className="mb-1 text-[8px] tracking-wider text-white/40 uppercase">
                Recent
              </p>
              <div className="flex flex-wrap gap-1">
                {recent.map((c) => (
                  <button
                    key={c}
                    type="button"
                    title={c}
                    onClick={() => onChange(c)}
                    className="h-4 w-4 rounded border border-white/25"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CustomColorPicker;
