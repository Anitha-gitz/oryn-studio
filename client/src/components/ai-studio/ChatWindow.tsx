
import { useEffect, useState } from "react";
import {
  Sparkles,
  Palette,
  Sofa,
  Lightbulb,
} from "lucide-react";

import ChatInput from "./ChatInput";
import ImagePreview from "./ImagePreview";
import ChatMessage from "./ChatMessage";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  image?: string;
  generatedImage?: string;
}

const DEMO_OUTPUT_IMAGE = "/demo/room-makeover-output.jpg";

const suggestions = [
  {
    icon: Palette,
    title: "Explore new colours",
    description: "Try different wall colours and combinations.",
    prompt: "Change the white wall paint into a beautiful warm yellow.",
  },
  {
    icon: Sofa,
    title: "Refresh my interiors",
    description: "Give my existing room a completely new look.",
    prompt: "Give my living room a modern and elegant makeover.",
  },
  {
    icon: Lightbulb,
    title: "Change the ambience",
    description: "Explore lighting and mood transformations.",
    prompt: "Make my room feel warmer with better lighting.",
  },
];

const processingSteps = [
  "Analyzing your room and its existing layout...",
  "Understanding your design preferences...",
  "Applying your requested design changes...",
  "Preparing your room makeover preview...",
];

const ChatWindow = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [processingStep, setProcessingStep] = useState(processingSteps[0]);

  // Cycle through processing messages
  useEffect(() => {
    if (!isGenerating) return;

    let index = 0;
    setProcessingStep(processingSteps[0]);

    const timer = window.setInterval(() => {
      index = (index + 1) % processingSteps.length;
      setProcessingStep(processingSteps[index]);
    }, 1200);

    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const handleImageSelect = (file: File) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSelectedImage(reader.result);
        setSelectedFile(file);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setSelectedFile(null);
  };

  const handleSend = async () => {
    const prompt = draft.trim();

    if (isGenerating) return;

    if (!selectedFile || !selectedImage) {
      alert("Please upload a room photo first.");
      return;
    }

    if (!prompt) {
      alert("Please describe the changes you want.");
      return;
    }

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      text: prompt,
      image: selectedImage,
    };

    setMessages((previous) => [...previous, userMessage]);
    setDraft("");
    setIsGenerating(true);

    // Demo processing simulation (no API request)
    await new Promise((resolve) => setTimeout(resolve, 5000));

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now() + 1,
        role: "assistant",
        text: "Your room makeover is ready! Here's your redesigned space.",
        generatedImage: DEMO_OUTPUT_IMAGE,
      },
    ]);

    setIsGenerating(false);
    setSelectedImage(null);
    setSelectedFile(null);
  };

  return (
    <div className="w-full overflow-hidden border border-white/10 bg-[#1A1116] rounded-xl">

      {/* Header */}
      <div className="min-h-[76px] flex items-center justify-between px-5 md:px-8 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 flex items-center justify-center bg-[#860239]/30 border border-[#ad084d]/30 rounded-lg">
            <Sparkles size={21} className="text-[#f8be38]" />
          </div>

          <div>
            <h3 className="text-base md:text-lg text-white/90 font-medium">
              Oryn Design Assistant
            </h3>
            <p className="text-sm text-white/40 mt-1">
              AI-powered room makeover
            </p>
          </div>
        </div>

        <span className="hidden sm:flex items-center gap-2 text-sm text-white/45">
          <span className="w-2 h-2 rounded-full bg-[#f8be38]" />
          Design workspace
        </span>
      </div>

      {/* Conversation */}
      <div className="min-h-[430px] max-h-[650px] overflow-y-auto px-5 py-8 md:px-10">

        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-8">
            <div className="text-center mb-10">
              <div className="w-14 h-14 mx-auto mb-6 flex items-center justify-center rounded-full border border-[#f8be38]/20 bg-[#860239]/20">
                <Sparkles size={24} className="text-[#f8be38]" />
              </div>

              <h3 className="font-serif text-3xl md:text-4xl text-white/90 mb-4">
                Let's reimagine your room.
              </h3>

              <p className="text-base leading-7 text-white/45">
                Upload a photo of your space and tell us what you
                would like to change. Let's explore the possibilities together.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {suggestions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    key={item.title}
                    onClick={() => setDraft(item.prompt)}
                    disabled={isGenerating}
                    className="text-left border border-white/10 p-5 hover:border-[#f8be38]/40 hover:bg-white/[0.03] transition-colors disabled:opacity-50"
                  >
                    <Icon size={21} className="text-[#f8be38] mb-5" />

                    <h4 className="text-base font-medium text-white/85 mb-2">
                      {item.title}
                    </h4>

                    <p className="text-sm leading-6 text-white/45">
                      {item.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            {/* Processing animation */}
            {isGenerating && (
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 shrink-0 rounded-full bg-[#860239] flex items-center justify-center">
                  <Sparkles
                    size={19}
                    className="text-[#f8be38] animate-pulse"
                  />
                </div>

                <div className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-5 py-4">
                  <p className="text-sm font-medium text-[#f8be38] mb-2">
                    Oryn Design Assistant
                  </p>

                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 border-2 border-[#f8be38]/30 border-t-[#f8be38] rounded-full animate-spin shrink-0" />

                    <p className="text-sm text-white/65">
                      {processingStep}
                    </p>
                  </div>

                  <div className="h-1 bg-white/10 mt-4 overflow-hidden rounded-full">
                    <div className="h-full w-2/3 bg-[#f8be38] animate-pulse rounded-full" />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="px-4 pb-5 md:px-7 md:pb-7">
        <div className="max-w-4xl mx-auto">

          {selectedImage && (
            <div className="mb-4">
              <ImagePreview
                src={selectedImage}
                onRemove={handleRemoveImage}
              />
            </div>
          )}

          <ChatInput
            value={draft}
            onChange={setDraft}
            onSend={handleSend}
            onImageSelect={handleImageSelect}
            disabled={isGenerating}
          />

          <p className="text-center text-xs text-white/30 mt-4">
            Upload a room photo and describe your dream interior.
            Design concepts are for visualization purposes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
