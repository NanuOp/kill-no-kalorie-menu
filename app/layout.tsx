import type { Metadata } from "next";
import { Inter, Anton, JetBrains_Mono } from "next/font/google";
import QuestProvider from "@/components/QuestProvider";
import ScrollProgress from "@/components/ScrollProgress";
import Providers from "@/app/providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.killnokalorie.com"),
  title: {
    default: "Kill No Kalorie — Three Cities. One Journey.",
    template: "%s | Kill No Kalorie",
  },
  description:
    "A place where we value the most beautiful thing amongst us — FOOD. Freakshakes, loaded pizzas, and seasonal desserts across Thane, Gandhidham & Chennai.",
  keywords: [
    "Kill No Kalorie",
    "cafe Thane",
    "pure veg cafe",
    "freakshakes",
    "pizza",
    "Nungambakkam",
    "Gandhidham",
  ],
  openGraph: {
    type: "website",
    siteName: "Kill No Kalorie",
    title: "Kill No Kalorie — Three Cities. One Journey.",
    description:
      "Freakshakes, loaded pizzas & seasonal desserts across Thane, Gandhidham & Chennai.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${anton.variable} ${jetbrains.variable}`}
    >
      <body className="bg-[#050505] font-sans text-white/90 antialiased">
        <Providers>
          <QuestProvider>
            <ScrollProgress />
            {children}
          </QuestProvider>
        </Providers>
      </body>
    </html>
  );
}
