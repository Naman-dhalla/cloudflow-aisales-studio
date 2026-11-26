import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudFlow | AI Sales Studio",
  description: "An AI-powered sales workspace with lead qualification, voice input, and spoken AI replies.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
