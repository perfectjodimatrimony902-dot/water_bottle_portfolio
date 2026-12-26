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

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = mqReduce.matches;

    let width = window.innerWidth || 1440;
    let height = window.innerHeight || 900;
    let dpr = 1;
    let cachedDocTop = 0;
    let cachedHeight = height * 2;
    let bubbles: FloatingBubble[] = [];

    const syncBounds = () => {
      // Read layout metrics only on resize/observer — never inside the rAF paint loop
      const rect = container.getBoundingClientRect();
      cachedDocTop = rect.top + window.scrollY;
      cachedHeight = container.offsetHeight || rect.height || height * 2;
    };

    const initBubbles = () => {
      const count = width < 768 ? 12 : 20;
      bubbles = Array.from({ length: count }, (_, i) => ({
        x: ((i * 137.5) % 100) * 0.01 * width,
        y: ((i * 61.8) % 100) * 0.01 * height,
        r: 3.0 + (i % 5) * 1.8,
        vy: 22 + (i % 4) * 8,
        phase: i * 0.9,
        alpha: 0.28 + (i % 4) * 0.1,
      }));
    };

    const resize = () => {
      width = window.innerWidth || 1440;
      height = window.innerHeight || 900;
      const rawDpr = window.devicePixelRatio || 1;
      // Cap mobile canvas at 1x DPR & desktop at 1.5x to prevent GPU memory crashes
      dpr = width < 768 ? 1 : Math.min(rawDpr, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncBounds();
      initBubbles();
    };
    resize();

    const ripples: RippleRing[] = [];
    const pointer = { lastX: width * 0.5, lastSplashMs: 0 };

    const getShowcaseClip = () => {
      const scrollY = window.scrollY;
      const relTop = cachedDocTop - scrollY;
      const relBottom = relTop + cachedHeight;
      const top = Math.max(0, relTop);
      const bottom = Math.min(height, relBottom);
      return { top, bottom, visible: bottom > top + 2 };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduceMotion) return;
      const { top, bottom, visible } = getShowcaseClip();
      if (!visible || e.clientY < top || e.clientY > bottom) return;
      const dx = e.clientX - pointer.lastX;
      pointer.lastX = e.clientX;

      const now = performance.now();
      if (now - pointer.lastSplashMs > 110) {
        pointer.lastSplashMs = now;
        ripples.push({
          x: e.clientX,
          y: e.clientY,
          r: 6,
          maxR: 56 + Math.min(36, Math.abs(dx) * 1.1),
          alpha: 0.34,
        });
        if (ripples.length > 10) ripples.shift();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion) return;
      const { top, bottom, visible } = getShowcaseClip();
      if (!visible || e.clientY < top || e.clientY > bottom) return;

      ripples.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 110, alpha: 0.52 });
      if (ripples.length > 10) ripples.shift();
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncBounds) : null;
    ro?.observe(container);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let rafId = 0;
    let isRunning = false;
    let isIntersecting = true;
    let lastTime = performance.now();

    const startLoop = () => {
      if (isRunning || reduceMotion) return;
      isRunning = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (!isRunning) return;
      isRunning = false;
      cancelAnimationFrame(rafId);
    };

    const renderFrame = (now: number) => {
      if (!isIntersecting && !reduceMotion) {
        isRunning = false;
        ctx.clearRect(0, 0, width, height);
        return;
      }

      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const { top, bottom, visible } = getShowcaseClip();
      ctx.clearRect(0, 0, width, height);

      if (visible) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, top, width, bottom - top);
        ctx.clip();

        const tSec = reduceMotion ? 0 : now * 0.001;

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
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isIntersecting = entries[0]?.isIntersecting ?? true;
              if (isIntersecting) {
                syncBounds();
                if (reduceMotion) renderFrame(performance.now());
                else startLoop();
              } else {
                stopLoop();
                ctx.clearRect(0, 0, width, height);
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(container);

    if (reduceMotion) {
      renderFrame(performance.now());
    } else {
      startLoop();
    }

    const onReduceChange = () => {
      reduceMotion = mqReduce.matches;
      if (reduceMotion) {
        stopLoop();
        renderFrame(performance.now());
      } else {
        startLoop();
      }
    };
    mqReduce.addEventListener("change", onReduceChange);

    return () => {
      stopLoop();
      mqReduce.removeEventListener("change", onReduceChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      ro?.disconnect();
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
