
import { motion } from "motion/react";
import { Sparkles, ArrowDown } from "lucide-react";
import ChatWindow from "./ChatWindow";

const AIStudio = () => {
  return (
    <section
      id="ai-makeover"
      className="relative overflow-hidden bg-[#443c40] px-5 py-24 md:px-10 lg:px-16"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section introduction */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mb-14"
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="h-px w-9 bg-[#f8be38]" />
            <span className="text-[10px] uppercase tracking-[4px] text-[#f8be38]">
              Introducing AI Room Makeover
            </span>
          </div>

          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl leading-[1.15] text-[#F8F7F5]">
            Your space.
            <span className="block italic text-[#f8be38]">
              A thousand possibilities.
            </span>
          </h2>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mt-7">
            <p className="max-w-xl text-sm md:text-base leading-7 text-white/50">
              Have a room in mind but not sure how to transform it?
              Share a photo, describe your vision, and let AI help you
              explore a fresh new look through conversation.
            </p>

            <div className="flex items-center gap-2 text-xs text-white/40 shrink-0">
              <Sparkles size={15} className="text-[#f8be38]" />
              <span>Designed around your imagination</span>
            </div>
          </div>
        </motion.div>

        {/* AI Chat interface */}
        <ChatWindow />

        <div className="flex items-center justify-center gap-2 mt-7 text-[10px] tracking-wide text-white/30">
          <ArrowDown size={13} />
          <span>Start with a photo of your space</span>
        </div>
      </div>
    </section>
  );
};

export default AIStudio;
