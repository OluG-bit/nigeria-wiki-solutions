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

## Editing from /admin (no code)

Go to `https://nigeria-wiki-solutions.web.app/admin/` and choose **Sign In Using Access Token**.
The side panel lists:

- **Paper settings**: name, tagline, issue number, lead story, quote of the day, classifieds
- **Sections**: add a section, rename one, or switch it between Coming soon and Live
- **Power stories, Education stories, ...**: one list per section; add, edit or delete stories

Press **Save** and the change is committed to GitHub. The `Publish the paper` workflow
(`.github/workflows/publish.yml`) then fetches any new Unsplash photos, builds the site and
deploys it. It is live about two minutes later. A new section gets its own stories menu after
that first publish.

**Access token:** on GitHub go to Settings > Developer settings > Personal access tokens >
Fine-grained tokens > Generate new token. Give it access to this repository only, with
**Contents: Read and write**. Paste it into the admin sign-in. Treat it like a password.

**On this computer:** run `npm run dev`, open `http://localhost:3000/admin/` in Chrome or Edge,
and choose **Work with Local Repository** to edit the files directly. Then commit and push.

**GitHub secrets the workflow needs** (repository Settings > Secrets and variables > Actions):
`FIREBASE_SERVICE_ACCOUNT_NIGERIA_WIKI_SOLUTIONS` (created by `npx firebase init hosting:github`)
and `UNSPLASH_ACCESS_KEY` (so new stories get photos). The Firebase web settings are public and
live in `.env.production`, so they need no secret.

## Project layout

```
content/settings.json   Paper name, tagline, issue number, home city, lead story
content/sectors.json    The sections, their order, status (live or soon) and photos
content/
  quotes.json           Quote of the day (rotates daily)
  classifieds.json      Classifieds strip on the front page
  <sector>/              One folder of stories per section
  <sector>/<topic>.md   One file per problem topic
app/                    Pages (front, sector, topic, about, archive, search)
components/             Small presentational pieces
lib/                    Content loading, Markdown, Firebase, dates
scripts/fetch-images.mjs  Build-time photo downloader
public/images/          Downloaded photos (committed, served statically)
```

### Changing the paper's name

Easiest from **/admin > Paper settings**. By hand, edit `content/settings.json`: `name` feeds
the nameplate, folio, footer and page titles, `leadStory` picks the story that leads the front
page (as `section/story`), and `issue` should go up by one with each new edition.

## Adding a section

Easiest from **/admin > Sections**. By hand, add an entry to `content/sectors.json`:

```json
{
  "slug": "health",
  "name": "Health",
  "order": 4,
  "status": "live",
  "kicker": "Clinics & Care",
  "teaser": "One line shown on the front page.",
  "intro": "A short paragraph shown at the top of the section page.",
  "image": { "query": "Nigeria hospital clinic", "alt": "A small health clinic building" }
}
```

`order` is the position in the menu and on the front page. `status` is `live`, or `soon` for a
Coming Soon stamp. Stories go in `content/<slug>/` and the address is `/<slug>/`.
To launch a Coming Soon section, set its status to `live` and add stories.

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
