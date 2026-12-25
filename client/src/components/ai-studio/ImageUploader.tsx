
import { useRef } from "react";
import { ImagePlus } from "lucide-react";

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
}

const ImageUploader = ({ onImageSelect }: ImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("Please select an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    onImageSelect(file);
    event.target.value = "";
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label="Upload room photo"
        title="Upload room photo"
        className="w-11 h-11 shrink-0 flex items-center justify-center text-white/60 hover:text-[#f8be38] hover:bg-white/5 transition-colors rounded-lg"
      >
        <ImagePlus size={21} />
      </button>
    </>
  );
};

export default ImageUploader;
