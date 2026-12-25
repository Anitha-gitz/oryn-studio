
import { X, Image as ImageIcon } from "lucide-react";

interface ImagePreviewProps {
  src: string;
  onRemove: () => void;
}

const ImagePreview = ({ src, onRemove }: ImagePreviewProps) => {
  return (
    <div className="relative inline-flex items-start gap-3 p-2 border border-white/15 rounded-lg bg-white/[0.03]">
      <img
        src={src}
        alt="Selected room"
        className="w-24 h-24 object-cover rounded-md"
      />

      <div className="pt-2">
        <div className="flex items-center gap-2 text-sm text-white/80">
          <ImageIcon size={15} className="text-[#f8be38]" />
          Room photo attached
        </div>
        <p className="text-xs text-white/40 mt-2">
          Ready to use in your makeover request
        </p>
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove image"
        className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#860239] flex items-center justify-center text-white hover:bg-[#ad084d]"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default ImagePreview;
