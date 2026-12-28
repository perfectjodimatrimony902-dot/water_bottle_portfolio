import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Head from "next/head";
import { Link } from "@/__compat__/react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Download,
  Phone,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useWebsiteSettings } from "@/hooks/useWebsiteSettings";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

type BottleCategory = "premium" | "mineral";
type Orientation = "upright" | "rotated";
type PreviewMode = "bottle" | "closeup";

type BottleOption = {
  id: string;
  category: BottleCategory;
  variantLabel: string;
  size: string;
  perBox: number;
  pricePerBox: number;
  mrp?: number;
  capColor: string;
  accentColor: string;
};

const BOTTLE_OPTIONS: BottleOption[] = [
  {
    id: "navy-1l",
    category: "premium",
    mrp: 20,
    variantLabel: "Classic Navy",
    size: "1L",
    perBox: 12,
    pricePerBox: 180,
    capColor: "#04356e",
    accentColor: "#04356e",
  },
  {
    id: "navy-500",
    category: "premium",
    mrp: 20,
    variantLabel: "Classic Navy",
    size: "500ml",
    perBox: 24,
    pricePerBox: 200,
    capColor: "#04356e",
    accentColor: "#04356e",
  },
  {
    id: "navy-250",
    category: "premium",
    mrp: 20,
    variantLabel: "Classic Navy",
    size: "250ml",
    perBox: 40,
    pricePerBox: 210,
    capColor: "#04356e",
    accentColor: "#04356e",
  },
  {
    id: "royal-1l",
    category: "premium",
    mrp: 20,
    variantLabel: "Royal Blue",
    size: "1L",
    perBox: 12,
    pricePerBox: 180,
    capColor: "#0752a6",
    accentColor: "#0752a6",
  },
  {
    id: "royal-500",
    category: "premium",
    mrp: 20,
    variantLabel: "Royal Blue",
    size: "500ml",
    perBox: 24,
    pricePerBox: 200,
    capColor: "#0752a6",
    accentColor: "#0752a6",
  },
  {
    id: "royal-250",
    category: "premium",
    mrp: 20,
    variantLabel: "Royal Blue",
    size: "250ml",
    perBox: 40,
    pricePerBox: 210,
    capColor: "#0752a6",
    accentColor: "#0752a6",
  },
  {
    id: "mineral-1l",
    category: "mineral",
    mrp: 20,
    variantLabel: "Olen Mineral",
    size: "1L",
    perBox: 12,
    pricePerBox: 165,
    capColor: "#18a5df",
    accentColor: "#0752a6",
  },
  {
    id: "mineral-500",
    category: "mineral",
    mrp: 20,
    variantLabel: "Olen Mineral",
    size: "500ml",
    perBox: 24,
    pricePerBox: 185,
    capColor: "#18a5df",
    accentColor: "#0752a6",
  },
  {
    id: "mineral-250",
    category: "mineral",
    mrp: 20,
    variantLabel: "Olen Mineral",
    size: "250ml",
    perBox: 40,
    pricePerBox: 195,
    capColor: "#18a5df",
    accentColor: "#0752a6",
  },
];

const LABEL_SWATCHES = [
  { name: "Pure White", hex: "#ffffff", text: "#04356e" },
  { name: "Ice Blue", hex: "#e8f3ff", text: "#04356e" },
  { name: "Sky Cyan", hex: "#18a5df", text: "#ffffff" },
  { name: "Olen Blue", hex: "#0752a6", text: "#ffffff" },
  { name: "Deep Navy", hex: "#04356e", text: "#ffffff" },
  { name: "Soft Cream", hex: "#fdf6e7", text: "#1f2937" },
  { name: "Royal Gold", hex: "#d4a017", text: "#1f2937" },
  { name: "Charcoal", hex: "#182230", text: "#ffffff" },
] as const;

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Design it here",
    description:
      "Choose the bottle size, pick a label colour, and add your logo or brand name. The live preview shows how it will look.",
  },
  {
    step: "02",
    title: "Send it to us",
    description:
      "Download your design and share your contact details with our Kolhapur team. We'll prepare your custom quote promptly.",
  },
  {
    step: "03",
    title: "We print and bottle",
    description:
      "Your label goes on purified Olen Mineral Water with added minerals, sealed hygienically and packed 12, 24, or 40 to a box.",
  },
  {
    step: "04",
    title: "On your tables",
    description:
      "Your first custom batch arrives in 8–10 working days. Repeat orders ship faster in 4–5 working days.",
  },
];

const FAQS = [
  {
    q: "What's the minimum order?",
    a: "500 boxes. A box holds 12 one-litre bottles, 24 of 500 ml, or 40 of 250 ml.",
  },
  {
    q: "How long does it take?",
    a: "Your first custom-label order takes 8–10 working days for printing, bottling, and dispatch. Repeat orders are delivered in 4–5 working days.",
  },
  {
    q: "How much do the boxes cost?",
    a: "Pricing depends on bottle size and label range. Check the full box-wise price list on this page or request a custom quote for bulk orders.",
  },
  {
    q: "Can I use my own logo?",
    a: "Yes! Upload your PNG, JPG, SVG, or WebP logo directly in the Label Studio above to preview it on our bottles.",
  },
  {
    q: "Which bottles can carry my label?",
    a: "Custom labelling is available on our 1 L, 500 ml, and 250 ml bottles in Classic Navy, Royal Blue, and Olen Mineral Water options.",
  },
  {
    q: "What water goes into the bottles?",
    a: "Pure, safe Olen Packaged Drinking Water — multi-stage RO, UV, and ozone purified and enriched with balanced added minerals.",
  },
];

