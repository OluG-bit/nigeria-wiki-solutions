import Link from "next/link";
import type { Sector, TopicMeta } from "@/lib/content";
import Figure from "./Figure";

type Props = {
  sector: Sector;
  topic: TopicMeta;
  page: number;
  size?: "normal" | "small" | "wide";
  ratio?: "wide" | "classic" | "tall";
  imageFirst?: boolean;
};

// One sector's headline block on the front page.
export default function StoryBlock({ sector, topic, page, size = "normal", ratio = "classic", imageFirst = true }: Props) {
  const figure = <Figure image={topic.image} ratio={ratio} />;
  return (
    <article className={`story ${size}`}>
      <Link href={`/${sector.slug}/`} className="label" style={{ textDecoration: "none" }}>
        {sector.name}
      </Link>
      {imageFirst && figure}
      <h3>
        <Link href={topic.href}>{topic.title}</Link>
      </h3>
      <p className="teaser">
        <span className="dateline">{topic.dateline}</span> &middot; {topic.teaser}{" "}
        <Link href={topic.href} className="continued">Continued on page {page}</Link>
      </p>
      {!imageFirst && figure}
    </article>
  );
}
