export interface OlenStage {
  id: string;
  number: string;
  name: string;
  description: string;
}

export const OLEN_STAGES: readonly OlenStage[] = [
  {
    id: "sand-filtration",
    number: "01",
    name: "Sand filtration",
    description: "Graded silica beds capture coarse silt, sediment, and suspended particles.",
  },
  {
    id: "activated-carbon",
    number: "02",
    name: "Activated carbon",
    description: "Granular carbon adsorbs trace organics, residual chlorine, and stray odors.",
  },
  {
    id: "softening",
    number: "03",
    name: "Softening",
    description: "Ion-exchange conditioning balances water hardness for a clean, light finish.",
  },
  {
    id: "micron-filtration",
    number: "04",
    name: "Micron filtration",
    description: "Precision cartridge membranes intercept microscopic impurities down to one micron.",
  },
  {
    id: "reverse-osmosis",
    number: "05",
    name: "Reverse osmosis",
    description: "High-pressure RO membranes strip dissolved salts and sub-micron contaminants.",
  },
  {
    id: "uv-treatment",
    number: "06",
    name: "UV treatment",
    description: "Calibrated ultraviolet irradiation neutralizes bacteria and waterborne microbes.",
  },
  {
    id: "ozonation",
    number: "07",
    name: "Ozonation",
    description: "Pure ozone infusion sanitizes and locks in crisp freshness before bottling.",
  },
] as const;

/**
 * Pixel-measured inner cavity of public/images/premium_bottle.jpeg in viewBox="0 0 864 1152".
 * Inset ~2px inside the outer PET wall so liquid fills every rounded base petal cleanly without bleeding outside.
 */
export const BOTTLE_INNER_CLIP_PATH =
  "M 385 176 L 380 184 L 370 192 L 361 200 L 352 208 L 344 216 L 338 224 L 331 232 L 325 240 L 320 248 L 315 256 L 311 264 L 307 272 L 304 280 L 300 288 L 298 296 L 295 304 L 293 312 L 292 320 L 290 328 L 289 336 L 288 344 L 288 608 L 289 864 L 290 984 L 290 1036 L 291 1042 L 292 1048 L 294 1054 L 296 1060 L 298 1066 L 301 1072 L 304 1076 L 308 1080 L 313 1084 L 319 1088 L 327 1092 L 336 1096 L 343 1100 L 359 1104 L 371 1106 L 386 1108 L 401 1110 Q 431 1112 458 1110 L 478 1108 L 493 1106 L 504 1104 L 514 1102 L 520 1100 L 530 1096 L 537 1092 L 544 1088 L 550 1084 L 555 1080 L 558 1076 L 562 1072 L 565 1066 L 568 1060 L 570 1054 L 571 1048 L 572 1042 L 573 1036 L 573 984 L 574 864 L 575 608 L 575 344 L 574 336 L 572 328 L 571 320 L 569 312 L 567 304 L 565 296 L 562 288 L 559 280 L 556 272 L 552 264 L 548 256 L 543 248 L 537 240 L 532 232 L 525 224 L 518 216 L 510 208 L 502 200 L 493 192 L 483 184 L 478 176 Z";

/** Exact OLEN sticker boundary in viewBox="0 0 864 1152" so water renders behind the label cleanly. */
export const STICKER_EXCLUSION_PATH =
  "M 344 400 Q 344 394 351 394 L 521 394 Q 528 394 528 400 L 528 962 L 521 968 Q 436 980 350 968 L 344 962 Z";

// Suspended micro-bubbles inside the rising water body (viewBox 864x1152)
export const LIQUID_BUBBLES = [
  { cx: 320, cy: 255, r: 2.2, opacity: 0.65 },
  { cx: 364, cy: 225, r: 1.6, opacity: 0.70 },
  { cx: 500, cy: 240, r: 2.4, opacity: 0.62 },
  { cx: 540, cy: 265, r: 1.7, opacity: 0.68 },
  { cx: 308, cy: 350, r: 2.1, opacity: 0.60 },
  { cx: 550, cy: 375, r: 2.5, opacity: 0.65 },
  { cx: 316, cy: 480, r: 1.8, opacity: 0.58 },
  { cx: 546, cy: 510, r: 2.3, opacity: 0.60 },
  { cx: 312, cy: 620, r: 2.0, opacity: 0.58 },
  { cx: 548, cy: 645, r: 1.6, opacity: 0.64 },
  { cx: 320, cy: 770, r: 2.4, opacity: 0.60 },
  { cx: 542, cy: 790, r: 1.9, opacity: 0.62 },
] as const;

