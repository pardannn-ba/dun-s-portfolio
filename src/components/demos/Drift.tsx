import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { keyClass } from "@/components/Key";
import { useI18n } from "@/lib/i18n";
import { ACCENT_HEX } from "@/lib/palette";
import type { Theme } from "@/lib/theme";

interface Particle {
  x: number;
  y: number;
  life: number;
  color: number;
}

const COUNT = 380;
const REACH = 150;

const INKS: Record<Theme, { background: string; strokes: string[] }> = {
  light: {
    background: "#F8F5FB",
    strokes: [ACCENT_HEX.sky.deep, ACCENT_HEX.lilac.deep, ACCENT_HEX.rose.deep, ACCENT_HEX.peach.deep, "#2A2438"],
  },
  dark: {
    background: "#2E283D",
    strokes: [ACCENT_HEX.sky.base, ACCENT_HEX.lilac.base, ACCENT_HEX.rose.base, ACCENT_HEX.butter.base, "#EFE9F6"],
  },
};

/**
 * Flow-field sketch. Particles read an angle from overlapping sine waves and
 * step along it; a translucent wash each frame leaves the trails. The pointer
 * bends the field into a swirl. Pauses off-screen, and starts paused (with a
 * pre-drawn frame) for visitors who prefer reduced motion.
 */
export function Drift({ theme }: { theme: Theme }) {
  const { content } = useI18n();
  const copy = content.demos.drift;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [seed, setSeed] = useState(0);
  const playingRef = useRef(playing);
  const kickRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    playingRef.current = playing;
    if (playing) kickRef.current();
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const { background, strokes } = INKS[theme];
    const phaseA = Math.random() * 10;
    const phaseB = Math.random() * 10;
    const pointer = { x: 0, y: 0, active: false };
    const particles: Particle[] = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, life: 0, color: 0 }));

    let w = 0;
    let h = 0;
    let t = 0;
    let raf = 0;
    let inView = true;

    const spawn = (p: Particle) => {
      p.x = Math.random() * w;
      p.y = Math.random() * h;
      p.life = 60 + Math.random() * 180;
      p.color = Math.floor(Math.random() * strokes.length);
    };

    const step = () => {
      t += 0.004;
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";

      for (const p of particles) {
        let angle =
          (Math.sin(p.x * 0.0065 + phaseA + t) + Math.cos(p.y * 0.0075 + phaseB - t * 0.7)) * Math.PI +
          Math.sin((p.x + p.y) * 0.003 + t * 2);
        let speed = 1.5;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < REACH) {
            const pull = 1 - distance / REACH;
            angle = angle * (1 - pull) + (Math.atan2(dy, dx) + Math.PI / 2) * pull;
            speed += pull * 1.6;
          }
        }

        const nx = p.x + Math.cos(angle) * speed;
        const ny = p.y + Math.sin(angle) * speed;
        ctx.strokeStyle = strokes[p.color];
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        p.x = nx;
        p.y = ny;
        p.life -= 1;
        if (p.life <= 0 || nx < -5 || nx > w + 5 || ny < -5 || ny > h + 5) spawn(p);
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      raf = 0;
      if (!playingRef.current || !inView || document.hidden) return;
      step();
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    kickRef.current = kick;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);
      particles.forEach(spawn);
      // Always have something drawn, even when paused.
      for (let i = 0; i < 110; i++) step();
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const resizeObserver = new ResizeObserver(size);
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) kick();
    });
    intersection.observe(canvas);
    const onVisibility = () => {
      if (!document.hidden) kick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    size();
    kick();

    return () => {
      cancelAnimationFrame(raf);
      kickRef.current = () => undefined;
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [theme, seed]);

  return (
    <div className="rounded-[1.75rem] border border-line bg-surface p-4 sm:p-6">
      <canvas
        ref={canvasRef}
        className="block h-72 w-full touch-pan-y rounded-2xl sm:h-[26rem]"
        role="img"
        aria-label={copy.canvasAria}
      />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[40ch] text-[0.9rem] text-muted">
          {copy.hint}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setSeed((value) => value + 1)}
            className={keyClass({ size: "md" })}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {copy.newField}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-pressed={!playing}
            className={keyClass({ variant: "accent", size: "md", className: "min-w-[7.5rem]" })}
          >
            {playing ? (
              <Pause className="size-4" aria-hidden="true" />
            ) : (
              <Play className="size-4" aria-hidden="true" />
            )}
            {playing ? copy.pause : copy.play}
          </button>
        </div>
      </div>
    </div>
  );
}
