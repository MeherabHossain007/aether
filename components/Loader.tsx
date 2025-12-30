import React, { useEffect, useState } from "react";

export const Loader: React.FC<{ onComplete: () => void }> = ({
  onComplete,
}) => {
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Animate progress bar
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    const timeline = [
      setTimeout(() => setStage(1), 300),
      setTimeout(() => setStage(2), 2500),
      setTimeout(() => {
        setStage(3);
        setTimeout(onComplete, 800);
      }, 3200),
    ];

    return () => {
      timeline.forEach(clearTimeout);
      clearInterval(progressInterval);
    };
  }, [onComplete]);

  if (stage === 3) return null;

  return (
    <div
      className={`
        fixed inset-0 z-[100] bg-[#fafaf9] flex flex-col items-center justify-center
        transition-all duration-1000 ease-in-out
        ${
          stage === 2
            ? "opacity-0 pointer-events-none scale-105"
            : "opacity-100 scale-100"
        }
      `}
    >
      {/* Ambient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-stone-200/50 rounded-full filter blur-[100px] animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-stone-300/30 rounded-full filter blur-[120px] animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <div className="relative flex flex-col items-center gap-10">
        {/* Logo Mark */}
        <div
          className={`
          relative transition-all duration-1000 transform
          ${
            stage >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }
        `}
        >
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl italic tracking-[-0.02em] text-stone-900 font-light">
            Aether
          </h1>
          {/* Underline animation */}
          <div
            className={`
            absolute -bottom-3 left-1/2 -translate-x-1/2 h-px bg-stone-900 transition-all duration-1000 ease-out
            ${stage >= 1 ? "w-20 opacity-100" : "w-0 opacity-0"}
          `}
          />
        </div>

        {/* Volume indicator */}
        <div
          className={`
          flex items-center gap-4 transition-all duration-1000 delay-300
          ${
            stage >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }
        `}
        >
          <span className="w-8 h-px bg-stone-300" />
          <span className="text-[9px] uppercase tracking-[0.4em] text-stone-400 font-light">
            Volume 004
          </span>
          <span className="w-8 h-px bg-stone-300" />
        </div>

        {/* Progress bar */}
        <div
          className={`
          w-52 h-px bg-stone-200 overflow-hidden transition-all duration-1000 delay-500
          ${stage >= 1 ? "opacity-100" : "opacity-0"}
        `}
        >
          <div
            className="h-full bg-stone-800 transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Loading text */}
        <span
          className={`
          text-[8px] uppercase tracking-[0.35em] text-stone-400 transition-all duration-1000 delay-700 font-light
          ${stage >= 1 ? "opacity-100" : "opacity-0"}
        `}
        >
          Preparing your experience
        </span>
      </div>
    </div>
  );
};
