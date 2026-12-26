import { motion, useReducedMotion } from "framer-motion";
import { HomeProductLineup } from "./HomeProductLineup";

const ABOUT_META = [
  { label: "Category", value: "Food & Beverages" },
  { label: "Sub-Category", value: "Drinking Water" },
  { label: "Product", value: "Mineral Water" },
  { label: "Location", value: "Kolhapur, MH" },
] as const;

export function HomeAbout() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="about"
      className="relative w-full overflow-hidden py-14 sm:py-20 lg:py-24 text-[#0c1d38]"
      style={{
        background:
          "linear-gradient(135deg, #fdf6f9 0%, #fbf7f3 36%, #f2f8fe 70%, #f5f1fc 100%)",
        fontFamily: '"Jost", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Matching drifting pastel ambient glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={prefersReduced ? undefined : { x: [0, 28, 0], y: [0, 18, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 -left-20 h-[420px] w-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(252, 214, 228, 0.56) 0%, rgba(252, 214, 228, 0) 68%)",
          }}
        />
        <motion.div
          animate={prefersReduced ? undefined : { x: [0, -24, 0], y: [0, -20, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 right-[-6%] h-[460px] w-[460px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(204, 234, 254, 0.62) 0%, rgba(204, 234, 254, 0) 68%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1400px] items-center gap-8 px-4 sm:px-6 md:gap-12 lg:grid-cols-[1.2fr_1fr] lg:px-8 xl:gap-16">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span
            className="inline-block text-[11px] uppercase tracking-[0.2em] text-[#0b52b8]"
            style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
          >
            OLEN · PURITY &amp; MINERALS
          </span>

          <h2 className="mt-3 text-3xl font-light leading-[1.1] tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.85rem]">
            Hydration Will{" "}
            <em className="font-normal italic text-[#0b52b8]">Shower On You.</em>
          </h2>

          <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-[#354b6a] sm:text-lg sm:leading-8">
            Welcome to <strong className="font-medium text-[#0c1d38]">Olen Mineral Water</strong> — a trusted Food &amp; Beverages brand dedicated to delivering pure, safe, and refreshing packaged drinking water with added minerals. Operating from Hatkanangale Taluka, Near Sangli Kolhapur Highway, Kolhapur, Maharashtra, we combine modern purification technology with balanced mineral enrichment and strict hygiene standards so every bottle delivers crisp, dependable hydration.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5">
            {ABOUT_META.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.1 + idx * 0.08 }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                className="group rounded-2xl border border-white/85 bg-white/65 px-3.5 py-3 shadow-[0_10px_30px_-14px_rgba(12,29,56,0.12)] backdrop-blur-md transition-colors hover:border-[#0b52b8]/35 hover:bg-white/85"
              >
                <div
                  className="text-[10px] uppercase tracking-[0.16em] text-[#0b52b8]"
                  style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                >
                  {item.label}
                </div>
                <div className="mt-1 text-sm font-medium text-[#0c1d38]">{item.value}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full items-center justify-center lg:justify-end"
        >
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="relative w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[520px] rounded-3xl border border-white/90 bg-white/60 p-2 shadow-[0_28px_70px_-20px_rgba(11,82,184,0.22)] backdrop-blur-xl"
          >
            <img
              src="/images/olen-hero.jpg"
              alt="Olen Mineral Water — Packaged Drinking Water with Added Minerals"
              loading="lazy"
              className="h-auto w-full rounded-2xl object-cover"
            />
            <div
              className="mt-2 flex items-center justify-between px-3 pb-1 text-[10px] uppercase tracking-[0.16em] text-[#435774]"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              <span>PURE MINERAL WATER</span>
              <span className="text-[#0b52b8]">FSSAI · IS 14543</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <HomeProductLineup />
    </section>
  );
}
