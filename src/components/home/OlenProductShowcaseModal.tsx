import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@/__compat__/react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { ArrowLeft, ArrowRight, IndianRupee, X } from "lucide-react";
import { openQuoteInquiry } from "@/lib/open-quote";
import { OLEN_LINEUP_ITEMS, type OlenLineupItem } from "./olenLineupData";

gsap.registerPlugin(ScrollTrigger);

interface OlenProductShowcaseModalProps {
  activeIndex: number | null;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

const PRICE_GROUPS = [
  {
    title: "Signature Range (Classic Navy & Royal Blue)",
    subtitle: "Crisp 7-stage purified water with added minerals in signature labels.",
    rows: [
      { size: "1 L", perBox: "12", rate: "₹180", perBottle: "₹15.00", mrp: "₹20" },
      { size: "500 ml", perBox: "24", rate: "₹200", perBottle: "₹8.33", mrp: "₹10" },
      { size: "250 ml", perBox: "40", rate: "₹210", perBottle: "₹5.25", mrp: "₹7" },
    ],
  },
  {
    title: "Olen Mineral Water",
    subtitle: "Balanced magnesium & potassium enrichment for everyday and bulk supply.",
    rows: [
      { size: "1 L", perBox: "12", rate: "₹165", perBottle: "₹13.75", mrp: "₹20" },
      { size: "500 ml", perBox: "24", rate: "₹185", perBottle: "₹7.71", mrp: "₹10" },
      { size: "250 ml", perBox: "40", rate: "₹195", perBottle: "₹4.88", mrp: "₹6" },
    ],
  },
] as const;

export function OlenProductShowcaseModal({
  activeIndex,
  onSelectIndex,
  onClose,
}: OlenProductShowcaseModalProps) {
  const prefersReduced = useReducedMotion();
  const isOpen = activeIndex !== null;
  const total = OLEN_LINEUP_ITEMS.length;

  const scrollerRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const initialIndexRef = useRef<number>(0);

  const [mounted, setMounted] = useState(false);
  const [liveIndex, setLiveIndex] = useState<number>(activeIndex ?? 0);
  const [inPriceList, setInPriceList] = useState(false);
  const [selectedSizeBySlide, setSelectedSizeBySlide] = useState<Record<string, number>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  // Capture initial index whenever modal transitions from closed -> open
  const prevOpenRef = useRef(false);
  if (isOpen && !prevOpenRef.current) {
    initialIndexRef.current = activeIndex ?? 0;
  }
  prevOpenRef.current = isOpen;

  useEffect(() => {
    if (activeIndex !== null) {
      setLiveIndex(activeIndex);
    }
  }, [activeIndex]);

  const scrollToSlide = useCallback(
    (targetIdx: number) => {
      const scroller = scrollerRef.current;
      const runway = runwayRef.current;
      if (!scroller || !runway) return;
      const clamped = Math.max(0, Math.min(total - 1, targetIdx));
      const maxPinScroll = Math.max(1, runway.offsetHeight - scroller.clientHeight);
      const targetTop = (clamped / (total - 1)) * maxPinScroll;
      scroller.scrollTo({
        top: targetTop,
        behavior: prefersReduced ? "auto" : "smooth",
      });
      onSelectIndex(clamped);
    },
    [onSelectIndex, prefersReduced, total]
  );

  // Lock page scroll + Keyboard Escape / Left / Right controls
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") scrollToSlide(liveIndex + 1);
      else if (e.key === "ArrowLeft") scrollToSlide(liveIndex - 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, liveIndex, onClose, scrollToSlide]);

