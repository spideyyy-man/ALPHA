import React from 'react';
import { CHAPTERS } from '../../data/productData';

interface ChapterRailProps {
  activeAct: number;
  onSelectChapter: (id: string) => void;
}

export const ChapterRail: React.FC<ChapterRailProps> = ({
  activeAct,
  onSelectChapter,
}) => {
  return (
    <nav
      aria-label="Story Chapters"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col items-end gap-3 pointer-events-auto"
    >
      {CHAPTERS.map((chap, idx) => {
        const isActive = activeAct === idx;
        return (
          <button
            key={chap.id}
            onClick={() => onSelectChapter(chap.id)}
            className="group flex items-center gap-3 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-aura-accent rounded"
            aria-current={isActive ? 'step' : undefined}
          >
            <span
              className={`text-[10px] font-mono uppercase tracking-[0.2em] transition-all duration-300 ${
                isActive
                  ? 'text-aura-text opacity-100 translate-x-0'
                  : 'text-white/35 opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0'
              }`}
            >
              {chap.code} // {chap.label}
            </span>
            <span
              className={`block h-[1px] transition-all duration-300 ${
                isActive
                  ? 'w-7 bg-aura-accent shadow-[0_0_8px_rgba(255,77,28,0.9)]'
                  : 'w-3 bg-white/25 group-hover:w-5 group-hover:bg-white/60'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
};
