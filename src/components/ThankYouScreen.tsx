"use client";

import type { CSSProperties } from "react";

interface Props {
  thanks: string;
  thanksSub: string;
  resetting: string;
  secondsLeft: number;
}

const SPARKLES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 360) / 12;
  const dist = i % 2 === 0 ? 96 : 78;
  const rad = (angle * Math.PI) / 180;
  return {
    tx: `${Math.round(Math.cos(rad) * dist)}px`,
    ty: `${Math.round(Math.sin(rad) * dist)}px`,
    size: i % 3 === 0 ? 10 : 7,
  };
});

export default function ThankYouScreen({ thanks, thanksSub, resetting, secondsLeft }: Props) {
  return (
    <main className="kiosk flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-maroon via-maroon to-maroon-dark px-6 text-center text-white animate-fadeIn">
      {/* Animated Checkmark + One-time Sparkle Burst */}
      <div className="relative flex h-36 w-36 items-center justify-center">
        {SPARKLES.map((s, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="animate-sparkle pointer-events-none absolute rounded-full bg-gold-bright shadow-[0_0_10px_rgba(255,240,0,0.85)]"
            style={
              {
                width: `${s.size}px`,
                height: `${s.size}px`,
                "--tx": s.tx,
                "--ty": s.ty,
              } as CSSProperties
            }
          />
        ))}

        <svg viewBox="0 0 120 120" className="h-36 w-36 drop-shadow-[0_8px_24px_rgba(255,240,0,0.28)]" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="rgba(255, 240, 0, 0.14)" />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="#FFF000"
            strokeWidth="7"
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
            className="animate-draw-circle"
          />
          <path
            d="M36 62 L52 78 L84 44"
            fill="none"
            stroke="#FFF000"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-draw-tick"
          />
        </svg>
      </div>

      <h1 className="animate-fade-slide-up-1 mt-8 text-5xl font-extrabold tracking-tight sm:text-6xl">{thanks}</h1>
      <p className="animate-fade-slide-up-2 mt-4 text-2xl font-medium text-gold-bright sm:text-3xl">{thanksSub}</p>

      <div className="mt-12 w-full max-w-xl">
        <div className="h-4 overflow-hidden rounded-full bg-maroon-dark/90 ring-1 ring-gold/30">
          <div className="animate-progress-fill h-full rounded-full bg-gradient-to-r from-gold to-gold-bright" />
        </div>
        <p className="mt-4 text-xl font-medium text-white/90">
          {resetting} {secondsLeft}s...
        </p>
      </div>
    </main>
  );
}
