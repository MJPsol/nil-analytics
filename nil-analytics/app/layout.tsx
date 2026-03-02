import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Nillion (NIL) Analytics | DEX & CEX Dashboard",
  description:
    "Real-time Nillion (NIL) token analytics across decentralized and centralized exchanges. Volume, price, traders, and tokenomics.",
  openGraph: {
    title: "Nillion (NIL) Analytics",
    description:
      "Real-time NIL token analytics across DEX and CEX markets.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="min-h-screen bg-nil-bg font-sans text-white antialiased">
        {children}
      </body>
    </html>
  );
}
