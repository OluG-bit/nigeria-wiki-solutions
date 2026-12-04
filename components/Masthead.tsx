import Link from "next/link";
import { site } from "@/site.config";
import { getSectors, getAllTopics, readJson } from "@/lib/content";
import { longDate, dayOfYear } from "@/lib/dates";
import SectorNav from "./SectorNav";
import { titleCase } from "@/lib/text";


type Quote = { text: string; by: string };

export default function Masthead() {
  const today = new Date();
  const sectors = getSectors();
  const { quotes } = readJson<{ quotes: Quote[] }>("quotes.json");
  const quote = quotes[dayOfYear(today) % quotes.length];
  const live = sectors.filter((s) => s.status === "live").length;
  const stories = getAllTopics().length;

  return (
    <header className="masthead">
      <hr className="rule" />
      <div className="masthead-strip">
        <span>{site.volume} &middot; No. {site.issue}</span>
        <span className="hide-sm">{site.homeCity}, Nigeria</span>
        <span>{longDate(today)}</span>
        <span className="hide-sm">{site.price}</span>
      </div>
      <hr className="rule-thick-thin" />

      <div className="masthead-main">
        <aside className="ear">
          <div className="label">Quote of the day</div>
          <blockquote>&ldquo;{quote.text}&rdquo;</blockquote>
          <cite>{quote.by}</cite>
        </aside>

        <h1 className="nameplate">
          <Link href="/" aria-label={site.name}>{titleCase(site.name)}</Link>
        </h1>

        <aside className="ear">
          <div className="label">In this edition</div>
          <p style={{ margin: 0 }}>
            {live} sections open, {stories} stories
            {sectors.length > live ? `, ${sectors.length - live} more on the way` : ""}.
            Every problem printed here comes with its solutions.
          </p>
        </aside>
      </div>

      <hr className="rule-double" />
      <p className="tagline" style={{ margin: 0 }}>{site.tagline}</p>
      <hr className="rule" />
      {/* On phones the side boxes are hidden, so the quote sits under the tagline instead. */}
      <p className="mobile-quote">
        &ldquo;{quote.text}&rdquo; <cite>{quote.by}</cite>
      </p>
      <SectorNav sectors={sectors} />
      <hr className="rule-heavy" />
    </header>
  );
}
