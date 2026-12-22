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
            One Partner. Complete Infrastructure Solutions.
          </h2>
          <p className="mt-6 text-base font-medium leading-relaxed text-gray-800 sm:text-lg sm:leading-8 md:text-xl md:font-semibold">
            At KHM Infra Innovations, we combine engineering excellence, advanced technology and project management to turn infrastructure ideas into successful outcomes. From water &amp; waste management to civil, irrigation, power, real estate, architecture and PMC, we bring diverse expertise together under one roof&mdash;powered by GIS, advanced survey systems, hydraulic modelling and smart monitoring. Partner with KHM Infra to expand your capabilities, strengthen project delivery and create greater value. Together, let&apos;s build smarter, sustainable and future-ready infrastructure.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex w-full items-center justify-center lg:justify-end"
        >
          <div className="w-full max-w-[680px] lg:max-w-full">
            <img
              src={siteImages.treatment}
              alt="Water treatment plant — intake, clarification, filtration, storage and distribution"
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
