import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@/__compat__/react-router-dom";
import { ChevronRight } from "lucide-react";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  accentTitle?: string;
  breadcrumb?: string;
  backgroundImage?: string;
}

export function PageHero({
  title,
  subtitle,
  eyebrow,
  accentTitle,
  breadcrumb,
  backgroundImage,
}: PageHeroProps) {
  const prefersReduced = useReducedMotion();

  // If accentTitle is not explicitly passed, style the final word in italic OLEN blue to echo homepage headings
  const words = title.trim().split(/\s+/);
  const leadText = accentTitle ? title : words.length > 1 ? words.slice(0, -1).join(" ") : title;
  const italicText = accentTitle ?? (words.length > 1 ? words[words.length - 1] : "");

  return (
    <section
      className="relative w-full overflow-hidden pt-28 pb-14 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20 text-[#0c1d38]"
      style={{
        marginTop: "calc(var(--site-header-height, 0px) * -1)",
        background:
          "linear-gradient(135deg, #fdf6f9 0%, #fbf7f3 34%, #f2f8fe 70%, #f5f1fc 100%)",
        fontFamily: '"Jost", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Drifting pastel ambient glows matching homepage */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { x: [0, 30, 0], y: [0, 18, 0], scale: [1, 1.06, 1] }
          }
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(252, 214, 228, 0.72) 0%, rgba(252, 214, 228, 0) 68%)",
          }}
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { x: [0, -28, 0], y: [0, -16, 0], scale: [1, 1.07, 1] }
          }
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-16 right-[-8%] h-[440px] w-[440px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(204, 234, 254, 0.76) 0%, rgba(204, 234, 254, 0) 68%)",
          }}
        />
        <div
          className="absolute -bottom-24 left-[28%] h-[360px] w-[360px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(227, 216, 251, 0.62) 0%, rgba(227, 216, 251, 0) 68%)",
          }}
        />
      </div>

      {/* Subtle top-to-bottom horizon water crest accent */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 opacity-75" aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0,44 C320,76 620,16 960,48 C1180,68 1340,34 1440,46 L1440,80 L0,80 Z"
            fill="rgba(255, 255, 255, 0.6)"
          />
          <path
            d="M0,50 C340,22 680,74 1020,42 C1220,24 1350,54 1440,46"
            fill="none"
            stroke="rgba(11, 82, 184, 0.12)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1400px] flex-col items-center px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full max-w-4xl flex-col items-center"
        >
          {/* Breadcrumb */}
          <div
            className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#0b52b8]/15 bg-white/75 px-3.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#0b52b8] shadow-sm backdrop-blur-md"
            style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
          >
            <Link to="/" className="transition-opacity hover:opacity-75">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 opacity-60" aria-hidden />
            <span>{breadcrumb || eyebrow || title}</span>
          </div>

          {eyebrow && (
            <span
              className="mt-1 inline-block text-[10.5px] uppercase tracking-[0.22em] text-[#0b52b8]"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              {eyebrow}
            </span>
          )}

          <h1 className="mt-2.5 text-4xl font-light leading-[1.08] tracking-tight text-[#0c1d38] sm:text-5xl lg:text-[3.6rem]">
            {leadText}{" "}
            {italicText && (
              <em className="font-normal italic text-[#0b52b8]">{italicText}</em>
            )}
          </h1>

          {subtitle && (
            <p className="mt-4 max-w-2xl text-base font-light leading-relaxed text-[#354b6a] sm:text-lg">
              {subtitle}
            </p>
          )}

          {backgroundImage && (
            <span className="sr-only" data-bg-ref={backgroundImage} />
          )}
        </motion.div>
      </div>
    </section>
  );
}
