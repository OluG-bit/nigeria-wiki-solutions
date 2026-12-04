import { readJson } from "@/lib/content";
import NewsletterForm from "./NewsletterForm";

type Ad = { head: string; body: string };

export default function Classifieds() {
  const { ads } = readJson<{ ads: Ad[] }>("classifieds.json");
  return (
    <section className="classifieds" aria-labelledby="classifieds-title">
      <hr className="rule-heavy" />
      <h2 id="classifieds-title" className="classifieds-title">CLASSIFIEDS</h2>
      <hr className="rule" />
      <div className="classifieds-grid">
        {ads.map((ad, i) => (
          <p key={i} className="classified">
            <b>{ad.head}.</b> {ad.body}
          </p>
        ))}
        <div className="notice">
          <NewsletterForm compact />
        </div>
      </div>
      <hr className="rule" />
    </section>
  );
}
