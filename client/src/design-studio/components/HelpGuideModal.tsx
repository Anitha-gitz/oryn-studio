import { X, MousePointer2, Move3D, Palette, Keyboard, Compass } from "lucide-react";

interface HelpGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const HelpGuideModal = ({ open, onClose }: HelpGuideModalProps) => {
  if (!open) return null;

  const sections = [
    {
      icon: MousePointer2,
      title: "Drag & Drop Everything",
      body: "Drag furniture, lighting, or decor from the Library directly into the 2D floor plan or onto the 3D floor. Drag doors/windows onto walls and drag material swatches onto floors, walls, or furniture.",
    },
    {
      icon: Move3D,
      title: "3D Interactive Editing",
      body: "Click any object in 3D to select it. Double-click to open the live Transform Gizmo (Move / Rotate / Scale) — all 3D changes sync instantly back to your 2D floor plan.",
    },
    {
      icon: Compass,
      title: "Camera Navigation",
      body: "Drag to orbit, right-click drag to pan, scroll to zoom. Use the bottom bar for Top, Front, Side, Walkthrough (WASD), Zoom to Selected, and Fit Room.",
    },
    {
      icon: Palette,
      title: "Custom Color Picker",
      body: "Use the built-in spectrum picker with Hue, Opacity, HEX/RGB/RGBA inputs, brand presets, and recent colors in the Properties Panel for every room and object.",
    },
    {
      icon: Keyboard,
      title: "Essential Shortcuts",
      body: "Ctrl+Z Undo · Ctrl+Y Redo · Ctrl+D Duplicate · Ctrl+C / Ctrl+V Copy/Paste · Ctrl+S Save · Delete Remove Selected · G / R / S (in 3D) Move / Rotate / Scale gizmo.",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-xl border border-white/15 bg-[#21151B] p-6 text-white shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="text-[9px] font-semibold tracking-[0.22em] text-[#BFD8EF] uppercase">
              ORYN Studio Quick Guide
            </p>
            <h2 className="font-serif text-2xl text-white">
              Welcome to the 2D & 3D Workspace
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.title}
                className="rounded-lg border border-white/10 bg-white/[0.03] p-3"
              >
                <div className="mb-1.5 flex items-center gap-2 text-[#f8be38]">
                  <Icon size={14} />
                  <h3 className="text-xs font-semibold">{sec.title}</h3>
                </div>
                <p className="text-[11px] leading-relaxed text-white/70">
                  {sec.body}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#f8be38] px-5 py-2 text-xs font-semibold text-[#21151B] hover:bg-[#ffcf5d]"
          >
            Start Designing
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpGuideModal;
