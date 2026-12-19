import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SASTRAVA | Learning, Technology & Creative Services",
    template: "%s | SASTRAVA",
  },
  description: "Explore SASTRAVA services in learning, digital marketing, software development, and content & media.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <a className="skip-link" href="#main">Skip to content</a>
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
