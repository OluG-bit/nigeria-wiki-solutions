// Blackletter is unreadable in capitals, so nameplates are set in title case.
export const titleCase = (s: string) => s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, sp, c) => sp + c.toUpperCase());
