import Link from "next/link";
import { site } from "@/site.config";
import { getSectors, getTopics, getTopic, getAllTopics, type Sector, type TopicMeta } from "@/lib/content";
import { shortDate } from "@/lib/dates";
import { pageNumbers } from "@/lib/pages";
import Masthead from "@/components/Masthead";
import Figure from "@/components/Figure";
import StoryBlock from "@/components/StoryBlock";
import ComingSoon from "@/components/ComingSoon";
import Classifieds from "@/components/Classifieds";

// The "Also in this edition" column shows a few stories; the rest are in the archive.
const ALSO_INSIDE_MAX = 4;

function rowsOfThree<T>(items: T[]) {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  return rows;
}

function firstParagraphs(html: string, n: number) {
  return (html.match(/<p>[\s\S]*?<\/p>/g) ?? []).slice(0, n).join("");
}

export default async function FrontPage() {
  const sectors = getSectors();
  const live = sectors.filter((s) => s.status === "live");
  const soon = sectors.filter((s) => s.status === "soon");
  const pages = pageNumbers();

  // Each live sector is represented on the front by its featured story.
  const heads = live
    .map((s) => ({ sector: s, topic: getTopics(s.slug)[0] }))
    .filter((h): h is { sector: Sector; topic: TopicMeta } => Boolean(h.topic));

  const [leadSector, leadSlug] = site.leadStory.split("/");
  const leadIdx = Math.max(0, heads.findIndex((h) => h.sector.slug === leadSector));
  const leadHead = heads[leadIdx];
  const others = heads.filter((_, i) => i !== leadIdx);
  const lead = leadHead
    ? (await getTopic(leadHead.sector.slug, leadSlug)) ?? (await getTopic(leadHead.sector.slug, leadHead.topic.slug))
    : undefined;

  const frontHrefs = new Set([lead?.href, ...others.map((o) => o.topic.href)]);
  const alsoInside = getAllTopics().filter((t) => !frontHrefs.has(t.href));
  const sectorName = (slug: string) => sectors.find((s) => s.slug === slug)?.name ?? slug;

  return (
    <main id="main" className="front">
      <Masthead />

      {/* ABOVE THE FOLD */}
      <div className="front-grid">
        {lead && leadHead && (
          <article className="lead-story span-7 first">
            <Link href={`/${leadHead.sector.slug}/`} className="label" style={{ textDecoration: "none" }}>
              {leadHead.sector.name} &middot; The lead
            </Link>
            <h2>
              <Link href={lead.href}>{lead.title}</Link>
            </h2>
            <p className="deck">{lead.deck}</p>
            <p className="byline">
              {lead.byline} &middot; <span className="dateline">{lead.dateline}, {shortDate(lead.date)}</span>
            </p>
            <Figure image={lead.image} ratio="wide" />
            <div className="lead-body">
              <div className="dropcap" dangerouslySetInnerHTML={{ __html: firstParagraphs(lead.bodyHtml, 2) }} />
              {lead.pullQuote && <p className="pull">{lead.pullQuote}</p>}
              <p>
                <Link href={lead.href} className="continued">Continued on page {pages.get(lead.href)}</Link>
              </p>
            </div>
          </article>
        )}

        {others[0] && (
          <div className="span-3">
            <StoryBlock {...others[0]} page={pages.get(others[0].topic.href)!} ratio="tall" />
          </div>
        )}

        <aside className="span-2 last inside-index">
          <span className="label">Inside today</span>
          <ol>
            {getAllTopics().map((t) => (
              <li key={t.href}>
                <Link href={t.href}><b className="smallcaps" style={{ fontSize: "0.75rem" }}>{sectorName(t.sector)}</b><br />{t.title}</Link>
                <span className="pg">p. {pages.get(t.href)}</span>
              </li>
            ))}
          </ol>
          <p className="editor-note" style={{ marginTop: "1rem" }}>
            Every problem in this paper is printed beside its possible fixes. Some need government.
            Many need only us.
          </p>
        </aside>
      </div>

      <div className="fold" aria-hidden="true" />
      <hr className="rule" />

      {/* BELOW THE FOLD */}
      <div className="front-grid">
        {others[1] && (
          <div className="span-5 first">
            <StoryBlock {...others[1]} page={pages.get(others[1].topic.href)!} ratio="wide" />
          </div>
        )}

        <section className={`span-4 ${others[1] ? "" : "first"}`} aria-labelledby="also-title">
          <span id="also-title" className="label">Also in this edition</span>
          {alsoInside.slice(0, ALSO_INSIDE_MAX).map((t) => (
            <article key={t.href} className="story small" style={{ paddingBottom: "0.6rem", marginBottom: "0.6rem", borderBottom: "1px dotted rgba(28,26,22,.5)" }}>
              <h3><Link href={t.href}>{t.title}</Link></h3>
              <p className="teaser" style={{ margin: 0 }}>
                <span className="dateline">{t.dateline}</span> &middot; {t.teaser}{" "}
                <Link href={t.href} className="continued">Page {pages.get(t.href)}</Link>
              </p>
            </article>
          ))}
          {alsoInside.length > ALSO_INSIDE_MAX && (
            <p className="editor-note" style={{ fontSize: "0.95rem", margin: 0 }}>
              And {alsoInside.length - ALSO_INSIDE_MAX} more stories inside.{" "}
              <Link href="/archive/" className="continued">See the full index</Link>
            </p>
          )}
        </section>

        <aside className="span-3 last">
          <span className="label">From the editor</span>
          <p className="dropcap-p" style={{ fontSize: "0.95rem" }}>
            We started this paper because we were tired of reading only about what is wrong. Nigeria has
            problems, and we will name them plainly. But every story here also asks: what works, who is
            already doing it, and what can you do on your own street this week?
          </p>
          <p style={{ fontSize: "0.95rem" }}>
            <Link href="/about/" className="continued">Read the full note</Link>
          </p>
        </aside>
      </div>

      {others.length > 2 && (
        <>
          {/* Extra sectors go three to a row. A short last row stretches: two share it, one gets it all. */}
          {rowsOfThree(others.slice(2)).map((row, r) => {
            const span = 12 / row.length;
            return (
              <div key={r}>
                <hr className="rule" />
                <div className="front-grid">
                  {row.map((o, i) => (
                    <div key={o.sector.slug} className={`span-${span} ${i === 0 ? "first" : ""} ${i === row.length - 1 ? "last" : ""}`}>
                      <StoryBlock {...o} page={pages.get(o.topic.href)!} size={span === 12 ? "wide" : "small"} ratio="wide" />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </>
      )}

      <hr className="rule-double" />
      <ComingSoon sectors={soon} />
      <Classifieds />
    </main>
  );
}
