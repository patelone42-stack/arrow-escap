import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onDone: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDone }) => {
  const [progress, setProgress] = useState(18);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onDone();
      return;
    }

    const t1 = window.setTimeout(() => setProgress(100), 60);
    const t2 = window.setTimeout(() => setFadingOut(true), 560);
    const t3 = window.setTimeout(() => onDone(), 760);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      role="presentation"
      className={[
        'fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-opacity duration-200 cursor-pointer',
        'bg-[linear-gradient(165deg,#DCF0FF_0%,#F2ECFF_52%,#FFEAF0_100%)]',
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100',
      ].join(' ')}
    >
      <div className="flex flex-col items-center text-center animate-pop-in">
        <div className="w-28 h-28 flex items-center justify-center drop-shadow-[0_10px_22px_rgba(91,44,36,0.22)]">
          <img
            src={`${import.meta.env.BASE_URL}app-icon-192.png`}
            alt="Silly Arrow Escape"
            className="w-full h-full object-contain"
          />
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight title-stroke mt-5">
          Silly Arrow Escape
        </h2>
        <p className="text-xs sm:text-sm font-semibold text-[#7A5948] mt-1">
          2,000-Level Logic Puzzle
        </p>

        <div className="w-44 h-2 rounded-full bg-[#EFE0C7] border border-[#DFB984] overflow-hidden mt-5">
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#34DE8F] to-[#16A765] transition-[width] duration-500 ease-out"
          />
        </div>
      </div>
    </div>
  );
};
