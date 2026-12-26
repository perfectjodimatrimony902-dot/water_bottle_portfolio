import { useEffect, useRef } from "react";
import Image from "next/image";
import { Link } from "@/__compat__/react-router-dom";
import { ArrowRight, Droplets, MapPin } from "lucide-react";
import styles from "./HomeHero.module.css";

interface WavePacket {
  centerX: number;
  bornAt: number;
  amp: number;
  speed: number;
  wavelength: number;
}

export function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas || typeof window === "undefined") return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = mqReduce.matches;

    let width = section.clientWidth || 1200;
    let height = section.clientHeight || 620;
    let dpr = 1;
    let samples = 56;
    let gradBack: CanvasGradient | null = null;
    let gradMid: CanvasGradient | null = null;
    let gradFront: CanvasGradient | null = null;

    const rebuildGradients = () => {
      const isMob = width < 640;
      const g1 = ctx.createLinearGradient(0, height * (isMob ? 0.75 : 0.65), 0, height);
      g1.addColorStop(0, "rgba(147, 197, 253, 0.19)");
      g1.addColorStop(1, "rgba(191, 219, 254, 0.34)");
      gradBack = g1;

      const g2 = ctx.createLinearGradient(0, height * (isMob ? 0.82 : 0.73), 0, height);
      g2.addColorStop(0, "rgba(56, 189, 248, 0.18)");
      g2.addColorStop(1, "rgba(125, 211, 252, 0.34)");
      gradMid = g2;

      const g3 = ctx.createLinearGradient(0, height * (isMob ? 0.88 : 0.81), 0, height);
      g3.addColorStop(0, "rgba(14, 165, 233, 0.16)");
      g3.addColorStop(1, "rgba(56, 189, 248, 0.30)");
      gradFront = g3;
    };

    const resize = () => {
      width = section.clientWidth || 1200;
      height = section.clientHeight || 620;
      const isMobileView = width < 768;
      // 1x DPR on mobile avoids ~4x redundant GPU pixel fill while keeping smooth curves
      dpr = isMobileView ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      samples = isMobileView ? 32 : 56;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildGradients();
    };
    resize();

    const packets: WavePacket[] = [];

    const spawnWavePacket = (px: number, amp: number, wavelength = 95, speed = 260) => {
      packets.push({
        centerX: Math.max(0, Math.min(width, px)),
        bornAt: performance.now() * 0.001,
        amp: Math.max(-24, Math.min(24, amp)),
        speed,
        wavelength,
      });
      if (packets.length > 8) packets.shift();
    };

    const pointer = {
      x: width * 0.5,
      y: height * 0.65,
      active: false,
      lastX: width * 0.5,
      lastSplashMs: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const dx = px - pointer.lastX;
      pointer.x = px;
      pointer.y = py;
      pointer.active = true;
      pointer.lastX = px;

      if (reduceMotion) return;

      const now = performance.now();
      if (now - pointer.lastSplashMs > 110) {
        pointer.lastSplashMs = now;
        const amp = Math.min(14, 5 + Math.abs(dx) * 0.18);
        spawnWavePacket(px, amp, 90, 240);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion) return;
      const rect = section.getBoundingClientRect();
      spawnWavePacket(e.clientX - rect.left, 20, 110, 290);
    };

    let lastScrollY = window.scrollY;
    let lastScrollSpawnMs = 0;
    let isVisible = true;

    const onScroll = () => {
      if (reduceMotion || !isVisible) {
        lastScrollY = window.scrollY;
        return;
      }
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      const now = performance.now();
      if (now - lastScrollSpawnMs > 140 && Math.abs(dy) > 6) {
        lastScrollSpawnMs = now;
        const amp = Math.min(12, Math.abs(dy) * 0.06);
        spawnWavePacket(width * 0.3, amp, 130, 220);
        spawnWavePacket(width * 0.72, -amp * 0.85, 130, 220);
      }
    };

    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave, { passive: true });
    section.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(section);

    let rafId = 0;
    let isRunning = false;

    const startLoop = () => {
      if (isRunning || reduceMotion) return;
      isRunning = true;
      rafId = requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (!isRunning) return;
      isRunning = false;
      cancelAnimationFrame(rafId);
    };

    const sampleInteractivePackets = (x: number, timeSec: number) => {
      let sum = 0;
      for (let p = 0; p < packets.length; p++) {
        const pk = packets[p];
        const age = timeSec - pk.bornAt;
        if (age < 0 || age > 2.4) continue;
        const dist = Math.abs(x - pk.centerX);
        const ringDist = dist - age * pk.speed;
        const env = Math.exp(-(ringDist * ringDist) / (pk.wavelength * pk.wavelength * 1.4));
        const timeDecay = Math.exp(-age * 1.35);
        sum += pk.amp * env * timeDecay * Math.cos((ringDist / pk.wavelength) * Math.PI * 2);
      }
      if (pointer.active) {
        const dx = x - pointer.x;
        sum -= Math.exp(-(dx * dx) / 22500) * 5.5;
      }
      return Math.max(-28, Math.min(28, sum));
    };

    const ptsX = new Float32Array(64);
    const ptsY = new Float32Array(64);

    const drawWaveLayer = (
      baseRatioY: number,
      timeSec: number,
      freqA: number,
      speedA: number,
      ampA: number,
      freqB: number,
      speedB: number,
      ampB: number,
      packetGain: number,
      fillGrad: CanvasGradient | null,
      crestStroke: string,
      crestWidth: number
    ) => {
      const baseY = height * baseRatioY;
      const n = samples;
      const hasPackets = !reduceMotion && (packets.length > 0 || pointer.active);

      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const x = u * width;
        const swell =
          Math.sin(u * freqA + timeSec * speedA) * ampA +
          Math.sin(u * freqB - timeSec * speedB) * ampB;
        const interactiveOffset = hasPackets ? sampleInteractivePackets(x, timeSec) * packetGain : 0;
        ptsX[i] = x;
        ptsY[i] = baseY + swell + interactiveOffset;
      }

      ctx.beginPath();
      ctx.moveTo(ptsX[0], ptsY[0]);
      for (let i = 1; i < n - 1; i++) {
        ctx.quadraticCurveTo(ptsX[i], ptsY[i], (ptsX[i] + ptsX[i + 1]) * 0.5, (ptsY[i] + ptsY[i + 1]) * 0.5);
      }
      ctx.lineTo(ptsX[n - 1], ptsY[n - 1]);
      ctx.lineTo(width, height + 4);
      ctx.lineTo(0, height + 4);
      ctx.closePath();

      if (fillGrad) {
        ctx.fillStyle = fillGrad;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.moveTo(ptsX[0], ptsY[0]);
      for (let i = 1; i < n - 1; i++) {
        ctx.quadraticCurveTo(ptsX[i], ptsY[i], (ptsX[i] + ptsX[i + 1]) * 0.5, (ptsY[i] + ptsY[i + 1]) * 0.5);
      }
      ctx.lineTo(ptsX[n - 1], ptsY[n - 1]);
      ctx.strokeStyle = crestStroke;
      ctx.lineWidth = crestWidth;
      ctx.stroke();
    };

    const renderFrame = (now: number) => {
      if (!isVisible && !reduceMotion) {
        isRunning = false;
        return;
      }

      const tSec = reduceMotion ? 0 : now * 0.001;
      for (let i = packets.length - 1; i >= 0; i--) {
        if (tSec - packets[i].bornAt > 2.4) packets.splice(i, 1);
      }

      ctx.clearRect(0, 0, width, height);
      const isNarrowMobile = width < 640;

      drawWaveLayer(
        isNarrowMobile ? 0.78 : 0.69,
        tSec,
        5.2,
        0.55,
        isNarrowMobile ? 7 : 10,
        9.4,
        0.85,
        isNarrowMobile ? 3.2 : 4.5,
        0.45,
        gradBack,
        "rgba(255, 255, 255, 0.58)",
        1.5
      );

      drawWaveLayer(
        isNarrowMobile ? 0.85 : 0.77,
        tSec,
        4.4,
        -0.72,
        isNarrowMobile ? 8 : 11,
        8.6,
        0.95,
        isNarrowMobile ? 3.5 : 5.0,
        0.75,
        gradMid,
        "rgba(255, 255, 255, 0.74)",
        1.8
      );

      drawWaveLayer(
        isNarrowMobile ? 0.91 : 0.85,
        tSec,
        6.0,
        0.92,
        isNarrowMobile ? 6 : 8,
        11.2,
        -1.15,
        isNarrowMobile ? 2.8 : 4.0,
        1.0,
        gradFront,
        "rgba(255, 255, 255, 0.88)",
        2.1
      );

      if (!reduceMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
              if (isVisible) {
                if (reduceMotion) renderFrame(performance.now());
                else startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(section);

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
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      section.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
      ro?.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.waterSection} aria-label="Hero">
      {/* Static pastel atmospheric glows (zero idle CSS animation over canvas on mobile) */}
      <div className={styles.pastelBackdrop} aria-hidden="true">
        <div className={`${styles.blob} ${styles.blobPink}`} />
        <div className={`${styles.blob} ${styles.blobPeach}`} />
        <div className={`${styles.blob} ${styles.blobSky}`} />
        <div className={`${styles.blob} ${styles.blobLavender}`} />
      </div>

      {/* Interactive shallow-water waves & pointer ripples */}
      <canvas ref={canvasRef} className={styles.interactiveCanvas} aria-hidden="true" />

      <div className="relative z-10 mx-auto grid max-w-[1400px] items-center gap-4 sm:gap-8 px-4 pt-2 pb-10 sm:px-6 sm:py-14 md:grid-cols-2 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left: Brand headline & details */}
        <div className="order-2 flex flex-col items-start md:order-1">
          <div className="inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full border border-[#0b52b8]/20 bg-white/88 md:bg-white/75 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#0b52b8] shadow-sm md:backdrop-blur-md">
            <Droplets className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#0284c7]" />
            <span className="truncate">Food &amp; Beverages · Drinking Water</span>
          </div>

          <h1 className="mt-4 sm:mt-5 font-display text-[1.85rem] font-extrabold leading-tight tracking-tight text-[#0c1d38] sm:text-4xl lg:text-5xl xl:text-[3.25rem]">
            Olen Mineral Water
            <span className="mt-1 block text-[#0b52b8]">With Added Minerals</span>
          </h1>

          <p className="mt-3 sm:mt-4 max-w-xl text-sm sm:text-lg leading-relaxed text-[#2d4363]">
            Pure, safe, and refreshing hydration — purified through multi-stage filtration and enriched with balanced minerals for everyday freshness.
          </p>

          <div className="mt-3.5 sm:mt-4 inline-flex items-start sm:items-center gap-2 text-xs sm:text-sm text-[#355075]">
            <MapPin className="mt-0.5 sm:mt-0 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#0284c7]" />
            <span>Hatkanangale Taluka, Near Sangli Kolhapur Highway, Kolhapur, Maharashtra</span>
          </div>

          <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3.5 pr-12 sm:pr-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-[#0c1d38] px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-[#0c1d38]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0b52b8]"
            >
              Order / Enquire Now
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
            <a
              href="#about"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0c1d38]/20 bg-white/90 md:bg-white/80 px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold text-[#0c1d38] shadow-sm md:backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0b52b8] hover:text-[#0b52b8] hover:bg-white"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Right: Optimized 182KB square OLEN splash WebP */}
        <div className="order-1 flex w-full justify-center md:order-2 md:justify-end">
          <div className="relative w-full max-w-[280px] sm:max-w-[400px] lg:max-w-[500px] overflow-hidden rounded-2xl border border-white/85 bg-white/82 md:bg-white/60 p-1.5 shadow-[0_24px_64px_-16px_rgba(12,29,56,0.20)] md:backdrop-blur-md">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl">
              <Image
                src="/images/olen-hero-splash.webp"
                alt="Olen Mineral Water — Premium Water with Added Minerals"
                fill
                priority
                quality={88}
                sizes="(max-width: 767px) 280px, (max-width: 1024px) 400px, 500px"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
