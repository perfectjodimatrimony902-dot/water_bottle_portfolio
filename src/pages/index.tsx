import { useState, useEffect } from "react";
import Head from "next/head";
import { HomePage as HomePageContent } from "@/components/home/HomePage";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

export default function HomePage() {
  useVisitorTracking('Home');

  const [settings, setSettings] = useState({
    seoTitle: "KHM Infra Innovations | Water and Waste Water Solutions",
    seoDescription: "Comprehensive Infrastructure Solutions Across Water Supply, Wastewater, Irrigation and Allied Sectors — From Planning and DPR Preparation to Engineering Design, PMC and End-to-End Project Consultancy",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setSettings((prev) => ({
            seoTitle: data.data.seoTitle || prev.seoTitle,
            seoDescription: data.data.seoDescription || prev.seoDescription,
          }));
        }
      })
      .catch(console.error);
  }, []);

  return (
    <>
      <Head>
        <title>{settings.seoTitle}</title>
        <meta name="description" content={settings.seoDescription} />
        <meta property="og:title" content={settings.seoTitle} />
        <meta property="og:description" content={settings.seoDescription} />
        <meta name="twitter:title" content={settings.seoTitle} />
        <meta name="twitter:description" content={settings.seoDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <HomePageContent />
    </>
  );
}
