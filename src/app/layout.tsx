import type { Metadata } from "next";
import { cormorant, manrope } from "@/lib/fonts";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const description = `${siteConfig.name}, a premium real-estate project.`;

export const metadata: Metadata = {
  // Absolute URLs resolve against this once a domain is set in NEXT_PUBLIC_SITE_URL.
  metadataBase: siteConfig.url ? new URL(siteConfig.url) : undefined,
  title: siteConfig.name,
  description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
