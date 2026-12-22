import { motion } from "framer-motion";
import { siteImages } from "@/lib/site-images";

export function HomeAbout() {
  return (
    <section id="about" className="bg-white py-12 sm:py-16 md:py-20 lg:py-24">
      <div className="mx-auto grid max-w-[1600px] items-center gap-6 px-4 sm:gap-8 sm:px-5 md:gap-10 md:px-8 lg:grid-cols-[3fr_2fr] lg:gap-14 lg:px-10 xl:gap-20">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl lg:max-w-none"
        >
          <h2 className="font-display text-2xl font-extrabold uppercase leading-tight tracking-tight text-gray-900 sm:text-3xl md:text-4xl lg:text-[2.25rem]">
            Hydration Will Shower On You.
          </h2>
          <p className="mt-6 text-base font-medium leading-relaxed text-gray-800 sm:text-lg sm:leading-8 md:text-xl md:font-semibold">
            Welcome to <strong>Olen Mineral Water</strong> — a trusted Food &amp; Beverages brand dedicated to delivering pure, safe, and refreshing packaged drinking water with added minerals. Operating from Hatkanangale Taluka, Near Sangli Kolhapur Highway, Kolhapur, Maharashtra, we combine modern purification technology with balanced mineral enrichment and strict hygiene standards. Every bottle of Olen Mineral Water is crafted to keep families, businesses, and events hydrated with crisp, dependable quality.
          </p>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="rounded-xl border border-[#0B5FA5]/20 bg-[#0B5FA5]/5 px-3 py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0B5FA5]">Category</div>
              <div className="font-semibold text-gray-900">Food &amp; Beverages</div>
            </div>
            <div className="rounded-xl border border-[#0B5FA5]/20 bg-[#0B5FA5]/5 px-3 py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0B5FA5]">Sub-Category</div>
              <div className="font-semibold text-gray-900">Drinking Water</div>
            </div>
            <div className="rounded-xl border border-[#0B5FA5]/20 bg-[#0B5FA5]/5 px-3 py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0B5FA5]">Product</div>
              <div className="font-semibold text-gray-900">Mineral Water</div>
            </div>
            <div className="rounded-xl border border-[#0B5FA5]/20 bg-[#0B5FA5]/5 px-3 py-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0B5FA5]">Location</div>
              <div className="font-semibold text-gray-900">Kolhapur, MH</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex w-full items-center justify-center lg:justify-end"
        >
          <div className="w-full max-w-[680px] lg:max-w-full">
            <img
              src="/images/olen-hero.jpg"
              alt="Olen Mineral Water — Packaged Drinking Water with Added Minerals"
              loading="lazy"
              className="w-full h-auto object-cover rounded-2xl shadow-xl ring-1 ring-[#1a5276]/20"
              style={{ borderRadius: "16px" }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
