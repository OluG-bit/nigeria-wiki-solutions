import Link from "next/link";
import { site } from "@/site.config";
import { getSectors } from "@/lib/content";
import { longDate } from "@/lib/dates";
import SectorNav from "./SectorNav";
import { titleCase } from "@/lib/text";

// Compact running head used on inside pages, like the top of page 2 onwards.
export default function Folio() {
  return (
    <header className="folio">
      <div className="folio-top">
        <Link href="/" className="folio-name" aria-label={site.name}>{titleCase(site.name)}</Link>
        <span className="folio-meta">
          {longDate(new Date())} &middot; No. {site.issue}
        </span>
      </div>
      <hr className="rule-thick-thin" />
      <SectorNav sectors={getSectors()} />
      <hr className="rule" />
    </header>
  );
}
