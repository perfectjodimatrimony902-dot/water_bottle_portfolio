import { motion } from "framer-motion";
import Image from "next/image";

export function HomeGlobal() {
  return (
    <>
      <section className="relative overflow-hidden bg-white py-10 lg:py-12">
        <div className="mx-auto max-w-[1400px] px-4 text-center lg:px-6">
          <h2 className="font-display text-2xl font-bold uppercase sm:text-3xl text-[#0752a6]">
            Olen Mineral Water
          </h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mx-auto mt-8 w-full max-w-[900px] px-0"
          >
            <Image
              src="/images/olen-about-splash.webp"
              alt="Olen Mineral Water packaged drinking water bottles"
              width={1200}
              height={0}
              className="rounded-2xl shadow-lg border border-gray-200/80 w-full h-auto"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
              loading="lazy"
              quality={85}
              unoptimized
            />
          </motion.div>
        </div>
      </section>
    </>
  );
}
