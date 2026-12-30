import { useEffect, useState } from "react";
import { Link } from "@/__compat__/react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building,
  Building2,
  Briefcase,
  Calendar,
  CheckCircle2,
  Droplets,
  Factory,
  Globe,
  Leaf,
  MapPin,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Target,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ABOUT_US, OUR_MISSION, OUR_VISION } from "@/lib/about-content";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";
import { TeamTree } from "@/components/TeamTree";

interface AboutStatistic {
  _id: string;
  icon: string;
  number: string;
  suffix: string;
  label: string;
  displayOrder: number;
  isActive: boolean;
}

interface ManagementBanner {
  imageUrl: string;
}

interface LifeGalleryImage {
  _id: string;
  image: string;
  createdAt: string;
}

interface AboutTeamMember {
  _id: string;
  name: string;
  designation: string;
  parentId?: string | null;
  image?: string;
  order: number;
  isActive: boolean;
}

const STATISTIC_ICONS: Record<string, LucideIcon> = {
  Sparkles,
  Leaf,
  Users,
  Award,
  Building,
  Globe,
  Calendar,
  Factory,
  Target,
  Zap,
  Shield,
  CheckCircle2,
  Star,
  TrendingUp,
  Briefcase,
};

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
  const prefersReduced = useReducedMotion();
  const [statistics, setStatistics] = useState<AboutStatistic[]>([]);
  const [managementBanner, setManagementBanner] = useState<ManagementBanner | null>(null);
  const [lifeGallery, setLifeGallery] = useState<LifeGalleryImage[]>([]);
  const [teamMembers, setTeamMembers] = useState<AboutTeamMember[]>([]);

  useEffect(() => {
    if (!window.location.hash) return;
    const id = window.location.hash.replace("#", "");
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  useEffect(() => {
    let active = true;

    const loadAboutContent = async () => {
      const [statisticsResult, bannerResult, galleryResult, teamResult] = await Promise.allSettled([
        fetch("/api/about-statistics", { cache: "no-store" }).then((response) => response.json()),
        fetch("/api/management-team-banner", { cache: "no-store" }).then((response) => response.json()),
        fetch("/api/life-at-khm", { cache: "no-store" }).then((response) => response.json()),
        fetch("/api/team?active=true", { cache: "no-store" }).then((response) => response.json()),
      ]);

      if (!active) return;

      if (statisticsResult.status === "fulfilled" && statisticsResult.value.success) {
        setStatistics(
          statisticsResult.value.data.filter((statistic: AboutStatistic) => statistic.isActive),
        );
      } else if (statisticsResult.status === "rejected") {
        console.error("Failed to load About statistics:", statisticsResult.reason);
      }

      if (bannerResult.status === "fulfilled" && bannerResult.value.success) {
        setManagementBanner(bannerResult.value.data);
      } else if (bannerResult.status === "rejected") {
        console.error("Failed to load management team banner:", bannerResult.reason);
      }

      if (galleryResult.status === "fulfilled" && galleryResult.value.success) {
        setLifeGallery(galleryResult.value.data);
      } else if (galleryResult.status === "rejected") {
        console.error("Failed to load Life at Olen gallery:", galleryResult.reason);
      }

      if (teamResult.status === "fulfilled" && teamResult.value.success) {
        setTeamMembers(teamResult.value.data);
      } else if (teamResult.status === "rejected") {
        console.error("Failed to load team members:", teamResult.reason);
      }
    };

    void loadAboutContent();
    return () => {
      active = false;
    };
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
    <div style={{ fontFamily: '"Jost", system-ui, -apple-system, sans-serif' }}>
      <PageHero
        eyebrow="OLEN · COMPANY STORY"
        title="About Olen"
        accentTitle="Mineral Water."
        breadcrumb="About Us"
        subtitle="Packaged Drinking Water with Added Minerals — Pure, Safe & Refreshing."
        backgroundImage="/images/olen-hero.jpg"
      />

      {/* Brand Story & Showcase */}
      <section
        id="about-olen"
        className="scroll-mt-32 relative overflow-hidden py-14 sm:py-20 lg:py-24 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(155deg, #ffffff 0%, #f7faff 48%, #f5f1fc 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute -bottom-24 left-[-8%] h-[380px] w-[380px] rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, rgba(252, 214, 228, 0.48) 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute top-10 right-[-6%] h-[420px] w-[420px] rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, rgba(204, 234, 254, 0.56) 0%, transparent 70%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.95fr] lg:gap-16">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <span
                className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                WHO WE ARE · KOLHAPUR, MAHARASHTRA
              </span>

              <h2 className="mt-3 text-3xl font-light leading-[1.1] tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.75rem]">
                Crafted Purity,{" "}
                <em className="font-normal italic text-[#0b52b8]">Balanced Minerals.</em>
              </h2>

              <div className="mt-5 space-y-4 text-base font-light leading-relaxed text-[#354b6a] sm:text-lg sm:leading-8">
                {ABOUT_US.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0c1d38] px-6 py-3 text-sm font-medium text-white shadow-lg shadow-[#0c1d38]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0b52b8]"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/brand-your-bottle"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0c1d38]/15 bg-white/80 px-6 py-3 text-sm font-medium text-[#0c1d38] shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0b52b8] hover:text-[#0b52b8] hover:bg-white"
                >
                  <span>Brand Your Bottle</span>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center lg:items-end"
            >
              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-full max-w-[440px] rounded-3xl border border-white/90 bg-white/70 p-2.5 shadow-[0_28px_70px_-20px_rgba(11,82,184,0.22)] backdrop-blur-xl"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
                  <img
                    src="/images/OLEN Premium Water Splash Advertisement (1).png"
                    alt="Olen Mineral Water — Packaged Drinking Water with Added Minerals"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 rounded-xl border border-white/75 bg-white/90 px-2.5 py-1.5 shadow-sm backdrop-blur-md">
                    <img
                      src="/images/olen-logo.svg"
                      alt="Olen Mineral Water Logo"
                      className="h-7 w-auto"
                    />
                  </div>
                </div>
                <div
                  className="mt-2.5 flex items-center justify-between px-3 pb-1 text-[10px] uppercase tracking-[0.16em] text-[#435774]"
                  style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                >
                  <span>PURE MINERAL WATER</span>
                  <span className="text-[#0b52b8]">FSSAI · IS 14543</span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Company Details Glass Cards */}
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {infoCards.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  className={`group relative overflow-hidden rounded-2xl border border-white/90 bg-white/72 p-5 shadow-[0_14px_38px_-18px_rgba(12,29,56,0.16)] backdrop-blur-lg transition-all hover:border-[#0b52b8]/30 hover:bg-white/90 ${
                    item.label === "Address" ? "sm:col-span-2 lg:col-span-2" : ""
                  }`}
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#0b52b8] to-[#38bdf8] transition-transform duration-300 group-hover:scale-x-100" />
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#0b52b8]/15 bg-[#0b52b8]/8 text-[#0b52b8] transition-colors group-hover:bg-[#0b52b8] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div
                          className="text-[10px] uppercase tracking-[0.18em] text-[#0b52b8]"
                          style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                        >
                          {item.label}
                        </div>
                        <div className="mt-1 text-sm font-medium text-[#0c1d38] sm:text-base">
                          {item.value}
                        </div>
                      </div>
                    </div>
                    <span
                      className="text-[10px] tracking-[0.16em] text-[#0b52b8]/45"
                      style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                    >
                      0{idx + 1}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {statistics.length > 0 && (
        <section className="bg-white py-12 sm:py-16" aria-label="Olen company statistics">
          <div className="mx-auto grid max-w-[1400px] gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {statistics.map((statistic) => {
              const Icon = STATISTIC_ICONS[statistic.icon] || Award;
              return (
                <div
                  key={statistic._id}
                  className="rounded-2xl border border-[#0b52b8]/10 bg-[#f7faff] p-6 text-center"
                >
                  <Icon className="mx-auto h-7 w-7 text-[#0b52b8]" aria-hidden />
                  <div className="mt-3 text-3xl font-semibold text-[#0c1d38]">
                    {statistic.number}{statistic.suffix}
                  </div>
                  <div className="mt-1 text-sm text-[#435774]">{statistic.label}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Our Vision */}
      <section
        id="our-vision"
        className="scroll-mt-32 relative overflow-hidden py-14 sm:py-20 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(145deg, #f2f8fe 0%, #f5f1fc 50%, #fdf6f9 100%)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-[0.95fr_1.1fr] lg:gap-16">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6 }}
            >
              <span
                className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                01 · DIRECTION &amp; PURPOSE
              </span>
              <h2 className="mt-2.5 text-3xl font-light tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.7rem]">
                Our <em className="font-normal italic text-[#0b52b8]">Vision.</em>
              </h2>
              <p className="mt-4 text-base font-light leading-relaxed text-[#354b6a] sm:text-lg sm:leading-8">
                {OUR_VISION.lead}
              </p>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="rounded-3xl border border-white/90 bg-white/70 p-6 sm:p-8 shadow-[0_22px_55px_-22px_rgba(11,82,184,0.18)] backdrop-blur-lg"
            >
              <h3
                className="text-xs uppercase tracking-[0.18em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                What we work toward
              </h3>
              <ul className="mt-5 space-y-4">
                {OUR_VISION.highlights.map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={prefersReduced ? false : { opacity: 0, x: 14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.45, delay: 0.1 + idx * 0.06 }}
                    className="flex gap-3 text-sm font-light leading-relaxed text-[#354b6a] sm:text-base"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0b52b8]" aria-hidden />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section
        id="our-mission"
        className="scroll-mt-32 relative overflow-hidden py-14 sm:py-20 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(155deg, #fdf6f9 0%, #fbf7f3 40%, #f2f8fe 100%)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-[0.95fr_1.1fr] lg:gap-16">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6 }}
            >
              <span
                className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                02 · EVERYDAY EXECUTION
              </span>
              <h2 className="mt-2.5 text-3xl font-light tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.7rem]">
                Our <em className="font-normal italic text-[#0b52b8]">Mission.</em>
              </h2>
              <p className="mt-4 text-base font-light leading-relaxed text-[#354b6a] sm:text-lg sm:leading-8">
                {OUR_MISSION.lead}
              </p>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="rounded-3xl border border-white/90 bg-white/70 p-6 sm:p-8 shadow-[0_22px_55px_-22px_rgba(11,82,184,0.18)] backdrop-blur-lg"
            >
              <h3
                className="text-xs uppercase tracking-[0.18em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                What we deliver
              </h3>
              <ul className="mt-5 space-y-4">
                {OUR_MISSION.highlights.map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={prefersReduced ? false : { opacity: 0, x: 14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.45, delay: 0.1 + idx * 0.06 }}
                    className="flex gap-3 text-sm font-light leading-relaxed text-[#354b6a] sm:text-base"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0b52b8]" aria-hidden />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {(managementBanner || teamMembers.length > 0) && (
        <section className="bg-[#f7faff] py-14 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            {managementBanner && (
              <img
                src={managementBanner.imageUrl}
                alt="Olen Mineral Water management team"
                className="mb-10 max-h-[520px] w-full rounded-3xl object-cover shadow-lg"
                loading="lazy"
              />
            )}
            {teamMembers.length > 0 && (
              <>
                <div className="mb-8 text-center">
                  <span className="text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]">
                    PEOPLE &amp; LEADERSHIP
                  </span>
                  <h2 className="mt-2 text-3xl font-light text-[#0c1d38] sm:text-4xl">
                    Our <em className="font-normal italic text-[#0b52b8]">Team.</em>
                  </h2>
                </div>
                <TeamTree initialMembers={teamMembers} />
              </>
            )}
          </div>
        </section>
      )}

      {/* Quality Highlights — Deep Marine Showcase */}
      <section
        className="relative overflow-hidden py-16 sm:py-20 text-white"
        style={{
          background:
            "linear-gradient(145deg, #071730 0%, #0a2d5e 52%, #0b499c 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse at 25% 15%, rgba(56, 152, 255, 0.25) 0%, transparent 55%), radial-gradient(ellipse at 80% 85%, rgba(24, 165, 223, 0.2) 0%, transparent 50%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <span
              className="inline-block text-[10.5px] uppercase tracking-[0.22em] text-[#7cc8ff]"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              OLEN STANDARD · KOLHAPUR
            </span>
            <h2 className="mt-2.5 text-3xl font-light tracking-tight sm:text-4xl lg:text-[2.7rem]">
              Our Promise in{" "}
              <em className="font-normal italic text-[#63b8ff]">Every Bottle.</em>
            </h2>
            <p className="mt-3 text-sm font-light text-white/75 sm:text-base">
              Consistent purity, crisp taste, and hygienic packaging from Kolhapur, Maharashtra.
            </p>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {QUALITY_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.value}
                  initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  whileHover={prefersReduced ? undefined : { y: -6 }}
                  className="group relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur-lg transition-colors hover:border-sky-300/40 hover:bg-white/15"
                >
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/10 text-[#63b8ff] transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="mt-4 text-2xl font-light tracking-tight text-white">
                    {pillar.value}
                  </div>
                  <div
                    className="mt-1.5 text-[10.5px] uppercase tracking-[0.16em] text-[#9dd4ff]"
                    style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                  >
                    {pillar.label}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {lifeGallery.length > 0 && (
        <section className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <span className="text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]">
                LIFE AT OLEN
              </span>
              <h2 className="mt-2 text-3xl font-light text-[#0c1d38] sm:text-4xl">
                Moments from <em className="font-normal italic text-[#0b52b8]">Our Workplace.</em>
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {lifeGallery.map((image) => (
                <img
                  key={image._id}
                  src={image.image}
                  alt="Life at Olen Mineral Water"
                  className="aspect-video w-full rounded-2xl object-cover shadow-md"
                  loading="lazy"
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
