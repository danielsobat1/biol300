"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import katex from "katex";
import { FLASHCARDS, FLASHCARD_CHAPTERS, KIND_LABELS, type CardKind, type Flashcard } from "../lib/flashcardData";
import Illustration from "./Illustration";
import R_OUTPUT from "../lib/flashcardROutput.json";
import { schedule, newCardState, formatInterval, LEARN_AHEAD, type CardState, type Rating } from "../lib/srs";

const GOLD = "var(--gold)";
const GOLD_LIGHT = "var(--gold-light)";
const PROGRESS_KEY = "biol300-flashcards-progress";

// ─── TEXT RENDERING ─────────────────────────────────────────────────────────────

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inline(text: string): string {
  return text.split(/\$([^$]+)\$/g).map((part, i) => {
    if (i % 2 === 1) {
      try { return katex.renderToString(part, { throwOnError: false, displayMode: false }); }
      catch { return esc(part); }
    }
    return esc(part)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");
  }).join("");
}

function CardText({ text, code }: { text: string; code?: boolean }) {
  if (code) {
    return (
      <pre style={{ margin: 0, padding: "14px 16px", background: "rgba(var(--text-rgb),0.05)", border: "1px solid rgba(var(--text-rgb),0.1)", borderRadius: 2, overflowX: "auto", fontSize: 14, lineHeight: 1.5 }}>
        <code style={{ fontFamily: "var(--font-geist-mono), ui-monospace, monospace", fontSize: 14, color: "var(--text)", whiteSpace: "pre" }}>{text}</code>
      </pre>
    );
  }
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) {
      blocks.push(
        <ul key={`ul${blocks.length}`} style={{ margin: "4px 0", paddingLeft: 22 }}>
          {bullets.map((b, i) => <li key={i} style={{ margin: "3px 0" }} dangerouslySetInnerHTML={{ __html: inline(b) }} />)}
        </ul>
      );
      bullets = [];
    }
  };
  lines.forEach((l, i) => {
    if (l.startsWith("- ")) { bullets.push(l.slice(2)); return; }
    flush();
    blocks.push(<p key={i} style={{ margin: "4px 0" }} dangerouslySetInnerHTML={{ __html: inline(l) }} />);
  });
  flush();
  return <>{blocks}</>;
}

// ─── CHAPTER DROPDOWN (same look as the Question Generator) ─────────────────────

const CHAPTER_LABEL = (n: number) => `Ch. ${n} — ${FLASHCARD_CHAPTERS.find(c => c.chapter === n)?.title ?? ""}`;
const MAX_CHAPTER = Math.max(...FLASHCARD_CHAPTERS.map(c => c.chapter));

