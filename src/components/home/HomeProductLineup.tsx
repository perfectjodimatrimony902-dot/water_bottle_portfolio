import { useState } from "react";
import { Link } from "@/__compat__/react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { OLEN_LINEUP_ITEMS } from "./olenLineupData";
import { OlenProductShowcaseModal } from "./OlenProductShowcaseModal";

const HOVER_DROPLETS = [
  { right: "24%", bottom: "26%", size: 6, delay: 0, dur: 1.9 },
  { right: "10%", bottom: "42%", size: 5, delay: 0.25, dur: 2.2 },
  { right: "20%", bottom: "60%", size: 4, delay: 0.45, dur: 2.0 },
] as const;

export function HomeProductLineup() {
  const prefersReduced = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number | null>(null);

  return (
    <div className="relative z-10 mx-auto mt-14 max-w-[1400px] px-4 sm:mt-16 sm:px-6 lg:mt-20 lg:px-8">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8"
      >
        <div>
          <span
            className="inline-block text-[10px] uppercase tracking-[0.2em] text-[#0b52b8] sm:text-[11px]"
            style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
          >
            OLEN COLLECTION · SIGNATURE FORMATS
          </span>
          <h3 className="mt-1.5 text-2xl font-light tracking-tight text-[#0c1d38] sm:text-3xl">
            Every Bottle,{" "}
            <em className="font-normal italic text-[#0b52b8]">Pure Perfection.</em>
          </h3>
        </div>

        <Link
          to="/brand-your-bottle"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#0b52b8]/20 bg-white/75 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#0b52b8] shadow-sm backdrop-blur-md transition-all hover:border-[#0b52b8]/45 hover:bg-white"
          style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
        >
          <span>Customise Yours</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {OLEN_LINEUP_ITEMS.map((card, index) => {
          const isHovered = hoveredId === card.id;

          return (
            <motion.div
              key={card.id}
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.3), ease: [0.22, 1, 0.36, 1] }}
              whileHover={prefersReduced ? undefined : { y: -5 }}
            >
              <button
                type="button"
                onClick={() => setActiveSlideIndex(index)}
                onMouseEnter={() => setHoveredId(card.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === card.id ? null : prev))}
                onFocus={() => setHoveredId(card.id)}
                onBlur={() => setHoveredId((prev) => (prev === card.id ? null : prev))}
                aria-label={`Inspect ${card.title} details and bottle lineup`}
                className={`group relative block h-[225px] w-full cursor-pointer overflow-hidden rounded-[20px] border text-left shadow-[0_22px_50px_-24px_rgba(12,29,56,0.28)] transition-all duration-300 sm:h-[255px] lg:h-[275px] ${card.borderClass}`}
                style={{
                  background: card.bgStyle,
                  fontFamily: '"Jost", system-ui, -apple-system, sans-serif',
                }}
              >
                {/* Animated studio aura behind bottle */}
                <motion.div
                  className="pointer-events-none absolute inset-0"
                  animate={
                    prefersReduced
                      ? undefined
                      : isHovered
                        ? { opacity: 1, scale: 1.08 }
                        : { opacity: 0.72, scale: 1 }
                  }
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ background: card.glowStyle, transformOrigin: "72% 58%" }}
                  aria-hidden="true"
                />

                {/* Soft light-glint sweep across the bottle area on hover */}
                {!prefersReduced && (
                  <motion.div
                    className="pointer-events-none absolute inset-y-0 -left-1/3 w-2/3 -skew-x-12"
                    initial={false}
                    animate={isHovered ? { x: ["0%", "230%"], opacity: [0, 0.85, 0] } : { x: "0%", opacity: 0 }}
                    transition={isHovered ? { duration: 0.9, ease: [0.22, 1, 0.36, 1] } : { duration: 0.2 }}
                    style={{
                      background: card.isLightCard
                        ? "linear-gradient(90deg, transparent 0%, rgba(11, 82, 184, 0.08) 50%, transparent 100%)"
                        : "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.14) 50%, transparent 100%)",
                    }}
                    aria-hidden="true"
                  />
                )}

                {/* Subtle top specular rim sheen */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  aria-hidden="true"
                />

                {/* Subtle rising micro-droplets while hovered */}
                {!prefersReduced &&
                  HOVER_DROPLETS.map((drop, dropIdx) => (
                    <motion.span
                      key={dropIdx}
                      className="pointer-events-none absolute z-10 rounded-full"
                      style={{
                        right: drop.right,
                        bottom: drop.bottom,
                        width: drop.size,
                        height: drop.size,
                        border: card.isLightCard
                          ? "1px solid rgba(11, 82, 184, 0.38)"
                          : "1px solid rgba(186, 230, 253, 0.55)",
                        background: card.isLightCard
                          ? "rgba(186, 230, 253, 0.35)"
                          : "rgba(255, 255, 255, 0.22)",
                      }}
                      initial={false}
                      animate={
                        isHovered
                          ? { y: [0, -34], opacity: [0, 0.85, 0], scale: [0.7, 1.05, 0.85] }
                          : { y: 0, opacity: 0, scale: 0.6 }
                      }
                      transition={
                        isHovered
                          ? { duration: drop.dur, delay: drop.delay, repeat: Infinity, ease: "easeOut" }
                          : { duration: 0.2 }
                      }
                      aria-hidden="true"
                    />
                  ))}

                {/* Top-right diagonal arrow positioned clearly outside bottle silhouette */}
                <span
                  className="absolute top-4 right-4 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:top-5 sm:right-5"
                  style={{ color: card.arrowColor }}
                  aria-hidden="true"
                >
                  <ArrowUpRight className="h-[18px] w-[18px] stroke-[1.75]" />
                </span>

                {/* Bottom-left minimalist label + product title */}
                <div className="absolute right-[44%] bottom-6 left-6 z-20 sm:bottom-7 sm:left-7">
                  <div
                    className="text-[10px] whitespace-nowrap uppercase tracking-[0.16em] sm:text-[10.5px] sm:tracking-[0.18em]"
                    style={{
                      color: card.eyebrowColor,
                      fontFamily: '"Space Mono", ui-monospace, monospace',
                    }}
                  >
                    {card.cardEyebrow}
                  </div>
                  <div
                    className="mt-1.5 text-[1.4rem] leading-[1.15] font-light tracking-tight sm:text-[1.6rem] lg:text-[1.7rem]"
                    style={{ color: card.titleColor }}
                  >
                    {card.title}
                  </div>
                </div>

                {/* Animated transparent bottle cutout rising smoothly on cursor hover */}
                <div
                  className="pointer-events-none absolute right-[13%] bottom-[-4px] z-10 flex h-full items-end justify-end sm:right-[12%]"
                  aria-hidden="true"
                >
                  {card.isDuo && (
                    <motion.img
                      src="/images/olen-bottle-cutout.png"
                      alt=""
                      decoding="async"
                      className="mr-[-24px] h-[68%] w-auto object-contain sm:h-[70%]"
                      initial={false}
                      animate={
                        prefersReduced
                          ? { opacity: 0.65 }
                          : isHovered
                            ? {
                                x: -9,
                                y: -8,
                                rotate: 3.5,
                                scale: 1.03,
                                opacity: 0.85,
                              }
                            : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 0.65 }
                      }
                      transition={{ type: "spring", stiffness: 220, damping: 20, mass: 0.85 }}
                      style={{
                        transformOrigin: "50% 80%",
                        filter: "brightness(0.88) contrast(1.06) drop-shadow(0 12px 24px rgba(0,0,0,0.4))",
                      }}
                    />
                  )}
                  <motion.div
                    className="flex h-full items-end"
                    initial={false}
                    animate={
                      prefersReduced
                        ? undefined
                        : isHovered
                          ? { y: [-8, -14, -8] }
                          : { y: 0 }
                    }
                    transition={
                      isHovered
                        ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
                        : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                    }
                  >
                    <motion.img
                      src="/images/olen-bottle-cutout.png"
                      alt={`Olen ${card.title} bottle`}
                      decoding="async"
                      className={`w-auto object-contain ${card.bottleScaleClass}`}
                      initial={false}
                      animate={
                        prefersReduced
                          ? undefined
                          : isHovered
                            ? { rotate: -3.2, scale: 1.055 }
                            : { rotate: 0, scale: 1 }
                      }
                      transition={{ type: "spring", stiffness: 210, damping: 18, mass: 0.8 }}
                      style={{
                        transformOrigin: "55% 68%",
                        filter: isHovered
                          ? `${card.bottleFilter ?? ""} drop-shadow(0 26px 36px rgba(0, 0, 0, 0.38))`
                          : `${card.bottleFilter ?? ""} drop-shadow(0 16px 28px rgba(0, 0, 0, 0.28))`,
                      }}
                    />
                  </motion.div>
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      <OlenProductShowcaseModal
        activeIndex={activeSlideIndex}
        onSelectIndex={setActiveSlideIndex}
        onClose={() => setActiveSlideIndex(null)}
      />
    </div>
  );
}
