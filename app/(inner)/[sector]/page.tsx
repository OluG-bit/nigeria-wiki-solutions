import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSectors, getSector, getTopics } from "@/lib/content";
import { pageNumbers } from "@/lib/pages";
import Figure from "@/components/Figure";

type Params = { params: Promise<{ sector: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getSectors().map((s) => ({ sector: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const s = getSector((await params).sector);
  return { title: s?.name, description: s?.teaser };
}

export default async function SectorPage({ params }: Params) {
  const { sector: slug } = await params;
  const sector = getSector(slug);
  if (!sector) notFound();
  const topics = getTopics(slug);
  const pages = pageNumbers();
  const letter = String.fromCharCode(64 + sector.order);

  return (
    <main id="main">
      <header className="section-head">
        <div className="section-letter">Section {letter}</div>
        <h1>{sector.name}</h1>
        <div className="kicker">{sector.kicker}</div>
        <p className="section-intro dropcap-p" style={{ textAlign: "left" }}>{sector.intro}</p>
      </header>
      <hr className="rule-thick-thin" />

      {sector.status === "soon" || topics.length === 0 ? (
        <div className="empty-section">
          <span className="stamp">Coming soon</span>
          <h2>Reporters in the field</h2>
          <p>{sector.teaser}</p>
          <p>
            Have a story or a solution from your community? Write to the desk and it may appear in this
            section. Meanwhile, read today&rsquo;s <Link href="/">front page</Link>.
          </p>
        </div>
      ) : (
        <div className="topic-list">
          {topics.map((t, i) => (
            <article key={t.href} className={i === 0 ? "featured" : undefined}>
              {i === 0 && <Figure image={t.image} ratio="classic" />}
              <div>
                <span className="pg-label">Page {pages.get(t.href)} &middot; {t.dateline}</span>
                <h2><Link href={t.href}>{t.title}</Link></h2>
                <p className="deck">{t.deck}</p>
                {i !== 0 && <Figure image={t.image} ratio="wide" />}
                <p>{t.teaser}</p>
                <Link href={t.href} className="continued">Read the problem and its solutions</Link>
              </div>
            </article>
          ))}
          <aside className="section-aside">
            <span className="label">How to read this section</span>
            <p>
              Each story in {sector.name} sets out the problem, then numbered solutions, then a short list
              of things you can do yourself. Our sources are printed at the foot of every story.
            </p>
            <p className="pull" style={{ fontSize: "1.15rem" }}>Name the problem. Print the fix. Start on your own street.</p>
            <p style={{ fontSize: "0.9rem" }}>
              Know a solution that is working in your town? The desk wants to hear it. Browse every topic
              in the <Link href="/archive/">archive</Link>.
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
