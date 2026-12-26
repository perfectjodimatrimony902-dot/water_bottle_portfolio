import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Cpu, ChevronDown } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ServiceCard } from "@/components/services/ServiceCard";
import { IService } from "@/lib/models/Service";
import { useState, useEffect } from "react";

const expertise = [
  {
    title: "Survey & Investigation",
    items: [
      "Drone Topographic Surveys (UAV)",
      "DGPS & Total Station Surveys",
      "GIS & DEM Mapping",
      "Geotechnical Investigations",
      "Bathymetric / Underwater Surveys",
      "Topographic Data Processing",
    ],
  },
  {
    title: "Planning & Feasibility",
    items: [
      "Infrastructure Master Planning",
      "Water Demand Forecasting",
      "Financial Feasibility Reports",
      "City Sanitation Plans",
      "Eco-Village Development Plans",
      "Environmental Impact Assessment",
    ],
  },
  {
    title: "Design Engineering & DPR",
    items: [
      "Hydraulic Network Modelling",
      "Water & Sewer System Design",
      "STP & Pumping Station Design",
      "Road & Bridge Structural Design",
      "Irrigation Canal & PDN Design",
      "DPR & Detailed Engineering Documents",
    ],
  },
  {
    title: "Project Management",
    items: [
      "PMC — Concept to Commissioning",
      "Tender Documentation & Bidding",
      "Construction Supervision",
      "Contract Administration",
      "Monitoring & Evaluation",
      "Dispute Resolution Support",
    ],
  },
  {
    title: "Audits & Inspections",
    items: [
      "Third-Party Inspection (TPIA)",
      "Water & Energy Audits",
      "Quality Control (SQC)",
      "Environmental Compliance Audits",
      "Safety & Structural Audits",
      "Asset Condition Assessment",
    ],
  },
  {
    title: "O&M & Asset Management",
    items: [
      "Infrastructure Asset Mapping",
      "Preventive Maintenance Planning",
      "Performance Benchmarking",
      "Staff Training & Capacity Building",
      "Smart SCADA / Monitoring Systems",
      "O&M Manuals & SOP Development",
    ],
  },
];

const technologies = [
  {
    title: "Hydraulic Modelling Software",
    items: [
      "WaterGEMS / WaterCAD (Bentley OpenFlows)",
      "SewerGEMS / OpenFlows Sewer Standard",
      "EPANET Water Distribution Modelling",
      "KY Pipe / Water Work Suite",
    ],
  },
  {
    title: "Survey & Mapping Tools",
    items: [
      "Drone UAV (Kingfisher 30) — Aerial & Topographic",
      "Leica / Nikon DGPS & GPS Units",
      "Total Station — Angular & Distance Measurement",
      "Echo Sounder — Bathymetric Surveys",
    ],
  },
  {
    title: "Design & Drafting Software",
    items: [
      "ZWCAD 2025 Standard & Standalone",
      "E Survey Titanium",
      "Global Mapper 20.1",
      "AutoCAD Civil & Structural Design",
    ],
  },
  {
    title: "GIS & Remote Sensing",
    items: [
      "GIS Mapping & Spatial Analysis",
      "DEM & Contour Generation",
      "Satellite Imagery Processing",
      "Drone Data Processing (Point Clouds)",
    ],
  },
];

