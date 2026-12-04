"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export type SearchItem = { href: string; title: string; teaser: string; deck: string; sector: string };

function highlight(text: string, words: string[]) {
  if (!words.length) return text;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function SearchBox({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");

  // Allow links like /search/?q=meter
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) setQ(initial);
  }, []);

  const words = useMemo(() => q.toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const results = useMemo(() => {
    if (!words.length) return items;
    return items.filter((it) => {
      const hay = `${it.title} ${it.teaser} ${it.deck} ${it.sector}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [items, words]);

  return (
    <>
      <div className="search-box">
        <label htmlFor="q" className="sr-only">Search stories</label>
        <input
          id="q"
          type="search"
          placeholder="Try: meter, girls, apprentice"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoComplete="off"
        />
        <p className="byline" style={{ marginTop: "0.4rem" }} aria-live="polite">
          {words.length ? `${results.length} ${results.length === 1 ? "story" : "stories"} found` : `${items.length} stories in print`}
        </p>
      </div>
      <ul className="search-results">
        {results.map((r) => (
          <li key={r.href}>
            <span className="label" style={{ marginBottom: 0 }}>{r.sector}</span>
            <h2><Link href={r.href}>{highlight(r.title, words)}</Link></h2>
            <p>{highlight(r.teaser, words)}</p>
          </li>
        ))}
        {words.length > 0 && results.length === 0 && (
          <li><p className="deck">Nothing in print matches that yet. Try a shorter word.</p></li>
        )}
      </ul>
    </>
  );
}
