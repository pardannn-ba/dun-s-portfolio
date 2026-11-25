import { useEffect, useRef } from "react";
import { ACCENT_HEX, type Accent } from "@/lib/palette";
import type { Theme } from "@/lib/theme";

const GAP = 30;
const RADIUS = 170;
const BASE: Record<Theme, string> = { light: "#D0C6DF", dark: "#3C344F" };

/**
 * Background: a quiet dot grid (think keyboard plate) where the dots near the
 * mouse swell and take on the current page's accent. It only redraws while
 * the pointer is moving, so it costs nothing at rest; on touch devices and
 * with reduced motion it is simply a static grid.
 */
export function DotField({ theme, accent }: { theme: Theme; accent: Accent }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paint = useRef({ base: BASE[theme], hot: ACCENT_HEX[accent].deep });
  const redraw = useRef<() => void>(() => undefined);

  useEffect(() => {
    paint.current = { base: BASE[theme], hot: ACCENT_HEX[accent].deep };
    redraw.current();
  }, [theme, accent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const interactive =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;
    let amp = 0;
    let ampTarget = 0;
    let raf = 0;

    const draw = () => {
      const { base, hot } = paint.current;
      ctx.clearRect(0, 0, w, h);
      const ox = (w % GAP) / 2 + GAP / 2;
      const oy = (h % GAP) / 2 + GAP / 2;

      ctx.fillStyle = base;
      for (let y = oy; y < h; y += GAP) {
        for (let x = ox; x < w; x += GAP) ctx.fillRect(x - 1, y - 1, 2, 2);
      }

      if (amp <= 0.01) return;
      ctx.fillStyle = hot;
      const x0 = ox + Math.max(0, Math.ceil((px - RADIUS - ox) / GAP)) * GAP;
      const y0 = oy + Math.max(0, Math.ceil((py - RADIUS - oy) / GAP)) * GAP;
      for (let y = y0; y <= py + RADIUS && y < h; y += GAP) {
        for (let x = x0; x <= px + RADIUS && x < w; x += GAP) {
          const d = Math.hypot(x - px, y - py);
          if (d > RADIUS) continue;
          const f = (1 - d / RADIUS) ** 2 * amp;
          ctx.globalAlpha = Math.min(1, f * 1.5);
          ctx.beginPath();
          ctx.arc(x, y, 1 + f * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      raf = 0;
      px += (tx - px) * 0.16;
      py += (ty - py) * 0.16;
      amp += (ampTarget - amp) * 0.1;
      draw();
      const moving =
        Math.abs(tx - px) > 0.4 || Math.abs(ty - py) > 0.4 || Math.abs(ampTarget - amp) > 0.01;
      if (moving) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (ampTarget === 0) {
        px = e.clientX;
        py = e.clientY;
      }
      tx = e.clientX;
      ty = e.clientY;
      ampTarget = 1;
      kick();
    };
    const onLeave = () => {
      ampTarget = 0;
      kick();
    };

    redraw.current = draw;
    resize();
    window.addEventListener("resize", resize);
    if (interactive) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("mouseleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      redraw.current = () => undefined;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
