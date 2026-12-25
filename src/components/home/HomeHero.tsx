import Image from "next/image";
import { Link } from "@/__compat__/react-router-dom";
import { ArrowRight, Droplets, MapPin } from "lucide-react";

export function HomeHero() {
  return (
    <section
      className="relative w-full overflow-hidden bg-gradient-to-br from-[#04356e] via-[#0752a6] to-[#18a5df] text-white"
      aria-label="Hero"
    >
      {/* Subtle decorative water glow blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#18a5df]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-[#4bc4f0]/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-[1400px] items-center gap-8 px-5 py-10 sm:px-6 sm:py-12 md:grid-cols-2 lg:gap-12 lg:px-8 lg:py-14">
        {/* Left: Brand headline & details */}
        <div className="order-2 flex flex-col items-start md:order-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#e8f3ff] backdrop-blur-sm">
            <Droplets className="h-3.5 w-3.5 text-[#4bc4f0]" />
            Food &amp; Beverages · Packaged Drinking Water
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl xl:text-[3.25rem]">
            Olen Mineral Water
            <span className="mt-1 block text-[#4bc4f0]">With Added Minerals</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
            Pure, safe, and refreshing hydration — purified through multi-stage filtration and enriched with balanced minerals for everyday freshness.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 text-sm text-white/85">
            <MapPin className="h-4 w-4 shrink-0 text-[#4bc4f0]" />
            <span>Hatkanangale Taluka, Near Sangli Kolhapur Highway, Kolhapur, Maharashtra</span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0752a6] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e8f3ff]"
            >
              Order / Enquire Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#about"
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Right: Full uncropped 1268x1280 Olen hero visual */}
        <div className="order-1 flex w-full justify-center md:order-2 md:justify-end">
          <div className="relative w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[520px] overflow-hidden rounded-2xl border-2 border-white/25 bg-[#04356e]/30 shadow-[0_20px_60px_-15px_rgba(4,53,110,0.65)]">
            <Image
              src="/images/olen-hero.jpg"
              alt="Olen Mineral Water — Hydration Will Shower On You"
              width={1268}
              height={1280}
              priority
              quality={90}
              sizes="(max-width: 767px) 92vw, (max-width: 1024px) 460px, 520px"
              className="block h-auto w-full object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
