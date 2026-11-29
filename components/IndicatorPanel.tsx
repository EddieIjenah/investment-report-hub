"use client";

import { useCallback, useEffect, useState } from "react";
import type { Tile } from "@/lib/indicators";
import { EXPLANATIONS } from "@/lib/labels";

export default function IndicatorPanel({ tiles }: { tiles: Tile[] }) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const explanation = openKey ? EXPLANATIONS[openKey] : null;

  const close = useCallback(() => setOpenKey(null), []);

  useEffect(() => {
    if (!openKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openKey, close]);

  return (
    <>
      <div className="tile-grid">
        {tiles.map((t) => (
          <div className="tile" key={t.key}>
            <button
              type="button"
              className="tile-label"
              onClick={() => setOpenKey(t.explanationKey)}
              aria-label={`${t.label}の解説を表示`}
            >
              {t.label}
              <span className="tile-q">？</span>
            </button>
            <div className="tile-value">{t.value}</div>
            {t.barPct != null && (
              <div className="pos-bar" aria-hidden="true">
                <div className="pos-bar-dot" style={{ left: `${t.barPct}%` }} />
              </div>
            )}
            {t.badge && <span className="badge">{t.badge}</span>}
            {t.note && <div className="tile-note">{t.note}</div>}
          </div>
        ))}
      </div>

      {explanation && (
        <div className="modal-backdrop" onClick={close} role="presentation">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={explanation.title}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="modal-title">{explanation.title}</h3>
            <p className="modal-text">{explanation.text}</p>
            <button type="button" className="modal-close" onClick={close}>
              閉じる
            </button>
          </div>
        </div>
      )}
    </>
  );
}