function MiniBottleSvg({
  capColor,
  labelColor,
  width = 48,
  height = 88,
}: {
  capColor: string;
  labelColor: string;
  width?: number;
  height?: number;
}) {
  return (
    <svg width={width} height={height} viewBox="0 0 60 120" fill="none" aria-hidden>
      <rect x="23" y="6" width="14" height="8" rx="2" fill={capColor} />
      <rect x="25" y="14" width="10" height="6" fill="#d4e4f7" />
      <path
        d="M25 20 L16 34 C14 37 13 41 13 46 L13 108 C13 112 16 114 20 114 L40 114 C44 114 47 112 47 108 L47 46 C47 41 46 37 44 34 L35 20 Z"
        fill="#eef6ff"
        stroke="#b8d4f0"
        strokeWidth="1.5"
      />
      <rect x="13" y="54" width="34" height="36" fill={labelColor} />
      <rect x="13" y="83" width="34" height="7" fill="#04356e" opacity="0.85" />
      <circle cx="30" cy="69" r="5" fill="#ffffff" opacity="0.85" />
      <path d="M19 36 L19 108" stroke="#ffffff" strokeWidth="2.5" opacity="0.55" strokeLinecap="round" />
    </svg>
  );
}

export default function BrandYourBottlePage() {
  useVisitorTracking("BrandYourBottle");
  const { settings } = useWebsiteSettings();

  const [bottles, setBottles] = useState<BottleOption[]>(BOTTLE_OPTIONS);
  const [category, setCategory] = useState<BottleCategory>("premium");
  const [selectedId, setSelectedId] = useState<string>("royal-1l");
  const [labelColor, setLabelColor] = useState<string>("#ffffff");
  const [brandText, setBrandText] = useState<string>("Your Brand");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState<string>("");
  const [orientation, setOrientation] = useState<Orientation>("upright");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("bottle");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [logoStorageFallback, setLogoStorageFallback] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/bottles", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          const mapped: BottleOption[] = data.data.map((b: any) => ({
            id: b._id,
            category: b.category === "mineral" ? "mineral" : "premium",
            variantLabel: b.variantLabel,
            size: b.size,
            perBox: Number(b.perBox),
            pricePerBox: Number(b.pricePerBox),
            mrp: b.mrp !== undefined ? Number(b.mrp) : 0,
            capColor: b.capColor || "#0752a6",
            accentColor: b.accentColor || "#0752a6",
          }));
          setBottles(mapped);
          const firstInCategory =
            mapped.find((m) => m.category === category) || mapped[0];
          if (firstInCategory) {
            setSelectedId(firstInCategory.id);
          }
        }
      })
      .catch(() => {
        // Fallback to default catalog silently
      });
  }, []);

  const visibleBottles = useMemo(
    () => bottles.filter((b) => b.category === category),
    [bottles, category]
  );

  const selectedBottle = useMemo(
    () => bottles.find((b) => b.id === selectedId) || visibleBottles[0] || bottles[0],
    [bottles, selectedId, visibleBottles]
  );

  const premiumBottles = useMemo(
    () => bottles.filter((b) => b.category === "premium"),
    [bottles]
  );

  const mineralBottles = useMemo(
    () => bottles.filter((b) => b.category === "mineral"),
    [bottles]
  );

  const activeSwatch = useMemo(
    () => LABEL_SWATCHES.find((s) => s.hex === labelColor) || LABEL_SWATCHES[0],
    [labelColor]
  );

  const phonePrimary = settings.phone.split(",")[0]?.trim() || "+91 9028716090";
  const phoneTel = `tel:${phonePrimary.replace(/\D/g, "")}`;

  const handleEnquirySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEnquirySubmitting(true);
    setEnquiryError(null);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/brand-bottle-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          company: String(formData.get("company") ?? ""),
          quantity: Number(formData.get("quantity")),
          bottle: {
            category: selectedBottle.category,
            variantLabel: selectedBottle.variantLabel,
            size: selectedBottle.size,
            perBox: selectedBottle.perBox,
            pricePerBox: selectedBottle.pricePerBox,
          },
          brandName: brandText === "Your Brand" ? "" : brandText,
          labelColor,
          orientation,
          logoDataUrl,
          logoFileName,
          message: String(formData.get("message") ?? ""),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit your enquiry.");
      }
      setLogoStorageFallback(Boolean(result.logoStorageFallback));
      setEnquirySubmitted(true);
    } catch (error) {
      console.error("Brand bottle enquiry submission failed:", error);
      setEnquiryError(error instanceof Error ? error.message : "Unable to submit your enquiry. Please try again.");
    } finally {
      setEnquirySubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      alert("Please choose a PNG, JPG, or WebP image.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Please choose an image smaller than 5 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const image = new window.Image();
      image.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          alert("Could not process this logo image. Please try another file.");
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setLogoDataUrl(canvas.toDataURL("image/webp", 0.85));
        setLogoFileName(file.name);
      };
      image.onerror = () => alert("Could not read this logo image. Please try another file.");
      image.src = reader.result;
    };
    reader.onerror = () => alert("Could not read this logo image. Please try another file.");
    reader.readAsDataURL(file);
  };

  const handleDownloadPreview = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 960;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 720, 960);
    bg.addColorStop(0, "#04356e");
    bg.addColorStop(0.55, "#0752a6");
    bg.addColorStop(1, "#18a5df");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 720, 960);

    // Bottle silhouette
    ctx.fillStyle = selectedBottle.capColor;
    ctx.fillRect(305, 95, 110, 48);

    ctx.fillStyle = "#e8f3ff";
    ctx.beginPath();
    ctx.moveTo(315, 143);
    ctx.lineTo(240, 260);
    ctx.quadraticCurveTo(220, 290, 220, 340);
    ctx.lineTo(220, 815);
    ctx.quadraticCurveTo(220, 845, 255, 845);
    ctx.lineTo(465, 845);
    ctx.quadraticCurveTo(500, 845, 500, 815);
    ctx.lineTo(500, 340);
    ctx.quadraticCurveTo(500, 290, 480, 260);
    ctx.lineTo(405, 143);
    ctx.closePath();
    ctx.fill();

    // Label band
    const labelX = 220;
    const labelY = 395;
    const labelW = 280;
    const labelH = 310;
    ctx.fillStyle = labelColor;
    ctx.fillRect(labelX, labelY, labelW, labelH);

    // Footer band inside label
    ctx.fillStyle = "#04356e";
    ctx.fillRect(labelX, labelY + labelH - 72, labelW, 72);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OLEN", 360, labelY + labelH - 36);
    ctx.font = "12px Inter, Arial, sans-serif";
    ctx.fillStyle = "#cde6ff";
    ctx.fillText("PACKAGED DRINKING WATER", 360, labelY + labelH - 16);

    // Draw custom logo or brand text
    ctx.save();
    ctx.translate(360, labelY + 118);
    if (orientation === "rotated") ctx.rotate(-Math.PI / 2);

    if (logoDataUrl) {
      await new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          const maxW = 190;
          const maxH = 140;
          const ratio = Math.min(maxW / img.width, maxH / img.height);
          const w = img.width * ratio;
          const h = img.height * ratio;
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = logoDataUrl;
      });
    } else {
      ctx.fillStyle = activeSwatch.text;
      ctx.font = "bold 32px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(brandText || "Your Brand", 0, 0);
    }
    ctx.restore();

    // Caption
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "600 18px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `OLEN MINERAL WATER · ${selectedBottle.variantLabel.toUpperCase()} · ${selectedBottle.size}`,
      360,
      910
    );

    const a = document.createElement("a");
    a.download = `olen-custom-bottle-${selectedBottle.size}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <>
      <Head>
        <title>Brand Your Bottle | Olen Mineral Water</title>
        <meta
          name="description"
          content="Design custom-label Olen Mineral Water bottles for your hotel, restaurant, café, wedding, or corporate event."
        />
      </Head>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#e8f3ff] via-[#f5faff] to-[#d9eeff]">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#18a5df]/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#0752a6]/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-[1400px] items-center gap-10 px-5 py-14 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0752a6]">
              Custom-Label Branding
            </div>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#04356e] sm:text-5xl lg:text-[3.5rem]">
              Your name,{" "}
              <span className="font-normal italic text-[#0752a6]">on every bottle.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#46607e] sm:text-lg">
              Hotels, restaurants, cafés, and event hosts serve Olen Mineral Water under their own label. Design yours here in a minute, send it to our team, and get your first batch in 8–10 working days.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#label-studio"
                className="inline-flex items-center gap-2 rounded-full bg-[#04356e] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0752a6]"
              >
                Design your label <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#0752a6]/25 bg-white px-6 py-3 text-sm font-semibold text-[#0752a6] shadow-sm transition-all hover:bg-[#e8f3ff]"
              >
                Talk to us
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2.5 text-xs font-semibold text-[#0752a6]">
              <span className="rounded-full border border-[#0752a6]/20 bg-white/85 px-3.5 py-1.5">
                Minimum: 500 boxes
              </span>
              <span className="rounded-full border border-[#0752a6]/20 bg-white/85 px-3.5 py-1.5">
                8–10 working days
              </span>
              <span className="rounded-full border border-[#0752a6]/20 bg-white/85 px-3.5 py-1.5">
                1 L · 500 ml · 250 ml
              </span>
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <div className="relative w-full max-w-[460px] overflow-hidden rounded-3xl border border-white bg-white p-2 shadow-[0_20px_60px_-15px_rgba(7,82,166,0.3)]">
              <img
                src="/images/olen-hero.jpg"
                alt="Olen Mineral Water custom-label bottles"
                className="h-auto w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[#04356e] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-8">
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#4bc4f0]">
            How It Works
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            From your idea <span className="italic text-[#4bc4f0]">to your tables.</span>
          </h2>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="border-t border-white/20 pt-5">
                <div className="text-xs font-bold tracking-widest text-[#4bc4f0]">
                  {item.step}
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Label Studio */}
      <section id="label-studio" className="scroll-mt-24 bg-[#f2f8ff] py-16 sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0752a6]">
                The Label Studio
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#04356e] sm:text-4xl">
                Try your logo <span className="italic text-[#0752a6]">on our bottle.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#46607e]">
              Choose a bottle size and add your logo or brand name. Submit the enquiry form alongside your design when it looks right.
            </p>
          </div>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-7 lg:col-span-6">
              {/* Step 1 */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#0752a6]">
                  1 · Choose your bottle
                </div>

                <div className="mt-3 inline-flex rounded-full border border-[#d4e4f7] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("premium");
                      const first = bottles.find((b) => b.category === "premium");
                      if (first) setSelectedId(first.id);
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      category === "premium"
                        ? "bg-[#04356e] text-white"
                        : "text-[#0752a6] hover:bg-[#e8f3ff]"
                    }`}
                  >
                    Premium bottles
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("mineral");
                      const first = bottles.find((b) => b.category === "mineral");
                      if (first) setSelectedId(first.id);
                    }}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      category === "mineral"
                        ? "bg-[#04356e] text-white"
                        : "text-[#0752a6] hover:bg-[#e8f3ff]"
                    }`}
                  >
                    Mineral water
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  {visibleBottles.map((b) => {
                    const active = b.id === selectedBottle.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedId(b.id)}
                        className={`flex flex-col items-center rounded-xl border bg-white p-3 text-center transition-all ${
                          active
                            ? "border-[#0752a6] ring-2 ring-[#18a5df]/40 shadow-md"
                            : "border-[#d4e4f7] hover:border-[#18a5df]"
                        }`}
                      >
                        <MiniBottleSvg capColor={b.capColor} labelColor={b.accentColor} />
                        <div className="mt-2 text-xs font-bold text-[#04356e]">
                          {b.variantLabel}
                        </div>
                        <div className="text-[11px] text-[#46607e]">
                          {b.size} · {b.perBox}/box
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold text-[#0752a6]">
                          ₹{b.pricePerBox} / box
                        </div>
                      </button>
                    );
                  })}
                </div>

                <a
                  href="#price-list"
                  className="mt-3 inline-block text-xs font-semibold text-[#0752a6] underline underline-offset-4 hover:text-[#18a5df]"
                >
                  See the full price list
                </a>
              </div>

              {/* Step 2 */}
              <div className="border-t border-[#d4e4f7] pt-6">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0752a6]">
                  2 · Your label
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#0752a6]/40 bg-white px-4 py-3.5 transition-colors hover:border-[#18a5df] hover:bg-[#e8f3ff]/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e8f3ff] text-[#0752a6]">
                      <Upload className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#04356e]">
                        {logoFileName || "Add your logo"}
                      </div>
                      <div className="text-xs text-[#46607e]">
                        Click to upload PNG, JPG, or WebP (max 5 MB)
                      </div>
                    </div>
                  </div>
                  {logoDataUrl && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLogoDataUrl(null);
                        setLogoFileName("");
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-600 hover:bg-red-50"
                      aria-label="Remove logo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {!logoDataUrl && (
                  <div className="mt-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#46607e]">
                      Or type your brand name
                    </label>
                    <input
                      type="text"
                      value={brandText}
                      onChange={(e) => setBrandText(e.target.value)}
                      maxLength={24}
                      placeholder="e.g., Hotel Sunrise"
                      className="mt-1.5 w-full rounded-lg border border-[#d4e4f7] bg-white px-3.5 py-2 text-sm text-[#04356e] focus:border-[#18a5df] focus:outline-none focus:ring-2 focus:ring-[#18a5df]/25"
                    />
                  </div>
                )}

                <div className="mt-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#46607e]">
                    Logo orientation
                  </div>
                  <div className="mt-2 inline-flex rounded-lg border border-[#d4e4f7] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setOrientation("upright")}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                        orientation === "upright"
                          ? "bg-[#e8f3ff] text-[#04356e]"
                          : "text-[#46607e]"
                      }`}
                    >
                      Upright
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrientation("rotated")}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${
                        orientation === "rotated"
                          ? "bg-[#e8f3ff] text-[#04356e]"
                          : "text-[#46607e]"
                      }`}
                    >
                      Along the label
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#46607e]">
                    Label colour
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2.5">
                    {LABEL_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() => setLabelColor(sw.hex)}
                        title={sw.name}
                        aria-label={sw.name}
                        className={`h-8 w-8 rounded-full border transition-transform hover:scale-110 ${
                          labelColor === sw.hex
                            ? "scale-110 border-[#04356e] ring-2 ring-[#18a5df]"
                            : "border-gray-300"
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div id="brand-enquiry-form" className="mt-6 scroll-mt-24 rounded-xl border border-[#d4e4f7] bg-white p-4">
                  <div className="mb-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#0752a6]">
                      3 · Request a quote
                    </div>
                    <p className="mt-1 text-xs text-[#46607e]">
                      Your selected bottle and logo design will be included with your enquiry.
                    </p>
                  </div>

                  {enquirySubmitted ? (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                      <div className="font-semibold">Enquiry received</div>
                      <p className="mt-1">
                        Our team will contact you about your {selectedBottle.size} {selectedBottle.variantLabel} custom bottle request.
                      </p>
                      {logoStorageFallback && (
                        <p className="mt-2">
                          Your logo was saved with the enquiry, but could not be uploaded to the image service.
                        </p>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleEnquirySubmit} className="space-y-3">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#04356e]">
                        Your name *
                        <input name="name" required maxLength={120} autoComplete="name" className="mt-1 w-full rounded-lg border border-[#d4e4f7] px-3 py-2 text-sm font-normal normal-case tracking-normal focus:border-[#18a5df] focus:outline-none focus:ring-2 focus:ring-[#18a5df]/25" />
                      </label>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#04356e]">
                        Company / event
                        <input name="company" maxLength={160} autoComplete="organization" className="mt-1 w-full rounded-lg border border-[#d4e4f7] px-3 py-2 text-sm font-normal normal-case tracking-normal focus:border-[#18a5df] focus:outline-none focus:ring-2 focus:ring-[#18a5df]/25" />
                      </label>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#04356e]">
                        Email *
                        <input name="email" type="email" required maxLength={254} autoComplete="email" className="mt-1 w-full rounded-lg border border-[#d4e4f7] px-3 py-2 text-sm font-normal normal-case tracking-normal focus:border-[#18a5df] focus:outline-none focus:ring-2 focus:ring-[#18a5df]/25" />
                      </label>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#04356e]">
                        Phone *
                        <input name="phone" type="tel" required maxLength={40} autoComplete="tel" className="mt-1 w-full rounded-lg border border-[#d4e4f7] px-3 py-2 text-sm font-normal normal-case tracking-normal focus:border-[#18a5df] focus:outline-none focus:ring-2 focus:ring-[#18a5df]/25" />
                      </label>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#04356e]">
                        Quantity (boxes, minimum 500) *
                        <input name="quantity" type="number" required min={500} step={1} defaultValue={500} className="mt-1 w-full rounded-lg border border-[#d4e4f7] px-3 py-2 text-sm font-normal normal-case tracking-normal focus:border-[#18a5df] focus:outline-none focus:ring-2 focus:ring-[#18a5df]/25" />
                      </label>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#04356e]">
                        Additional details
                        <textarea name="message" rows={3} maxLength={1000} placeholder="Event, delivery location, or other requirements" className="mt-1 w-full rounded-lg border border-[#d4e4f7] px-3 py-2 text-sm font-normal normal-case tracking-normal focus:border-[#18a5df] focus:outline-none focus:ring-2 focus:ring-[#18a5df]/25" />
                      </label>
                      {enquiryError && (
                        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                          {enquiryError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={enquirySubmitting}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0752a6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#04356e] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {enquirySubmitting ? "Submitting…" : "Send custom bottle enquiry"}
                        {!enquirySubmitting && <ArrowRight className="h-4 w-4" />}
                      </button>
                    </form>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPreview}
                    className="inline-flex items-center gap-2 rounded-full bg-[#04356e] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0752a6]"
                  >
                    <Download className="h-4 w-4" /> Download Image
                  </button>
                </div>

                <a
                  href={phoneTel}
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#04356e] hover:text-[#18a5df]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#18a5df]" />
                  Ready to order? Call {phonePrimary}
                </a>

                <ul className="mt-4 space-y-1 text-xs text-[#46607e]">
                  <li>• Minimum order: 500 boxes</li>
                  <li>• First custom order delivered in 8–10 working days</li>
                  <li>• Repeat orders in 4–5 working days</li>
                </ul>
              </div>
            </div>

            {/* Live Preview */}
            <div className="lg:col-span-6">
              <div
                className="sticky top-28 overflow-hidden rounded-3xl p-6 text-white shadow-[0_24px_60px_-15px_rgba(4,53,110,0.55)] sm:p-8 relative"
                style={{
                  background:
                    "radial-gradient(circle at 50% 25%, #0c4d94 0%, #052c5f 55%, #021836 100%)",
                }}
              >
                {/* Subtle diagonal studio light stripes */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.12]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(108deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 22px, transparent 22px, transparent 92px)",
                  }}
                />
                {/* Soft subtle decorative ring like studio preview */}
                <div className="pointer-events-none absolute left-10 top-1/3 h-10 w-10 rounded-full border border-white/25" />

                <div className="relative z-10 flex justify-center">
                  <div className="inline-flex rounded-full border border-white/15 bg-[#021d42]/70 p-1 backdrop-blur-sm">
                    <button
                      type="button"
                      onClick={() => setPreviewMode("bottle")}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        previewMode === "bottle"
                          ? "bg-[#c9e7ff] text-[#04356e]"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      Bottle
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("closeup")}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        previewMode === "closeup"
                          ? "bg-[#c9e7ff] text-[#04356e]"
                          : "text-white/80 hover:text-white"
                      }`}
                    >
                      Label close-up
                    </button>
                  </div>
                </div>

                <div className="relative z-10 mt-6 flex min-h-[470px] items-center justify-center">
                  {previewMode === "bottle" ? (
                    <div className="relative flex flex-col items-center drop-shadow-[0_24px_32px_rgba(0,0,0,0.55)]">
                      {/* Ribbed Cap */}
                      <div
                        className="relative h-7 w-12 rounded-t-[4px] border-b border-black/30 shadow-inner overflow-hidden"
                        style={{
                          background: `linear-gradient(90deg, #021126 0%, ${selectedBottle.capColor} 35%, ${selectedBottle.capColor} 65%, #021126 100%)`,
                        }}
                      >
                        <div
                          className="h-full w-full opacity-25"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(90deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 1px, transparent 1px, transparent 3px)",
                          }}
                        />
                      </div>

                      {/* Neck ring & clear neck */}
                      <div className="h-1.5 w-[50px] rounded-sm bg-gradient-to-r from-[#5a84ab] via-[#e8f4ff] to-[#4a7499]" />
                      <div className="h-3 w-11 bg-gradient-to-r from-[#7ca1c2] via-[#f0f7ff] to-[#688db0]" />

                      {/* Tall Sleek Cylindrical Bottle Body */}
                      <div
                        className="relative flex h-[395px] w-[142px] flex-col items-center overflow-hidden rounded-t-[26px] rounded-b-[14px] border border-white/40"
                        style={{
                          background:
                            "linear-gradient(90deg, #7f9bb3 0%, #bfd3e3 12%, #eff6fb 28%, #dae9f5 50%, #c8dced 72%, #e6f1f8 86%, #6f8da6 100%)",
                        }}
                      >
                        {/* Top water shoulder shimmer */}
                        <div className="pointer-events-none absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-white/70 via-[#a5c6e0]/30 to-transparent" />
                        <div className="pointer-events-none absolute top-6 left-3 right-3 h-[2px] rounded-full bg-white/80 blur-[0.5px]" />

                        {/* Vertical glass specular highlights */}
                        <div className="pointer-events-none absolute inset-y-4 left-[10px] w-[5px] rounded-full bg-white/60 blur-[0.8px]" />
                        <div className="pointer-events-none absolute inset-y-6 right-[10px] w-[4px] rounded-full bg-white/45 blur-[0.8px]" />

                        {/* Vertical Rectangular Label Strip */}
                        <div className="relative z-10 mt-[30px] flex w-[92px] flex-col overflow-hidden rounded-[2px] border border-[#04356e]/40 bg-[#05182e] shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                          {/* Top Slim Header */}
                          <div className="bg-[#05182e] px-1 py-1 text-center text-[6px] font-semibold tracking-wider text-[#b7e2ff]">
                            Specially Packed For
                          </div>

                          {/* Customizable Logo Window (Click to upload) */}
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            title="Click to upload your logo"
                            className="group relative flex h-[132px] w-full flex-col items-center justify-center px-2 py-2 text-center transition-opacity hover:opacity-95"
                            style={{ backgroundColor: labelColor }}
                          >
                            <div
                              className={`flex flex-col items-center justify-center transition-transform duration-200 ${
                                orientation === "rotated" ? "-rotate-90" : ""
                              }`}
                            >
                              {logoDataUrl ? (
                                <img
                                  src={logoDataUrl}
                                  alt="Your logo on Olen bottle"
                                  className="max-h-[108px] max-w-[74px] object-contain"
                                />
                              ) : brandText && brandText !== "Your Brand" ? (
                                <span
                                  className="break-words font-display text-sm font-bold leading-tight"
                                  style={{ color: activeSwatch.text }}
                                >
                                  {brandText}
                                </span>
                              ) : (
                                <div
                                  className="flex flex-col items-center gap-1"
                                  style={{ color: activeSwatch.text }}
                                >
                                  <Upload className="h-4 w-4 opacity-75 group-hover:scale-110 transition-transform" />
                                  <span className="text-[11px] font-medium leading-[1.15] opacity-85">
                                    Add
                                    <br />
                                    your
                                    <br />
                                    logo
                                  </span>
                                </div>
                              )}
                            </div>
                          </button>

                          {/* Lower Brand Section — Official Olen Logo */}
                          <div className="flex flex-col items-center bg-[#05182e] px-1.5 pt-2.5 pb-1.5 text-white">
                            <img
                              src="/images/olen-logo.svg"
                              alt="Olen Mineral Water"
                              className="h-auto w-[76px] rounded-[2px]"
                            />
                            <div className="mt-1.5 text-center text-[4.5px] leading-[1.35] text-white/65">
                              Packaged Drinking Water
                              <br />
                              With Added Minerals
                              <br />
                              Kolhapur, Maharashtra
                            </div>
                            {/* Subtle barcode / certification footer */}
                            <div className="mt-1.5 flex w-full items-center justify-between rounded-[1px] bg-[#e8f3ff] px-1 py-[3px]">
                              <div className="text-[4.5px] font-bold text-[#04356e]">
                                {selectedBottle.size}
                              </div>
                              <div
                                className="h-2.5 w-8"
                                style={{
                                  backgroundImage:
                                    "repeating-linear-gradient(90deg, #04356e 0px, #04356e 1px, transparent 1px, transparent 2px)",
                                }}
                              />
                              <div className="text-[4.5px] font-bold text-[#0752a6]">
                                PURE
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Embossed "olen" molded in lower clear bottle body */}
                        <div
                          className="pointer-events-none select-none mt-4 font-display text-[26px] font-bold lowercase tracking-tight text-white/30"
                          style={{
                            textShadow:
                              "0 -1px 1px rgba(4,53,110,0.28), 0 1px 1px rgba(255,255,255,0.65)",
                          }}
                        >
                          olen
                        </div>

                        {/* Molded base ring */}
                        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-5 rounded-b-[14px] border-t border-white/50 bg-gradient-to-t from-[#5d7a94]/65 via-[#d8e8f5]/40 to-transparent" />
                      </div>
                    </div>
                  ) : (
                    /* Label Close-up — exact vertical label zoomed in */
                    <div className="flex w-full max-w-[270px] flex-col overflow-hidden rounded-lg border border-white/30 bg-[#05182e] shadow-[0_24px_50px_rgba(0,0,0,0.55)]">
                      <div className="bg-[#05182e] px-3 py-2 text-center text-[11px] font-semibold tracking-wider text-[#b7e2ff]">
                        Specially Packed For
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="group flex min-h-[220px] w-full flex-col items-center justify-center p-6 text-center transition-opacity hover:opacity-95"
                        style={{ backgroundColor: labelColor }}
                      >
                        <div
                          className={`flex flex-col items-center justify-center gap-2 transition-transform duration-200 ${
                            orientation === "rotated" ? "-rotate-90" : ""
                          }`}
                        >
                          {logoDataUrl ? (
                            <img
                              src={logoDataUrl}
                              alt="Label close-up preview"
                              className="max-h-[160px] max-w-[190px] object-contain"
                            />
                          ) : brandText && brandText !== "Your Brand" ? (
                            <span
                              className="font-display text-3xl font-bold"
                              style={{ color: activeSwatch.text }}
                            >
                              {brandText}
                            </span>
                          ) : (
                            <div
                              className="flex flex-col items-center gap-2"
                              style={{ color: activeSwatch.text }}
                            >
                              <Upload className="h-8 w-8 opacity-75 group-hover:scale-110 transition-transform" />
                              <span className="text-base font-medium leading-tight opacity-85">
                                Add your logo
                              </span>
                            </div>
                          )}
                        </div>
                      </button>
                      <div className="flex flex-col items-center bg-[#05182e] px-4 pt-4 pb-3 text-white">
                        <img
                          src="/images/olen-logo.svg"
                          alt="Olen Mineral Water"
                          className="h-auto w-[190px] rounded"
                        />
                        <div className="mt-2.5 text-center text-[10px] leading-relaxed text-white/70">
                          Packaged Drinking Water With Added Minerals
                          <br />
                          Hatkanangale Taluka, Kolhapur, Maharashtra
                        </div>
                        <div className="mt-3 flex w-full items-center justify-between rounded bg-[#e8f3ff] px-3 py-1.5">
                          <span className="text-xs font-bold text-[#04356e]">
                            {selectedBottle.size}
                          </span>
                          <div
                            className="h-5 w-20"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(90deg, #04356e 0px, #04356e 2px, transparent 2px, transparent 4px)",
                            }}
                          />
                          <span className="text-xs font-bold text-[#0752a6]">PURE</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative z-10 mt-5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9ecfff]">
                  {selectedBottle.category === "premium" ? "Premium Bottles" : "Mineral Water"} ·{" "}
                  {selectedBottle.size} · {selectedBottle.variantLabel}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Price List */}
      <section id="price-list" className="scroll-mt-24 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-8">
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0752a6]">
            Price List
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#04356e] sm:text-4xl">
            What it costs, <span className="italic text-[#0752a6]">by the box.</span>
          </h2>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Premium Table */}
            <div className="rounded-2xl border border-[#d4e4f7] bg-white p-6 shadow-sm">
              <h3 className="font-display text-xl font-semibold text-[#04356e]">
                Premium bottle, with your label
              </h3>
              <p className="mt-1 text-xs text-[#46607e]">
                Classic Navy or Royal Blue. Your logo and brand name printed on crisp water-resistant wrap labels.
              </p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#d4e4f7] text-[11px] uppercase tracking-wider text-[#46607e]">
                      <th className="py-2">Size</th>
                      <th className="py-2">Per box</th>
                      <th className="py-2">Rate / box</th>
                      <th className="py-2">Cost / bottle</th>
                      <th className="py-2">MRP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef5fc] text-[#0b2442]">
                    {premiumBottles.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 font-semibold">
                          {b.size}
                          <span className="ml-1.5 text-[11px] font-normal text-[#46607e]">
                            ({b.variantLabel})
                          </span>
                        </td>
                        <td className="py-2.5">{b.perBox}</td>
                        <td className="py-2.5 font-semibold text-[#0752a6]">₹{b.pricePerBox}</td>
                        <td className="py-2.5">
                          ₹{b.perBox > 0 ? (b.pricePerBox / b.perBox).toFixed(2) : "0.00"}
                        </td>
                        <td className="py-2.5">{b.mrp ? `₹${b.mrp}` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] text-[#46607e]">Indicative rates. GST as applicable.</p>
            </div>

            {/* Square / Economy Table */}
            <div className="rounded-2xl border border-[#d4e4f7] bg-white p-6 shadow-sm">
              <h3 className="font-display text-xl font-semibold text-[#04356e]">
                Mineral water — standard bottle
              </h3>
              <p className="mt-1 text-xs text-[#46607e]">
                Economical custom-label range ideal for weddings, corporate events, and daily hospitality use.
              </p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#d4e4f7] text-[11px] uppercase tracking-wider text-[#46607e]">
                      <th className="py-2">Size</th>
                      <th className="py-2">Per box</th>
                      <th className="py-2">Rate / box</th>
                      <th className="py-2">Cost / bottle</th>
                      <th className="py-2">MRP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef5fc] text-[#0b2442]">
                    {mineralBottles.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 font-semibold">
                          {b.size}
                          <span className="ml-1.5 text-[11px] font-normal text-[#46607e]">
                            ({b.variantLabel})
                          </span>
                        </td>
                        <td className="py-2.5">{b.perBox}</td>
                        <td className="py-2.5 font-semibold text-[#0752a6]">₹{b.pricePerBox}</td>
                        <td className="py-2.5">
                          ₹{b.perBox > 0 ? (b.pricePerBox / b.perBox).toFixed(2) : "0.00"}
                        </td>
                        <td className="py-2.5">{b.mrp ? `₹${b.mrp}` : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] text-[#46607e]">Indicative rates. GST as applicable.</p>
            </div>
          </div>

          {/* Summary Strip */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#d4e4f7] bg-[#f2f8ff] p-6 sm:flex-row sm:items-center">
            <div className="space-y-1 text-sm text-[#46607e]">
              <p>• Minimum order: <strong className="text-[#04356e]">500 boxes</strong></p>
              <p>• First custom order delivery: <strong className="text-[#04356e]">8–10 working days</strong></p>
              <p>• Repeat orders: <strong className="text-[#04356e]">4–5 working days</strong></p>
            </div>
            <Link
              to="/brand-your-bottle#brand-enquiry-form"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0752a6] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#04356e]"
            >
              Ask for a quote <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Before You Order + FAQ */}
      <section className="border-t border-[#d4e4f7] bg-[#f9fcff] py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0752a6]">
              Good to know
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#04356e] sm:text-4xl">
              Before you <span className="italic text-[#0752a6]">order.</span>
            </h2>

            <div className="mt-8 grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-[#d4e4f7] bg-[#e8f3ff]/60 p-4">
                <div className="font-display text-2xl font-bold text-[#04356e]">500</div>
                <div className="text-xs font-medium text-[#46607e]">Boxes minimum order</div>
              </div>
              <div className="rounded-2xl border border-[#d4e4f7] bg-white p-4">
                <div className="font-display text-2xl font-bold text-[#04356e]">8–10</div>
                <div className="text-xs font-medium text-[#46607e]">Days first custom order</div>
              </div>
              <div className="rounded-2xl border border-[#d4e4f7] bg-white p-4">
                <div className="font-display text-2xl font-bold text-[#04356e]">4–5</div>
                <div className="text-xs font-medium text-[#46607e]">Days repeat orders</div>
              </div>
              <div className="rounded-2xl border border-[#d4e4f7] bg-[#e8f3ff]/60 p-4">
                <div className="font-display text-2xl font-bold text-[#04356e]">3 Sizes</div>
                <div className="text-xs font-medium text-[#46607e]">1 L · 500 ml · 250 ml</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-[#d4e4f7] rounded-2xl border border-[#d4e4f7] bg-white">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="px-5 py-4 sm:px-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="font-semibold text-[#04356e]">{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#0752a6] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-sm leading-relaxed text-[#46607e]">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-gradient-to-b from-[#0752a6] to-[#04356e] py-16 text-center text-white sm:py-20">
        <div className="mx-auto max-w-3xl px-5">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#4bc4f0]">
            Contact
          </div>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Let&apos;s put your{" "}
            <span className="italic text-[#4bc4f0]">name on it.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
            Custom-label bottles for your hotel, café, wedding, or corporate event — tell us what you need and our Kolhapur team will get back to you.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#04356e] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#e8f3ff]"
            >
              Let&apos;s connect <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={phoneTel}
              className="inline-flex flex-col items-start text-left text-white/90 hover:text-[#4bc4f0]"
            >
              <span className="text-[10px] uppercase tracking-widest text-white/60">
                Call Us
              </span>
              <span className="text-base font-bold">{phonePrimary}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
