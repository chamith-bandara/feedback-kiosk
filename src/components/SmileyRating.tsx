"use client";

import type { Rating } from "@/lib/types";
import { RATINGS } from "@/lib/types";

const COLORS: Record<Rating, string> = {
  5: "#2E9E36",
  4: "#8CC63F",
  3: "#FFD200",
  2: "#F39200",
  1: "#E62020",
};

const STROKE = "#2B2B2B";

export function SmileyFace({ value, size = 96, className }: { value: Rating; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill={COLORS[value]} stroke={STROKE} strokeWidth="6" />
      {/* eyes */}
      <circle cx="34" cy="40" r="5.5" fill={STROKE} />
      <circle cx="66" cy="40" r="5.5" fill={STROKE} />
      {value === 5 && (
        <path d="M24 56 Q50 90 76 56 Z" fill={STROKE} stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
      )}
      {value === 4 && (
        <path d="M30 60 Q50 78 70 60" fill="none" stroke={STROKE} strokeWidth="6" strokeLinecap="round" />
      )}
      {value === 3 && (
        <path d="M32 66 H68" fill="none" stroke={STROKE} strokeWidth="6" strokeLinecap="round" />
      )}
      {value === 2 && (
        <path d="M30 72 Q50 56 70 72" fill="none" stroke={STROKE} strokeWidth="6" strokeLinecap="round" />
      )}
      {value === 1 && (
        <path d="M26 78 Q50 48 74 78" fill="none" stroke={STROKE} strokeWidth="7" strokeLinecap="round" />
      )}
    </svg>
  );
}

interface Props {
  title: string;
  labels: Record<Rating, string>;
  value: Rating | null;
  onChange: (v: Rating) => void;
}

export default function SmileyRating({ title, labels, value, onChange }: Props) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-bold text-maroon sm:text-2xl">{title}</h2>
      <div
        role="radiogroup"
        aria-label={title}
        className="grid grid-cols-5 items-start gap-1 rounded-2xl border-4 border-gold bg-white p-2 sm:gap-4 sm:p-4"
      >
        {RATINGS.map((r) => {
          const selected = value === r;
          return (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={labels[r]}
              onClick={() => onChange(r)}
              className={`flex flex-col items-center justify-start gap-1.5 rounded-xl border-2 p-1.5 transition-all duration-200 active:scale-95 sm:gap-2 sm:rounded-2xl sm:border-4 sm:p-2 ${
                selected
                  ? "scale-105 border-gold bg-gold/20 shadow-md"
                  : "border-transparent hover:bg-warm"
              }`}
            >
              <div className={`transition-transform duration-200 ${selected ? "scale-110" : ""}`}>
                <SmileyFace value={r} className="h-11 w-11 sm:h-20 sm:w-20 md:h-24 md:w-24" />
              </div>
              <span
                className={`min-h-[2rem] text-center text-[11px] font-semibold leading-tight sm:min-h-[2.5rem] sm:max-w-[125px] sm:text-base ${
                  selected ? "text-maroon" : "text-gray-700"
                }`}
              >
                {labels[r]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
