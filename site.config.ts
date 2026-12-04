// The paper's identity lives in content/settings.json, so it can be changed from /admin.
import settings from "./content/settings.json";

export type SiteSettings = {
  name: string;
  shortName: string;
  tagline: string;
  motto: string;
  volume: string;
  issue: number;
  price: string;
  homeCity: string;
  leadStory: string; // "sector/topic"
  url: string;
};

export const site: SiteSettings = settings;
