import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, ArrowUpRight, Image as ImageIcon } from "lucide-react";
import { IService } from "@/lib/models/Service";
import Link from "next/link";
import Image from "next/image";

interface ServiceCardProps {
  service: IService;
  index?: number;
}

export function ServiceCard({ service, index = 0 }: ServiceCardProps) {
  const prefersReduced = useReducedMotion();
  const featureCount = service.points?.length || 0;
  const truncatedDescription = service.description
    ? service.description.length > 120
      ? service.description.substring(0, 120) + "..."
      : service.description
    : "";

  return (
    <Link href={`/services/${service.slug}`}>
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3), ease: [0.22, 1, 0.36, 1] }}
        whileHover={prefersReduced ? undefined : { y: -6 }}
        className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/90 bg-white/75 shadow-[0_20px_50px_-24px_rgba(11,82,184,0.22)] backdrop-blur-lg transition-all duration-300 hover:border-[#0b52b8]/35 hover:bg-white/90"
        style={{ fontFamily: '"Jost", system-ui, -apple-system, sans-serif' }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#0b52b8] via-[#18a5df] to-[#38bdf8] transition-transform duration-300 group-hover:scale-x-100" />

        {/* Service Image */}
        <div className="relative h-52 overflow-hidden bg-slate-100">
          {service.image ? (
            <Image
              src={service.image}
              alt={service.title || service.category || "Service"}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#e8f3ff] to-[#f5f1fc]">
              <ImageIcon className="h-14 w-14 text-[#0b52b8]/30" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c1d38]/40 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-80" />
          <span
            className="absolute top-3.5 left-3.5 rounded-full border border-white/75 bg-white/85 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#0b52b8] shadow-sm backdrop-blur-md"
            style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <h3 className="mb-2.5 text-[21px] font-medium leading-tight text-[#0c1d38] transition-colors group-hover:text-[#0b52b8]">
              {service.title || "Service"}
            </h3>

            <p className="mb-4 line-clamp-3 text-[15px] font-light leading-relaxed text-[#435774]">
              {truncatedDescription || "Explore our packaged water and engineering capabilities."}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            {featureCount > 0 ? (
              <div
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0b52b8]/15 bg-[#0b52b8]/8 px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-[#0b52b8]"
                style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {featureCount} Feature{featureCount !== 1 ? "s" : ""}
                </span>
              </div>
            ) : (
              <span />
            )}

            <div
              className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#0b52b8] transition-transform group-hover:translate-x-0.5"
              style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
            >
              <span>Explore</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
