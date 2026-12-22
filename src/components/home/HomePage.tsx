import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeGlobal } from "@/components/home/HomeGlobal";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeProcessOverview } from "@/components/home/HomeProcessOverview";
import { HomeTestimonials } from "@/components/home/HomeTestimonials";
import { HomeWhyChoose } from "@/components/home/HomeWhyChoose";

/** Long-scroll home flow for Olen Mineral Water. */
export function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeAbout />
      <HomeProcessOverview />
      <HomeGlobal />
      <HomeWhyChoose />
      <HomeTestimonials />
    </>
  );
}
