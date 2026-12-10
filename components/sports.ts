// Shared words and links for the three sport pages, used by the picker at "/",
// the header switch and each finder. No React here, so tests can import it.
import type { SiteSport } from "@/lib/courts/types";

export const SPORT_LABEL: Record<SiteSport, string> = {
  tennis: "Tennis",
  padel: "Padel",
  badminton: "Badminton",
};

// Kept in one place so the picker's area line and the finder's message agree.
export const AREA_LINE = "Ealing to Hyde Park and up to Queen's Park, plus Putney, Barnes and Richmond.";
export const OUT_OF_AREA_MESSAGE = "We only cover West London and Putney to Richmond for now.";

// The last sport chosen, remembered per browser (see SportPicker).
export const LAST_SPORT_KEY = "court-finder:last-sport";

// "/badminton?postcode=W5+3QR&day=2026-12-12". Leaves out what's empty, so a
// plain switch with no postcode and today's date is just "/badminton".
export function finderHref(sport: SiteSport, params: { postcode?: string | null; day?: string | null }): string {
  const query = new URLSearchParams();
  if (params.postcode && params.postcode.trim()) query.set("postcode", params.postcode.trim());
  if (params.day) query.set("day", params.day);
  const qs = query.toString();
  return qs ? `/${sport}?${qs}` : `/${sport}`;
}

export function rememberSport(sport: SiteSport): void {
  try {
    window.localStorage.setItem(LAST_SPORT_KEY, sport);
  } catch {
    // Private browsing or blocked storage: the picker just won't mark a card.
  }
}

export function recallSport(): string | null {
  try {
    return window.localStorage.getItem(LAST_SPORT_KEY);
  } catch {
    return null;
  }
}
