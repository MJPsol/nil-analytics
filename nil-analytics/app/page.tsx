"use client";

import { useState } from "react";
import type { TabId } from "@/lib/types";
import Header from "@/components/Header";
import TabNav from "@/components/TabNav";
import Overview from "@/components/tabs/Overview";
import DexAnalytics from "@/components/tabs/DexAnalytics";
import CexAnalytics from "@/components/tabs/CexAnalytics";
import Tokenomics from "@/components/tabs/Tokenomics";

function TabContent({ activeTab }: { activeTab: TabId }) {
  switch (activeTab) {
    case "overview":
      return <Overview />;
    case "dex":
      return <DexAnalytics />;
    case "cex":
      return <CexAnalytics />;
    case "tokenomics":
      return <Tokenomics />;
  }
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />

      <main
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6"
        role="tabpanel"
        id={`tabpanel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
      >
        <TabContent activeTab={activeTab} />
      </main>

      <footer className="border-t border-nil-grid py-6 text-center text-sm text-nil-muted">
        <p>
          Data powered by{" "}
          <a
            href="https://dune.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-nil-green hover:underline"
          >
            Dune Analytics
          </a>{" "}
          &amp;{" "}
          <a
            href="https://www.coingecko.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-nil-green hover:underline"
          >
            CoinGecko
          </a>
        </p>
      </footer>
    </div>
  );
}