export interface FullBottleBubble {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  stream: 0 | 1 | 2;
}

// Rich 3D rising bubbles appearing when the bottle is full of water (82–100%)
export const FULL_BOTTLE_BUBBLES: readonly FullBottleBubble[] = [
  // Upper dome (y: 235..385)
  { cx: 382, cy: 256, r: 4.6, opacity: 0.90, stream: 0 },
  { cx: 446, cy: 242, r: 3.4, opacity: 0.85, stream: 1 },
  { cx: 492, cy: 268, r: 5.4, opacity: 0.92, stream: 2 },
  { cx: 344, cy: 304, r: 6.0, opacity: 0.92, stream: 1 },
  { cx: 406, cy: 298, r: 3.2, opacity: 0.84, stream: 0 },
  { cx: 468, cy: 312, r: 4.4, opacity: 0.88, stream: 2 },
  { cx: 526, cy: 302, r: 5.0, opacity: 0.90, stream: 0 },
  { cx: 322, cy: 356, r: 4.0, opacity: 0.86, stream: 2 },
  { cx: 374, cy: 352, r: 6.8, opacity: 0.94, stream: 0 },
  { cx: 432, cy: 344, r: 3.6, opacity: 0.85, stream: 1 },
  { cx: 496, cy: 362, r: 5.8, opacity: 0.92, stream: 1 },
  { cx: 544, cy: 354, r: 4.2, opacity: 0.88, stream: 2 },
  // Left & right flanks beside the OLEN label (y: 430..940)
  { cx: 312, cy: 465, r: 4.8, opacity: 0.90, stream: 0 },
  { cx: 324, cy: 560, r: 3.4, opacity: 0.84, stream: 1 },
  { cx: 308, cy: 655, r: 5.6, opacity: 0.92, stream: 2 },
  { cx: 322, cy: 760, r: 3.8, opacity: 0.86, stream: 0 },
  { cx: 314, cy: 868, r: 5.0, opacity: 0.90, stream: 1 },
  { cx: 552, cy: 452, r: 5.2, opacity: 0.90, stream: 2 },
  { cx: 544, cy: 548, r: 3.6, opacity: 0.85, stream: 0 },
  { cx: 558, cy: 642, r: 6.2, opacity: 0.92, stream: 1 },
  { cx: 546, cy: 752, r: 4.0, opacity: 0.86, stream: 2 },
  { cx: 554, cy: 862, r: 4.8, opacity: 0.90, stream: 0 },
  // Clear sculpted base below label (y: 990..1090)
  { cx: 338, cy: 1020, r: 5.4, opacity: 0.92, stream: 1 },
  { cx: 386, cy: 1044, r: 6.4, opacity: 0.94, stream: 0 },
  { cx: 436, cy: 1030, r: 4.2, opacity: 0.88, stream: 2 },
  { cx: 486, cy: 1048, r: 5.8, opacity: 0.92, stream: 1 },
  { cx: 534, cy: 1018, r: 4.6, opacity: 0.90, stream: 0 },
  { cx: 362, cy: 1076, r: 3.6, opacity: 0.86, stream: 2 },
  { cx: 462, cy: 1074, r: 3.8, opacity: 0.86, stream: 0 },
] as const;

/** Bottle fill bounds inside SVG viewBox="0 0 864 1152". */
export const WATER_TOP_Y = 176;
export const WATER_BOTTOM_Y = 1110;
export const WATER_TRAVEL_Y = WATER_BOTTOM_Y - WATER_TOP_Y; // 934
