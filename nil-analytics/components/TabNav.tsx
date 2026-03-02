"use client";

import type { TabId } from "@/lib/types";

interface TabNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "dex", label: "DEX" },
  { id: "cex", label: "CEX" },
  { id: "tokenomics", label: "Tokenomics" },
];

export default function TabNav({ activeTab, onTabChange }: TabNavProps) {
  return (
    <nav className="border-b border-nil-grid" aria-label="Dashboard sections">
      <div className="mx-auto flex max-w-7xl gap-0 px-4" role="tablist">
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "text-nil-green"
                  : "text-nil-muted hover:text-white"
              }`}
            >
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full bg-nil-green" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
