# Build prompt: Nigerian solutions newspaper (online edition)

Paste everything below into Claude Code, run from an empty project folder.

---

Build the online edition of a Nigerian solutions-journalism newspaper. Unlike normal news, every story presents a problem in Nigeria AND practical solutions or possible solutions, with the idea that change begins with each reader, not only government.

## Stack
- Next.js (App Router) + TypeScript, statically exported
- Content in Markdown/MDX files under `/content`, so new articles are added without touching code
- Deploy target: Firebase Hosting (include `firebase.json` and deploy steps in README)
- Newsletter signup form that saves emails to Firestore (config via `.env.local`, include `.env.example`)

## Look and feel
- Old-school broadsheet: aged paper texture (CSS/SVG noise, no heavy image files), off-white/sepia background, black ink text, thin column rules, double-line borders
- Masthead with paper name, issue number, date, and a tagline line: "Problems. Solutions. Nigeria."
- Fonts from Google Fonts: a blackletter or old-style serif for the masthead (e.g. UnifrakturMaguntia or Playfair Display), a classic serif for body (e.g. Libre Baskerville or Old Standard TT)
- Multi-column layout on desktop, single column on mobile, no horizontal scroll
- Images styled as old newsprint: grayscale, slight contrast boost, optional halftone overlay via CSS
- Paper name: `NIGERIA WIKI SOLUTIONS`, defined once in a config file so it can be changed later

## It must feel human, not AI-made
This site must not look like a generic AI-generated template. A reader should feel a real editor laid out this page by hand.
- No purple/blue gradients, no glassmorphism, no rounded cards with soft shadows, no emoji icons, no generic hero section with a big button
- Real newspaper conventions: dateline ("ILE-IFE, Dec 4"), bylines ("By the Editorial Desk"), section labels in small caps, drop caps on lead stories, pull quotes, column rules, "Continued on page 2" style links, a weather or "quote of the day" box, a small classifieds-style strip
- Uneven, editorial layout: one dominant lead story, varied column widths and headline sizes, not a uniform grid of equal boxes
- Slightly imperfect print feel: subtle ink bleed on headlines, faint fold line across the front page, paper grain
- Copy written like a Nigerian journalist: warm, direct, local references and places, short punchy headlines, no buzzwords or phrases like "In today's fast-paced world", "unlock", "empower", "seamless", "delve"
- Restrained motion only: a gentle page-turn or fade when opening a sector, nothing flashy

## Structure (sections inside sections)
1. **Front page**: the full cover of the paper, covering every sector at a glance. One headline block per sector, each with the sector name, a lead headline, a one-line teaser and an image. The biggest story of the issue leads above the fold. It should be something people enjoy just looking at.
2. **Sector page** (e.g. `/power`): list of problem topics in that sector, kept moderate (3 to 6 topics).
3. **Topic page** (e.g. `/power/generation`): the problem explained, then a clearly separated "Solutions" section with numbered solutions, then "What you can do" for ordinary readers, then sources.

Launch sectors with real starter content: **Power**, **Education**, **Jobs**. Show these other sectors on the front page as "Coming soon": Health, Security, Agriculture, Transport, Technology. Write 2 topics per launch sector as sample content: factual, Nigerian context, plain English, each with 3 to 5 solutions. Mark any figures you are unsure of with `[verify]`.

## Images
- Use free stock photos from Unsplash (and Pexels as backup) via their APIs. Keys go in `.env.local`.
- Prefer Nigerian or African subjects that match each story.
- Download chosen images at build time into `/public/images` so the live site does not depend on the API.
- Show photographer credit under every image as the licence requires, and store credits in each article's frontmatter.

## Pages also needed
- About page explaining the solutions approach
- Archive page listing all topics by sector
- Simple search over article titles and teasers

## Deliverables
- Working project, `npm run dev` runs it locally
- README: setup, adding a new sector or topic, adding images with credits, deploying to Firebase
- Keep components small and readable. No em-dashes in any written copy.
