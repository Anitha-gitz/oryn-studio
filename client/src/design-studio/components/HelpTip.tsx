import { useState } from "react";
import { HelpCircle } from "lucide-react";

interface HelpTipProps {
  title: string;
  description: string;
  shortcut?: string;
}

export function HelpTip({ title, description, shortcut }: HelpTipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-label={`Help: ${title}`}
        className="text-white/35 transition hover:text-[#f8be38]"
      >
        <HelpCircle size={12} />
      </button>

      {open && (
        <div className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 w-52 -translate-x-1/2 rounded-lg border border-[#f8be38]/40 bg-[#180f14]/98 p-2.5 text-left shadow-2xl">
          <p className="text-[10px] font-semibold text-[#f8be38]">{title}</p>
          <p className="mt-1 text-[10px] leading-relaxed text-white/75">
            {description}
          </p>
          {shortcut && (
            <p className="mt-1.5 inline-block rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-[#BFD8EF]">
              {shortcut}
            </p>
          )}
        </div>
      )}
    </span>
  );
}

export default HelpTip;
