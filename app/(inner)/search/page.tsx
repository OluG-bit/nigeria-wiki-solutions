import type { Metadata } from "next";
import { getAllTopics, getSectors } from "@/lib/content";
import SearchBox, { type SearchItem } from "@/components/SearchBox";

export const metadata: Metadata = { title: "Search", description: "Search headlines and teasers." };

export default function SearchPage() {
  const names = new Map(getSectors().map((s) => [s.slug, s.name]));
  const items: SearchItem[] = getAllTopics().map((t) => ({
    href: t.href,
    title: t.title,
    teaser: t.teaser,
    deck: t.deck,
    sector: names.get(t.sector) ?? t.sector,
  }));

  return (
    <main id="main">
      <header className="page-title">
        <span className="label">Search</span>
        <h1>Find a Story</h1>
        <p>Search headlines and teasers across every section</p>
      </header>
      <hr className="rule-double" />
      <div style={{ paddingTop: "1.4rem" }}>
        <SearchBox items={items} />
      </div>
    </main>
  );
}
