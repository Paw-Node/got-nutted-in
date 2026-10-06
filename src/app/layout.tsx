import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { BASE_DOMAIN } from "@/lib/config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${BASE_DOMAIN}`,
  description:
    `Claim a *.${BASE_DOMAIN} subdomain as your Bluesky handle.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <Script
          src="https://u.pawnode.co/0b747956a67cc900"
          data-website-id="07121269-1543-41a0-a4d3-ea299a8fe003"
          strategy="beforeInteractive"
        />
        <Script
          src="https://u.pawnode.co/recorder.js"
          data-website-id="07121269-1543-41a0-a4d3-ea299a8fe003"
          strategy="beforeInteractive"
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
