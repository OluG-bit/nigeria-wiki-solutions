import type { Source } from "@/lib/content";

export default function Sources({ items }: { items: Source[] }) {
  if (!items.length) return null;
  return (
    <section id="sources" className="sources" aria-labelledby="sources-title">
      <span id="sources-title" className="label">Sources</span>
      <ol>
        {items.map((s, i) => (
          <li key={i}>
            {s.url ? <a href={s.url} rel="noopener" target="_blank">{s.title}</a> : s.title}
          </li>
        ))}
      </ol>
    </section>
  );
}
