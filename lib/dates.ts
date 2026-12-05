const MONTHS_SHORT = ["Jan", "Feb", "March", "April", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"];

// Newspaper style dates: "Friday, December 4, 2026" and "Dec 4".
export function longDate(d: Date) {
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
}

export function shortDate(iso: string) {
  if (!iso) return "";
  const [, m, d] = iso.split("-").map(Number);
  return `${MONTHS_SHORT[m - 1]} ${d}`;
}

// Day of the year in Lagos time (UTC+1, no daylight saving), so the quote of the day
// changes at the same midnight as the masthead date.
export function dayOfYear(d: Date) {
  const lagos = new Date(d.getTime() + 60 * 60 * 1000);
  const start = Date.UTC(lagos.getUTCFullYear(), 0, 0);
  return Math.floor((lagos.getTime() - start) / 86_400_000);
}
