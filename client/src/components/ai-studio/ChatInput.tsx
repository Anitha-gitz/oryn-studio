
import { ArrowUp } from "lucide-react";
import ImageUploader from "./ImageUploader";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onImageSelect: (file: File) => void;
  disabled?: boolean;
}

const ChatInput = ({
  value,
  onChange,
  onSend,
  onImageSelect,
  disabled = false,
}: ChatInputProps) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <div className="border border-white/15 bg-[#21151B] rounded-xl p-3 md:p-4 focus-within:border-[#f8be38]/50 transition-colors">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={2}
        placeholder="Describe how you'd like to transform your room..."
        className="w-full resize-none bg-transparent outline-none text-base text-white/90 placeholder:text-white/35 leading-7 disabled:opacity-50"
      />

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          <ImageUploader onImageSelect={onImageSelect} />
          <span className="text-sm text-white/40">
            Add a room photo
          </span>
        </div>

        <button
          type="button"
          onClick={onSend}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="w-11 h-11 flex items-center justify-center bg-[#860239] text-white rounded-lg hover:bg-[#ad084d] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ArrowUp size={21} />
        </button>
      </div>

      <p className="text-xs text-white/30 mt-3">
        Press Enter to send · Shift + Enter for a new line
      </p>
    </div>
  );
};

export default ChatInput;
