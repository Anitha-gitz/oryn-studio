import { jsPDF } from "jspdf";
import { Download, FileJson, FileText, Image as ImageIcon, X } from "lucide-react";
import type Konva from "konva";
import { useEditorStore } from "../store/editorStore";
import { formatArea, formatLength } from "../utils/units";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  stageRef: React.RefObject<Konva.Stage | null>;
  glCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const ExportModal = ({ open, onClose, stageRef, glCanvasRef }: ExportModalProps) => {
  const { projectName, rooms, customWalls, annotations, settings } = useEditorStore();

  if (!open) return null;

  const safeName = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "oryn-design";

  const downloadDataUrl = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  const exportImage = (format: "png" | "jpeg", source: "3d" | "2d") => {
    const mime = format === "png" ? "image/png" : "image/jpeg";
    if (source === "3d" && glCanvasRef.current) {
      downloadDataUrl(
        glCanvasRef.current.toDataURL(mime, 0.92),
        `${safeName}-3d.${format}`
      );
      return;
    }
    if (source === "2d" && stageRef.current) {
      downloadDataUrl(
        stageRef.current.toDataURL({ mimeType: mime, pixelRatio: 2 }),
        `${safeName}-2d.${format}`
      );
      return;
    }
    alert(`Switch to ${source.toUpperCase()} or Split View to capture this export.`);
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setFillColor(33, 21, 27);
    doc.rect(0, 0, 297, 24, "F");
    doc.setTextColor(248, 190, 56);
    doc.setFontSize(16);
    doc.text("ORYN STUDIO — ARCHITECTURAL FLOOR PLAN", 14, 15);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(projectName, 215, 15);

    if (stageRef.current) {
      const img = stageRef.current.toDataURL({ mimeType: "image/png", pixelRatio: 1.5 });
      doc.addImage(img, "PNG", 14, 30, 190, 122);
    }

    doc.setTextColor(40, 32, 36);
    doc.setFontSize(12);
    doc.text("Room Schedule", 214, 38);
    doc.setFontSize(9);
    let y = 46;
    rooms.forEach((r) => {
      doc.text(
        `${r.name}: ${formatLength(r.width, settings.unit)} × ${formatLength(r.height, settings.unit)} (${formatArea(r.width * r.height, settings.unit)})`,
        214,
        y
      );
      y += 7;
    });

    doc.save(`${safeName}-floor-plan.pdf`);
  };

  const exportJSON = () => {
    const payload = {
      name: projectName,
      exportedAt: new Date().toISOString(),
      rooms,
      customWalls,
      annotations,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, `${safeName}.json`);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#21151B] p-6 text-white shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl">Export & Capture</h2>
            <p className="text-[11px] text-white/50">
              Download floor plans, 3D snapshots, or project JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => exportImage("png", "3d")}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-left text-xs transition hover:border-[#f8be38]"
          >
            <ImageIcon size={16} className="text-[#f8be38]" />
            <div>
              <p className="font-medium">3D Snapshot PNG</p>
              <p className="text-[9px] text-white/45">Current camera view</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => exportImage("jpeg", "3d")}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-left text-xs transition hover:border-[#f8be38]"
          >
            <ImageIcon size={16} className="text-[#BFD8EF]" />
            <div>
              <p className="font-medium">3D Snapshot JPEG</p>
              <p className="text-[9px] text-white/45">Compressed preview</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => exportImage("png", "2d")}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-left text-xs transition hover:border-[#BFD8EF]"
          >
            <Download size={16} className="text-[#BFD8EF]" />
            <div>
              <p className="font-medium">2D Plan PNG</p>
              <p className="text-[9px] text-white/45">High-DPI floor plan</p>
            </div>
          </button>

          <button
            type="button"
            onClick={exportPDF}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-left text-xs transition hover:border-[#f8be38]"
          >
            <FileText size={16} className="text-[#ad084d]" />
            <div>
              <p className="font-medium">PDF Floor Plan</p>
              <p className="text-[9px] text-white/45">A4 + room schedule</p>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={exportJSON}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[#f8be38]/40 bg-[#f8be38]/10 py-2.5 text-xs font-medium text-[#f8be38] transition hover:bg-[#f8be38]/20"
        >
          <FileJson size={15} /> Export Full Project JSON
        </button>

        <p className="mt-4 text-[10px] leading-relaxed text-white/40">
          Note: 3D exports capture the live WebGL architectural viewport using your current camera position and lighting preset.
        </p>
      </div>
    </div>
  );
};

export default ExportModal;
