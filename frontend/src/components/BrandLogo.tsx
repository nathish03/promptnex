import React from 'react';

interface BrandLogoProps {
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  showTagline = false,
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      {/* Original PromptPro geometric prism-chevron logo */}
      <div
        className={`${iconSize} relative shrink-0 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 p-[1.5px] shadow-lg shadow-indigo-500/30 transition-transform duration-300 group-hover:scale-105`}
      >
        <div className="w-full h-full rounded-[10px] bg-[#070c21] flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 via-transparent to-cyan-400/20" />
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="w-[70%] h-[70%] relative z-10"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ppGradA" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            {/* Outer prompt bracket / sharp chevron */}
            <path
              d="M6.5 9.5L15 16L6.5 22.5"
              stroke="url(#ppGradA)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Rising command bar / spark beam */}
            <path
              d="M17.5 21.5H25.5"
              stroke="url(#ppGradA)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Four-point precision diamond spark */}
            <path
              d="M22.2 6.5L23.5 9.7L26.7 11L23.5 12.3L22.2 15.5L20.9 12.3L17.7 11L20.9 9.7L22.2 6.5Z"
              fill="#38bdf8"
            />
          </svg>
        </div>
      </div>

      <div className="flex flex-col leading-none">
        <span className={`font-display font-extrabold tracking-tight ${textSize} text-white`}>
          Prompt<span className="gradient-text">Pro</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-medium tracking-wider uppercase text-slate-400 mt-1">
            Better Prompts, Better Answers
          </span>
        )}
      </div>
    </div>
  );
};
