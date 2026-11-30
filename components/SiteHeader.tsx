"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { COMPANIES } from "@/lib/companies";

function CompareIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="4" y="4" width="6" height="16" rx="1.5" />
      <rect x="14" y="4" width="6" height="16" rx="1.5" />
    </svg>
  );
}

function RankingIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4.5A1.5 1.5 0 0 0 3 7.5C3 9.4 4.6 11 6.5 11H7" />
      <path d="M17 6h2.5A1.5 1.5 0 0 1 21 7.5C21 9.4 19.4 11 17.5 11H17" />
    </svg>
  );
}

function GuideIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M5 20v-7" />
      <path d="M12 20V5" />
      <path d="M19 20v-10" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M9 6h11" />
      <path d="M9 12h11" />
      <path d="M9 18h11" />
      <path d="M4 6h.01" />
      <path d="M4 12h.01" />
      <path d="M4 18h.01" />
    </svg>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="site-title" onClick={() => setOpen(false)}>
          投資分析レポート
        </Link>
        <nav className="header-nav">
          <Link
            href="/compare"
            className={`nav-link${pathname === "/compare" ? " active" : ""}`}
            onClick={() => setOpen(false)}
            aria-label="2社比較"
            title="2社比較"
          >
            <CompareIcon />
            <span className="nav-text">2社比較</span>
          </Link>
          <Link
            href="/ranking"
            className={`nav-link${pathname === "/ranking" ? " active" : ""}`}
            onClick={() => setOpen(false)}
            aria-label="ランキング"
            title="ランキング"
          >
            <RankingIcon />
            <span className="nav-text">ランキング</span>
          </Link>
          <Link
            href="/guide"
            className={`nav-link${pathname === "/guide" ? " active" : ""}`}
            onClick={() => setOpen(false)}
            aria-label="指標の見方"
            title="指標の見方"
          >
            <GuideIcon />
            <span className="nav-text">指標の見方</span>
          </Link>
          <button
            type="button"
            className={`nav-link nav-button${open ? " active" : ""}`}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="企業一覧"
            title="企業一覧"
          >
            <ListIcon />
            <span className="nav-text">企業一覧</span>
          </button>
        </nav>
      </div>
      {open && (
        <div className="company-panel">
          {COMPANIES.map((c) => (
            <Link
              key={c.slug}
              href={`/company/${c.slug}`}
              className="company-panel-item"
              onClick={() => setOpen(false)}
            >
              <span className="company-panel-name">
                {c.shortName}
                <span className="company-panel-ticker">{c.ticker}</span>
                <span className="cat-chip">{c.category}</span>
              </span>
              <span className={`score-chip verdict-${c.verdict}`}>
                {c.score}点・{c.verdict}
              </span>
            </Link>
          ))}
          <Link href="/compare" className="company-panel-item" onClick={() => setOpen(false)}>
            <span className="company-panel-name">2社比較</span>
            <span className="score-chip">指標・スコア・セグメント</span>
          </Link>
          <Link href="/ranking" className="company-panel-item" onClick={() => setOpen(false)}>
            <span className="company-panel-name">ランキング</span>
            <span className="score-chip">総合点・アナリスト予想</span>
          </Link>
          <Link href="/guide" className="company-panel-item" onClick={() => setOpen(false)}>
            <span className="company-panel-name">指標の見方</span>
            <span className="score-chip">全13指標の解説</span>
          </Link>
        </div>
      )}
    </header>
  );
}
