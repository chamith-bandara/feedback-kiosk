"use client";

import { useEffect, useRef } from "react";

interface Props {
  onStart: () => void;
}

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export default function WelcomeScreen({ onStart }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let nodes: Node[] = [];

    const init = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(75, Math.max(32, Math.floor((width * height) / 18000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        r: Math.random() * 2.2 + 1.8,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = Math.min(180, Math.max(120, width * 0.14));

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(245, 184, 0, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 208, 0, 0.85)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(245, 184, 0, 0.14)";
        ctx.fill();
      }

      animId = window.requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener("resize", init);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", init);
    };
  }, []);

  return (
    <main
      onClick={onStart}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onStart();
      }}
      aria-label="Tap anywhere to start"
      className="kiosk relative flex min-h-screen w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-maroon via-maroon to-maroon-dark px-6 text-center text-white animate-fadeIn"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Subtle radial glow behind center content */}
      <div
        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-maroon-dark/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-w-3xl flex-col items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="mb-8 h-24 w-44 overflow-hidden rounded-[2rem] border border-gold/40 bg-white/95 ring-4 ring-white/10 shadow-[0_14px_40px_rgba(0,0,0,0.45),0_0_24px_rgba(245,184,0,0.18)]">
          <img src="/logo.png" alt="EDL Logo" className="h-full w-full scale-[1.45] object-cover" />
        </div>

        <h1 className="text-5xl font-extrabold tracking-tight text-white drop-shadow-md sm:text-7xl">
          Welcome to EDL
        </h1>

        <div className="my-6 h-1.5 w-28 rounded-full bg-gold" />

        <p className="text-2xl font-medium text-gold-bright/95 sm:text-4xl">
          Share your feedback with us
        </p>

        <p className="mt-14 animate-pulse text-xl font-semibold tracking-widest text-white/85 uppercase sm:text-2xl">
          Tap anywhere to start
        </p>
      </div>
    </main>
  );
}
