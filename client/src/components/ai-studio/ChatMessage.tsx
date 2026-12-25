
import { User, Sparkles } from "lucide-react";

interface ChatMessageProps {
  message: {
    id: number;
    role: "user" | "assistant";
    text: string;
    image?: string;
    generatedImage?: string;
  };
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 mb-8 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="w-10 h-10 shrink-0 rounded-full bg-[#860239] flex items-center justify-center">
          <Sparkles size={19} className="text-[#f8be38]" />
        </div>
      )}

      <div className="max-w-[88%] md:max-w-[78%]">
        <div
          className={`rounded-2xl px-5 py-4 ${
            isUser
              ? "bg-[#39232E] border border-white/10 rounded-br-sm"
              : "bg-white/[0.04] border border-white/10 rounded-bl-sm"
          }`}
        >
          <p className="text-sm font-medium text-[#f8be38] mb-3">
            {isUser ? "You" : "Oryn Design Assistant"}
          </p>

          {message.image && (
            <img
              src={message.image}
              alt="Uploaded room"
              className="max-h-72 max-w-full object-contain rounded-lg mb-3"
            />
          )}

          {message.text && (
            <p className="text-base leading-7 text-white/90 whitespace-pre-wrap">
              {message.text}
            </p>
          )}

          {message.generatedImage && (
            <div className="mt-4">
              <img
                src={message.generatedImage}
                alt="AI generated room makeover"
                className="w-full max-h-[550px] object-contain rounded-lg"
              />

              <a
                href={message.generatedImage}
                download="oryn-room-makeover.png"
                className="inline-flex mt-4 text-sm text-[#f8be38] hover:text-white transition-colors"
              >
                Download makeover
              </a>
            </div>
          )}
        </div>
      </div>

      {isUser && (
        <div className="w-10 h-10 shrink-0 rounded-full bg-[#860239] flex items-center justify-center">
          <User size={19} className="text-white" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
