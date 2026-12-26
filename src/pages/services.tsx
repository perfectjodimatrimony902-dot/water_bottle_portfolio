import { Link } from "@/__compat__/react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { PageHero } from "@/components/PageHero";
import { SERVICE_CATEGORIES, SERVICES_PAGE } from "@/lib/services-content";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

export default function ServicesPage() {
  useVisitorTracking("Services");
  const prefersReduced = useReducedMotion();

  return (
    <main style={{ fontFamily: '"Jost", system-ui, -apple-system, sans-serif' }}>
      <PageHero
        eyebrow="WHAT WE OFFER"
        title="Olen Services &"
        accentTitle="Capabilities."
        breadcrumb="Services"
        subtitle={SERVICES_PAGE.intro}
      />

      {/* Service categories */}
      <section
        className="relative overflow-hidden py-14 sm:py-20 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(150deg, #ffffff 0%, #f4f8ff 48%, #f5f1fc 100%)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-[1400px] space-y-8 px-4 sm:px-6 lg:px-8">
          {SERVICE_CATEGORIES.map((category, i) => (
            <motion.article
              key={category.id}
              id={category.id}
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5, delay: Math.min(i * 0.04, 0.25) }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              className="group scroll-mt-32 overflow-hidden rounded-3xl border border-white/90 bg-white/75 shadow-[0_20px_50px_-24px_rgba(11,82,184,0.2)] backdrop-blur-lg transition-all hover:border-[#0b52b8]/30 hover:bg-white/90 lg:grid lg:grid-cols-[300px_1fr]"
            >
              <div className="relative h-48 overflow-hidden lg:h-auto lg:min-h-[220px]">
                <img
                  src={category.image}
                  alt={category.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071730]/85 via-[#0b52b8]/35 to-transparent" />
                <span
                  className="absolute top-3.5 left-3.5 rounded-full border border-white/70 bg-white/85 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#0b52b8] backdrop-blur-md"
                  style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                >
                  0{i + 1}
                </span>
                <h2 className="absolute right-5 bottom-4 left-5 text-lg font-medium leading-snug text-white lg:bottom-6">
                  {category.title}
                </h2>
              </div>
              <div className="p-6 lg:p-8">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {category.services.map((service) => (
                    <li
                      key={service}
                      className="flex items-start gap-2.5 text-[15px] font-light leading-relaxed text-[#354b6a]"
                    >
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0b52b8]" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        className="relative overflow-hidden py-14 text-center text-white sm:py-18"
        style={{
          background:
            "linear-gradient(145deg, #071730 0%, #0a2d5e 52%, #0b499c 100%)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-[900px] px-4 lg:px-6">
          <h2 className="text-2xl font-light leading-snug sm:text-3xl lg:text-4xl">
            {SERVICES_PAGE.cta.title}
          </h2>
          <p className="mt-4 text-sm font-light leading-relaxed text-white/80 sm:text-base">
            From Jal Jeevan Mission to PMC, O&amp;M and smart monitoring — we support your project across the full lifecycle.
          </p>
          <Link
            to="/contact"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-medium text-[#0c1d38] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#e8f3ff]"
          >
            <span>{SERVICES_PAGE.cta.button}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
