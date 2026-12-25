import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ConstructionVideo from "../components/ConstructionVideo";

const TUTORIAL_KEY = "oryn_tutorial_completed_v1";

export default function StudioIntro() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("Laying Foundation");

  const goNext = useCallback(() => {
    const doneTutorial = (() => {
      try {
        return localStorage.getItem(TUTORIAL_KEY) === "1";
      } catch {
        return false;
      }
    })();
    navigate(doneTutorial ? "/design-studio/auth" : "/design-studio/tutorial", {
      replace: true,
    });
  }, [navigate]);

  const handleProgress = useCallback((p: number, label: string) => {
    setProgress(p);
    setPhase(label);
  }, []);

  return (
    <div className="relative h-screen h-dvh w-full overflow-hidden bg-[#120a0e] text-[#F8F7F5]">
      <ConstructionVideo
        durationSec={11}
        loop={false}
        onProgress={handleProgress}
        onComplete={goNext}
      />

      {/* Subtle vignette overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120a0e]/85 via-transparent to-[#120a0e]/55" />

      {/* Top Skip Action */}
      <div className="absolute top-5 right-5 z-10 flex items-center gap-3">
        <button
          type="button"
          onClick={goNext}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#21151B]/75 px-4 py-1.5 text-xs font-medium text-[#DCEBFA] backdrop-blur-md transition hover:border-[#f8be38] hover:text-[#f8be38]"
        >
          Skip Intro <ArrowRight size={13} />
        </button>
      </div>

      {/* Center Brand Mark */}
      <div className="pointer-events-none absolute inset-x-0 top-10 flex flex-col items-center px-6 text-center sm:top-12">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-[#f8be38]" />
          <span className="text-[10px] font-semibold tracking-[0.35em] text-[#f8be38] uppercase">
            ORYN STUDIO
          </span>
          <span className="h-px w-8 bg-[#f8be38]" />
        </div>
        <h1 className="mt-3 font-serif text-3xl font-medium tracking-wide text-[#F8F7F5] sm:text-5xl">
          From foundation to{" "}
          <span className="italic text-[#f8be38]">feeling home.</span>
        </h1>
      </div>

      {/* Bottom Progress Bar */}
      <div className="absolute inset-x-0 bottom-8 z-10 mx-auto max-w-md px-6">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="text-[#BFD8EF]">{phase}</span>
          <span className="font-mono text-[#f8be38]">
            {Math.round(progress * 100)}%
          </span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#860239] via-[#f8be38] to-[#67b3ff] transition-[width] duration-100"
            style={{ width: `${Math.min(100, progress * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
