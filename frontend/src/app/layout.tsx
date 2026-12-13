import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Jayraj Rathod | Full-Stack Developer & AI/ML Engineer (MSc.IT)",
  description:
    "Portfolio of Jayraj Rathod (MSc.IT) — Full-Stack Developer with AI integration showcasing React, Next.js, Node/Express, MongoDB/MySQL web apps and live FastAPI-backed Machine Learning & Deep Learning demos.",
  openGraph: {
    title: "Jayraj Rathod | Full-Stack Developer & AI/ML Engineer (MSc.IT)",
    description:
      "Full-Stack Web Applications and Live Interactive FastAPI Machine Learning & Deep Learning Demos.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${mono.variable} font-sans`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
