import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSectors, getSector, getTopics, getTopic } from "@/lib/content";
import { shortDate } from "@/lib/dates";
import { pageNumbers } from "@/lib/pages";
import Figure from "@/components/Figure";
import Solutions from "@/components/Solutions";
import WhatYouCanDo from "@/components/WhatYouCanDo";
import Sources from "@/components/Sources";

type Params = { params: Promise<{ sector: string; topic: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getSectors().flatMap((s) => getTopics(s.slug).map((t) => ({ sector: s.slug, topic: t.slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { sector, topic } = await params;
  const t = await getTopic(sector, topic);
  return { title: t?.title, description: t?.teaser };
}

export default async function TopicPage({ params }: Params) {
  const { sector: sectorSlug, topic: slug } = await params;
  const sector = getSector(sectorSlug);
  const topic = await getTopic(sectorSlug, slug);
  if (!sector || !topic) notFound();

  const pages = pageNumbers();
  const siblings = getTopics(sectorSlug).filter((t) => t.slug !== slug);
  const next = siblings[0];

  return (
    <main id="main">
      <article>
        <header className="article-head">
          <Link href={`/${sector.slug}/`} className="label" style={{ textDecoration: "none" }}>
            {sector.name} &middot; Page {pages.get(topic.href)}
          </Link>
          <h1>{topic.title}</h1>
          <p className="deck">{topic.deck}</p>
        </header>
        <hr className="rule" />
        <div className="article-meta">
          <span className="byline">{topic.byline}</span>
          <span className="dateline">{topic.dateline}, {shortDate(topic.date)}</span>
        </div>
        <hr className="rule-double" />

        <div className="article-grid">
          <div>
            <Figure image={topic.image} ratio="wide" />
            <span className="label">The problem</span>
            <div className="body-copy dropcap" dangerouslySetInnerHTML={{ __html: topic.bodyHtml }} />
          </div>

          <aside>
            {topic.pullQuote && <p className="pull">{topic.pullQuote}</p>}
            <div className="side-box">
              <span className="label">In this story</span>
              <ol>
                <li><a href="#main">The problem</a></li>
                <li><a href="#solutions">Solutions ({topic.solutions.length})</a></li>
                <li><a href="#what-you-can-do">What you can do</a></li>
                <li><a href="#sources">Sources</a></li>
              </ol>
            </div>
            {siblings.length > 0 && (
              <div className="side-box">
                <span className="label">Also in {sector.name}</span>
                <ul>
                  {siblings.map((s) => (
                    <li key={s.href}><Link href={s.href}>{s.title}</Link></li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        <Solutions items={topic.solutions} />
        <WhatYouCanDo items={topic.actions} />
        <Sources items={topic.sources} />

        <hr className="rule" />
        <p className="next-story">
          {next ? (
            <Link href={next.href} className="continued">
              Next in {sector.name}: {next.title}, page {pages.get(next.href)}
            </Link>
          ) : (
            <Link href={`/${sector.slug}/`} className="continued">Back to {sector.name}</Link>
          )}
        </p>
      </article>
    </main>
  );
}
