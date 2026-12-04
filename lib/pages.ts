import { getAllTopics } from "./content";

// Give every story a printed page number, the way a paper would.
// The front page is page 1; stories follow in section order.
export function pageNumbers() {
  const map = new Map<string, number>();
  getAllTopics().forEach((t, i) => map.set(t.href, i + 2));
  return map;
}
