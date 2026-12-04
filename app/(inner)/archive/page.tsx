import Link from "next/link";
import type { Metadata } from "next";
import { getSectors, getTopics } from "@/lib/content";
import { pageNumbers } from "@/lib/pages";

export const metadata: Metadata = { title: "Archive", description: "Every topic, by section." };

export default function ArchivePage() {
  const pages = pageNumbers();
  return (
    <main id="main">
      <header className="page-title">
        <span className="label">Index</span>
        <h1>The Archive</h1>
        <p>Every topic we have printed, section by section</p>
      </header>
      <hr className="rule-double" />

      <div className="toc">
        {getSectors().map((s) => {
          const topics = getTopics(s.slug);
          return (
            <section key={s.slug}>
              <h2>
                <Link href={`/${s.slug}/`}>{s.name}</Link>
                {s.status === "soon" && <span className="stamp">Coming soon</span>}
              </h2>
              {topics.length > 0 ? (
                <ol>
                  {topics.map((t) => (
                    <li key={t.href}>
                      <Link href={t.href}>{t.title}</Link>
                      <span className="leader" aria-hidden="true" />
                      <span className="pg">page {pages.get(t.href)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="deck" style={{ margin: 0, fontSize: "0.95rem" }}>{s.teaser}</p>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
