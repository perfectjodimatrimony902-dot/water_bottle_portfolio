import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Shield, Zap, Target, Clock, Handshake } from "lucide-react";

const differentiators = [
  {
    title: "Multi-Stage Purification",
    content: [
      "Sand, carbon & micron filtration stages",
      "Advanced Reverse Osmosis (RO) purification",
      "UV & ozone sterilization for complete safety",
    ],
    icon: Shield,
  },
  {
    title: "Added Essential Minerals",
    content: [
      "Balanced mineral enrichment for great taste",
      "Supports everyday hydration & wellness",
      "Consistent pH maintained in every batch",
    ],
    icon: Zap,
  },
  {
    title: "Strict Hygiene & Quality Control",
    content: [
      "In-house quality testing on every production batch",
      "Touch-free automated rinsing & filling",
      "Tamper-evident sealed caps for guaranteed purity",
    ],
    icon: CheckCircle2,
  },
  {
    title: "Multiple Bottle Sizes",
    content: [
      "Convenient packs for travel & daily use",
      "Ideal options for homes, offices & restaurants",
      "Bulk orders available for events & functions",
    ],
    icon: Target,
  },
  {
    title: "Strategic Kolhapur Location",
    content: [
      "Located in Hatkanangale Taluka, Kolhapur",
      "Near Sangli Kolhapur Highway for easy dispatch",
      "Fast regional coverage across Maharashtra",
    ],
    icon: Clock,
  },
  {
    title: "Trusted Food & Beverages Brand",
    content: [
      "Dedicated to Drinking Water & Mineral Water",
      "Dependable partner for retailers & distributors",
      "Transparent business practices & support",
    ],
    icon: Handshake,
  },
] as const;

export function HomeWhyChoose() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      className="relative w-full overflow-hidden py-14 sm:py-20 lg:py-24 text-[#0c1d38]"
      style={{
        background:
          "linear-gradient(135deg, #fdf6f9 0%, #f2f8fe 44%, #f5f1fc 78%, #fbf7f3 100%)",
        fontFamily: '"Jost", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Subtle drifting pastel aura */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={prefersReduced ? undefined : { x: [0, -24, 0], y: [0, 22, 0] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 left-[12%] h-[420px] w-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255, 225, 204, 0.52) 0%, rgba(255, 225, 204, 0) 68%)",
          }}
        />
        <motion.div
          animate={prefersReduced ? undefined : { x: [0, 22, 0], y: [0, -18, 0] }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 right-[8%] h-[440px] w-[440px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(196, 232, 255, 0.58) 0%, rgba(196, 232, 255, 0) 68%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mb-10 text-center sm:mb-14"
        >
          <span
            className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#0b52b8]"
            style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
          >
            QUALITY &amp; TRUST · OLEN STANDARD
          </span>
          <h2 className="mt-2.5 text-3xl font-light tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.85rem]">
            What Sets Olen{" "}
            <em className="font-normal italic text-[#0b52b8]">Apart.</em>
          </h2>
          <p className="mt-2.5 text-base font-light text-[#435774] sm:text-lg">
            Pure Drinking Water with Added Minerals
          </p>
        </motion.div>

        {/* Glass Cards Grid */}
        <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {differentiators.map((item, index) => {
            const Icon = item.icon;
            const cardNumber = (index + 1).toString().padStart(2, "0");

            return (
              <motion.div
                key={item.title}
                initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                whileHover={prefersReduced ? undefined : { y: -6 }}
                className="group relative overflow-hidden rounded-2xl border border-white/85 bg-white/65 p-6 shadow-[0_18px_48px_-20px_rgba(12,29,56,0.14)] backdrop-blur-lg transition-all duration-300 hover:border-[#0b52b8]/35 hover:bg-white/85 hover:shadow-[0_24px_56px_-18px_rgba(11,82,184,0.24)]"
              >
                {/* Top water-shimmer edge on hover */}
                <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#38bdf8] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#0b52b8]/15 bg-gradient-to-br from-white to-[#e8f4ff] text-[#0b52b8] shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:text-[#0284c7]">
                    <Icon className="h-6 w-6" strokeWidth={1.7} />
                  </div>
                  <span
                    className="text-xs font-bold tracking-[0.18em] text-[#0b52b8]/65 transition-colors group-hover:text-[#0b52b8]"
                    style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                  >
                    {cardNumber}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-medium tracking-tight text-[#0c1d38]">
                  {item.title}
                </h3>

                <ul className="mt-3.5 space-y-2">
                  {item.content.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2.5 text-sm font-light leading-6 text-[#354b6a]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0ea5e9]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>

        {/* Frosted-Glass Brand Promise Quote */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, delay: 0.18 }}
          className="mt-12 sm:mt-16"
        >
          <div className="relative overflow-hidden rounded-3xl border border-white/90 bg-white/68 p-7 shadow-[0_24px_64px_-22px_rgba(12,29,56,0.16)] backdrop-blur-xl sm:p-10 lg:p-12">
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#0b52b8] via-[#38bdf8] to-[#0b52b8] opacity-80" />
            <span
              className="block text-[10px] uppercase tracking-[0.2em] text-[#0b52b8]"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              OLEN QUALITY PROMISE · KOLHAPUR, MAHARASHTRA
            </span>
            <p className="mt-3 text-lg font-light italic leading-relaxed text-[#0c1d38] sm:text-xl sm:leading-9">
              &ldquo;Olen Mineral Water embraces purity, added mineral balance, and strict hygiene — from sourcing through automated bottling and delivery across Kolhapur, Maharashtra and beyond. Every drop is a promise of safe, refreshing hydration.&rdquo;
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
