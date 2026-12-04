import Link from "next/link";
import type { Sector } from "@/lib/content";
import Figure from "./Figure";

export default function ComingSoon({ sectors }: { sectors: Sector[] }) {
  if (!sectors.length) return null;
  return (
    <section aria-labelledby="coming-title">
      <div className="coming-head">
        <span id="coming-title" className="label">In coming editions</span>
      </div>
      <div className="coming">
        {sectors.map((s) => (
          <article key={s.slug}>
            <Figure image={s.image} ratio="wide" />
            <h3>
              <Link href={`/${s.slug}/`}>{s.name}</Link>
            </h3>
            <span className="stamp">Coming soon</span>
            <p>{s.teaser}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
