import Link from "next/link";
import type { Sector } from "@/lib/content";

export default function SectorNav({ sectors }: { sectors: Sector[] }) {
  return (
    <nav className="sector-nav" aria-label="Sections">
      <Link href="/">Front page</Link>
      {sectors.map((s) => (
        <Link key={s.slug} href={`/${s.slug}/`} className={s.status === "soon" ? "soon" : undefined}>
          {s.name}
        </Link>
      ))}
      <Link href="/archive/">Archive</Link>
      <Link href="/search/">Search</Link>
    </nav>
  );
}
