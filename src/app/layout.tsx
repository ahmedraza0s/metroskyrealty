import type { Metadata } from "next";
import { IntroBoot } from "@/components/intro/IntroBoot";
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
  // The boot script in <head> sets data-intro before React hydrates, on purpose; suppressHydrationWarning
  // exempts only this element's own attributes.
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${cormorant.variable} h-full antialiased`}
    >
      <head>
        <IntroBoot />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
