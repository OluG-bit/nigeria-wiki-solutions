import { remark } from "remark";
import html from "remark-html";

// Figures the editors still need to check are written as [verify] in the copy.
// While working locally (npm run dev) they show as a small red marker so they are never missed.
// In the published build they are hidden from readers, unless SHOW_VERIFY=1 is set.
const showVerify = process.env.NODE_ENV !== "production" || process.env.SHOW_VERIFY === "1";

function markVerify(out: string) {
  if (!showVerify) return out.replace(/\s?\[verify\]/g, "");
  return out.replace(/\[verify\]/g, '<span class="verify" title="Figure awaiting verification">[verify]</span>');
}

export async function markdownToHtml(md: string) {
  const file = await remark().use(html).process(md);
  return markVerify(String(file));
}

export async function inlineMarkdown(md: string) {
  const out = await markdownToHtml(md);
  return out.replace(/^<p>/, "").replace(/<\/p>\s*$/, "");
}
