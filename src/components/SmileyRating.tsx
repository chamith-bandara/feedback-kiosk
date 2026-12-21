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

export function SmileyFace({ value, size = 96 }: { value: Rating; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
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
    <div className="rounded-3xl border-2 border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 border-l-8 border-gold pl-3 text-2xl font-bold text-maroon">{title}</h3>
      <div role="radiogroup" aria-label={title} className="grid grid-cols-5 gap-2">
        {RATINGS.map((r) => {
          const selected = value === r;
          return (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(r)}
              className={`flex min-h-[150px] flex-col items-center justify-start gap-2 rounded-2xl p-2 transition-all duration-200 active:scale-95 ${
                selected
                  ? "scale-105 bg-gold/20 ring-4 ring-gold"
                  : value !== null
                    ? "opacity-60"
                    : "hover:bg-warm"
              }`}
            >
              <div className={`transition-transform duration-200 ${selected ? "scale-110" : ""}`}>
                <SmileyFace value={r} />
              </div>
              <span
                className={`text-center text-sm font-semibold leading-tight sm:text-base ${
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