export default function OurServicesPage() {
  const prefersReduced = useReducedMotion();
  const [services, setServices] = useState<IService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch("/api/services");
        const data = await res.json();
        if (data.success) {
          setServices(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch services:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const categoryNames = Array.from(
    new Set(services.map((s) => s.category).filter((cat): cat is string => Boolean(cat)))
  ).sort();
  const filteredServices =
    selectedCategory === "All"
      ? services
      : services.filter((s) => s.category === selectedCategory);

  return (
    <div style={{ fontFamily: '"Jost", system-ui, -apple-system, sans-serif' }}>
      <PageHero
        eyebrow="OLEN · CAPABILITIES & SUPPLY"
        title="Our"
        accentTitle="Services."
        breadcrumb="Our Services"
        subtitle="From multi-stage purification and custom-label bottling to end-to-end water & infrastructure excellence."
      />

      {/* Services Section */}
      <section
        className="relative overflow-hidden py-14 sm:py-20 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(155deg, #ffffff 0%, #f5f9ff 48%, #f5f1fc 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <motion.div
            animate={prefersReduced ? undefined : { x: [0, 26, 0], y: [0, 14, 0] }}
            transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-16 left-[-8%] h-[380px] w-[380px] rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, rgba(204, 234, 254, 0.55) 0%, transparent 70%)",
            }}
          />
          <motion.div
            animate={prefersReduced ? undefined : { x: [0, -24, 0], y: [0, -14, 0] }}
            transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-0 right-[-6%] h-[420px] w-[420px] rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, rgba(252, 214, 228, 0.45) 0%, transparent 70%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <span
              className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              CORE SERVICES · FULL SPECTRUM
            </span>
            <h2 className="mt-2.5 text-3xl font-light tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.75rem]">
              Comprehensive{" "}
              <em className="font-normal italic text-[#0b52b8]">Infrastructure Solutions.</em>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base font-light leading-relaxed text-[#354b6a] sm:text-lg">
              From concept to commissioning, we deliver precision quality across packaged water &amp; sector engineering.
            </p>
          </motion.div>

          {/* Frosted Filter Controls */}
          <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-white/90 bg-white/65 p-4 shadow-[0_14px_38px_-18px_rgba(11,82,184,0.16)] backdrop-blur-lg lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-all ${
                  selectedCategory === "All"
                    ? "bg-[#0b52b8] text-white shadow-md shadow-[#0b52b8]/25"
                    : "border border-[#0b52b8]/15 bg-white/80 text-[#354b6a] hover:border-[#0b52b8]/40 hover:text-[#0b52b8]"
                }`}
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                All
              </button>
              {categoryNames.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-all ${
                    selectedCategory === category
                      ? "bg-[#0b52b8] text-white shadow-md shadow-[#0b52b8]/25"
                      : "border border-[#0b52b8]/15 bg-white/80 text-[#354b6a] hover:border-[#0b52b8]/40 hover:text-[#0b52b8]"
                  }`}
                  style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 lg:ml-auto lg:shrink-0">
              <label
                htmlFor="service-category-filter"
                className="whitespace-nowrap text-[10.5px] uppercase tracking-[0.16em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                Category
              </label>
              <div className="relative w-full sm:w-56">
                <select
                  id="service-category-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#0b52b8]/20 bg-white/90 px-4 py-2.5 pr-10 text-sm font-medium text-[#0c1d38] shadow-sm transition-colors focus:border-[#0b52b8] focus:outline-none focus:ring-2 focus:ring-[#0b52b8]/20"
                >
                  <option value="All">All Categories</option>
                  {categoryNames.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#0b52b8]" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-3xl border border-white/85 bg-white/60 shadow-sm backdrop-blur-md"
                />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="rounded-3xl border border-white/90 bg-white/70 p-10 text-center text-[#354b6a] shadow-sm backdrop-blur-lg">
              No services found in this category. Explore our core capabilities &amp; technology stack below.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredServices.map((service, index) => (
                <ServiceCard key={service._id?.toString()} service={service} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Expertise Section */}
      <section
        className="relative overflow-hidden py-14 sm:py-20 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(145deg, #fdf6f9 0%, #f2f8fe 52%, #f5f1fc 100%)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <span
              className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              OUR EXPERTISE · 01 — 06
            </span>
            <h2 className="mt-2.5 text-3xl font-light tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.75rem]">
              End-to-End <em className="font-normal italic text-[#0b52b8]">Solutions.</em>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base font-light leading-relaxed text-[#354b6a] sm:text-lg">
              Advanced technical expertise backed by modern engineering tools and strict methodologies.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {expertise.map((item, index) => (
              <motion.div
                key={item.title}
                initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3), ease: [0.22, 1, 0.36, 1] }}
                whileHover={prefersReduced ? undefined : { y: -5 }}
                className="group relative overflow-hidden rounded-3xl border border-white/90 bg-white/70 p-7 shadow-[0_20px_50px_-24px_rgba(12,29,56,0.18)] backdrop-blur-lg transition-all duration-300 hover:border-[#0b52b8]/30 hover:bg-white/88"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#0b52b8] to-[#38bdf8] transition-transform duration-300 group-hover:scale-x-100" />
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h3 className="text-xl font-medium leading-tight text-[#0c1d38] transition-colors group-hover:text-[#0b52b8]">
                    {item.title}
                  </h3>
                  <span
                    className="text-[11px] tracking-[0.16em] text-[#0b52b8]/55"
                    style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                  >
                    0{index + 1}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {item.items.map((subItem) => (
                    <li
                      key={subItem}
                      className="flex items-start gap-2.5 text-[14.5px] font-light leading-relaxed text-[#354b6a]"
                    >
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0b52b8]" />
                      <span>{subItem}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section
        className="relative overflow-hidden py-14 sm:py-20 text-[#0c1d38]"
        style={{
          background:
            "linear-gradient(155deg, #f2f8fe 0%, #fbf7f3 50%, #fdf6f9 100%)",
        }}
      >
        <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6 }}
            className="mb-12 text-center"
          >
            <span
              className="inline-block text-[10.5px] uppercase tracking-[0.2em] text-[#0b52b8]"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              TECHNOLOGY &amp; TOOLS
            </span>
            <h2 className="mt-2.5 text-3xl font-light tracking-tight text-[#0c1d38] sm:text-4xl lg:text-[2.75rem]">
              Advanced <em className="font-normal italic text-[#0b52b8]">Technology Stack.</em>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base font-light leading-relaxed text-[#354b6a] sm:text-lg">
              Industry-leading software and instrumentation for precision engineering and analysis.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2">
            {technologies.map((tech, index) => (
              <motion.div
                key={tech.title}
                initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.25), ease: [0.22, 1, 0.36, 1] }}
                whileHover={prefersReduced ? undefined : { y: -5 }}
                className="group relative overflow-hidden rounded-3xl border border-white/90 bg-white/70 p-7 shadow-[0_20px_50px_-24px_rgba(12,29,56,0.18)] backdrop-blur-lg transition-all duration-300 hover:border-[#0b52b8]/30 hover:bg-white/88"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#0b52b8] to-[#38bdf8] transition-transform duration-300 group-hover:scale-x-100" />
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl border border-[#0b52b8]/15 bg-[#0b52b8]/8 text-[#0b52b8] transition-colors group-hover:bg-[#0b52b8] group-hover:text-white">
                      <Cpu className="h-5 w-5" />
                    </div>
                    <h3 className="text-xl font-medium leading-tight text-[#0c1d38]">
                      {tech.title}
                    </h3>
                  </div>
                  <span
                    className="text-[11px] tracking-[0.16em] text-[#0b52b8]/55"
                    style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
                  >
                    0{index + 1}
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {tech.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[14.5px] font-light leading-relaxed text-[#354b6a]"
                    >
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#0b52b8]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
