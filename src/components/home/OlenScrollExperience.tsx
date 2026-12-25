import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import {
  BOTTLE_INNER_CLIP_PATH,
  FULL_BOTTLE_BUBBLES,
  LIQUID_BUBBLES,
  OLEN_STAGES,
  STICKER_EXCLUSION_PATH,
  WATER_TRAVEL_Y,
} from "./olenStages";
import styles from "./OlenScrollExperience.module.css";

gsap.registerPlugin(ScrollTrigger);

// Calm baseline waves (initial SSR paths centered at y=184 inside 864x1152; wide x-margin prevents slosh corner clipping)
const WAVE_MIN_X = 40;
const WAVE_MAX_X = 824;
const WAVE_SAMPLES = 29;

function buildDynamicWavePaths(
  baseY: number,
  phase: number,
  amp: number,
  harmonicPhase: number
): { crest: string; fill: string } {
  const step = (WAVE_MAX_X - WAVE_MIN_X) / (WAVE_SAMPLES - 1);
  const pts: { x: number; y: number }[] = [];

  for (let i = 0; i < WAVE_SAMPLES; i++) {
    const x = WAVE_MIN_X + i * step;
    const dx = x - 256;
    const primary = Math.sin(dx * 0.0235 - phase);
    const chop = 0.36 * Math.sin(dx * 0.0485 + harmonicPhase);
    const y = baseY + amp * (primary + chop);
    pts.push({ x, y });
  }

  let crest = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = ((pts[i].x + pts[i + 1].x) * 0.5).toFixed(1);
    const my = ((pts[i].y + pts[i + 1].y) * 0.5).toFixed(1);
    crest += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  crest += ` T ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;

  const fill = `${crest} L ${WAVE_MAX_X} 1450 L ${WAVE_MIN_X} 1450 Z`;
  return { crest, fill };
}

const INITIAL_FRONT_WAVE = buildDynamicWavePaths(184, 0, 3.2, 0);
const INITIAL_BACK_WAVE = buildDynamicWavePaths(177, Math.PI * 0.85, 2.6, 0.5);

export function OlenScrollExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef<HTMLElement>(null);
  const bottleUnitRef = useRef<HTMLDivElement>(null);
  const waterOpacityRef = useRef<SVGGElement>(null);
  const waterOpacityHighlightRef = useRef<SVGGElement>(null);
  const waterLevelRef = useRef<SVGGElement>(null);
  const waterLevelHighlightRef = useRef<SVGGElement>(null);
  const waterSloshRef = useRef<SVGGElement>(null);
  const waterSloshHighlightRef = useRef<SVGGElement>(null);
  const waterDeepRef = useRef<SVGGElement>(null);
  const waterMineralRef = useRef<SVGGElement>(null);
  const waterCrestRef = useRef<SVGGElement>(null);
  const waterBubblesRef = useRef<SVGGElement>(null);
  const particlesRef = useRef<SVGGElement>(null);

  // Dynamic wave path refs updated smoothly by scroll velocity
  const waveBackFillRef = useRef<SVGPathElement>(null);
  const waveFrontFillBodyRef = useRef<SVGPathElement>(null);
  const waveFrontFillShadeRef = useRef<SVGPathElement>(null);
  const waveFrontCrestDeepRef = useRef<SVGPathElement>(null);
  const waveMineralBackFillRef = useRef<SVGPathElement>(null);
  const waveMineralFrontFillRef = useRef<SVGPathElement>(null);
  const waveBackCrestHiRef = useRef<SVGPathElement>(null);
  const waveFrontCrestGlowRef = useRef<SVGPathElement>(null);
  const waveFrontCrestSpecRef = useRef<SVGPathElement>(null);

  const heroPanelRef = useRef<HTMLDivElement>(null);
  const verticalStdRef = useRef<HTMLDivElement>(null);
  const scrollPromptRef = useRef<HTMLDivElement>(null);
  const stageListWrapRef = useRef<HTMLDivElement>(null);
  const mobileDotsWrapRef = useRef<HTMLDivElement>(null);
  const stagePanelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mineralsPanelRef = useRef<HTMLDivElement>(null);

  const [activeStageIndex, setActiveStageIndex] = useState<number>(-1);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [orderOpen, setOrderOpen] = useState<boolean>(false);
  const [orderSubmitted, setOrderSubmitted] = useState<boolean>(false);
  const [orderPack, setOrderPack] = useState<string>("1L × 12 Bottle Case");
  const [orderName, setOrderName] = useState<string>("");
  const [orderPhone, setOrderPhone] = useState<string>("");
  const [orderNotes, setOrderNotes] = useState<string>("");

  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const pinned = pinnedRef.current;
    if (!pinned) return;

    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";

    let lastStageIdx = -1;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const { isDesktop } = context.conditions as {
          isDesktop: boolean;
          isMobile: boolean;
        };

        // Initial states
        const bottleHeroX = isDesktop ? Math.min(window.innerWidth * 0.22, 300) : 0;

        gsap.set(bottleUnitRef.current, {
          x: bottleHeroX,
          y: 0,
        });

        gsap.set([waterOpacityRef.current, waterOpacityHighlightRef.current], { opacity: 0 });
        gsap.set([waterLevelRef.current, waterLevelHighlightRef.current], { y: WATER_TRAVEL_Y });
        gsap.set([waterSloshRef.current, waterSloshHighlightRef.current], {
          rotation: 0,
          svgOrigin: "432 184",
        });
        gsap.set(waterDeepRef.current, { opacity: 1 });
        gsap.set(waterMineralRef.current, { opacity: 0 });
        gsap.set(waterCrestRef.current, { opacity: 1 });
        gsap.set(waterBubblesRef.current, { opacity: 0 });
        gsap.set(particlesRef.current, { opacity: 0, y: 36 });

        // Live mouse-scroll-speed physics state for liquid waves & damped slosh oscillation
        let currentTimelineT = 0;
        let wheelEnergy = 0;
        let wheelDirectionVel = 0;
        let waveAmp = 3.2;
        let frontPhase = 0;
        let backPhase = Math.PI * 0.85;
        let sloshAngle = 0;
        let sloshVel = 0;

        const handleWheelImpulse = (e: WheelEvent) => {
          const factor = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 320 : 1;
          const dy = e.deltaY * factor;
          const absMag = Math.min(1, (Math.abs(dy) + Math.abs(e.deltaX * factor)) / 260);
          wheelEnergy = Math.max(wheelEnergy, absMag);
          const dir = dy === 0 ? 0 : dy > 0 ? 1 : -1;
          wheelDirectionVel = Math.max(-1, Math.min(1, wheelDirectionVel + dir * absMag * 0.85));
        };

        window.addEventListener("wheel", handleWheelImpulse, { passive: true });

        const tickWaves = (_time: number, deltaMs: number) => {
          const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
          const stVel = scrollTriggerRef.current ? scrollTriggerRef.current.getVelocity() : 0;

          // Combine instantaneous ScrollTrigger speed & mouse wheel energy into normalized intensity 0..1
          const scrollSpeedNorm = Math.min(1, Math.abs(stVel) / 1450);
          const speedIntensity = Math.min(1, Math.max(scrollSpeedNorm, wheelEnergy));

          // Decay mouse wheel impulses smoothly when scrolling stops
          wheelEnergy *= Math.pow(0.08, dt);
          wheelDirectionVel *= Math.pow(0.06, dt);

          // Skip expensive DOM path updates before water enters view
          if (currentTimelineT < 18) return;

          // Damping when bottle reaches full Mineralization state vs active Filling waves
          const activeFactor = currentTimelineT >= 84 ? 0.35 : 1;
          const targetAmp = (3.0 + speedIntensity * 14.0) * activeFactor;
          const ampEase = targetAmp > waveAmp ? 1 - Math.pow(0.0005, dt) : 1 - Math.pow(0.28, dt);
          waveAmp += (targetAmp - waveAmp) * ampEase;

          // Horizontal ripple phase accelerates directly with scroll speed (1.6 rad/s calm -> ~10 rad/s rapid)
          const waveSpeed = 1.65 + speedIntensity * 8.4;
          frontPhase += waveSpeed * dt;
          backPhase -= waveSpeed * 0.72 * dt;

          // Underdamped pendulum spring slosh (tilts with scroll velocity, oscillates naturally to rest)
          const combinedSignedVel = Math.max(
            -1,
            Math.min(1, stVel / 1300 + wheelDirectionVel * 0.7)
          );
          const targetRot = currentTimelineT < 85 ? combinedSignedVel * 5.6 : 0;
          const springAccel = (targetRot - sloshAngle) * 32 - sloshVel * 4.4;
          sloshVel += springAccel * dt;
          sloshAngle += sloshVel * dt;

          if (Math.abs(sloshAngle) > 0.01 || Math.abs(sloshVel) > 0.01) {
            gsap.set([waterSloshRef.current, waterSloshHighlightRef.current], {
              rotation: sloshAngle,
            });
          }

          const harmonicFront = -frontPhase * 1.45;
          const harmonicBack = backPhase * 1.35;
          const front = buildDynamicWavePaths(184, frontPhase, waveAmp, harmonicFront);
          const back = buildDynamicWavePaths(177, backPhase, waveAmp * 0.78, harmonicBack);

          waveBackFillRef.current?.setAttribute("d", back.fill);
          waveFrontFillBodyRef.current?.setAttribute("d", front.fill);
          waveFrontFillShadeRef.current?.setAttribute("d", front.fill);
          waveFrontCrestDeepRef.current?.setAttribute("d", front.crest);
          waveMineralBackFillRef.current?.setAttribute("d", back.fill);
          waveMineralFrontFillRef.current?.setAttribute("d", front.fill);
          waveBackCrestHiRef.current?.setAttribute("d", back.crest);
          waveFrontCrestGlowRef.current?.setAttribute("d", front.crest);
          waveFrontCrestSpecRef.current?.setAttribute("d", front.crest);
        };

        gsap.ticker.add(tickWaves);

        gsap.set(heroPanelRef.current, { opacity: 1, y: 0, pointerEvents: "auto" });
        gsap.set(verticalStdRef.current, { opacity: 1 });
        gsap.set(scrollPromptRef.current, { opacity: 1, y: 0 });
        gsap.set(stageListWrapRef.current, { opacity: 0, x: 18 });
        gsap.set(mobileDotsWrapRef.current, { opacity: 0 });
        gsap.set(mineralsPanelRef.current, { opacity: 0, y: 20, pointerEvents: "none" });

        stagePanelRefs.current.forEach((el) => {
          if (el) gsap.set(el, { opacity: 0, y: 20, pointerEvents: "none" });
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: pinned,
            start: "top top",
            end: "+=1150%",
            pin: true,
            scrub: 1.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              // Timeline normalized to 0..98 so 0..100% scroll maps cleanly across glide + fill + minerals
              const t = self.progress * 98;
              currentTimelineT = t;
              let nextIdx = -1;
              if (t >= 22 && t < 84) {
                const norm = Math.max(0, (t - 24) / 60);
                nextIdx = Math.min(6, Math.floor(norm * 7));
              } else if (t >= 84) {
                nextIdx = 7; // all 7 stages completed
              }
              if (nextIdx !== lastStageIdx) {
                lastStageIdx = nextIdx;
                setActiveStageIndex(nextIdx);
              }
            },
          },
        });

        scrollTriggerRef.current = tl.scrollTrigger ?? null;

        // Normalize master timeline to duration = 98 (stops cleanly at Minerals state before unpinning)
        tl.set({}, {}, 98);

        // ------------------------------------------------------------------
        // 1) 0–7% HERO
        // 2) 7–24% SLOW GLIDE INTO CENTER (long, gentle scroll travel + sine.inOut)
        // ------------------------------------------------------------------
        tl.to(
          heroPanelRef.current,
          { opacity: 0, y: -32, duration: 7.5, ease: "power1.inOut", pointerEvents: "none" },
          7
        );
        tl.to(
          scrollPromptRef.current,
          { opacity: 0, y: 12, duration: 6, ease: "power1.in" },
          7
        );
        tl.to(
          verticalStdRef.current,
          { opacity: 0, duration: 6.5, ease: "power1.in" },
          7.5
        );

        if (isDesktop) {
          tl.to(
            bottleUnitRef.current,
            { x: 0, duration: 17, ease: "sine.inOut" },
            7
          );
          tl.to(
            stageListWrapRef.current,
            { opacity: 1, x: 0, duration: 5.5, ease: "power2.out" },
            19
          );
        } else {
          tl.to(
            mobileDotsWrapRef.current,
            { opacity: 1, duration: 5.5, ease: "power2.out" },
            19
          );
        }

        // Bring water mask, bubbles & Stage 01 ready as bottle settles cleanly into center (22–24%)
        tl.to(
          [waterOpacityRef.current, waterOpacityHighlightRef.current],
          { opacity: 1, duration: 2.5 },
          22
        );
        tl.to(waterBubblesRef.current, { opacity: 1, duration: 3 }, 24);
        if (stagePanelRefs.current[0]) {
          tl.to(
            stagePanelRefs.current[0],
            { opacity: 1, y: 0, duration: 2.5, ease: "power2.out" },
            22
          );
        }

        // ------------------------------------------------------------------
        // 3) 24–84% FILLING (1/7th per stage, exact linear rise)
        // ------------------------------------------------------------------
        tl.to(
          [waterLevelRef.current, waterLevelHighlightRef.current],
          { y: -4, duration: 60, ease: "none" },
          24
        );

        const stageSpan = 60 / 7; // ~8.571 per stage
        OLEN_STAGES.forEach((_, idx) => {
          const el = stagePanelRefs.current[idx];
          if (!el) return;
          const start = 24 + idx * stageSpan;
          const end = start + stageSpan;

          if (idx > 0) {
            tl.to(
              el,
              { opacity: 1, y: 0, duration: 1.5, ease: "power2.out" },
              start - 0.3
            );
          }

          const fadeOutAt = idx === 6 ? 82.6 : end - 1.5;
          tl.to(
            el,
            { opacity: 0, y: -16, duration: 1.5, ease: "power2.in" },
            fadeOutAt
          );
        });

        // ------------------------------------------------------------------
        // 4) 84–98% MINERALS (bottle full with lively rising 3D bubbles; holds on unpin)
        // ------------------------------------------------------------------
        tl.to(waterCrestRef.current, { opacity: 0, duration: 2 }, 83);
        tl.to(waterBubblesRef.current, { opacity: 0, duration: 2 }, 83.5);
        tl.to(
          [waterLevelRef.current, waterLevelHighlightRef.current],
          { y: -24, duration: 2.5, ease: "power1.out" },
          84
        );
        tl.to(waterDeepRef.current, { opacity: 0.06, duration: 3.5, ease: "power1.inOut" }, 84);
        tl.to(waterMineralRef.current, { opacity: 1, duration: 3.5, ease: "power1.inOut" }, 84);
        tl.to(particlesRef.current, { opacity: 1, y: 0, duration: 2.8, ease: "power1.out" }, 83.5);

        tl.to(
          mineralsPanelRef.current,
          { opacity: 1, y: 0, duration: 2.5, ease: "power2.out" },
          84.2
        );

        return () => {
          window.removeEventListener("wheel", handleWheelImpulse);
          gsap.ticker.remove(tickWaves);
        };
      },
      rootRef
    );

    const headerEl = document.querySelector("header.header-3d") as HTMLElement | null;
    let lastHeaderH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 0;
    const ro =
      headerEl && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
          const nextH = Math.round(headerEl.getBoundingClientRect().height);
          if (nextH !== lastHeaderH) {
            lastHeaderH = nextH;
            ScrollTrigger.refresh();
          }
        })
        : null;
    if (ro && headerEl) ro.observe(headerEl);

    return () => {
      ro?.disconnect();
      mm.revert();
      scrollTriggerRef.current = null;
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
    };
  }, [reducedMotion]);

  const handleSeeProcess = () => {
    const st = scrollTriggerRef.current;
    if (st) {
      const targetScroll = st.start + (st.end - st.start) * 0.27;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    } else {
      const stagesEl = document.getElementById("olen-static-stages");
      stagesEl?.scrollIntoView({ behavior: "auto" });
    }
  };

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSubmitted(true);
  };

  if (reducedMotion) {
    return (
      <div className={styles.root}>
        <section className={styles.pinnedStage} aria-label="OLEN Packaged Drinking Water">
          <div className={styles.backdrop} aria-hidden="true">
            <div className={styles.blobsFade}>
              <div className={`${styles.blob} ${styles.blobPink}`} />
              <div className={`${styles.blob} ${styles.blobPeach}`} />
              <div className={`${styles.blob} ${styles.blobSky}`} />
              <div className={`${styles.blob} ${styles.blobLavender}`} />
            </div>
          </div>

          <div className={styles.reducedGrid}>
            <div className={styles.reducedHeroBlock}>
              <div>
                <span className={styles.monoTag}>
                  PACKAGED DRINKING WATER · WITH ADDED MINERALS · FSSAI · IS 14543
                </span>
                <h1 className={styles.heroHeading}>
                  Seven stages between the source and{" "}
                  <em className={styles.accentItalic}>your glass.</em>
                </h1>
                <p className={styles.bodyCopy}>
                  Seven-stage purified water with essential minerals.
                </p>
                <div className={styles.buttonRow}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => {
                      setOrderSubmitted(false);
                      setOrderOpen(true);
                    }}
                  >
                    Order now
                  </button>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    onClick={handleSeeProcess}
                  >
                    See the process
                  </button>
                </div>
              </div>
              <div className={styles.reducedBottleStatic}>
                <img
                  src="/images/premium_bottle.jpeg"
                  alt="OLEN Packaged Drinking Water bottle"
                  className={styles.bottleImg}
                />
              </div>
            </div>

            <div id="olen-static-stages">
              <span className={styles.monoTag}>SEVEN STAGES · PURIFICATION PROCESS</span>
              <div className={`${styles.reducedStagesGrid} mt-4`}>
                {OLEN_STAGES.map((stage) => (
                  <div key={stage.id} className={styles.reducedCard}>
                    <span className={styles.monoTag}>STAGE {stage.number} / 07</span>
                    <h2 className="mt-2 text-xl font-light text-[#0c1d38]">{stage.name}</h2>
                    <p className="mt-2 text-sm font-light leading-relaxed text-[#435774]">
                      {stage.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.reducedCard}>
              <span className={styles.monoTag}>MINERALIZATION</span>
              <h2 className={styles.mineralsHeading}>Then the minerals go back in.</h2>
              <p className={styles.bodyCopy}>
                Magnesium and potassium are added before bottling.
              </p>
            </div>

            <div className={styles.reducedHeroBlock}>
              <div>
                <h2 className={styles.endHeading}>
                  Pure water, <em className={styles.accentItalic}>every bottle.</em>
                </h2>
                <div className={styles.buttonRow}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => {
                      setOrderSubmitted(false);
                      setOrderOpen(true);
                    }}
                  >
                    Order now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
        {orderOpen && (
          <OrderDialog
            orderPack={orderPack}
            setOrderPack={setOrderPack}
            orderName={orderName}
            setOrderName={setOrderName}
            orderPhone={orderPhone}
            setOrderPhone={setOrderPhone}
            orderNotes={orderNotes}
            setOrderNotes={setOrderNotes}
            orderSubmitted={orderSubmitted}
            onSubmit={handleOrderSubmit}
            onClose={() => setOrderOpen(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <section
        ref={pinnedRef}
        className={styles.pinnedStage}
        aria-label="OLEN Packaged Drinking Water purification story"
      >
        {/* Drifting luminous gradient backdrop */}
        <div className={styles.backdrop} aria-hidden="true">
          <div className={styles.blobsFade}>
            <div className={`${styles.blob} ${styles.blobPink}`} />
            <div className={`${styles.blob} ${styles.blobPeach}`} />
            <div className={`${styles.blob} ${styles.blobSky}`} />
            <div className={`${styles.blob} ${styles.blobLavender}`} />
          </div>
        </div>

        {/* Right-edge vertical certification label */}
        <div ref={verticalStdRef} className={styles.verticalStd} aria-hidden="true">
          FSSAI · IS 14543
        </div>

        {/* Bottom-right scroll prompt */}
        <div ref={scrollPromptRef} className={styles.scrollPrompt} aria-hidden="true">
          <span className={styles.scrollPromptLabel}>SCROLL TO FILL THE BOTTLE</span>
          <span className={styles.scrollPromptTrack}>
            <span className={styles.scrollPromptLine} />
          </span>
        </div>

        {/* Single persistent bottle element (untouched premium_bottle.jpeg) + 3D floating water inside bottle (behind sticker) */}
        <div className={styles.bottleAnchor}>
          <div ref={bottleUnitRef} className={styles.bottleUnit}>
            <img
              src="/images/premium_bottle.jpeg"
              alt="OLEN Packaged Drinking Water 1 litre bottle with added minerals"
              className={styles.bottleImg}
              width={864}
              height={1152}
              decoding="sync"
              loading="eager"
            />

            {/* Layer 2: Multiplied liquid column so PET reflections, ridges & bottom petals stay visible */}
            <svg
              viewBox="0 0 864 1152"
              preserveAspectRatio="xMidYMid meet"
              className={styles.bottleSvgWater}
              aria-hidden="true"
            >
              <defs>
                <mask id="olen-bottle-water-mask">
                  <path d={BOTTLE_INNER_CLIP_PATH} fill="white" />
                  <path d={STICKER_EXCLUSION_PATH} fill="black" />
                </mask>

                {/* Cylindrical 3D horizontal light refraction across bottle width (x: 288..575) */}
                <linearGradient
                  id="olen-water-cyl-deep"
                  gradientUnits="userSpaceOnUse"
                  x1="288"
                  y1="0"
                  x2="575"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#9be2ff" stopOpacity="0.80" />
                  <stop offset="10%" stopColor="#38bdf8" stopOpacity="0.72" />
                  <stop offset="28%" stopColor="#0284c7" stopOpacity="0.76" />
                  <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.58" />
                  <stop offset="72%" stopColor="#0284c7" stopOpacity="0.76" />
                  <stop offset="90%" stopColor="#38bdf8" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#9be2ff" stopOpacity="0.80" />
                </linearGradient>

                {/* Vertical depth shading inside the liquid column */}
                <linearGradient id="olen-water-depth-shade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.10" />
                  <stop offset="65%" stopColor="#0369a1" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#075985" stopOpacity="0.20" />
                </linearGradient>

                {/* Back surface meniscus plane (3D elliptical top water sheen) */}
                <linearGradient
                  id="olen-water-back-surface"
                  gradientUnits="userSpaceOnUse"
                  x1="288"
                  y1="0"
                  x2="575"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.58" />
                  <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.46" />
                  <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.58" />
                </linearGradient>

                {/* Bright luminous mineral-water cylindrical refraction (80–90%) */}
                <linearGradient
                  id="olen-water-cyl-mineral"
                  gradientUnits="userSpaceOnUse"
                  x1="288"
                  y1="0"
                  x2="575"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.78" />
                  <stop offset="12%" stopColor="#67e8f9" stopOpacity="0.74" />
                  <stop offset="28%" stopColor="#0ea5e9" stopOpacity="0.76" />
                  <stop offset="50%" stopColor="#a5f3fc" stopOpacity="0.62" />
                  <stop offset="72%" stopColor="#0ea5e9" stopOpacity="0.76" />
                  <stop offset="88%" stopColor="#67e8f9" stopOpacity="0.74" />
                  <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.78" />
                </linearGradient>
              </defs>

              <g mask="url(#olen-bottle-water-mask)">
                <g ref={waterOpacityRef} className={styles.waterMultiplyGroup}>
                  <g ref={waterLevelRef}>
                    <g ref={waterSloshRef}>
                      <g className={styles.waterFloatBob}>
                        {/* 1) Deep filtration liquid (24–84%) */}
                        <g ref={waterDeepRef}>
                          <g>
                            <path
                              ref={waveBackFillRef}
                              d={INITIAL_BACK_WAVE.fill}
                              fill="url(#olen-water-back-surface)"
                            />
                          </g>

                          <g>
                            <path
                              ref={waveFrontFillBodyRef}
                              d={INITIAL_FRONT_WAVE.fill}
                              fill="url(#olen-water-cyl-deep)"
                            />
                            <path
                              ref={waveFrontFillShadeRef}
                              d={INITIAL_FRONT_WAVE.fill}
                              fill="url(#olen-water-depth-shade)"
                            />
                            <path
                              ref={waveFrontCrestDeepRef}
                              d={INITIAL_FRONT_WAVE.crest}
                              fill="none"
                              stroke="rgba(3, 105, 161, 0.34)"
                              strokeWidth="3.2"
                            />
                          </g>
                        </g>

                        {/* 2) Brighter mineral-enriched liquid (84–98%) */}
                        <g ref={waterMineralRef}>
                          <g>
                            <path
                              ref={waveMineralBackFillRef}
                              d={INITIAL_BACK_WAVE.fill}
                              fill="url(#olen-water-back-surface)"
                            />
                          </g>
                          <g>
                            <path
                              ref={waveMineralFrontFillRef}
                              d={INITIAL_FRONT_WAVE.fill}
                              fill="url(#olen-water-cyl-mineral)"
                            />
                          </g>
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </svg>

            {/* Layer 3: Delicate surface meniscus specular glint, suspended bubbles & rising mineral particles */}
            <svg
              viewBox="0 0 864 1152"
              preserveAspectRatio="xMidYMid meet"
              className={styles.bottleSvgHighlights}
              aria-hidden="true"
            >
              <defs>
                <mask id="olen-bottle-highlight-mask">
                  <path d={BOTTLE_INNER_CLIP_PATH} fill="white" />
                  <path d={STICKER_EXCLUSION_PATH} fill="black" />
                </mask>
              </defs>

              <g mask="url(#olen-bottle-highlight-mask)">
                <g ref={waterOpacityHighlightRef} className={styles.waterMultiplyGroup}>
                  <g ref={waterLevelHighlightRef}>
                    <g ref={waterSloshHighlightRef}>
                      <g className={styles.waterFloatBob}>
                        {/* 3) Subtle 3D meniscus capillary glint & back ripple */}
                        <g ref={waterCrestRef}>
                          <g>
                            <path
                              ref={waveBackCrestHiRef}
                              d={INITIAL_BACK_WAVE.crest}
                              fill="none"
                              stroke="rgba(224, 242, 254, 0.42)"
                              strokeWidth="1.2"
                            />
                          </g>
                          <g>
                            <path
                              ref={waveFrontCrestGlowRef}
                              d={INITIAL_FRONT_WAVE.crest}
                              fill="none"
                              stroke="rgba(186, 230, 253, 0.50)"
                              strokeWidth="3.0"
                            />
                            <path
                              ref={waveFrontCrestSpecRef}
                              d={INITIAL_FRONT_WAVE.crest}
                              fill="none"
                              stroke="rgba(255, 255, 255, 0.68)"
                              strokeWidth="1.25"
                            />
                          </g>
                        </g>

                        {/* 4) Suspended micro-bubbles inside the rising water body */}
                        <g ref={waterBubblesRef} className={styles.liquidBubbleRise}>
                          {LIQUID_BUBBLES.map((b, i) => (
                            <circle
                              key={i}
                              cx={b.cx}
                              cy={b.cy}
                              r={b.r}
                              fill="rgba(235, 249, 255, 0.92)"
                              fillOpacity={b.opacity}
                              stroke="rgba(11, 82, 184, 0.28)"
                              strokeWidth="0.7"
                            />
                          ))}
                        </g>
                      </g>
                    </g>
                  </g>
                </g>

                {/* Lively 3D glossy bubbles appearing when the bottle is full of water (84–100%) */}
                <g ref={particlesRef}>
                  {[0, 1, 2].map((streamIdx) => {
                    const streamClass =
                      streamIdx === 0
                        ? styles.fullBubbleStream0
                        : streamIdx === 1
                          ? styles.fullBubbleStream1
                          : styles.fullBubbleStream2;
                    return (
                      <g key={streamIdx} className={streamClass}>
                        {FULL_BOTTLE_BUBBLES.filter((b) => b.stream === streamIdx).map((b, i) => (
                          <g key={i}>
                            <circle
                              cx={b.cx}
                              cy={b.cy}
                              r={b.r}
                              fill="rgba(214, 244, 255, 0.56)"
                              fillOpacity={b.opacity}
                              stroke="rgba(12, 118, 219, 0.62)"
                              strokeWidth="1.05"
                            />
                            <circle
                              cx={b.cx - b.r * 0.34}
                              cy={b.cy - b.r * 0.34}
                              r={Math.max(0.95, b.r * 0.28)}
                              fill="#ffffff"
                              fillOpacity="0.95"
                            />
                          </g>
                        ))}
                      </g>
                    );
                  })}
                </g>
              </g>
            </svg>
          </div>
        </div>

        {/* Desktop 7-stage list (right of centered bottle, 01 at bottom -> 07 at top) */}
        <div ref={stageListWrapRef} className={styles.stageListWrap} aria-hidden="true">
          <ol className={styles.stageList}>
            {OLEN_STAGES.map((stage, idx) => {
              const isActive = activeStageIndex === idx;
              const isDone = activeStageIndex > idx;
              return (
                <li
                  key={stage.id}
                  className={`${styles.stageListItem} ${isActive
                    ? styles.stageListItemActive
                    : isDone
                      ? styles.stageListItemDone
                      : ""
                    }`}
                >
                  <span className={styles.stageTick} />
                  <span className={styles.stageItemNum}>{stage.number}</span>
                  <span className={styles.stageItemName}>{stage.name}</span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Mobile 7 dots (replaces stage list on small viewports) */}
        <div ref={mobileDotsWrapRef} className={styles.mobileDotsWrap} aria-hidden="true">
          <ol className={styles.mobileDotsList}>
            {OLEN_STAGES.map((stage, idx) => {
              const isActive = activeStageIndex === idx;
              const isDone = activeStageIndex > idx;
              return (
                <li
                  key={stage.id}
                  className={`${styles.mobileDot} ${isActive
                    ? styles.mobileDotActive
                    : isDone
                      ? styles.mobileDotDone
                      : ""
                    }`}
                />
              );
            })}
          </ol>
        </div>

        {/* Left (Desktop) / Bottom (Mobile) Narrative Column */}
        <div className={styles.leftColumn}>
          {/* 1) 0–10% HERO */}
          <div ref={heroPanelRef} className={styles.contentPanel}>
            <span className={styles.monoTag}>
              PACKAGED DRINKING WATER · WITH ADDED MINERALS
            </span>
            <h1 className={styles.heroHeading}>
              Seven stages between the source and{" "}
              <em className={styles.accentItalic}>your glass.</em>
            </h1>
            <p className={styles.bodyCopy}>
              Seven-stage purified water with essential minerals.
            </p>
            <div className={styles.buttonRow}>
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => {
                  setOrderSubmitted(false);
                  setOrderOpen(true);
                }}
              >
                Order now
              </button>
              <button
                type="button"
                className={styles.btnSecondary}
                onClick={handleSeeProcess}
              >
                See the process
              </button>
            </div>
          </div>

          {/* 3) 18–80% STAGES 01–07 */}
          {OLEN_STAGES.map((stage, idx) => (
            <div
              key={stage.id}
              ref={(el) => {
                stagePanelRefs.current[idx] = el;
              }}
              className={styles.contentPanel}
              aria-hidden={activeStageIndex !== idx}
            >
              <span className={styles.monoTag}>STAGE {stage.number} / 07</span>
              <h2 className={styles.stageHeading}>{stage.name}</h2>
              <p className={styles.bodyCopy}>{stage.description}</p>
            </div>
          ))}

          {/* 4) 80–90% MINERALS (resting final state on unpin) */}
          <div ref={mineralsPanelRef} className={styles.contentPanel}>
            <span className={styles.monoTag}>MINERALIZATION</span>
            <h2 className={styles.mineralsHeading}>Then the minerals go back in.</h2>
            <p className={styles.bodyCopy}>
              Magnesium and potassium are added before bottling.
            </p>
          </div>
        </div>
      </section>

      {orderOpen && (
        <OrderDialog
          orderPack={orderPack}
          setOrderPack={setOrderPack}
          orderName={orderName}
          setOrderName={setOrderName}
          orderPhone={orderPhone}
          setOrderPhone={setOrderPhone}
          orderNotes={orderNotes}
          setOrderNotes={setOrderNotes}
          orderSubmitted={orderSubmitted}
          onSubmit={handleOrderSubmit}
          onClose={() => setOrderOpen(false)}
        />
      )}
    </div>
  );
}

interface OrderDialogProps {
  orderPack: string;
  setOrderPack: (v: string) => void;
  orderName: string;
  setOrderName: (v: string) => void;
  orderPhone: string;
  setOrderPhone: (v: string) => void;
  orderNotes: string;
  setOrderNotes: (v: string) => void;
  orderSubmitted: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

function OrderDialog({
  orderPack,
  setOrderPack,
  orderName,
  setOrderName,
  orderPhone,
  setOrderPhone,
  orderNotes,
  setOrderNotes,
  orderSubmitted,
  onSubmit,
  onClose,
}: OrderDialogProps) {
  const whatsappText = encodeURIComponent(
    `Hello OLEN team, I would like to order ${orderPack}.${orderName ? ` Name: ${orderName}.` : ""}${orderPhone ? ` Phone: ${orderPhone}.` : ""}${orderNotes ? ` Notes: ${orderNotes}` : ""}`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1d38]/35 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="olen-order-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#0c1d38]/10 bg-white/95 p-6 text-[#0c1d38] shadow-2xl"
        style={{ fontFamily: '"Jost", system-ui, sans-serif' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close order dialog"
          className="absolute right-4 top-4 rounded-full px-2.5 py-1 text-sm text-[#435774] hover:bg-[#0c1d38]/5 hover:text-[#0c1d38]"
        >
          ✕
        </button>

        <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#0b52b8]">
          OLEN · ORDER ENQUIRY
        </span>
        <h3 id="olen-order-title" className="mt-2 text-2xl font-light tracking-tight">
          Order OLEN Drinking Water
        </h3>

        {orderSubmitted ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm font-light leading-relaxed text-[#435774]">
              Thank you{orderName ? `, ${orderName}` : ""}. Continue on WhatsApp or email to confirm dispatch for{" "}
              <strong className="font-normal text-[#0c1d38]">{orderPack}</strong>.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/919922111331?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-[#0b52b8] px-5 py-2.5 text-sm text-white hover:bg-[#0c1d38]"
              >
                Confirm via WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-full border border-[#0c1d38]/20 px-5 py-2.5 text-sm text-[#0c1d38] hover:border-[#0c1d38]"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#435774]">
                Pack Option
              </label>
              <select
                value={orderPack}
                onChange={(e) => setOrderPack(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#0c1d38]/15 bg-white px-3.5 py-2.5 text-sm text-[#0c1d38] outline-none focus:border-[#0b52b8]"
              >
                <option value="1L × 12 Bottle Case">1L × 12 Bottle Case</option>
                <option value="500ml × 24 Bottle Case">500ml × 24 Bottle Case</option>
                <option value="200ml × 48 Bottle Case">200ml × 48 Bottle Case</option>
                <option value="Bulk / Retail Distribution">Bulk / Retail Distribution</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#435774]">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={orderName}
                  onChange={(e) => setOrderName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-xl border border-[#0c1d38]/15 bg-white px-3.5 py-2 text-sm text-[#0c1d38] outline-none focus:border-[#0b52b8]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#435774]">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                  placeholder="+91 99221 11331"
                  className="mt-1.5 w-full rounded-xl border border-[#0c1d38]/15 bg-white px-3.5 py-2 text-sm text-[#0c1d38] outline-none focus:border-[#0b52b8]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#435774]">
                Quantity / City
              </label>
              <input
                type="text"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="e.g. 20 cases, Kolhapur"
                className="mt-1.5 w-full rounded-xl border border-[#0c1d38]/15 bg-white px-3.5 py-2 text-sm text-[#0c1d38] outline-none focus:border-[#0b52b8]"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#435774]">
                CARE: +91 99221 11331
              </span>
              <button
                type="submit"
                className="rounded-full bg-[#0c1d38] px-6 py-2.5 text-sm text-white transition hover:bg-[#0b52b8]"
              >
                Continue
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
