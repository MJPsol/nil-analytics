import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en" className="dark">
      <body className="min-h-screen bg-nil-bg text-white antialiased">
        {children}
      </body>
    </html>
  );
}
