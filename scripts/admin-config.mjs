#!/usr/bin/env node
/**
 * Writes public/admin/config.yml for the /admin editor (Sveltia CMS).
 * It runs before every build, so a section added in the admin gets its own
 * "stories" menu on the side after the next publish.
 *
 * The GitHub repository comes from content/settings.json ("repo": "owner/name").
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const settings = JSON.parse(fs.readFileSync(path.join(ROOT, "content/settings.json"), "utf8"));
const { sectors } = JSON.parse(fs.readFileSync(path.join(ROOT, "content/sectors.json"), "utf8"));

const q = (s) => JSON.stringify(String(s)); // safe YAML string

const imageFields = (photoHint) => `
      - label: Photo
        name: image
        widget: object
        collapsed: false
        required: false
        hint: ${q(photoHint)}
        fields:
          - { label: "Search words for a free photo", name: query, widget: string, required: false, hint: "e.g. Kano market traders. Leave the upload empty and the site finds a matching Unsplash photo when it publishes." }
          - { label: "Or upload your own photo", name: src, widget: image, required: false, hint: "Uploading a photo here replaces the automatic one. To get a new automatic photo, clear this field." }
          - { label: "Describe the photo (for blind readers)", name: alt, widget: string, required: false, hint: "What is in the picture, in a few plain words." }
          - { label: "Specific Unsplash photo id (optional)", name: unsplashId, widget: string, required: false, hint: "The last part of an unsplash.com photo address. Clear the upload field when you set this." }
          - label: Photo credit
            name: credit
            widget: object
            collapsed: true
            required: false
            hint: "Filled in automatically for Unsplash photos. For your own photo, put the photographer's name."
            fields:
              - { label: Photographer, name: name, widget: string, required: false }
              - { label: Photographer link, name: url, widget: string, required: false }
              - { label: Source, name: source, widget: string, required: false, default: "Own photo" }
              - { label: Source link, name: sourceUrl, widget: string, required: false }
          - { label: Photo id, name: photoId, widget: hidden, required: false }`;

const storyCollection = (s) => `
  - name: ${q(`stories-${s.slug}`)}
    label: ${q(`${s.name} stories`)}
    label_singular: ${q(`${s.name} story`)}
    description: ${q(`Problem topics in the ${s.name} section. Each story: the problem, numbered solutions, what readers can do, and sources.`)}
    folder: ${q(`content/${s.slug}`)}
    extension: md
    format: frontmatter
    create: true
    delete: true
    slug: "{{slug}}"
    summary: "{{title}}"
    sortable_fields: [title, date]
    preview_path: ${q(`${s.slug}/{{slug}}/`)}
    fields:
      - { label: Headline, name: title, widget: string, hint: "Short and punchy. No em-dashes." }
      - { label: Deck (sentence under the headline), name: deck, widget: text }
      - { label: Teaser (one line for the front page and search), name: teaser, widget: string }
      - { label: Dateline town, name: dateline, widget: string, hint: "In capitals, e.g. KANO" }
      - { label: Date, name: date, widget: datetime, time_format: false, date_format: "YYYY-MM-DD", format: "YYYY-MM-DD" }
      - { label: Byline, name: byline, widget: string, default: "By the Editorial Desk" }
      - { label: "Lead story of this section", name: featured, widget: boolean, default: false, required: false, hint: "Turn on for ONE story per section. It goes first and represents the section on the front page." }
      - { label: Pull quote, name: pullQuote, widget: string, required: false, hint: "One striking line, printed large." }${imageFields("Every story needs a picture. Type search words, or upload your own.")}
      - label: "The problem"
        name: body
        widget: markdown
        hint: "Explain the problem in plain English. Use Heading 3 for sub-heads. Type [verify] after any figure you have not checked yet: it shows on your computer but is hidden from readers."
      - label: Solutions
        name: solutions
        widget: list
        summary: "{{fields.title}}"
        min: 1
        hint: "3 to 5 numbered solutions. What works, where it already works, who must act."
        fields:
          - { label: Solution title, name: title, widget: string }
          - { label: Explanation, name: body, widget: text }
      - label: What you can do
        name: actions
        widget: list
        field: { label: Action, name: action, widget: text }
        hint: "Things an ordinary reader can do this week."
      - label: Sources
        name: sources
        widget: list
        summary: "{{fields.title}}"
        required: false
        fields:
          - { label: Source name, name: title, widget: string }
          - { label: Link, name: url, widget: string, required: false }`;

const config = `# Generated by scripts/admin-config.mjs. Edit that script, not this file.
backend:
  name: github
  repo: ${q(settings.repo || "OWNER/REPO")}
  branch: main
  commit_messages:
    create: "Add {{collection}}: {{slug}}"
    update: "Edit {{collection}}: {{slug}}"
    delete: "Remove {{collection}}: {{slug}}"
    uploadMedia: "Upload photo {{path}}"
    deleteMedia: "Remove photo {{path}}"

site_url: ${q(settings.url)}
display_url: ${q(settings.url)}
media_folder: public/images
public_folder: /images

# Story web addresses are made from the headline, kept short.
slug:
  encoding: ascii
  clean_accents: true
  maxlength: 40

collections:
  - name: paper
    label: "Paper settings"
    description: "Name, issue number, lead story, quote of the day and classifieds."
    files:
      - name: settings
        label: "Name & issue"
        file: content/settings.json
        format: json
        fields:
          - { label: Paper name, name: name, widget: string }
          - { label: Short name, name: shortName, widget: string }
          - { label: Tagline, name: tagline, widget: string }
          - { label: Motto, name: motto, widget: string }
          - { label: Volume, name: volume, widget: string }
          - { label: Issue number, name: issue, widget: number, value_type: int, hint: "Raise this by one for each new edition." }
          - { label: Price line, name: price, widget: string }
          - { label: Home town, name: homeCity, widget: string }
          - { label: Lead story on the front page, name: leadStory, widget: string, hint: "section/story, e.g. power/generation or health/maternal-health" }
          - { label: Website address, name: url, widget: string }
          - { label: GitHub repository, name: repo, widget: string, hint: "owner/name. Only change this if the repository moves." }
      - name: quotes
        label: "Quote of the day"
        file: content/quotes.json
        format: json
        fields:
          - label: Quotes
            name: quotes
            widget: list
            summary: "{{fields.text}}"
            hint: "One is shown each day, in turn."
            fields:
              - { label: Quote, name: text, widget: text }
              - { label: Who said it, name: by, widget: string }
      - name: classifieds
        label: "Classifieds"
        file: content/classifieds.json
        format: json
        fields:
          - label: Ads
            name: ads
            widget: list
            summary: "{{fields.head}}: {{fields.body}}"
            fields:
              - { label: Heading, name: head, widget: string, hint: "e.g. WANTED, FOR SALE, NOTICE" }
              - { label: Text, name: body, widget: text }

  - name: sections
    label: "Sections"
    description: "The paper's sections. Add a section here, publish, and it gets its own stories menu."
    files:
      - name: sectors
        label: "All sections"
        file: content/sectors.json
        format: json
        fields:
          - label: Sections
            name: sectors
            widget: list
            summary: "{{fields.name}} ({{fields.status}})"
            fields:
              - { label: Name, name: name, widget: string }
              - { label: Web address, name: slug, widget: string, pattern: ["^[a-z0-9-]+$", "Lowercase letters, numbers and dashes only, e.g. health"], hint: "Becomes /health/ etc. Do not change it for a live section." }
              - { label: Position, name: order, widget: number, value_type: int }
              - { label: Status, name: status, widget: select, options: [{ label: "Live", value: live }, { label: "Coming soon", value: soon }], default: soon }
              - { label: Kicker, name: kicker, widget: string, hint: "Small label, e.g. Clinics & Care" }
              - { label: Teaser, name: teaser, widget: string }
              - { label: Introduction, name: intro, widget: text }${imageFields("Shown on the front page while the section is coming soon.").replace(/\n      /g, "\n              ")}
${sectors.filter((s) => s.slug).map(storyCollection).join("\n")}
`;

const outDir = path.join(ROOT, "public/admin");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "config.yml"), config);
console.log(`[admin] config written with ${sectors.length} sections.`);
