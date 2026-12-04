import type { Solution } from "@/lib/content";

export default function Solutions({ items }: { items: Solution[] }) {
  if (!items.length) return null;
  return (
    <section id="solutions" className="solutions" aria-labelledby="solutions-title">
      <hr className="rule-heavy" />
      <div className="solutions-banner">
        <h2 id="solutions-title">Solutions</h2>
        <p>What can be done, and where it is already working.</p>
      </div>
      <hr className="rule" />
      <ol className="solution-list">
        {items.map((s, i) => (
          <li key={i}>
            <span className="num" aria-hidden="true">{i + 1}</span>
            <div>
              <h3>{s.title}</h3>
              <p dangerouslySetInnerHTML={{ __html: s.body }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
