import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeGlobal } from "@/components/home/HomeGlobal";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeProcessOverview } from "@/components/home/HomeProcessOverview";
import { HomeTestimonials } from "@/components/home/HomeTestimonials";
import { HomeWhyChoose } from "@/components/home/HomeWhyChoose";
import { OlenScrollExperience } from "@/components/home/OlenScrollExperience";

/** Long-scroll home flow for Olen Mineral Water with pinned bottle experience under the navbar. */
export function HomePage() {
  return (
    <>
      <OlenScrollExperience />
      <HomeHero />
      <HomeAbout />
      <HomeProcessOverview />
      <HomeGlobal />
      <HomeWhyChoose />
      <HomeTestimonials />
    </>
  );
}
