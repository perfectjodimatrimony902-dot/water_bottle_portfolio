export interface OlenSizeSpec {
  label: string;
  bottlesPerBox: string;
  ratePerBox: string;
  focusScale: number;
}

export interface OlenLineupItem {
  id: string;
  cardEyebrow: string;
  modalEyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  bgStyle: string;
  borderClass: string;
  eyebrowColor: string;
  titleColor: string;
  modalTitleColor: string;
  descColor: string;
  arrowColor: string;
  glowStyle: string;
  bottleScaleClass: string;
  bottleFilter?: string;
  isDuo?: boolean;
  isLightCard?: boolean;
  sizes: readonly OlenSizeSpec[];
}

export const OLEN_LINEUP_ITEMS: readonly OlenLineupItem[] = [
  {
    id: "classic-navy-1l",
    cardEyebrow: "PREMIUM · 1 LITRE",
    modalEyebrow: "PREMIUM WATER",
    title: "Classic Navy",
    description: "Our signature mineral-enriched water in the deep Classic Navy label.",
    ctaLabel: "Ask about Classic Navy",
    bgStyle: "linear-gradient(145deg, #0b0c10 0%, #141720 100%)",
    borderClass: "border-white/10 hover:border-white/30",
    eyebrowColor: "#d9ab62",
    titleColor: "#ffffff",
    modalTitleColor: "#e6bf78",
    descColor: "rgba(255, 255, 255, 0.78)",
    arrowColor: "rgba(255, 255, 255, 0.85)",
    glowStyle:
      "radial-gradient(ellipse at 70% 58%, rgba(217, 171, 98, 0.24) 0%, rgba(255, 255, 255, 0.08) 45%, transparent 72%)",
    bottleScaleClass: "h-[86%] sm:h-[88%]",
    bottleFilter: "brightness(0.96) contrast(1.06)",
    sizes: [
      { label: "1 L", bottlesPerBox: "12 bottles / box", ratePerBox: "₹180 / box", focusScale: 1 },
      { label: "500 ML", bottlesPerBox: "24 bottles / box", ratePerBox: "₹200 / box", focusScale: 0.84 },
      { label: "250 ML", bottlesPerBox: "40 bottles / box", ratePerBox: "₹210 / box", focusScale: 0.68 },
    ],
  },
  {
    id: "royal-blue-1l",
    cardEyebrow: "ROYAL · 1L / 500ML",
    modalEyebrow: "PREMIUM WATER",
    title: "Royal Blue",
    description: "The same purified bottle, dressed in iconic OLEN Royal Blue.",
    ctaLabel: "Ask about Royal Blue",
    bgStyle: "linear-gradient(145deg, #071730 0%, #0d2549 100%)",
    borderClass: "border-sky-200/15 hover:border-sky-300/40",
    eyebrowColor: "#63b8ff",
    titleColor: "#ffffff",
    modalTitleColor: "#78c4ff",
    descColor: "rgba(232, 244, 255, 0.82)",
    arrowColor: "rgba(255, 255, 255, 0.85)",
    glowStyle:
      "radial-gradient(ellipse at 70% 58%, rgba(56, 152, 255, 0.3) 0%, rgba(11, 82, 184, 0.12) 50%, transparent 74%)",
    bottleScaleClass: "h-[86%] sm:h-[88%]",
    bottleFilter: "contrast(1.04)",
    sizes: [
      { label: "1 L", bottlesPerBox: "12 bottles / box", ratePerBox: "₹180 / box", focusScale: 1 },
      { label: "500 ML", bottlesPerBox: "24 bottles / box", ratePerBox: "₹200 / box", focusScale: 0.84 },
      { label: "250 ML", bottlesPerBox: "40 bottles / box", ratePerBox: "₹210 / box", focusScale: 0.68 },
    ],
  },
  {
    id: "compact-500ml",
    cardEyebrow: "EVERYDAY · 500ML",
    modalEyebrow: "EVERYDAY PACK",
    title: "Compact 500",
    description: "Crystal-clear everyday hydration sized effortlessly for desks and commutes.",
    ctaLabel: "Ask about Compact 500",
    bgStyle: "linear-gradient(145deg, #f3f8fe 0%, #e5effb 100%)",
    borderClass: "border-[#0b52b8]/12 hover:border-[#0b52b8]/35",
    eyebrowColor: "#0b52b8",
    titleColor: "#0c1d38",
    modalTitleColor: "#0b52b8",
    descColor: "#354b6a",
    arrowColor: "#0c1d38",
    glowStyle:
      "radial-gradient(ellipse at 70% 58%, rgba(11, 82, 184, 0.16) 0%, rgba(255, 255, 255, 0.75) 52%, transparent 76%)",
    bottleScaleClass: "h-[80%] sm:h-[82%]",
    bottleFilter: "contrast(1.03) saturate(1.04)",
    isLightCard: true,
    sizes: [
      { label: "500 ML", bottlesPerBox: "24 bottles / box", ratePerBox: "₹200 / box", focusScale: 0.92 },
      { label: "1 L", bottlesPerBox: "12 bottles / box", ratePerBox: "₹180 / box", focusScale: 1 },
      { label: "250 ML", bottlesPerBox: "40 bottles / box", ratePerBox: "₹210 / box", focusScale: 0.72 },
    ],
  },
  {
    id: "olen-mineral-1l",
    cardEyebrow: "MINERAL · 12 / BOX",
    modalEyebrow: "ADDED MINERALS",
    title: "Olen Mineral",
    description: "Multi-stage RO, UV & ozone purified water enriched with magnesium and potassium.",
    ctaLabel: "Ask about Olen Mineral",
    bgStyle: "linear-gradient(145deg, #094599 0%, #0f5ec2 100%)",
    borderClass: "border-white/20 hover:border-white/45",
    eyebrowColor: "#a8dcff",
    titleColor: "#ffffff",
    modalTitleColor: "#ffffff",
    descColor: "rgba(235, 246, 255, 0.86)",
    arrowColor: "rgba(255, 255, 255, 0.9)",
    glowStyle:
      "radial-gradient(ellipse at 70% 56%, rgba(168, 220, 255, 0.32) 0%, rgba(255, 255, 255, 0.12) 48%, transparent 74%)",
    bottleScaleClass: "h-[86%] sm:h-[88%]",
    bottleFilter: "brightness(1.02) contrast(1.04)",
    sizes: [
      { label: "1 L", bottlesPerBox: "12 bottles / box", ratePerBox: "₹165 / box", focusScale: 1 },
      { label: "500 ML", bottlesPerBox: "24 bottles / box", ratePerBox: "₹185 / box", focusScale: 0.84 },
      { label: "250 ML", bottlesPerBox: "40 bottles / box", ratePerBox: "₹195 / box", focusScale: 0.68 },
    ],
  },
  {
    id: "event-pack-250ml",
    cardEyebrow: "EVENTS · 250ML",
    modalEyebrow: "EVENTS & HOSPITALITY",
    title: "Pocket 250ml",
    description: "Hygienic portion-controlled bottles built for banquets, conferences, and transit.",
    ctaLabel: "Ask about Pocket 250ml",
    bgStyle: "linear-gradient(145deg, #072b3b 0%, #0c3d52 100%)",
    borderClass: "border-cyan-200/15 hover:border-cyan-300/40",
    eyebrowColor: "#63d4ff",
    titleColor: "#ffffff",
    modalTitleColor: "#69d6ff",
    descColor: "rgba(225, 247, 255, 0.82)",
    arrowColor: "rgba(255, 255, 255, 0.88)",
    glowStyle:
      "radial-gradient(ellipse at 70% 60%, rgba(45, 200, 255, 0.3) 0%, rgba(12, 61, 82, 0.12) 50%, transparent 74%)",
    bottleScaleClass: "h-[74%] sm:h-[76%]",
    bottleFilter: "brightness(1.01) contrast(1.05)",
    sizes: [
      { label: "250 ML", bottlesPerBox: "40 bottles / box", ratePerBox: "₹195 / box", focusScale: 0.8 },
      { label: "500 ML", bottlesPerBox: "24 bottles / box", ratePerBox: "₹185 / box", focusScale: 0.92 },
      { label: "1 L", bottlesPerBox: "12 bottles / box", ratePerBox: "₹165 / box", focusScale: 1 },
    ],
  },
  {
    id: "custom-label-studio",
    cardEyebrow: "CUSTOM · 500+ BOXES",
    modalEyebrow: "FOR YOUR BRAND",
    title: "Brand Your Bottle",
    description: "Your brand name and logo on OLEN mineral water — delivered across Maharashtra.",
    ctaLabel: "Ask about Custom Labelling",
    bgStyle: "linear-gradient(145deg, #161a24 0%, #222938 100%)",
    borderClass: "border-white/15 hover:border-sky-300/40",
    eyebrowColor: "#78c8ff",
    titleColor: "#ffffff",
    modalTitleColor: "#8ad1ff",
    descColor: "rgba(232, 242, 255, 0.82)",
    arrowColor: "rgba(255, 255, 255, 0.88)",
    glowStyle:
      "radial-gradient(ellipse at 68% 56%, rgba(120, 200, 255, 0.28) 0%, rgba(255, 255, 255, 0.08) 48%, transparent 74%)",
    bottleScaleClass: "h-[84%] sm:h-[86%]",
    bottleFilter: "brightness(0.99) contrast(1.05)",
    isDuo: true,
    sizes: [
      { label: "500+ BOXES", bottlesPerBox: "8–10 days dispatch", ratePerBox: "Custom Label", focusScale: 1 },
      { label: "1 L", bottlesPerBox: "12 bottles / box", ratePerBox: "₹180 / box", focusScale: 0.94 },
      { label: "500 ML", bottlesPerBox: "24 bottles / box", ratePerBox: "₹200 / box", focusScale: 0.82 },
    ],
  },
] as const;
