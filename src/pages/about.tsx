import { useEffect } from "react";
import { Link } from "@/__compat__/react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Droplets,
  MapPin,
  ShieldCheck,
  Sparkles,
  Tag,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { SectionHeader } from "@/components/SectionHeader";
import { ABOUT_US, OUR_MISSION, OUR_VISION } from "@/lib/about-content";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

const QUALITY_PILLARS = [
  {
    icon: Droplets,
    value: "Multi-Stage",
    label: "RO, UV & Ozone Purification",
  },
  {
    icon: Sparkles,
    value: "Mineral-Rich",
    label: "Balanced Added Minerals",
  },
  {
    icon: ShieldCheck,
    value: "100% Sealed",
    label: "Hygienic Tamper-Evident Caps",
  },
  {
    icon: Award,
    value: "Batch Tested",
    label: "Strict Quality Assurance",
  },
] as const;

export default function AboutPage() {
  useVisitorTracking("About");

  useEffect(() => {
    if (!window.location.hash) return;
    const id = window.location.hash.replace("#", "");
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const { companyDetails } = ABOUT_US;

  const infoCards = [
    { icon: Building2, label: "Company Name", value: companyDetails.companyName },
    { icon: Tag, label: "Category", value: companyDetails.category },
    { icon: Droplets, label: "Sub-Category", value: companyDetails.subCategory },
    { icon: Sparkles, label: "Products & Services", value: companyDetails.productsAndServices },
    {
      icon: MapPin,
      label: "Address",
      value: `${companyDetails.address}, ${companyDetails.city}, District ${companyDetails.district}, ${companyDetails.state}`,
    },
  ];

  return (
    <>
      <PageHero
        title="About Olen Mineral Water"
        subtitle="Packaged Drinking Water with Added Minerals — Pure, Safe & Refreshing."
        backgroundImage="/images/olen-hero.jpg"
      />

      {/* Brand Story & Logo */}
      <section id="about-olen" className="scroll-mt-32 bg-white py-14 lg:py-20 overflow-x-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <SectionHeader align="left" eyebrow="Who We Are" title={ABOUT_US.title} />
              <div className="mt-5 space-y-4 text-base leading-relaxed text-[#46607e] sm:text-lg">
                {ABOUT_US.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0752a6] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#04356e]"
                >
                  Contact Us <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center gap-6"
            >
              <div className="w-full max-w-[440px] rounded-3xl border border-[#d4e4f7] bg-[#e8f3ff]/50 p-6 sm:p-8 shadow-card">
                <img
                  src="/images/olen-logo.svg"
                  alt="Olen Mineral Water Logo"
                  className="mx-auto h-auto w-full max-w-[340px] rounded-xl shadow-md"
                />
                <p className="mt-4 text-center text-sm font-medium text-[#0752a6]">
                  Packaged Drinking Water · With Added Minerals
                </p>
              </div>
            </motion.div>
          </div>

          {/* Company Details Cards */}
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {infoCards.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`rounded-2xl border border-[#d4e4f7] bg-[#f9fcff] p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#18a5df]/60 hover:shadow-md ${
                    item.label === "Address" ? "sm:col-span-2 lg:col-span-2" : ""
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0752a6] to-[#18a5df] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#0752a6]">
                        {item.label}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#0b2442] sm:text-base">
                        {item.value}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Vision */}
      <section
        id="our-vision"
        className="scroll-mt-32 border-t border-border bg-[#f2f8ff] py-14 lg:py-20 overflow-x-hidden"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeader align="left" title={OUR_VISION.title} />
              <p className="mt-4 text-base font-medium leading-relaxed text-[#0b2442] sm:text-lg">
                {OUR_VISION.lead}
              </p>
            </div>
            <div className="rounded-2xl border border-[#d4e4f7] bg-white p-6 sm:p-8 shadow-card">
              <h3 className="font-display text-lg font-semibold text-[#0752a6]">
                What we work toward
              </h3>
              <ul className="mt-4 space-y-3.5">
                {OUR_VISION.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm leading-relaxed text-[#46607e] sm:text-base"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#18a5df]" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section
        id="our-mission"
        className="scroll-mt-32 border-t border-border bg-white py-14 lg:py-20 overflow-x-hidden"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeader align="left" title={OUR_MISSION.title} />
              <p className="mt-4 text-base font-medium leading-relaxed text-[#0b2442] sm:text-lg">
                {OUR_MISSION.lead}
              </p>
            </div>
            <div className="rounded-2xl border border-[#d4e4f7] bg-[#f9fcff] p-6 sm:p-8 shadow-card">
              <h3 className="font-display text-lg font-semibold text-[#0752a6]">
                What we deliver
              </h3>
              <ul className="mt-4 space-y-3.5">
                {OUR_MISSION.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm leading-relaxed text-[#46607e] sm:text-base"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#18a5df]" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Quality Highlights */}
      <section className="bg-gradient-deep py-14 text-white overflow-x-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Our Promise in Every Bottle
            </h2>
            <p className="mt-2 text-sm text-white/75 sm:text-base">
              Consistent purity, crisp taste, and hygienic packaging from Kolhapur, Maharashtra.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {QUALITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.value}
                  className="glass rounded-2xl p-6 text-center hover-lift"
                >
                  <Icon className="mx-auto h-8 w-8 text-[#4bc4f0]" />
                  <div className="mt-3 font-display text-2xl font-bold text-[#4bc4f0]">
                    {pillar.value}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-wider text-white/80">
                    {pillar.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
