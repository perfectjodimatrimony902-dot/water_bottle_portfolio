import type { ReactNode } from "react";
import Head from "next/head";

import { FloatingActions } from "@/components/FloatingActions";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

type PublicLayoutProps = {
  children: ReactNode;
};

const DEFAULT_TITLE = "Olen Mineral Water | Packaged Drinking Water with Added Minerals";
const DEFAULT_DESCRIPTION =
  "Olen Mineral Water — Pure, refreshing Packaged Drinking Water with added minerals from Hatkanangale Taluka, Near Sangli Kolhapur Highway, Kolhapur, Maharashtra. Food & Beverages | Drinking Water | Mineral Water.";

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Head>
        <title>{DEFAULT_TITLE}</title>
        <meta name="description" content={DEFAULT_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={DEFAULT_TITLE} />
        <meta property="og:description" content={DEFAULT_DESCRIPTION} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={DEFAULT_TITLE} />
        <meta name="twitter:description" content={DEFAULT_DESCRIPTION} />
      </Head>
      <Navbar />
      <main className="min-h-0 flex-1" style={{ paddingTop: "var(--site-header-height)" }}>{children}</main>
      <Footer />
      <FloatingActions />
    </div>
  );
}

