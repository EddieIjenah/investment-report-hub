"use client";

import { useState, type ReactNode } from "react";

type TabKey = "score" | "analyst";

export default function RankingTabs({
  scorePanel,
  analystPanel,
}: {
  scorePanel: ReactNode;
  analystPanel: ReactNode;
}) {
  const [tab, setTab] = useState<TabKey>("score");

  return (
    <>
      <div className="ranking-tabs" role="tablist" aria-label="ランキングの種類">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "score"}
          className={`ranking-tab${tab === "score" ? " active" : ""}`}
          onClick={() => setTab("score")}
        >
          総合点ランキング
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "analyst"}
          className={`ranking-tab${tab === "analyst" ? " active" : ""}`}
          onClick={() => setTab("analyst")}
        >
          アナリスト予想ランキング
        </button>
      </div>
      {tab === "score" ? scorePanel : analystPanel}
    </>
  );
}
