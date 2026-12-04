import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { markdownToHtml, inlineMarkdown } from "./markdown";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type Credit = {
  name: string;
  url: string;
  source: "Unsplash" | "Pexels" | string;
  sourceUrl: string;
};

export type ImageInfo = {
  query?: string;
  src?: string;
  alt: string;
  credit?: Credit;
};

export type Sector = {
  slug: string;
  name: string;
  order: number;
  status: "live" | "soon";
  kicker: string;
  intro: string;
  teaser: string;
  image?: ImageInfo;
};

export type Solution = { title: string; body: string };
export type Source = { title: string; url?: string };

export type TopicMeta = {
  sector: string;
  slug: string;
  href: string;
  title: string;
  deck: string;
  teaser: string;
  dateline: string;
  date: string;
  byline: string;
  featured: boolean;
  image?: ImageInfo;
};

export type Topic = TopicMeta & {
  bodyHtml: string;
  pullQuote?: string;
  solutions: Solution[];
  actions: string[];
  sources: Source[];
};

function readFile(file: string) {
  return matter(fs.readFileSync(file, "utf8"));
}

// Sections are listed in content/sectors.json; each one's stories live in content/<slug>/.
export function getSectors(): Sector[] {
  const { sectors } = readJson<{ sectors: Record<string, any>[] }>("sectors.json");
  return sectors
    .filter((data) => data.slug && data.name)
    .map((data) => {
      const slug = String(data.slug).trim().toLowerCase();
      return {
        slug,
        name: data.name ?? slug,
        order: data.order ?? 99,
        status: data.status === "live" ? "live" : "soon",
        kicker: data.kicker ?? "",
        intro: data.intro ?? "",
        teaser: data.teaser ?? "",
        image: data.image,
      } satisfies Sector;
    })
    .sort((a, b) => a.order - b.order);
}

export function getSector(slug: string) {
  return getSectors().find((s) => s.slug === slug);
}

function topicFiles(sector: string) {
  const dir = path.join(CONTENT_DIR, sector);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => path.join(dir, f));
}

function toMeta(sector: string, file: string, data: Record<string, any>): TopicMeta {
  const slug = path.basename(file).replace(/\.mdx?$/, "");
  return {
    sector,
    slug,
    href: `/${sector}/${slug}/`,
    title: data.title,
    deck: data.deck ?? "",
    teaser: data.teaser ?? "",
    dateline: data.dateline ?? "",
    date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? "").slice(0, 10),
    byline: data.byline ?? "By the Editorial Desk",
    featured: Boolean(data.featured),
    image: data.image,
  };
}

export function getTopics(sector: string): TopicMeta[] {
  return topicFiles(sector)
    .map((file) => toMeta(sector, file, readFile(file).data))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title));
}

export function getAllTopics(): TopicMeta[] {
  return getSectors().flatMap((s) => getTopics(s.slug));
}

export async function getTopic(sector: string, slug: string): Promise<Topic | undefined> {
  const file = topicFiles(sector).find((f) => path.basename(f).replace(/\.mdx?$/, "") === slug);
  if (!file) return undefined;
  const { data, content } = readFile(file);
  return {
    ...toMeta(sector, file, data),
    bodyHtml: await markdownToHtml(content),
    pullQuote: data.pullQuote,
    solutions: await Promise.all(
      (data.solutions ?? []).map(async (s: Solution) => ({ title: s.title, body: await inlineMarkdown(s.body) })),
    ),
    actions: await Promise.all((data.actions ?? []).map((a: string) => inlineMarkdown(a))),
    sources: data.sources ?? [],
  };
}

export function readJson<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, name), "utf8"));
}
