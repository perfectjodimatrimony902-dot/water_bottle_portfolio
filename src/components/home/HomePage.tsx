import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeProcessOverview } from "@/components/home/HomeProcessOverview";
import { HomeTestimonials } from "@/components/home/HomeTestimonials";
import { HomeWaterShowcase } from "@/components/home/HomeWaterShowcase";
import { HomeWhyChoose } from "@/components/home/HomeWhyChoose";
import { OlenScrollExperience } from "@/components/home/OlenScrollExperience";

/** Long-scroll home flow for Olen Mineral Water with unified seamless water & bottle showcase. */
export function HomePage() {
  return (
    <>
      <HomeWaterShowcase>
        <OlenScrollExperience />
        <HomeHero />
      </HomeWaterShowcase>
      <HomeAbout />
      <HomeProcessOverview />
      <HomeWhyChoose />
      <HomeTestimonials />
    </>
  );
}
