#!/usr/bin/env node
/**
 * Fetch photographs for every article and sector that has an `image.query`
 * but no `image.src` yet. Images are saved to /public/images and the
 * photographer credit is written back into the file's frontmatter, so the
 * live site never calls Unsplash or Pexels.
 *
 *   npm run images                  fetch anything missing
 *   npm run images -- --force       re-pick every image
 *   npm run images -- --only=power  only files under content/power
 *
 * To use one particular Unsplash photo, put its id (the last part of the photo's
 * unsplash.com URL) in `image.unsplashId`, remove `src`, and run the script again.
 *
 * Keys come from .env.local: UNSPLASH_ACCESS_KEY (first choice), PEXELS_API_KEY (backup).
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local", quiet: true });

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, "content");
const OUT = path.join(ROOT, "public", "images");
const UTM = "utm_source=nigeria_wiki_solutions&utm_medium=referral";

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const QUIET = args.includes("--quiet-if-no-keys");
const ONLY = args.find((a) => a.startsWith("--only="))?.split("=")[1];

const UNSPLASH = process.env.UNSPLASH_ACCESS_KEY;
const PEXELS = process.env.PEXELS_API_KEY;

if (!UNSPLASH && !PEXELS) {
  const msg = "No UNSPLASH_ACCESS_KEY or PEXELS_API_KEY in .env.local, skipping image fetch.";
  if (QUIET) {
    console.log(`[images] ${msg}`);
    process.exit(0);
  }
  console.error(`[images] ${msg}`);
  process.exit(1);
}

fs.mkdirSync(OUT, { recursive: true });

// Words that suggest the photo is of Nigeria or nearby, so we can prefer it.
const LOCAL = /nigeria|lagos|abuja|kano|ibadan|enugu|ife|osun|oyo|kaduna|benin|port harcourt|aba|calabar|yoruba|igbo|hausa|africa|ghana/i;

const SECTORS_FILE = path.join(CONTENT, "sectors.json");

// Everything that can carry a photo: each story file, and each section in sectors.json.
function items() {
  const stories = fs
    .readdirSync(CONTENT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && (!ONLY || d.name === ONLY))
    .flatMap((d) =>
      fs
        .readdirSync(path.join(CONTENT, d.name))
        .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
        .map((f) => {
          const file = path.join(CONTENT, d.name, f);
          const parsed = matter(fs.readFileSync(file, "utf8"));
          return {
            label: `${d.name}/${f.replace(/\.mdx?$/, "")}`,
            fileName: `${d.name}-${f.replace(/\.mdx?$/, "")}.jpg`,
            get image() { return parsed.data.image; },
            set image(v) { parsed.data.image = v; },
            save: () => fs.writeFileSync(file, matter.stringify(parsed.content, parsed.data, { lineWidth: -1 })),
          };
        }),
    );

  const data = JSON.parse(fs.readFileSync(SECTORS_FILE, "utf8"));
  const sectors = data.sectors
    .filter((s) => s.slug && (!ONLY || s.slug === ONLY))
    .map((s) => ({
      label: `${s.slug}/section`,
      fileName: `${s.slug}-sector.jpg`,
      get image() { return s.image; },
      set image(v) { s.image = v; },
      save: () => fs.writeFileSync(SECTORS_FILE, JSON.stringify(data, null, 2) + "\n"),
    }));

  return [...stories, ...sectors];
}

function queriesFor(q) {
  const base = q.trim();
  const list = [base];
  if (/nigeria/i.test(base)) list.push(base.replace(/nigeria/i, "Africa"));
  else if (!/africa/i.test(base)) list.push(`${base} Africa`);
  list.push(base.replace(/nigeria|africa|lagos/gi, "").trim());
  return [...new Set(list.filter(Boolean))];
}

async function getJson(url, headers) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

const unsplashHeaders = () => ({ Authorization: `Client-ID ${UNSPLASH}`, "Accept-Version": "v1" });

async function searchUnsplash(query) {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=15&orientation=landscape&content_filter=high`;
  const data = await getJson(url, unsplashHeaders());
  return data.results.map(fromUnsplash);
}

// A specific photo chosen by an editor: `image.unsplashId` in the frontmatter.
async function getUnsplashPhoto(id) {
  return fromUnsplash(await getJson(`https://api.unsplash.com/photos/${encodeURIComponent(id)}`, unsplashHeaders()));
}

function fromUnsplash(p) {
  return {
    id: `unsplash-${p.id}`,
    text: [p.description, p.alt_description, p.location?.name, p.location?.country, ...(p.tags ?? []).map((t) => t.title)].join(" "),
    download: `${p.urls.raw}&w=1600&q=78&fm=jpg&fit=max`,
    track: p.links.download_location,
    alt: p.alt_description,
    credit: {
      name: p.user.name,
      url: `${p.user.links.html}?${UTM}`,
      source: "Unsplash",
      sourceUrl: `https://unsplash.com/?${UTM}`,
    },
  };
}

async function searchPexels(query) {
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=15&orientation=landscape`;
  const data = await getJson(url, { Authorization: PEXELS });
  return data.photos.map((p) => ({
    id: `pexels-${p.id}`,
    text: `${p.alt ?? ""} ${p.url}`,
    download: p.src.large2x ?? p.src.large,
    alt: p.alt,
    credit: { name: p.photographer, url: p.photographer_url, source: "Pexels", sourceUrl: p.url },
  }));
}

function pick(candidates, used) {
  const fresh = candidates.filter((c) => !used.has(c.id));
  return fresh.find((c) => LOCAL.test(c.text)) ?? fresh[0];
}

async function findPhoto(query, used) {
  for (const q of queriesFor(query)) {
    for (const [name, search, enabled] of [["Unsplash", searchUnsplash, UNSPLASH], ["Pexels", searchPexels, PEXELS]]) {
      if (!enabled) continue;
      try {
        const choice = pick(await search(q), used);
        if (choice) return choice;
      } catch (err) {
        console.warn(`[images] ${name} search failed for "${q}": ${err.message}`);
      }
    }
  }
  return undefined;
}

async function download(photo, dest) {
  const res = await fetch(photo.download);
  if (!res.ok) throw new Error(`download failed: ${res.status}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  // Unsplash API guidelines ask us to register each download.
  if (photo.track) {
    await fetch(photo.track, { headers: { Authorization: `Client-ID ${UNSPLASH}` } }).catch(() => {});
  }
}

async function main() {
  const all = items();
  const used = new Set(all.map((it) => it.image?.photoId).filter(Boolean));
  let changed = 0;

  for (const it of all) {
    const image = it.image;
    if (!image?.query && !image?.unsplashId) continue;
    if (image.src && !FORCE && fs.existsSync(path.join(ROOT, "public", image.src))) continue;

    const photo = image.unsplashId && UNSPLASH ? await getUnsplashPhoto(image.unsplashId) : await findPhoto(image.query, used);
    if (!photo) {
      console.warn(`[images] nothing found for ${it.label} ("${image.query}")`);
      continue;
    }
    await download(photo, path.join(OUT, it.fileName));
    used.add(photo.id);

    it.image = {
      ...image,
      src: `/images/${it.fileName}`,
      alt: image.alt || photo.alt || "",
      photoId: photo.id,
      credit: photo.credit,
    };
    it.save();
    changed++;
    console.log(`[images] ${it.label}: ${photo.credit.name} / ${photo.credit.source}`);
  }

  console.log(`[images] done, ${changed} image${changed === 1 ? "" : "s"} updated.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
