import { useEffect, useRef, type ReactNode } from "react";
import styles from "./HomeWaterShowcase.module.css";

interface RippleRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface FloatingBubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  alpha: number;
}

export function HomeWaterShowcase({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof window === "undefined") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = mqReduce.matches;

    let width = window.innerWidth || 1440;
    let height = window.innerHeight || 900;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth || 1440;
      height = window.innerHeight || 900;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ripples: RippleRing[] = [];
    const bubbles: FloatingBubble[] = Array.from({ length: 30 }, (_, i) => ({
      x: ((i * 137.5) % 100) * 0.01 * width,
      y: ((i * 61.8) % 100) * 0.01 * height,
      r: 3.0 + (i % 5) * 1.9,
      vy: 22 + (i % 4) * 8,
      phase: i * 0.9,
      alpha: 0.28 + (i % 4) * 0.1,
    }));

    const pointer = {
      lastX: width * 0.5,
      lastSplashMs: 0,
    };

    const getShowcaseClip = () => {
      const rect = container.getBoundingClientRect();
      const top = Math.max(0, rect.top);
      const bottom = Math.min(height, rect.bottom);
      return { top, bottom, visible: bottom > top + 2 };
    };

    const onPointerMove = (e: PointerEvent) => {
      const { top, bottom, visible } = getShowcaseClip();
      if (!visible || e.clientY < top || e.clientY > bottom) return;
      const dx = e.clientX - pointer.lastX;
      pointer.lastX = e.clientX;

      if (reduceMotion) return;

      const now = performance.now();
      if (now - pointer.lastSplashMs > 95) {
        pointer.lastSplashMs = now;
        ripples.push({
          x: e.clientX,
          y: e.clientY,
          r: 6,
          maxR: 58 + Math.min(40, Math.abs(dx) * 1.2),
          alpha: 0.36,
        });
        if (ripples.length > 14) ripples.shift();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion) return;
      const { top, bottom, visible } = getShowcaseClip();
      if (!visible || e.clientY < top || e.clientY > bottom) return;

      ripples.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 120, alpha: 0.58 });
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let isIntersecting = true;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isIntersecting = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { top, bottom, visible } = getShowcaseClip();
      if ((isIntersecting || reduceMotion) && visible) {
        ctx.clearRect(0, 0, width, height);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, top, width, bottom - top);
        ctx.clip();

        const tSec = reduceMotion ? 0 : now * 0.001;

        // Expanding cursor ripple rings across Section 1 & Section 2
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 90 * dt;
          rp.alpha *= Math.pow(0.24, dt);
          if (rp.r >= rp.maxR || rp.alpha < 0.02) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.36, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${rp.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r * 0.72, rp.r * 0.26, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(rp.alpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1.0;
          ctx.stroke();
        }

        // Autonomous upward rising 3D glass bubbles (unaffected by scroll or vertical cursor moves)
        for (const b of bubbles) {
          if (!reduceMotion) {
            b.y -= b.vy * dt;
            b.x += Math.sin(tSec * 1.4 + b.phase) * 9 * dt;

            if (b.y < top - 16) {
              b.y = bottom - 8;
              b.x = Math.random() * width;
            }
            if (b.x < -20) b.x = width + 18;
            if (b.x > width + 20) b.x = -18;
          }

          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 244, 255, ${(b.alpha * 0.58).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(11, 82, 184, ${(b.alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(
            b.x - b.r * 0.34,
            b.y - b.r * 0.34,
            Math.max(1.2, b.r * 0.28),
            0,
            Math.PI * 2
          );
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.92, b.alpha + 0.34).toFixed(3)})`;
          ctx.fill();
        }

        ctx.restore();
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (reduceMotion) {
      renderFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    const onReduceChange = () => {
      reduceMotion = mqReduce.matches;
      if (reduceMotion) {
        cancelAnimationFrame(rafId);
        renderFrame(performance.now());
      } else {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    mqReduce.addEventListener("change", onReduceChange);

    return () => {
      cancelAnimationFrame(rafId);
      mqReduce.removeEventListener("change", onReduceChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      io?.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.showcase}>
      <canvas ref={canvasRef} className={styles.sharedCanvas} aria-hidden="true" />
      {children}
    </div>
  );
}
