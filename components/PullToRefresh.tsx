"use client";

// プル・トゥ・リフレッシュ（全ページ共通）
// ページ最上部（scrollY=0）で下に引っ張ると、株価キャッシュを
// /api/refresh で無効化してから router.refresh() で再描画する。
// これにより1時間キャッシュを待たずに最新株価が表示される。
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

const THRESHOLD = 80; // 「離して更新」になる引っ張り量（実ピクセル）
const MAX_OFFSET = 96; // 表示上の最大オフセット
const HOLD_OFFSET = 52; // 更新中に保持するオフセット

type Status = "idle" | "pulling" | "ready" | "refreshing" | "done";

const LABELS: Record<Status, string> = {
  idle: "引っ張って更新",
  pulling: "引っ張って更新",
  ready: "離して更新",
  refreshing: "更新中…",
  done: "更新しました",
};

export default function PullToRefresh({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [offset, setOffset] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [animate, setAnimate] = useState(false);

  const statusRef = useRef<Status>("idle");
  const startYRef = useRef(0);
  const pullingRef = useRef(false);
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const setStatusBoth = (s: Status) => {
    statusRef.current = s;
    setStatus(s);
  };

  const doRefreshRef = useRef<() => Promise<void>>(async () => {});
  doRefreshRef.current = async () => {
    setStatusBoth("refreshing");
    setAnimate(true);
    setOffset(HOLD_OFFSET);
    try {
      await fetch("/api/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: pathnameRef.current }),
      });
    } catch {
      // 無効化に失敗しても再描画は試みる
    }
    router.refresh();
    // 再描画が反映されるまで少し待ってから完了表示にする
    await new Promise((r) => setTimeout(r, 900));
    setStatusBoth("done");
    await new Promise((r) => setTimeout(r, 900));
    setAnimate(true);
    setOffset(0);
    setStatusBoth("idle");
  };

  useEffect(() => {
    const onStart = (e: TouchEvent) => {
      if (statusRef.current === "refreshing" || statusRef.current === "done") return;
      if (e.touches.length !== 1) return;
      if (window.scrollY > 0) return;
      startYRef.current = e.touches[0].clientY;
      pullingRef.current = true;
    };

    const onMove = (e: TouchEvent) => {
      if (!pullingRef.current) return;
      if (statusRef.current === "refreshing" || statusRef.current === "done") return;
      const dy = e.touches[0].clientY - startYRef.current;
      if (dy <= 0 || window.scrollY > 0) {
        if (statusRef.current === "pulling" || statusRef.current === "ready") {
          setAnimate(false);
          setOffset(0);
          setStatusBoth("idle");
        }
        return;
      }
      // 最上部での下方向ドラッグはプル操作として扱い、
      // ブラウザ標準のスクロール/更新と競合させない
      e.preventDefault();
      setAnimate(false);
      setOffset(Math.min(dy * 0.55, MAX_OFFSET));
      setStatusBoth(dy >= THRESHOLD ? "ready" : "pulling");
    };

    const onEnd = () => {
      if (!pullingRef.current) return;
      pullingRef.current = false;
      if (statusRef.current === "ready") {
        void doRefreshRef.current();
      } else if (
        statusRef.current === "pulling" ||
        statusRef.current === "idle"
      ) {
        setAnimate(true);
        setOffset(0);
        setStatusBoth("idle");
      }
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  const revealed = status === "refreshing" || status === "done" || offset > 4;
  const indicatorY = Math.min(Math.max(offset, status === "refreshing" || status === "done" ? HOLD_OFFSET : 0), 56) - 56;

  return (
    <>
      <div
        className="ptr-indicator"
        style={{
          transform: `translate(-50%, ${indicatorY}px)`,
          opacity: revealed ? 1 : 0,
          transition: animate ? "transform 0.25s ease, opacity 0.2s ease" : "opacity 0.2s ease",
        }}
        aria-hidden="true"
      >
        {status === "refreshing" ? (
          <span className="ptr-spinner" />
        ) : status === "done" ? (
          <span className="ptr-check">✓</span>
        ) : (
          <span className={`ptr-arrow${status === "ready" ? " up" : ""}`}>↓</span>
        )}
        <span>{LABELS[status]}</span>
      </div>
      <div
        className="ptr-content"
        style={{
          transform: offset ? `translateY(${offset}px)` : undefined,
          transition: animate ? "transform 0.25s ease" : undefined,
        }}
      >
        {children}
      </div>
    </>
  );
}
