# NIGERIA WIKI SOLUTIONS

The online edition of a Nigerian solutions newspaper. Every story names a problem in Nigeria and
sets out practical solutions, plus what an ordinary reader can do about it.

Built with Next.js (App Router, TypeScript), exported as a static site and hosted on Firebase.
Articles are Markdown files, so new stories need no code changes.

## Setup

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local     # then fill in the keys you have
npm run dev                    # http://localhost:3000
```

The site runs without any keys. Without photo keys you will see "Photograph to come" boxes.
Without Firebase keys the newsletter form politely says sign-up is not switched on yet.

| Command            | What it does                                                    |
| ------------------ | --------------------------------------------------------------- |
| `npm run dev`      | Local development server                                        |
| `npm run images`   | Fetch any missing photos from Unsplash or Pexels                |
| `npm run build`    | Fetch missing photos (if keys are set), then export to `out/`   |
| `npm run start`    | Serve the exported `out/` folder locally                        |
| `npm run lint`     | Type-check the project                                          |
| `npm run deploy`   | Build and deploy to Firebase Hosting                            |

## Project layout

```
site.config.ts          Paper name, tagline, issue number, home city, lead story
content/
  quotes.json           Quote of the day (rotates daily)
  classifieds.json      Classifieds strip on the front page
  <sector>/_sector.md   One folder per sector, with its settings
  <sector>/<topic>.md   One file per problem topic
app/                    Pages (front, sector, topic, about, archive, search)
components/             Small presentational pieces
lib/                    Content loading, Markdown, Firebase, dates
scripts/fetch-images.mjs  Build-time photo downloader
public/images/          Downloaded photos (committed, served statically)
```

### Changing the paper's name

Edit `name` in `site.config.ts`. The nameplate, folio, footer and page titles all read it.
`leadStory` in the same file picks the story that leads the front page (as `sector/topic`).
Raise `issue` with each new edition.

## Adding a sector

Create a folder in `content/` with a `_sector.md` file:

```markdown
---
name: Health
order: 4              # position in the nav and on the front page
status: live          # "live" or "soon" (soon shows a Coming Soon stamp)
kicker: Clinics & Care
teaser: One line shown on the front page.
intro: A short paragraph shown at the top of the sector page.
image:
  query: Nigeria hospital clinic      # what to search for on Unsplash/Pexels
  alt: A small health clinic building
---
```

To launch one of the "coming soon" sectors, change `status: soon` to `status: live` and add
topic files. The URL is the folder name, e.g. `/health/`.

Watch out for colons in YAML. A value such as `teaser: Roads: how we move` breaks the file.
Use a full stop instead, or wrap the value in quotes.

## Adding a topic

Add a Markdown file to the sector folder. The file name becomes the URL:
`content/power/tariffs.md` is published at `/power/tariffs/`.

```markdown
---
title: Short, Punchy Headline
deck: One or two sentences under the headline.
teaser: One line for the front page and search.
dateline: KADUNA
date: 2026-12-11
byline: By the Editorial Desk
featured: true        # optional, puts this topic first in its sector and on the front page
pullQuote: A line worth printing large.
image:
  query: Kaduna market
  alt: Describe the picture for screen readers
solutions:
  - title: Name the fix
    body: Explain it in plain English. Mark figures you are unsure of with [verify].
actions:
  - Something a reader can do this week.
sources:
  - title: Name of the report or body
    url: https://example.org      # optional
---

The problem, explained. Use ### for sub-heads. The first paragraph gets a drop cap.
```

Aim for 3 to 6 topics per sector and 3 to 5 solutions per topic. Write plainly and warmly, the
way you would explain it to a neighbour. No em-dashes.

**Figures:** anything written as `[verify]` shows up as a small red marker on the page so it is
never missed. Remove the marker once the number has been checked against its source.

## Photos and credits

Photos come from Unsplash first and Pexels as a backup, and are downloaded at build time so the
live site never depends on either API.

1. Get a free key from <https://unsplash.com/developers> and/or <https://www.pexels.com/api/>.
2. Put them in `.env.local` as `UNSPLASH_ACCESS_KEY` and `PEXELS_API_KEY`.
3. Give each sector or topic an `image.query` (and an `alt`), then run `npm run images`.

The script searches with your query, then an "Africa" version of it, then a plain version. It
prefers photos whose descriptions mention Nigeria or African places, and it never uses the same
photo twice. It then:

- saves the file to `public/images/<sector>-<topic>.jpg`
- writes `src`, `photoId` and `credit` (photographer name and links) into the file's frontmatter
- tells Unsplash about the download, as their API guidelines require

The credit is printed under every picture. To change a photo, delete its `src` line (or run
`npm run images -- --force` to re-pick all of them, or `-- --only=power` for one sector).
Note that the script rewrites the frontmatter, so long lines may be reformatted.

To use one particular Unsplash photo, copy the id from the end of its unsplash.com address
(for example `LrD1rwpKjuc`), add it to the frontmatter as `unsplashId: LrD1rwpKjuc` under
`image:`, delete the `src` line and run `npm run images`. The credit is filled in for you.

After any new photo, look at it and make sure `alt` describes what is actually in the picture.

To use your own photograph instead, put it in `public/images/` and set the fields by hand:

```yaml
image:
  src: /images/my-photo.jpg
  alt: What the picture shows
  credit:
    name: Photographer Name
    url: https://their-site.example
    source: Own photo
    sourceUrl: https://their-site.example
```

## Newsletter (Firestore)

1. Create a Firebase project and add a **Web app** (Project settings > General).
2. Enable **Cloud Firestore**.
3. Copy the web config values into `.env.local` (`NEXT_PUBLIC_FIREBASE_*`).
4. Deploy the security rules: `firebase deploy --only firestore:rules`.

Sign-ups are stored in the `subscribers` collection, using the email address as the document id.
The rules in `firestore.rules` let visitors add an address but never read, change or delete the
list. Export subscribers from the Firebase console or with the Admin SDK.

The `NEXT_PUBLIC_` values are built into the page. That is normal for Firebase web apps. The
security rules, not the key, protect the data.

## Deploying to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
cp .firebaserc.example .firebaserc     # put your project id in it
npm run build                          # writes the static site to out/
firebase deploy                        # hosting + firestore rules
```

`firebase.json` serves the `out/` folder with clean URLs and long caching for images.
The masthead date and quote of the day are fixed when the site is built, so rebuild and deploy
for each new edition.