function ChapterSelect({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (open && listRef.current) {
      const el = listRef.current.querySelector('[data-selected="true"]') as HTMLElement | null;
      if (el) el.scrollIntoView({ block: "center" });
    }
  }, [open]);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button type="button" onClick={() => setOpen(o => !o)}
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "10px 14px", borderRadius: 2, border: `1px solid ${open ? "rgba(var(--gold-rgb),0.5)" : "rgba(var(--text-rgb),0.12)"}`, background: "var(--surface)", color: "var(--text)", fontSize: 13, cursor: "pointer", textAlign: "left" }}>
        <span style={{ color: "rgba(var(--text-rgb),0.85)" }}>{CHAPTER_LABEL(value)}</span>
        <span style={{ color: GOLD, fontSize: 10, flexShrink: 0 }}>{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "var(--surface)", border: "1px solid rgba(var(--text-rgb),0.12)", borderRadius: 2, overflow: "hidden", zIndex: 100, boxShadow: "0 8px 32px rgba(0,0,0,0.18)" }}>
          <div ref={listRef} style={{ maxHeight: 360, overflowY: "auto" }}>
            {FLASHCARD_CHAPTERS.map(o => (
              <button key={o.chapter} type="button" data-selected={o.chapter === value}
                onClick={() => { onChange(o.chapter); setOpen(false); }}
                style={{ width: "100%", textAlign: "left", padding: "9px 14px", fontSize: 13, background: o.chapter === value ? "rgba(var(--gold-rgb),0.12)" : "transparent", color: o.chapter === value ? GOLD_LIGHT : "rgba(var(--text-rgb),0.7)", border: "none", cursor: "pointer", borderBottom: "1px solid rgba(var(--text-rgb),0.04)" }}
                onMouseOver={e => { if (o.chapter !== value) e.currentTarget.style.background = "rgba(var(--text-rgb),0.05)"; }}
                onMouseOut={e => { if (o.chapter !== value) e.currentTarget.style.background = "transparent"; }}>
                {CHAPTER_LABEL(o.chapter)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TYPED R ANSWERS ────────────────────────────────────────────────────────────

// Compare typed code with the answer, ignoring spacing and quote style.
function normCode(s: string) {
  return s.replace(/[‘’']/g, '"').replace(/[“”]/g, '"').replace(/\s+/g, "").replace(/;+$/, "");
}

const MONO_FONT = "var(--font-geist-mono), ui-monospace, monospace";

// ─── R OUTPUT ───────────────────────────────────────────────────────────────────

// What R prints for each R card, generated by running the code on the course data
// (scripts/flashcard-r/run-cards.R). Plots are PNGs in public/flashcards/r/.
type ROut = { text?: string; image?: string; note?: string };
const R_OUT = R_OUTPUT as Record<string, ROut>;

function ROutput({ card }: { card: Flashcard }) {
  const out = R_OUT[card.front];
  if (!out) return null;
  const label: React.CSSProperties = { fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(var(--text-rgb),0.45)", margin: "18px 0 6px" };
  return (
    <div>
      <div style={label}>R output</div>
      {out.note && (
        <p style={{ margin: "0 0 6px", fontSize: 13, color: "rgba(var(--text-rgb),0.5)", fontStyle: "italic" }}>
          Example data: <code style={{ fontFamily: MONO_FONT, fontStyle: "normal" }}>{out.note}</code>
        </p>
      )}
      {out.text ? (
        <pre style={{ margin: 0, padding: "12px 14px", background: "#1e1f22", color: "#e6e6e6", borderRadius: 2, overflowX: "auto", maxHeight: 420, fontSize: 12.5, lineHeight: 1.45 }}>
          <code style={{ fontFamily: MONO_FONT, fontSize: 12.5, lineHeight: 1.45, whiteSpace: "pre" }}>{out.text}</code>
        </pre>
      ) : !out.image && (
        <p style={{ margin: 0, fontSize: 14, color: "rgba(var(--text-rgb),0.55)" }}>
          {card.back.includes("<-") ? "Nothing is printed: R saves the result in the variable." : "Nothing is printed."}
        </p>
      )}
      {out.image && (
        // eslint-disable-next-line @next/next/no-img-element -- static export, plain PNG from R
        <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/flashcards/r/${out.image}`} alt={`R plot: ${card.front}`}
          style={{ display: "block", width: "100%", maxWidth: 560, marginTop: out.text ? 10 : 0, border: "1px solid rgba(var(--text-rgb),0.12)", background: "#fff" }} />
      )}
    </div>
  );
}

// ─── STORAGE ────────────────────────────────────────────────────────────────────

type Progress = Record<string, CardState>;

function loadProgress(): Progress {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}"); }
  catch { return {}; }
}

function saveProgress(p: Progress) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch { /* storage unavailable */ }
}

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Choose the next card the way Anki does: learning cards that are due, then
// reviews that are due, then new cards, then learning cards due soon.
function pickNext(pool: Flashcard[], progress: Progress, newOrder: string[], now: number, avoid?: string): string | null {
  const inPool = new Set(pool.map(c => c.id));
  const byDue = (ids: string[]) => ids.sort((a, b) => progress[a].due - progress[b].due);
  const started = pool.map(c => c.id).filter(id => progress[id]);
  const learning = started.filter(id => progress[id].type !== "review");
  const candidates = [
    ...byDue(learning.filter(id => progress[id].due <= now)),
    ...byDue(started.filter(id => progress[id].type === "review" && progress[id].due <= now)),
    ...newOrder.filter(id => inPool.has(id) && !progress[id]),
    ...byDue(learning.filter(id => progress[id].due > now && progress[id].due <= now + LEARN_AHEAD)),
  ];
  return candidates.find(id => id !== avoid) ?? candidates[0] ?? null;
}

const RATINGS: { rating: Rating; label: string; key: string; color: string }[] = [
  { rating: 1, label: "Again", key: "1", color: "#c0392b" },
  { rating: 2, label: "Hard",  key: "2", color: "rgba(var(--text-rgb),0.75)" },
  { rating: 3, label: "Good",  key: "3", color: "#2e8b57" },
  { rating: 4, label: "Easy",  key: "4", color: "var(--gold)" },
];

// ─── PAGE ───────────────────────────────────────────────────────────────────────

export default function FlashcardsPage() {
  const [maxChapter, setMaxChapter] = useState(MAX_CHAPTER);
  const [kinds, setKinds] = useState<Set<CardKind> | null>(null);       // null = all kinds
  const [chapterSel, setChapterSel] = useState<Set<number> | null>(null); // null = every covered chapter
  const [showCustom, setShowCustom] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [shuffleNew, setShuffleNew] = useState(false);
  const [progress, setProgress] = useState<Progress>({});
  const [newOrder, setNewOrder] = useState<string[]>(() => FLASHCARDS.map(c => c.id));
  const [now, setNow] = useState(0);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [ready, setReady] = useState(false);
  // Undo stack: each entry is a card that was rated and its state before the rating (undefined = was new).
  // What was typed for an R card; tied to the card id so it clears when the card changes.
  const [typed, setTyped] = useState<{ id: string; text: string }>({ id: "", text: "" });
  const [history, setHistory] = useState<{ id: string; prev: CardState | undefined }[]>([]);

  // Saved progress, the clock and shuffling only exist in the browser.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setProgress(loadProgress());
    setNow(Date.now());
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const ids = FLASHCARDS.map(c => c.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNewOrder(shuffleNew ? shuffled(ids) : ids);
  }, [shuffleNew]);

  const pool = useMemo(
    () => FLASHCARDS.filter(c =>
      c.chapter <= maxChapter &&
      (kinds === null || kinds.has(c.kind)) &&
      (chapterSel === null || chapterSel.has(c.chapter))),
    [maxChapter, kinds, chapterSel],
  );

  // Pick a card when there isn't one, or the current one left the selection.
  useEffect(() => {
    if (!ready) return;
    if (currentId && pool.some(c => c.id === currentId)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentId(pickNext(pool, progress, newOrder, now));
    setRevealed(false);
  }, [ready, pool, progress, newOrder, now, currentId]);

  const card = FLASHCARDS.find(c => c.id === currentId) ?? null;
  const state: CardState | null = card ? (progress[card.id] ?? newCardState(now)) : null;
  const typedText = card && typed.id === card.id ? typed.text : "";
  const typeIn = !!card?.code;   // R code cards are typed in before the answer is shown

  const answer = useCallback((rating: Rating) => {
    if (!card || !state) return;
    const t = Date.now();
    const next = { ...progress, [card.id]: schedule(state, rating, t) };
    setProgress(next);
    saveProgress(next);
    setHistory(h => [...h.slice(-49), { id: card.id, prev: progress[card.id] }]);
    setNow(t);
    setReviewed(r => r + 1);
    setRevealed(false);
    setCurrentId(pickNext(pool, next, newOrder, t, card.id));
  }, [card, state, progress, pool, newOrder]);

  // Cmd/Ctrl+Z: put the last rated card back exactly as it was and show it again.
  const undo = useCallback(() => {
    const last = history[history.length - 1];
    if (!last) return;
    const next = { ...progress };
    if (last.prev) next[last.id] = last.prev; else delete next[last.id];
    setProgress(next);
    saveProgress(next);
    setHistory(h => h.slice(0, -1));
    setReviewed(r => Math.max(0, r - 1));
    setNow(Date.now());
    setRevealed(false);
    setCurrentId(last.id);
  }, [history, progress]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      // Let people type in text fields; checkboxes and buttons don't swallow shortcuts.
      if (el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !["checkbox", "radio"].includes((el as HTMLInputElement).type)))) return;
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!card) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (revealed) answer(3); else setRevealed(true);
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();   // otherwise the digit lands in the next card's code box
        answer(Number(e.key) as Rating);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, answer, undo, card]);

  const coveredChapters = FLASHCARD_CHAPTERS.filter(c => c.chapter <= maxChapter);
  const changeMaxChapter = (v: number) => { setMaxChapter(v); setChapterSel(null); setCurrentId(null); };
  const choosePreset = (k: CardKind | null) => { setKinds(k ? new Set([k]) : null); setChapterSel(null); setCurrentId(null); };
  const toggleChapter = (n: number) => {
    const next = new Set(chapterSel ?? coveredChapters.map(c => c.chapter));
    if (next.has(n)) next.delete(n); else next.add(n);
    setChapterSel(next.size === coveredChapters.length ? null : next);
    setCurrentId(null);
  };
  const toggleKind = (k: CardKind) => {
    const next = new Set(kinds ?? (Object.keys(KIND_LABELS) as CardKind[]));
    if (next.has(k)) next.delete(k); else next.add(k);
    setKinds(next.size === 3 ? null : next);
    setCurrentId(null);
  };
  const presetActive = (k: CardKind | null) =>
    chapterSel === null && (k === null ? kinds === null : kinds?.size === 1 && kinds.has(k));
  const isPreset = [null, "concept", "choosing", "r"].some(k => presetActive(k as CardKind | null));
  const customLabel = chapterSel
    ? `Ch. ${[...chapterSel].sort((a, b) => a - b).join(", ")}`
    : kinds ? [...kinds].map(k => KIND_LABELS[k]).join(" + ") : "";

  const resetProgress = () => {
    if (!window.confirm("Reset your flashcard progress? All cards will become new again.")) return;
    setProgress({});
    saveProgress({});
    setCurrentId(null);
    setReviewed(0);
  };

  // Anki-style counts for the current selection.
  const counts = useMemo(() => {
    let fresh = 0, learning = 0, review = 0;
    for (const c of pool) {
      const s = progress[c.id];
      if (!s) fresh++;
      else if (s.type !== "review" && s.due <= now + LEARN_AHEAD) learning++;
      else if (s.type === "review" && s.due <= now) review++;
    }
    return { fresh, learning, review };
  }, [pool, progress, now]);

  const nextDue = useMemo(() => {
    const dues = pool.map(c => progress[c.id]?.due).filter((d): d is number => d !== undefined && d > now);
    return dues.length ? Math.min(...dues) : null;
  }, [pool, progress, now]);

  const chapterTitle = (n: number) => FLASHCARD_CHAPTERS.find(c => c.chapter === n)?.title ?? "";
  const studied = Object.keys(progress).length;

  const presetBtn = (active: boolean): React.CSSProperties => ({
    padding: "6px 16px", borderRadius: 2, fontSize: 12, fontWeight: 600, cursor: "pointer",
    border: `1px solid ${active ? "rgba(var(--gold-rgb),0.6)" : "rgba(var(--text-rgb),0.12)"}`,
    background: active ? "rgba(var(--gold-rgb),0.14)" : "transparent",
    color: active ? GOLD_LIGHT : "rgba(var(--text-rgb),0.45)",
  });
  const customChip = (on: boolean): React.CSSProperties => ({
    display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 2, fontSize: 12, fontWeight: 500, cursor: "pointer",
    border: `1px solid ${on ? "rgba(var(--gold-rgb),0.55)" : "rgba(var(--text-rgb),0.1)"}`,
    background: on ? "rgba(var(--gold-rgb),0.14)" : "rgba(var(--text-rgb),0.03)",
    color: on ? GOLD_LIGHT : "rgba(var(--text-rgb),0.35)",
  });
  const dot = (on: boolean): React.CSSProperties => ({
    width: 5, height: 5, borderRadius: "50%", background: on ? GOLD : "rgba(var(--text-rgb),0.2)", display: "inline-block", flexShrink: 0,
  });
  const box: React.CSSProperties = {
    background: "var(--surface)", border: "1px solid rgba(var(--text-rgb),0.12)",
    borderTop: "2px solid var(--text)", borderRadius: 2,
  };
  const stateLabel = !state ? "" : !progress[card!.id] ? "New" : state.type === "review" ? "Review" : "Learning";

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <header style={{ position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 820, margin: "0 auto", padding: "0 24px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 3, height: 20, borderRadius: 2, background: GOLD, flexShrink: 0 }} />
            <Link href="/" style={{ fontSize: 14, fontWeight: 700, color: GOLD, textDecoration: "none" }}>BIOL 300 Practice Hub</Link>
            <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>/</span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.65)" }}>Flashcards</span>
          </div>
          <Link href="/practice" style={{ fontSize: 12, fontWeight: 600, color: GOLD_LIGHT, textDecoration: "none", opacity: 0.8 }}>Practice →</Link>
        </div>
      </header>

      <main style={{ maxWidth: 820, margin: "0 auto", padding: "28px 24px 72px" }}>
        {/* Compact settings bar: what's selected + counts. The full chooser opens below it. */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, fontSize: 13, marginBottom: 12 }}>
          <button type="button" onClick={() => setShowSettings(v => !v)}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 12px", borderRadius: 2, cursor: "pointer", fontSize: 13, background: showSettings ? "rgba(var(--text-rgb),0.06)" : "transparent", border: "1px solid rgba(var(--text-rgb),0.15)", color: "rgba(var(--text-rgb),0.7)" }}>
            <span>
              {chapterSel ? `Ch. ${[...chapterSel].sort((a, b) => a - b).join(", ")}` : maxChapter === 1 ? "Ch. 1" : `Ch. 1–${maxChapter}`}
              {" · "}{kinds ? [...kinds].map(k => KIND_LABELS[k]).join(" + ") : "All cards"}
              {" · "}{pool.length} cards
            </span>
            <span style={{ color: GOLD, fontSize: 9 }}>{showSettings ? "▲" : "▼"}</span>
          </button>
          <span style={{ display: "flex", gap: 14 }}>
            <span style={{ color: "#2f6fb0" }}>New <strong>{counts.fresh}</strong></span>
            <span style={{ color: "#c0392b" }}>Learning <strong>{counts.learning}</strong></span>
            <span style={{ color: "#2e8b57" }}>Review <strong>{counts.review}</strong></span>
          </span>
        </div>

        {/* Selection — same layout as the Question Generator */}
        {showSettings && (
        <div style={{ ...box, padding: 20, marginBottom: 16 }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(var(--gold-rgb),0.6)", marginBottom: 8 }}>I have covered up to</div>
            <ChapterSelect value={maxChapter} onChange={changeMaxChapter} />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(var(--gold-rgb),0.6)", marginBottom: 10 }}>Card types</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              {([[null, "All"], ["concept", "Concepts"], ["choosing", "Choosing a test"], ["r", "R code"]] as [CardKind | null, string][]).map(([k, lbl]) => (
                <button key={lbl} type="button" onClick={() => choosePreset(k)} style={presetBtn(presetActive(k))}>{lbl}</button>
              ))}
              <button type="button" onClick={() => setShowCustom(v => !v)}
                style={{ padding: "6px 14px", borderRadius: 2, fontSize: 12, fontWeight: 600, cursor: "pointer", border: `1px solid ${showCustom ? "rgba(var(--text-rgb),0.25)" : "rgba(var(--text-rgb),0.1)"}`, background: showCustom ? "rgba(var(--text-rgb),0.07)" : "transparent", color: showCustom ? "rgba(var(--text-rgb),0.8)" : "rgba(var(--text-rgb),0.35)", display: "flex", alignItems: "center", gap: 5 }}>
                Custom {showCustom ? "▲" : "▼"}
              </button>
              {!isPreset && <span style={{ fontSize: 11, color: "rgba(var(--text-rgb),0.4)", marginLeft: 2 }}>{customLabel}</span>}
            </div>

            <div style={{ maxHeight: showCustom ? "600px" : "0px", opacity: showCustom ? 1 : 0, overflow: "hidden", transition: "max-height 0.3s cubic-bezier(0.16,1,0.3,1), opacity 0.2s ease" }}>
              <div style={{ paddingTop: 16 }}>
                <div style={{ fontSize: 10, color: "rgba(var(--gold-rgb),0.6)", marginBottom: 8, letterSpacing: "0.06em", fontWeight: 600 }}>CHAPTERS</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                  {coveredChapters.map(c => (
                    <button key={c.chapter} type="button" onClick={() => toggleChapter(c.chapter)} style={customChip(chapterSel === null || chapterSel.has(c.chapter))}>
                      <span style={dot(chapterSel === null || chapterSel.has(c.chapter))} />
                      Ch. {c.chapter} — {c.title}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: 10, color: "rgba(var(--gold-rgb),0.6)", marginBottom: 8, letterSpacing: "0.06em", fontWeight: 600 }}>CARD TYPES</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {(Object.keys(KIND_LABELS) as CardKind[]).map(k => (
                    <button key={k} type="button" onClick={() => toggleKind(k)} style={customChip(kinds === null || kinds.has(k))}>
                      <span style={dot(kinds === null || kinds.has(k))} />
                      {KIND_LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, fontSize: 14, color: "rgba(var(--text-rgb),0.7)", borderTop: "1px solid rgba(var(--text-rgb),0.08)", paddingTop: 14 }}>
            <span>{pool.length} cards selected</span>
            <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
              <input type="checkbox" checked={shuffleNew} onChange={e => { setShuffleNew(e.target.checked); setCurrentId(null); }} /> Shuffle new cards
            </label>
            {studied > 0 && (
              <button type="button" onClick={resetProgress} style={{ marginLeft: "auto", background: "none", border: "none", padding: 0, color: "rgba(var(--text-rgb),0.55)", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3, fontSize: 14 }}>
                Reset progress
              </button>
            )}
          </div>
        </div>
        )}

        {/* Card */}
        {!ready ? (
          <div style={{ ...box, minHeight: 420 }} />
        ) : !card || !state ? (
          <div style={{ ...box, padding: "44px 28px", textAlign: "center" }}>
            <h2 style={{ fontSize: 22, color: "var(--text)", margin: "0 0 8px" }}>You&apos;re done for now</h2>
            <p style={{ fontSize: 15, color: "rgba(var(--text-rgb),0.6)", margin: 0 }}>
              Every card in your selection has been studied and nothing is due.
              {nextDue && <> The next card is due in {formatInterval(nextDue - now)}.</>}
            </p>
          </div>
        ) : (
          <div style={{ ...box, minHeight: 420, display: "flex", flexDirection: "column" }}>
            <div onClick={() => !revealed && !typeIn && setRevealed(true)} style={{ padding: "32px 36px", flex: 1, cursor: revealed || typeIn ? "default" : "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>
                <span style={{ color: "rgba(var(--gold-rgb),0.75)" }}>
                  Ch. {card.chapter} · {chapterTitle(card.chapter)}
                  {card.kind !== "concept" && <span style={{ color: "rgba(var(--text-rgb),0.4)", fontWeight: 500 }}> · {KIND_LABELS[card.kind]}</span>}
                </span>
                <span style={{ color: stateLabel === "New" ? "#2f6fb0" : stateLabel === "Learning" ? "#c0392b" : "#2e8b57" }}>{stateLabel}</span>
              </div>
              <div style={{ fontFamily: "var(--font-playfair), Georgia, serif", fontSize: 26, lineHeight: 1.45, color: "var(--text)" }}>
                <CardText text={card.front} />
              </div>

              {typeIn && !revealed && (
                <div style={{ marginTop: 22 }}>
                  <textarea key={card.id} autoFocus value={typedText} spellCheck={false} autoCapitalize="off" autoCorrect="off"
                    rows={Math.max(2, typedText.split("\n").length)}
                    placeholder="Type the R code…"
                    onChange={e => setTyped({ id: card.id, text: e.target.value })}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur(); setRevealed(true); }
                    }}
                    style={{ width: "100%", boxSizing: "border-box", resize: "vertical", padding: "12px 14px", fontFamily: MONO_FONT, fontSize: 14, lineHeight: 1.5, color: "var(--text)", background: "rgba(var(--text-rgb),0.03)", border: "1px solid rgba(var(--text-rgb),0.2)", borderRadius: 2, outline: "none" }} />
                  <p style={{ margin: "8px 0 0", fontSize: 13, color: "rgba(var(--text-rgb),0.4)", fontStyle: "italic" }}>
                    Press Enter to check (Shift+Enter for a new line)
                  </p>
                </div>
              )}

              {revealed ? (
                <div style={{ marginTop: 22, paddingTop: 18, borderTop: "1px solid rgba(var(--text-rgb),0.12)", fontSize: 18, lineHeight: 1.65, color: "rgba(var(--text-rgb),0.85)" }}>
                  {typeIn && (() => {
                    const ok = typedText.trim() !== "" && normCode(typedText) === normCode(card.back);
                    const color = ok ? "#2e8b57" : "#c0392b";
                    return (
                      <div style={{ marginBottom: 14 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color, marginBottom: 6 }}>
                          {typedText.trim() === "" ? "Nothing typed" : ok ? "Your answer · matches" : "Your answer · differs"}
                        </div>
                        {typedText.trim() !== "" && (
                          <pre style={{ margin: 0, padding: "10px 14px", borderLeft: `3px solid ${color}`, background: "rgba(var(--text-rgb),0.03)", overflowX: "auto", fontSize: 14, lineHeight: 1.5 }}>
                            <code style={{ fontFamily: MONO_FONT, fontSize: 14, color: "var(--text)", whiteSpace: "pre" }}>{typedText}</code>
                          </pre>
                        )}
                        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(var(--text-rgb),0.45)", margin: "14px 0 6px" }}>Answer</div>
                      </div>
                    );
                  })()}
                  <CardText text={card.back} code={card.code} />
                  {card.code && <ROutput card={card} />}
                  {card.plot && <Illustration kind={card.plot} />}
                </div>
              ) : typeIn ? null : (
                <p style={{ marginTop: 26, fontSize: 14, color: "rgba(var(--text-rgb),0.4)", fontStyle: "italic" }}>
                  Recall the answer, then click or press Space to check it
                </p>
              )}
            </div>

            <div style={{ borderTop: "1px solid rgba(var(--text-rgb),0.1)", padding: "16px 36px" }}>
              {revealed ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                  {RATINGS.map(r => (
                    <button key={r.rating} type="button" onClick={() => answer(r.rating)}
                      style={{ padding: "8px 6px 9px", borderRadius: 2, cursor: "pointer", background: "var(--surface)", border: "1px solid rgba(var(--text-rgb),0.18)", borderTop: `2px solid ${r.color}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                      <span style={{ fontSize: 12, color: "rgba(var(--text-rgb),0.5)" }}>{formatInterval(schedule(state, r.rating, now).due - now)}</span>
                      <span style={{ fontSize: 15, fontWeight: 600, color: r.color }}>{r.label}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <button type="button" onClick={() => setRevealed(true)}
                  style={{ width: "100%", padding: "11px 22px", borderRadius: 2, fontSize: 15, fontWeight: 600, cursor: "pointer", border: "none", background: GOLD, color: "#fff" }}>
                  {typeIn ? "Check answer" : "Show answer"}
                </button>
              )}
            </div>
          </div>
        )}

        <p style={{ marginTop: 16, fontSize: 12, color: "rgba(var(--text-rgb),0.4)", textAlign: "center", lineHeight: 1.6 }}>
          Space: show answer / Good · Enter in the code box: check · 1–4: Again, Hard, Good, Easy · ⌘Z / Ctrl+Z: previous card · {reviewed} reviewed this session
          <br />Your progress is saved in this browser.
        </p>
      </main>
    </div>
  );
}
