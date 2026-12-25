import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Armchair,
  Box,
  LayoutGrid,
  Palette,
  Save,
  Ruler,
} from "lucide-react";
import { getStoredToken } from "../services/api";

const TUTORIAL_KEY = "oryn_tutorial_completed_v1";

const STEPS = [
  {
    icon: LayoutGrid,
    title: "Create a Room or Floor Plan",
    desc: "Start inside the Structure tab to generate rooms with exact width, length, and ceiling height. Add multiple connected rooms anytime.",
    visual: (
      <div className="relative flex h-48 w-full items-center justify-center rounded-xl border border-white/10 bg-[#1a1116] p-5">
        <div className="grid h-full w-full grid-cols-3 gap-2">
          <div className="col-span-2 flex flex-col items-center justify-center rounded-lg border-2 border-[#f8be38] bg-[#860239]/25">
            <span className="font-serif text-base text-[#F8F7F5]">Living Suite</span>
            <span className="mt-1 font-mono text-[10px] text-[#f8be38]">18 ft × 14 ft</span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#BFD8EF]/50 bg-[#67b3ff]/10">
            <span className="text-xs text-[#BFD8EF]">+ Bedroom</span>
            <span className="mt-1 font-mono text-[9px] text-white/50">14 ft × 12 ft</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    icon: Ruler,
    title: "2D Grid, Walls, Doors & Windows",
    desc: "Snap cleanly to the architectural grid. Draw custom walls, measure distances, and drag doors or windows directly onto walls — slide them with arrow keys.",
    visual: (
      <div
        className="relative flex h-48 w-full items-center justify-center rounded-xl border border-white/10 bg-[#2a2126]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(191,216,239,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(191,216,239,0.08) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <div className="relative h-28 w-52 border-4 border-[#BFD8EF]/70 bg-[#C4A47E]/25">
          <div className="absolute -top-1.5 left-10 h-2.5 w-16 rounded-sm bg-[#67b3ff]" />
          <div className="absolute -bottom-1.5 left-6 h-2.5 w-10 rounded-sm bg-[#f8be38]" />
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-[10px] text-[#DCEBFA]">
            18.0 ft
          </span>
        </div>
      </div>
    ),
  },
  {
    icon: Box,
    title: "Switch Between 2D, Split & 3D Views",
    desc: "Toggle instantly between 2D Floor Plan, synchronized Split View, or full interactive 3D with Orbit, Top, Front, Side, and WASD Walkthrough modes.",
    visual: (
      <div className="grid h-48 w-full grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#1a1116] p-4">
        <div className="flex flex-col items-center justify-center rounded-lg border border-white/15 bg-[#2a2126]">
          <span className="text-[10px] font-semibold tracking-widest text-[#67b3ff] uppercase">
            2D Plan
          </span>
          <div className="mt-2 h-16 w-24 border-2 border-[#67b3ff]/70 bg-[#67b3ff]/10" />
        </div>
        <div className="flex flex-col items-center justify-center rounded-lg border border-[#f8be38]/50 bg-gradient-to-br from-[#860239]/30 to-[#21151B]">
          <span className="text-[10px] font-semibold tracking-widest text-[#f8be38] uppercase">
            Live 3D
          </span>
          <Box size={40} className="mt-2 text-[#f8be38]" strokeWidth={1.3} />
        </div>
      </div>
    ),
  },
  {
    icon: Armchair,
    title: "Add, Drag & Arrange Furniture",
    desc: "Filter our visual library horizontally across Living Room, Bedroom, Kitchen, Lighting, and Decor. Drag items into 2D or 3D, or double-click for the 3D Transform Gizmo.",
    visual: (
      <div className="flex h-48 w-full flex-col justify-center gap-3 rounded-xl border border-white/10 bg-[#1a1116] p-5">
        <div className="flex gap-2 overflow-hidden">
          {["All", "Living", "Bedroom", "Kitchen", "Lighting"].map((c, i) => (
            <span
              key={c}
              className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                i === 1 ? "bg-[#f8be38] text-[#21151B]" : "bg-white/10 text-white/70"
              }`}
            >
              {c}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {["Sofa", "Table", "Lamp"].map((label) => (
            <div
              key={label}
              className="flex flex-col items-center rounded-lg border border-white/10 bg-white/[0.04] py-4"
            >
              <Armchair size={20} className="text-[#BFD8EF]" />
              <span className="mt-1.5 text-[10px] text-white/80">{label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    icon: Palette,
    title: "Customize Materials, Colors & Lighting",
    desc: "Apply wood, marble, granite, tiles, fabric, or custom colors with the spectrum picker. Switch between Day, Gold, Dusk, and Night lighting moods.",
    visual: (
      <div className="flex h-48 w-full flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-[#1a1116] p-5">
        <div className="flex gap-2">
          {["#860239", "#ad084d", "#f8be38", "#BFD8EF", "#C4A47E", "#443c40"].map(
            (hex) => (
              <div
                key={hex}
                className="h-10 w-10 rounded-lg border border-white/20 shadow"
                style={{ backgroundColor: hex }}
              />
            )
          )}
        </div>
        <div className="flex gap-2">
          {["Day", "Gold", "Dusk", "Night"].map((m, i) => (
            <span
              key={m}
              className={`rounded-md px-3 py-1 text-[10px] font-medium ${
                i === 0 ? "bg-[#860239] text-[#DCEBFA]" : "bg-white/10 text-white/60"
              }`}
            >
              {m}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    icon: Save,
    title: "Save, Export & Manage Projects",
    desc: "Save your designs securely to MongoDB, export PNG/JPEG snapshots, A4 PDF floor plans, or JSON backups, and manage projects from My Projects.",
    visual: (
      <div className="flex h-48 w-full flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#1a1116] p-5">
        <div className="flex items-center gap-2 rounded-lg bg-[#f8be38] px-5 py-2.5 text-xs font-semibold text-[#21151B]">
          <Save size={15} /> Project Saved to Cloud
        </div>
        <div className="flex gap-2 text-[10px] text-[#BFD8EF]">
          <span className="rounded border border-white/15 px-2.5 py-1">PNG</span>
          <span className="rounded border border-white/15 px-2.5 py-1">JPEG</span>
          <span className="rounded border border-white/15 px-2.5 py-1">PDF Plan</span>
          <span className="rounded border border-white/15 px-2.5 py-1">JSON</span>
        </div>
      </div>
    ),
  },
];

export default function StudioTutorial() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const current = STEPS[stepIndex];
  const Icon = current.icon;
  const isLast = stepIndex === STEPS.length - 1;

  const finish = () => {
    try {
      localStorage.setItem(TUTORIAL_KEY, "1");
    } catch {
      // ignore storage errors
    }
    navigate(getStoredToken() ? "/design-studio" : "/design-studio/auth", {
      replace: true,
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#180f14] px-4 py-8 text-[#F8F7F5]">
      <div className="relative w-full max-w-2xl rounded-2xl border border-white/12 bg-[#21151B] p-6 shadow-2xl sm:p-8">
        {/* Top Row: Progress & Skip */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[#860239]/60 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#DCEBFA] uppercase">
              Step {stepIndex + 1} of {STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={finish}
            className="text-xs font-medium text-white/55 transition hover:text-[#f8be38]"
          >
            Skip
          </button>
        </div>

        {/* Visual Preview */}
        {current.visual}

        {/* Text Content */}
        <div className="mt-6 flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#f8be38]/35 bg-[#f8be38]/10 text-[#f8be38]">
            <Icon size={17} />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#F8F7F5] sm:text-3xl">
              {current.title}
            </h1>
            <p className="mt-2 text-xs leading-6 text-white/70 sm:text-sm">
              {current.desc}
            </p>
          </div>
        </div>

        {/* Progress Dots */}
        <div className="mt-6 flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStepIndex(i)}
              aria-label={`Go to step ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIndex ? "w-7 bg-[#f8be38]" : "w-2 bg-white/20 hover:bg-white/40"
              }`}
            />
          ))}
        </div>

        {/* Bottom Navigation */}
        <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-white/80 transition hover:border-[#BFD8EF] disabled:opacity-35"
          >
            <ArrowLeft size={14} /> Previous
          </button>

          <button
            type="button"
            onClick={isLast ? finish : () => setStepIndex((i) => i + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f8be38] px-5 py-2 text-xs font-semibold text-[#21151B] transition hover:bg-[#ffcf5d]"
          >
            {isLast ? "Continue to Sign In" : "Next"}
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