  // GSAP ScrollTrigger horizontal scrubbed slide engine (matches homescreen scrub feel)
  useLayoutEffect(() => {
    if (!isOpen) return;
    const scroller = scrollerRef.current;
    const runway = runwayRef.current;
    const track = trackRef.current;
    if (!scroller || !runway || !track) return;

    const maxPinScroll = Math.max(1, runway.offsetHeight - scroller.clientHeight);
    const startIdx = Math.max(0, Math.min(total - 1, initialIndexRef.current));
    scroller.scrollTop = (startIdx / (total - 1)) * maxPinScroll;
    setInPriceList(false);

    const panels = panelRefs.current.filter((el): el is HTMLElement => Boolean(el));

    const cachedPanels = panels.map((panel) => ({
      textWrap: panel.querySelector<HTMLElement>("[data-hs-text-wrap]"),
      bottles: Array.from(panel.querySelectorAll<HTMLElement>("[data-hs-bottle-wrap]")),
    }));

    const applyParallaxFromTrack = () => {
      const slideW = Math.max(1, scroller.clientWidth);
      const trackX = Number(gsap.getProperty(track, "x")) || 0;
      const floatIdx = Math.abs(trackX) / slideW;
      const nearest = Math.min(total - 1, Math.max(0, Math.round(floatIdx)));
      setLiveIndex((prev) => (prev !== nearest ? nearest : prev));

      if (prefersReduced) return;
      for (let i = 0; i < cachedPanels.length; i++) {
        const entry = cachedPanels[i];
        const offset = i - floatIdx;
        if (Math.abs(offset) > 1.4) continue;

        const absOff = Math.abs(offset);
        if (entry.textWrap) {
          const opacity = Math.max(0, Math.min(1, 1 - absOff * 1.15));
          const textShift = offset * 64;
          entry.textWrap.style.transform = `translate3d(${textShift.toFixed(1)}px, 0, 0)`;
          entry.textWrap.style.opacity = Math.max(0.08, opacity).toFixed(3);
        }

        // Dynamic GPU parallax + arc lift + swing tilt + perspective scale per bottle
        const baseSpeeds = [105, 150, 205];
        const arcDrops = [26, 14, 34];
        const swingTilts = [7.5, 4.5, 9];
        const scaleDrops = [0.1, 0.08, 0.12];

        for (let b = 0; b < entry.bottles.length; b++) {
          const bx = offset * (baseSpeeds[b] ?? 140);
          const by = absOff * (arcDrops[b] ?? 24);
          const brot = -offset * (swingTilts[b] ?? 6);
          const bscale = Math.max(0.82, 1 - absOff * (scaleDrops[b] ?? 0.1));
          entry.bottles[b].style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) rotate(${brot.toFixed(2)}deg) scale(${bscale.toFixed(3)})`;
        }
      }
    };

    const handleScrollCheck = () => {
      setInPriceList(scroller.scrollTop > maxPinScroll + 100);
    };
    scroller.addEventListener("scroll", handleScrollCheck, { passive: true });

    const ctx = gsap.context(() => {
      const tween = gsap.fromTo(
        track,
        { x: 0 },
        {
          x: () => -Math.max(0, track.scrollWidth - scroller.clientWidth),
          ease: "none",
          onUpdate: applyParallaxFromTrack,
          scrollTrigger: {
            trigger: runway,
            scroller,
            start: "top top",
            end: "bottom bottom",
            scrub: prefersReduced ? 0 : 1.15,
            invalidateOnRefresh: true,
          },
        }
      );
      tween.progress(startIdx / Math.max(1, total - 1));
      applyParallaxFromTrack();
    }, scrollerRef);

    return () => {
      scroller.removeEventListener("scroll", handleScrollCheck);
      ctx.revert();
    };
  }, [isOpen, prefersReduced, total]);

  if (!mounted) return null;

  const currentItem = OLEN_LINEUP_ITEMS[liveIndex] ?? OLEN_LINEUP_ITEMS[0];

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="olen-horizontal-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={`Olen ${currentItem.title} product showcase`}
          // Slides smoothly in from the right side when card is tapped, and exits back right on close
          initial={prefersReduced ? { opacity: 0 } : { x: "100%" }}
          animate={prefersReduced ? { opacity: 1 } : { x: "0%" }}
          exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9990] overflow-hidden bg-[#0b0c10] select-none"
          style={{ fontFamily: '"Jost", system-ui, -apple-system, sans-serif' }}
        >
          <style>{`
            @keyframes olenFloatA {
              0%, 100% { transform: translate3d(0, 0px, 0) rotate(0deg); }
              50% { transform: translate3d(0, -8px, 0) rotate(-1.1deg); }
            }
            @keyframes olenFloatB {
              0%, 100% { transform: translate3d(0, 0px, 0) rotate(0deg); }
              50% { transform: translate3d(0, -11px, 0) rotate(0.9deg); }
            }
            @keyframes olenFloatC {
              0%, 100% { transform: translate3d(0, 0px, 0) rotate(0deg); }
              50% { transform: translate3d(0, -7px, 0) rotate(1.3deg); }
            }
            @keyframes olenWaveDrift {
              0%, 100% { transform: translate3d(0, 0, 0); }
              50% { transform: translate3d(-24px, 4px, 0); }
            }
            @keyframes olenDropletRise {
              0% { transform: translate3d(0, 8px, 0) scale(0.75); opacity: 0; }
              25% { opacity: 0.72; }
              80% { opacity: 0.55; }
              100% { transform: translate3d(0, -78px, 0) scale(1.05); opacity: 0; }
            }
            .olen-bob-0 { animation: olenFloatA 4.2s ease-in-out infinite; }
            .olen-bob-1 { animation: olenFloatB 4.9s ease-in-out -1.1s infinite; }
            .olen-bob-2 { animation: olenFloatC 3.7s ease-in-out -2.2s infinite; }
            .olen-wave-drift { animation: olenWaveDrift 10s ease-in-out infinite; }
            .olen-drop-rise { animation: olenDropletRise 4.6s ease-out infinite; }
            @media (prefers-reduced-motion: reduce) {
              .olen-bob-0, .olen-bob-1, .olen-bob-2, .olen-wave-drift, .olen-drop-rise {
                animation: none !important;
              }
            }
          `}</style>
          {/* Floating top overlay controls (lightweight translucency, no expensive backdrop-blur repaint) */}
          <div className="pointer-events-none fixed top-4 right-4 left-4 z-50 flex items-center justify-between sm:top-6 sm:right-8 sm:left-8">
            <div
              className="pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-colors duration-300 sm:text-[11px]"
              style={{
                fontFamily: '"Space Mono", ui-monospace, monospace',
                borderColor: currentItem.isLightCard ? "rgba(12, 29, 56, 0.16)" : "rgba(255, 255, 255, 0.18)",
                background: currentItem.isLightCard ? "rgba(255, 255, 255, 0.9)" : "rgba(10, 15, 28, 0.72)",
                color: currentItem.isLightCard ? "#0c1d38" : "rgba(255, 255, 255, 0.9)",
              }}
            >
              <span>0{liveIndex + 1} / 0{total}</span>
              <span className="opacity-50">·</span>
              <span className="hidden sm:inline">Scroll to slide</span>
              <span className="sm:hidden">{currentItem.title}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close product showcase"
              className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border transition-transform duration-200 hover:scale-105"
              style={{
                borderColor: currentItem.isLightCard ? "rgba(12, 29, 56, 0.18)" : "rgba(255, 255, 255, 0.22)",
                background: currentItem.isLightCard ? "rgba(255, 255, 255, 0.92)" : "rgba(10, 15, 28, 0.76)",
                color: currentItem.isLightCard ? "#0c1d38" : "#ffffff",
              }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Floating bottom scrub navigation bar */}
          <div
            className={`pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex items-center justify-between gap-3 transition-opacity duration-300 sm:right-8 sm:bottom-6 sm:left-8 ${
              inPriceList ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSlide(liveIndex - 1)}
                disabled={liveIndex === 0}
                aria-label="Previous bottle"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border transition-transform hover:scale-105 disabled:opacity-35"
                style={{
                  borderColor: currentItem.isLightCard ? "rgba(12, 29, 56, 0.16)" : "rgba(255, 255, 255, 0.22)",
                  background: currentItem.isLightCard ? "rgba(255, 255, 255, 0.9)" : "rgba(10, 15, 28, 0.74)",
                  color: currentItem.isLightCard ? "#0c1d38" : "#ffffff",
                }}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(liveIndex + 1)}
                disabled={liveIndex === total - 1}
                aria-label="Next bottle"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border transition-transform hover:scale-105 disabled:opacity-35"
                style={{
                  borderColor: currentItem.isLightCard ? "rgba(12, 29, 56, 0.16)" : "rgba(255, 255, 255, 0.22)",
                  background: currentItem.isLightCard ? "rgba(255, 255, 255, 0.9)" : "rgba(10, 15, 28, 0.74)",
                  color: currentItem.isLightCard ? "#0c1d38" : "#ffffff",
                }}
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div
              className="pointer-events-auto hidden items-center gap-1 rounded-full border p-1.5 md:flex"
              style={{
                borderColor: currentItem.isLightCard ? "rgba(12, 29, 56, 0.14)" : "rgba(255, 255, 255, 0.16)",
                background: currentItem.isLightCard ? "rgba(255, 255, 255, 0.9)" : "rgba(10, 15, 28, 0.74)",
              }}
            >
              {OLEN_LINEUP_ITEMS.map((navItem, navIdx) => {
                const active = navIdx === liveIndex;
                return (
                  <button
                    key={navItem.id}
                    type="button"
                    onClick={() => scrollToSlide(navIdx)}
                    className="rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.14em] transition-all"
                    style={{
                      fontFamily: '"Space Mono", ui-monospace, monospace',
                      background: active
                        ? currentItem.isLightCard
                          ? "#0b52b8"
                          : "#ffffff"
                        : "transparent",
                      color: active
                        ? currentItem.isLightCard
                          ? "#ffffff"
                          : "#0c1d38"
                        : currentItem.isLightCard
                          ? "#354b6a"
                          : "rgba(255, 255, 255, 0.74)",
                    }}
                  >
                    {navItem.title}
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 md:hidden">
              {OLEN_LINEUP_ITEMS.map((navItem, navIdx) => (
                <button
                  key={navItem.id}
                  type="button"
                  aria-label={`View ${navItem.title}`}
                  onClick={() => scrollToSlide(navIdx)}
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: navIdx === liveIndex ? 20 : 8,
                    background:
                      navIdx === liveIndex
                        ? currentItem.isLightCard
                          ? "#0b52b8"
                          : "#ffffff"
                        : currentItem.isLightCard
                          ? "rgba(12, 29, 56, 0.25)"
                          : "rgba(255, 255, 255, 0.35)",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Native vertical scroller inside modal driving GSAP horizontal scrub */}
          <div
            ref={scrollerRef}
            className="h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain"
          >
            {/* Horizontal pinned runway (each panel ~95vh scroll distance = silky homescreen pace) */}
            <div ref={runwayRef} style={{ height: `${total * 95}dvh` }} className="relative w-full">
              <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
                <div ref={trackRef} className="flex h-full w-max will-change-transform">
                  {OLEN_LINEUP_ITEMS.map((item, slideIdx) => (
                    <ShowcasePanel
                      key={item.id}
                      item={item}
                      panelRef={(el) => {
                        panelRefs.current[slideIdx] = el;
                      }}
                      selectedSizeIdx={selectedSizeBySlide[item.id] ?? 0}
                      onSelectSize={(sIdx) =>
                        setSelectedSizeBySlide((prev) => ({ ...prev, [item.id]: sIdx }))
                      }
                      onInquiry={() => {
                        onClose();
                        openQuoteInquiry(
                          `${item.title} (${item.sizes[selectedSizeBySlide[item.id] ?? 0]?.label ?? "1 L"})`
                        );
                      }}
                      onClose={onClose}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Clean OLEN Box Pricing section naturally following the horizontal panels */}
            <section className="relative w-full bg-white px-5 py-16 text-[#0c1d38] sm:px-10 lg:px-16 lg:py-24">
              <div className="mx-auto max-w-[1280px]">
                <span
                  className="text-[11px] uppercase tracking-[0.2em] text-[#0b52b8]"
                  style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                >
                  PRICE LIST
                </span>
                <h2 className="mt-2 text-3xl font-extralight tracking-tight text-[#0b52b8] sm:text-5xl">
                  What it costs, <em className="italic">by the box.</em>
                </h2>
                <p className="mt-3 max-w-xl text-sm font-light text-[#435774] sm:text-base">
                  Every OLEN bottle size with per-box pricing, per-bottle rate, and retail MRP across Maharashtra.
                </p>

                <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {PRICE_GROUPS.map((group) => (
                    <div
                      key={group.title}
                      className="rounded-2xl border border-[#e3ebf5] bg-[#fafcff] p-6 shadow-sm sm:p-7"
                    >
                      <h3 className="text-lg font-medium text-[#0b52b8]">{group.title}</h3>
                      <p className="mt-1 text-xs font-light text-[#556987]">{group.subtitle}</p>

                      <div className="mt-5 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-[#e5edf6] text-[11px] font-medium text-[#64748b]">
                              <th className="py-2 pr-3">Size</th>
                              <th className="py-2 px-3">Bottles / Box</th>
                              <th className="py-2 px-3">Rate / Box</th>
                              <th className="py-2 px-3">Per Bottle</th>
                              <th className="py-2 pl-3 text-right">MRP</th>
                            </tr>
                          </thead>
                          <tbody>
                            {group.rows.map((r) => (
                              <tr key={r.size} className="border-b border-[#eef3f8] last:border-none">
                                <td className="py-2.5 pr-3 font-medium text-[#0c1d38]">{r.size}</td>
                                <td className="py-2.5 px-3 text-[#435774]">{r.perBox}</td>
                                <td className="py-2.5 px-3 font-semibold text-[#0b52b8]">{r.rate}</td>
                                <td className="py-2.5 px-3 text-[#435774]">{r.perBottle}</td>
                                <td className="py-2.5 pl-3 text-right text-[#0c1d38]">{r.mrp}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d6e7fa] bg-[#eef6ff] p-6 sm:p-8">
                  <div className="space-y-1 text-sm text-[#354b6a]">
                    <p>Minimum custom label order: 500 boxes · First batch in 8–10 working days.</p>
                    <p>Repeat orders dispatched in 4–5 working days from Kolhapur, Maharashtra.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        openQuoteInquiry("Box Order Quote");
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0b52b8] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#083f91]"
                    >
                      <span>Ask for a quote</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <Link
                      to="/brand-your-bottle"
                      onClick={onClose}
                      className="inline-flex items-center gap-2 rounded-full border border-[#0b52b8]/25 bg-white px-5 py-3 text-sm font-medium text-[#0b52b8] transition-colors hover:border-[#0b52b8]"
                    >
                      <span>Brand Your Bottle</span>
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function ShowcasePanel({
  item,
  panelRef,
  selectedSizeIdx,
  onSelectSize,
  onInquiry,
  onClose,
}: {
  item: OlenLineupItem;
  panelRef: (el: HTMLElement | null) => void;
  selectedSizeIdx: number;
  onSelectSize: (index: number) => void;
  onInquiry: () => void;
  onClose: () => void;
}) {
  const activeSize = item.sizes[selectedSizeIdx] ?? item.sizes[0];
  const subtleStroke = item.isLightCard ? "rgba(12, 29, 56, 0.2)" : "rgba(255, 255, 255, 0.28)";
  const pillActiveBg = item.isLightCard ? "rgba(11, 82, 184, 0.12)" : "rgba(255, 255, 255, 0.14)";

  return (
    <section
      ref={panelRef}
      className="relative h-full w-screen shrink-0 overflow-hidden px-6 pt-20 pb-20 sm:px-12 lg:px-16"
      style={{ background: item.bgStyle }}
    >
      {/* Flowing water ripple surface band across top third */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[44%] overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 1440 360" preserveAspectRatio="none" className="olen-wave-drift h-full w-[112%] -ml-[6%] will-change-transform">
          <defs>
            <linearGradient id={`wave-grad-${item.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop
                offset="0%"
                stopColor={item.isLightCard ? "rgba(11, 82, 184, 0.08)" : "rgba(255, 255, 255, 0.08)"}
              />
              <stop
                offset="55%"
                stopColor={item.isLightCard ? "rgba(56, 152, 255, 0.11)" : "rgba(160, 210, 255, 0.1)"}
              />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            d="M0,120 C240,185 480,65 760,130 C1020,190 1240,90 1440,145 L1440,0 L0,0 Z"
            fill={`url(#wave-grad-${item.id})`}
          />
          <path
            d="M0,165 C290,105 560,225 860,160 C1120,105 1300,195 1440,170"
            fill="none"
            stroke={item.isLightCard ? "rgba(11, 82, 184, 0.14)" : "rgba(255, 255, 255, 0.15)"}
            strokeWidth="2.5"
          />
          <path
            d="M0,210 C320,255 640,150 960,210 C1180,250 1320,195 1440,215"
            fill="none"
            stroke={item.isLightCard ? "rgba(11, 82, 184, 0.09)" : "rgba(255, 255, 255, 0.09)"}
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Soft studio backdrop glow behind bottle */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: item.glowStyle }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid h-full max-w-[1380px] grid-cols-1 items-center gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* Left copy + specs wrapped in single GPU-composited node */}
        <div
          data-hs-text-wrap
          className="flex flex-col justify-center self-start pt-2 will-change-transform lg:self-center lg:pt-0"
        >
          <div
            className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] sm:text-[11px]"
            style={{
              color: item.isLightCard ? "#0b52b8" : "rgba(255, 255, 255, 0.72)",
              fontFamily: '"Space Mono", ui-monospace, monospace',
            }}
          >
            <span
              className="inline-block h-px w-5"
              style={{ background: item.isLightCard ? "#0b52b8" : "rgba(255, 255, 255, 0.45)" }}
            />
            <span>{item.modalEyebrow}</span>
          </div>

          <h2
            className="mt-2.5 text-[clamp(2.25rem,5.4vw,4.6rem)] leading-[1.02] font-extralight tracking-tight"
            style={{ color: item.modalTitleColor }}
          >
            {item.title}
          </h2>

          <div className="mt-3 flex items-center gap-3">
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
              style={{
                borderColor: subtleStroke,
                color: item.isLightCard ? "#0b52b8" : "rgba(255, 255, 255, 0.88)",
              }}
            >
              <IndianRupee className="h-3.5 w-3.5" />
            </span>
            <span
              className="text-[11px] uppercase tracking-[0.14em]"
              style={{
                fontFamily: '"Space Mono", ui-monospace, monospace',
                color: item.descColor,
              }}
            >
              {activeSize.bottlesPerBox} · {activeSize.ratePerBox}
            </span>
          </div>

          <p
            className="mt-4 max-w-md text-sm font-light leading-relaxed sm:mt-6 sm:text-[15.5px]"
            style={{ color: item.descColor }}
          >
            {item.description}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2 sm:mt-4">
            {item.sizes.map((size, sIdx) => {
              const selected = sIdx === selectedSizeIdx;
              return (
                <button
                  key={size.label}
                  type="button"
                  onClick={() => onSelectSize(sIdx)}
                  className="rounded-full border px-3.5 py-1 text-[10.5px] uppercase tracking-[0.14em] transition-colors"
                  style={{
                    fontFamily: '"Space Mono", ui-monospace, monospace',
                    borderColor: selected ? item.eyebrowColor : subtleStroke,
                    background: selected ? pillActiveBg : "transparent",
                    color: selected
                      ? item.isLightCard
                        ? "#0b52b8"
                        : "#ffffff"
                      : item.descColor,
                  }}
                >
                  {size.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-5 sm:mt-7">
            <button
              type="button"
              onClick={onInquiry}
              className="group inline-flex items-center gap-2 text-sm font-normal tracking-wide transition-opacity hover:opacity-85"
              style={{ color: item.modalTitleColor }}
            >
              <span>{item.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            <Link
              to="/brand-your-bottle"
              onClick={onClose}
              className="text-xs uppercase tracking-[0.15em] underline-offset-4 hover:underline"
              style={{
                fontFamily: '"Space Mono", ui-monospace, monospace',
                color: item.descColor,
              }}
            >
              Open Label Studio
            </Link>
          </div>
        </div>

        {/* Right: 3 animated floating OLEN bottles with outer parallax wrappers + ambient float + interactive spotlight */}
        <div className="relative flex h-[38vh] items-end justify-center sm:h-[46vh] lg:h-[74vh]">
          <div
            className="pointer-events-none absolute inset-x-[12%] bottom-[-4px] h-8 rounded-full opacity-55"
            style={{ background: "radial-gradient(closest-side, rgba(0, 0, 0, 0.45), transparent)" }}
            aria-hidden="true"
          />

          {/* Lightweight rising bubbles behind the bottle trio */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {[
              { left: "26%", bottom: "18%", size: 7, delay: "0s", dur: "4.4s" },
              { left: "48%", bottom: "12%", size: 5, delay: "1.4s", dur: "5.2s" },
              { left: "66%", bottom: "22%", size: 6, delay: "2.6s", dur: "4.8s" },
              { left: "36%", bottom: "30%", size: 4, delay: "3.3s", dur: "4.1s" },
            ].map((b, idx) => (
              <span
                key={idx}
                className="olen-drop-rise absolute rounded-full will-change-transform"
                style={{
                  left: b.left,
                  bottom: b.bottom,
                  width: b.size,
                  height: b.size,
                  border: item.isLightCard
                    ? "1px solid rgba(11, 82, 184, 0.35)"
                    : "1px solid rgba(186, 230, 253, 0.5)",
                  animationDelay: b.delay,
                  animationDuration: b.dur,
                }}
              />
            ))}
          </div>

          {(() => {
            const label = activeSize.label.toUpperCase();
            const spotlightSlot = label.includes("500") ? 0 : label.includes("250") ? 2 : 1;
            const slots = [
              {
                slot: 0,
                matchToken: "500",
                alt: `Olen ${item.title} 500ml bottle`,
                wrapClass: "mr-[-14px] flex h-[74%] items-end will-change-transform sm:mr-[-10px] lg:mr-[-6px] lg:h-[78%]",
                bobClass: "olen-bob-0",
                baseRotate: -5.5,
                liftY: -10,
                activeScale: 1.06,
                restScale: 0.95,
              },
              {
                slot: 1,
                matchToken: "1 L",
                alt: `Olen ${item.title} bottle lineup`,
                wrapClass: "relative z-20 flex h-[92%] items-end will-change-transform lg:h-[96%]",
                bobClass: "olen-bob-1",
                baseRotate: 0,
                liftY: -12,
                activeScale: 1.04,
                restScale: 0.96,
              },
              {
                slot: 2,
                matchToken: "250",
                alt: `Olen ${item.title} 250ml bottle`,
                wrapClass: "ml-[-14px] flex h-[58%] items-end will-change-transform sm:ml-[-8px] lg:ml-[4px] lg:h-[62%]",
                bobClass: "olen-bob-2",
                baseRotate: 5.5,
                liftY: -10,
                activeScale: 1.08,
                restScale: 0.95,
              },
            ] as const;

            return slots.map((cfg) => {
              const isSpotlight = spotlightSlot === cfg.slot;
              const matchIdx = item.sizes.findIndex((s) =>
                s.label.toUpperCase().includes(cfg.matchToken)
              );
              const rotPart = cfg.baseRotate ? ` rotate(${cfg.baseRotate}deg)` : "";
              const transformStr = isSpotlight
                ? `translateY(${cfg.liftY}px)${rotPart} scale(${cfg.activeScale})`
                : `${rotPart.trim()} scale(${cfg.restScale})`.trim();

              return (
                <div
                  key={cfg.slot}
                  data-hs-bottle-wrap={cfg.slot}
                  className={cfg.wrapClass}
                >
                  <div className={`${cfg.bobClass} flex h-full items-end will-change-transform`}>
                    <img
                      src="/images/olen-bottle-cutout.webp"
                      alt={cfg.alt}
                      width={280}
                      height={929}
                      decoding="async"
                      onClick={() => matchIdx >= 0 && onSelectSize(matchIdx)}
                      className="h-full w-auto cursor-pointer object-contain transition-all duration-300 hover:-translate-y-4 hover:scale-[1.06]"
                      style={{
                        transform: transformStr,
                        opacity: isSpotlight ? 1 : cfg.slot === 1 ? 0.88 : 0.85,
                        transformOrigin: "50% 85%",
                      }}
                    />
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>
    </section>
  );
}
