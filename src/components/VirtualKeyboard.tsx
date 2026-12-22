"use client";

import { useState } from "react";
import { Delete, ChevronDown, ArrowBigUp } from "lucide-react";
import type { Lang } from "@/lib/types";
import { KEYBOARD_ROWS } from "@/lib/keyboards";
import { dict } from "@/lib/i18n";

interface Props {
  lang: Lang;
  numeric?: boolean;
  onKey: (text: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onDone: () => void;
}

export default function VirtualKeyboard({ lang, numeric, onKey, onBackspace, onClear, onDone }: Props) {
  const [shift, setShift] = useState(false);
  const labels = dict[lang].kb;
  const rows = numeric ? [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["0"]] : KEYBOARD_ROWS[lang];

  // Keep focus in the text field: never let a key steal it.
  const keep = (e: React.SyntheticEvent) => e.preventDefault();

  const keyBase =
    "flex h-11 min-w-0 flex-1 items-center justify-center rounded-lg bg-white text-base font-semibold text-maroon-dark shadow active:scale-95 active:bg-gold sm:h-16 sm:rounded-xl sm:text-2xl";
  const actionBase =
    "flex h-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-bold shadow active:scale-95 sm:h-16 sm:gap-2 sm:rounded-xl sm:px-4 sm:text-lg";

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 animate-slideUp border-t-4 border-gold bg-maroon-dark p-2 shadow-[0_-8px_30px_rgba(0,0,0,0.35)] sm:p-3"
      onMouseDown={keep}
      onTouchStart={(e) => {
        // allow taps but avoid focus loss
        if ((e.target as HTMLElement).closest("button")) return;
      }}
    >
      <div className={`mx-auto flex flex-col gap-1.5 sm:gap-2 ${numeric ? "max-w-md" : "max-w-5xl"}`}>
        {rows.map((row, i) => (
          <div key={i} className="flex gap-1 sm:gap-1.5">
            {lang === "en" && !numeric && i === rows.length - 1 && (
              <button
                type="button"
                onMouseDown={keep}
                onClick={() => setShift((s) => !s)}
                className={`${keyBase} max-w-[44px] sm:max-w-[80px] ${shift ? "!bg-gold" : ""}`}
                aria-label="Shift"
              >
                <ArrowBigUp size={20} className="sm:h-[26px] sm:w-[26px]" />
              </button>
            )}
            {row.map((k) => {
              const out = lang === "en" && !numeric && shift ? k.toUpperCase() : k;
              return (
                <button
                  key={k}
                  type="button"
                  onMouseDown={keep}
                  onClick={() => {
                    onKey(out);
                    if (shift) setShift(false);
                  }}
                  className={keyBase}
                >
                  {out}
                </button>
              );
            })}
          </div>
        ))}
        <div className="flex gap-1.5">
          <button
            type="button"
            onMouseDown={keep}
            onClick={onClear}
            className={`${actionBase} bg-white/90 text-maroon`}
          >
            {labels.clear}
          </button>
          {!numeric && (
            <button
              type="button"
              onMouseDown={keep}
              onClick={() => onKey(" ")}
              className={`${actionBase} flex-1 bg-white text-maroon-dark`}
            >
              {labels.space}
            </button>
          )}
          <button
            type="button"
            onMouseDown={keep}
            onClick={onBackspace}
            className={`${actionBase} bg-white/90 text-maroon`}
          >
            <Delete size={24} />
            <span className="hidden sm:inline">{labels.backspace}</span>
          </button>
          <button
            type="button"
            onMouseDown={keep}
            onClick={onDone}
            className={`${actionBase} bg-gold text-maroon-dark`}
          >
            <ChevronDown size={24} />
            {labels.done}
          </button>
        </div>
      </div>
    </div>
  );
}
