import { useEffect, useState } from "react";
import { Smartphone } from "lucide-react";

/**
 * Friendly mobile-only guidance popup shown when a phone opens the
 * Design Studio in portrait mode. Auto-dismisses when rotated to landscape
 * and re-appears if rotated back to portrait. Never shows on tablets/desktops.
 */
export default function RotateDeviceModal() {
  const [isMobilePortrait, setIsMobilePortrait] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isPhone = Math.min(w, h) <= 640;
      const isPortrait = h > w;
      const shouldShow = isPhone && isPortrait;

      setIsMobilePortrait((prev) => {
        // Re-show guidance automatically whenever user returns to portrait
        if (shouldShow && !prev) {
          setDismissed(false);
        }
        // Trigger smooth canvas resize when switching to landscape
        if (!shouldShow && prev) {
          setTimeout(() => window.dispatchEvent(new Event("resize")), 120);
        }
        return shouldShow;
      });
    };

    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);
    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  if (!isMobilePortrait || dismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rotate your device to landscape"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#150c11]/92 p-5 text-center backdrop-blur-md"
    >
      <div className="w-full max-w-xs rounded-2xl border border-[#f8be38]/40 bg-[#21151B] p-6 text-[#F8F7F5] shadow-2xl">
        {/* Animated Rotating Phone Icon */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#f8be38]/35 bg-[#860239]/25 text-[#f8be38]">
          <Smartphone
            size={30}
            className="animate-[oryn-rotate_2.2s_ease-in-out_infinite]"
          />
        </div>

        <h2 className="font-serif text-2xl font-medium text-[#F8F7F5]">
          Rotate Your Device
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-white/75">
          For the best design experience, please rotate your phone to landscape
          mode.
        </p>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="mt-5 w-full rounded-lg bg-[#f8be38] py-2.5 text-xs font-semibold text-[#21151B] transition hover:bg-[#ffcf5d]"
        >
          Got it, Continue
        </button>
      </div>
    </div>
  );
}
