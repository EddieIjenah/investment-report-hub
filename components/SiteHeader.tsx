"use client";

import Link from "next/link";
import { useState } from "react";
import { COMPANIES } from "@/lib/companies";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="site-title" onClick={() => setOpen(false)}>
          投資分析レポート
        </Link>
        <nav className="header-nav">
          <Link href="/compare" className="nav-link" onClick={() => setOpen(false)}>
            2社比較
          </Link>
          <Link href="/guide" className="nav-link" onClick={() => setOpen(false)}>
            指標の見方
          </Link>
          <button
            type="button"
            className="nav-link nav-button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            企業一覧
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
          <Link href="/guide" className="company-panel-item" onClick={() => setOpen(false)}>
            <span className="company-panel-name">指標の見方</span>
            <span className="score-chip">全13指標の解説</span>
          </Link>
        </div>
      )}
    </header>
  );
}
