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

const WAVE_SAMPLES = 96;

export function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas || typeof window === "undefined") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = mqReduce.matches;

    let width = section.clientWidth || 1200;
    let height = section.clientHeight || 620;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = section.clientWidth || 1200;
      height = section.clientHeight || 620;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Bounded, unconditionally stable traveling wave packets spawned by hover/click/scroll
    const packets: WavePacket[] = [];

    const spawnWavePacket = (px: number, amp: number, wavelength = 95, speed = 260) => {
      packets.push({
        centerX: Math.max(0, Math.min(width, px)),
        bornAt: performance.now() * 0.001,
        amp: Math.max(-24, Math.min(24, amp)),
        speed,
        wavelength,
      });
      if (packets.length > 10) packets.shift();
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
      if (now - pointer.lastSplashMs > 95) {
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
      const px = e.clientX - rect.left;
      spawnWavePacket(px, 20, 110, 290);
    };

    let lastScrollY = window.scrollY;
    let lastScrollSpawnMs = 0;
    const onScroll = () => {
      if (reduceMotion) return;
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      const now = performance.now();
      if (now - lastScrollSpawnMs > 120 && Math.abs(dy) > 4) {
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

    let isVisible = true;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(section);

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(section);

    let rafId = 0;
    let lastTime = performance.now();

    const sampleInteractivePackets = (x: number, timeSec: number) => {
      let sum = 0;
      for (let p = 0; p < packets.length; p++) {
        const pk = packets[p];
        const age = timeSec - pk.bornAt;
        if (age < 0 || age > 2.4) continue;
        const dist = Math.abs(x - pk.centerX);
        const front = age * pk.speed;
        const ringDist = dist - front;
        const env = Math.exp(-(ringDist * ringDist) / (pk.wavelength * pk.wavelength * 1.4));
        const timeDecay = Math.exp(-age * 1.35);
        sum += pk.amp * env * timeDecay * Math.cos((ringDist / pk.wavelength) * Math.PI * 2);
      }
      // Subtle gentle lift directly beneath cursor when hovering near water
      if (pointer.active) {
        const dx = x - pointer.x;
        sum -= Math.exp(-(dx * dx) / (150 * 150)) * 5.5;
      }
      return Math.max(-28, Math.min(28, sum));
    };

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
      topColor: string,
      bottomColor: string,
      crestStroke: string,
      crestWidth: number
    ) => {
      const baseY = height * baseRatioY;
      const pts: { x: number; y: number }[] = [];

      for (let i = 0; i < WAVE_SAMPLES; i++) {
        const u = i / (WAVE_SAMPLES - 1);
        const x = u * width;
        const swell =
          Math.sin(u * freqA + timeSec * speedA) * ampA +
          Math.sin(u * freqB - timeSec * speedB) * ampB;
        const interactiveOffset = reduceMotion ? 0 : sampleInteractivePackets(x, timeSec) * packetGain;
        const y = baseY + swell + interactiveOffset;
        pts.push({ x, y });
      }

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);

      // Fill translucent water volume down to section floor
      ctx.lineTo(width, height + 4);
      ctx.lineTo(0, height + 4);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseY - 28, 0, height);
      grad.addColorStop(0, topColor);
      grad.addColorStop(1, bottomColor);
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate sunlit meniscus rim line along surface
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(last.x, last.y);
      ctx.strokeStyle = crestStroke;
      ctx.lineWidth = crestWidth;
      ctx.stroke();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const tSec = reduceMotion ? 0 : now * 0.001;
      for (let i = packets.length - 1; i >= 0; i--) {
        if (tSec - packets[i].bornAt > 2.4) packets.splice(i, 1);
      }

      if (isVisible || reduceMotion) {
        ctx.clearRect(0, 0, width, height);
        const isNarrowMobile = width < 640;

        // Back translucent periwinkle-aqua wave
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
          "rgba(147, 197, 253, 0.19)",
          "rgba(191, 219, 254, 0.34)",
          "rgba(255, 255, 255, 0.58)",
          1.5
        );

        // Middle crystal cyan wave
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
          "rgba(56, 189, 248, 0.18)",
          "rgba(125, 211, 252, 0.34)",
          "rgba(255, 255, 255, 0.74)",
          1.8
        );

        // Front pearlescent aqua wave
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
          "rgba(14, 165, 233, 0.16)",
          "rgba(56, 189, 248, 0.30)",
          "rgba(255, 255, 255, 0.88)",
          2.1
        );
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
      {/* Matching front-page pastel gradient & drifting atmospheric glows */}
      <div className={styles.pastelBackdrop} aria-hidden="true">
        <div className={`${styles.blob} ${styles.blobPink}`} />
        <div className={`${styles.blob} ${styles.blobPeach}`} />
        <div className={`${styles.blob} ${styles.blobSky}`} />
        <div className={`${styles.blob} ${styles.blobLavender}`} />
      </div>

      {/* Interactive 60fps shallow-water waves, pointer ripples & cursor-reactive glass bubbles */}
      <canvas ref={canvasRef} className={styles.interactiveCanvas} aria-hidden="true" />

      <div className="relative z-10 mx-auto grid max-w-[1400px] items-center gap-4 sm:gap-8 px-4 pt-2 pb-10 sm:px-6 sm:py-14 md:grid-cols-2 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left: Brand headline & details */}
        <div className="order-2 flex flex-col items-start md:order-1">
          <div className="inline-flex max-w-full items-center gap-1.5 sm:gap-2 rounded-full border border-[#0b52b8]/20 bg-white/75 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#0b52b8] shadow-sm backdrop-blur-md">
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
              className="inline-flex items-center gap-2 rounded-xl border border-[#0c1d38]/20 bg-white/80 px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold text-[#0c1d38] shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0b52b8] hover:text-[#0b52b8] hover:bg-white"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Right: Square OLEN Premium Water Splash Advertisement visual */}
        <div className="order-1 flex w-full justify-center md:order-2 md:justify-end">
          <div className="relative w-full max-w-[280px] sm:max-w-[400px] lg:max-w-[500px] overflow-hidden rounded-2xl border border-white/85 bg-white/60 p-1.5 shadow-[0_24px_64px_-16px_rgba(12,29,56,0.20)] backdrop-blur-md">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl">
              <Image
                src="/images/OLEN Premium Water Splash Advertisement (1).png"
                alt="Olen Mineral Water — Premium Water with Added Minerals"
                fill
                priority
                quality={90}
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
