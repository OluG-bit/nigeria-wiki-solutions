export default function WhatYouCanDo({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <section id="what-you-can-do" className="coupon" aria-labelledby="wycd-title">
      <span className="cut">Cut out and keep</span>
      <h2 id="wycd-title">What You Can Do</h2>
      <ol>
        {items.map((a, i) => (
          <li key={i} dangerouslySetInnerHTML={{ __html: a }} />
        ))}
      </ol>
    </section>
  );
}
