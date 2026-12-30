import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Camera, ClipboardCheck, FileCheck, Wrench, Droplet } from "lucide-react";

const processSteps = [
  {
    id: "01",
    title: "Source Selection",
    items: [
      "Carefully Sourced Water",
      "Initial Quality Screening",
      "Raw Water Storage",
      "Hygienic Handling",
    ],
    icon: Droplet,
  },
  {
    id: "02",
    title: "Multi-Stage Filtration",
    items: [
      "Sand & Carbon Filtration",
      "Micron Sediment Filters",
      "Reverse Osmosis (RO)",
      "Odor & Impurity Removal",
    ],
    icon: Wrench,
  },
  {
    id: "03",
    title: "Mineral Enrichment",
    items: [
      "Added Essential Minerals",
      "Balanced Taste Profile",
      "pH Consistency Checks",
      "UV & Ozone Treatment",
    ],
    icon: ClipboardCheck,
  },
  {
    id: "04",
    title: "Lab Quality Testing",
    items: [
      "Microbiological Testing",
      "Physico-Chemical Analysis",
      "Batch-wise Quality Records",
      "Safety Compliance",
    ],
    icon: FileCheck,
  },
  {
    id: "05",
    title: "Automated Bottling & Dispatch",
    items: [
      "Hygienic Rinsing & Filling",
      "Tamper-Evident Capping",
      "Batch Coding & Labelling",
      "Fast Kolhapur & Regional Delivery",
    ],
    icon: Camera,
  },
] as const;

export function HomeProcessOverview() {
  const prefersReduced = useReducedMotion();
  const [processImage, setProcessImage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/process-overview", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load process overview");
        return response.json();
      })
      .then((data) => {
        if (data.success && data.data?.imageUrl) setProcessImage(data.data.imageUrl);
      })
      .catch((error) => console.error("Failed to load process overview image:", error));
  }, []);

  return (
    <section
      className="relative w-full overflow-hidden py-14 sm:py-20 lg:py-24 text-[#0c1d38]"
      style={{
        background:
          "linear-gradient(135deg, #f5f1fc 0%, #f2f8fe 45%, #fbf7f3 80%, #fdf6f9 100%)",
        fontFamily: '"Jost", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Soft pastel sky & lavender ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-28 right-[8%] h-[420px] w-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(196, 232, 255, 0.56) 0%, rgba(196, 232, 255, 0) 68%)",
          }}
        />
        <div
          className="absolute -bottom-24 left-[6%] h-[380px] w-[380px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at center, rgba(227, 216, 251, 0.52) 0%, rgba(227, 216, 251, 0) 68%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mb-10 text-center sm:mb-12"
        >
          <span
            className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#0b52b8]"
            style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
          >
            FIVE-STAGE WORKFLOW · END TO END
          </span>
          <h2 className="mt-2.5 text-3xl font-light tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.75rem]">
            Purification &amp; Bottling{" "}
            <em className="font-normal italic text-[#0b52b8]">Process.</em>
          </h2>
        </motion.div>

        {processImage && (
          <motion.img
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.65 }}
            src={processImage}
            alt="Olen Mineral Water purification and bottling process"
            className="mb-10 max-h-[70vh] w-full rounded-3xl object-cover shadow-[0_28px_72px_-24px_rgba(12,29,56,0.24)]"
            loading="lazy"
          />
        )}

        {/* Glass pipeline container */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto w-full rounded-3xl border border-white/85 bg-white/88 md:bg-white/60 p-6 shadow-[0_28px_72px_-24px_rgba(12,29,56,0.14)] md:backdrop-blur-xl sm:p-8 lg:p-10"
        >
          {/* Animated flowing stream line across desktop step nodes */}
          <div
            className="pointer-events-none hidden lg:block absolute top-[84px] left-[11%] right-[11%] h-[2px] overflow-hidden rounded-full bg-[#0b52b8]/15"
            aria-hidden="true"
          >
            {!prefersReduced && (
              <motion.div
                animate={{ x: ["-30%", "130%"] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
                className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-[#0ea5e9] to-[#0b52b8]"
              />
            )}
          </div>

          <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
            {processSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: index * 0.09 }}
                  whileHover={prefersReduced ? undefined : { y: -6 }}
                  className="group relative flex flex-col items-center rounded-2xl border border-white/70 bg-white/45 p-5 text-center transition-all duration-300 hover:border-[#0b52b8]/30 hover:bg-white/80 hover:shadow-[0_18px_38px_-18px_rgba(11,82,184,0.28)]"
                >
                  {/* Floating glass icon node */}
                  <div className="relative z-10 mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#0b52b8]/20 bg-gradient-to-br from-white to-[#edf6ff] shadow-[0_10px_24px_-10px_rgba(11,82,184,0.28)] transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-9 w-9 text-[#0b52b8] transition-colors group-hover:text-[#0284c7]" strokeWidth={1.6} />
                    <span
                      className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-white bg-[#0c1d38] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-white shadow-sm transition-colors group-hover:bg-[#0b52b8]"
                      style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                    >
                      {step.id}
                    </span>
                  </div>

                  <h3 className="mt-1 min-h-[44px] text-lg font-medium leading-snug text-[#0c1d38]">
                    {step.title}
                  </h3>

                  <ul className="mt-3 space-y-1.5 text-sm font-light text-[#435774]">
                    {step.items.map((item, i) => (
                      <li key={i} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
