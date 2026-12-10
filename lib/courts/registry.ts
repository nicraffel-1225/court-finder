// Every venue the site knows about, for every sport, in one place — and the
// only way pages get venues to show. Each lookup takes a required sport, so
// tennis, padel and badminton never mix, and always applies the coverage area
// (config/coverage-area.json, see lib/area.ts). Venues outside the area stay
// listed here, just hidden: widening the area is a config change.
//
// The provider modules themselves (lta.ts, proagenda.ts, clubspark.ts) are
// unchanged — this only lists them alongside each other.
import { isInCoverageArea } from "../area.ts";
import { CHISWICK_VENUE, getChiswickVenue } from "./clubspark.ts";
import { LINK_ONLY_VENUES } from "./linkOnly.ts";
import { getLtaVenue, LTA_VENUES } from "./lta.ts";
import { DUKES_MEADOWS_VENUE, getDukesMeadowsVenue } from "./proagenda.ts";
import type { CourtVenue, LinkOnlyVenue, Sport } from "./types.ts";

// A venue we read live times for.
export interface LiveVenueSource {
  key: string; // stable id, used for React keys and the client-side slot registry
  sport: Sport;
  name: string;
  postcode: string;
  lat: number;
  lng: number;
  bookingUrl: string;
  providerLabel: string; // "LTA Play", for "Open LTA Play" / "Book on LTA Play"
  load: () => Promise<CourtVenue>; // cached and de-duplicated inside each provider module
}

export const LIVE_VENUES: LiveVenueSource[] = [
  ...LTA_VENUES.map(
    (cfg): LiveVenueSource => ({
      key: `lta:${cfg.venueId}`,
      sport: "tennis",
      name: cfg.name,
      postcode: cfg.postcode,
      lat: cfg.lat,
      lng: cfg.lng,
      bookingUrl: cfg.bookingUrl,
      providerLabel: "LTA Play",
      load: () => getLtaVenue(cfg),
    })
  ),
  {
    key: "proagenda:dukes-meadows",
    sport: "tennis",
    name: DUKES_MEADOWS_VENUE.name,
    postcode: DUKES_MEADOWS_VENUE.postcode,
    lat: DUKES_MEADOWS_VENUE.lat,
    lng: DUKES_MEADOWS_VENUE.lng,
    bookingUrl: DUKES_MEADOWS_VENUE.bookingUrl,
    providerLabel: "ProAgenda",
    load: getDukesMeadowsVenue,
  },
  {
    key: "clubspark:chiswick",
    sport: "tennis",
    name: CHISWICK_VENUE.name,
    postcode: CHISWICK_VENUE.postcode,
    lat: CHISWICK_VENUE.lat,
    lng: CHISWICK_VENUE.lng,
    bookingUrl: CHISWICK_VENUE.bookingUrl,
    providerLabel: "Park Sports",
    load: getChiswickVenue,
  },
];

// Pure filter, exported so tests can run it over made-up lists.
export function forSport<T extends { sport: Sport; lat: number; lng: number }>(venues: T[], sport: Sport): T[] {
  return venues.filter((v) => v.sport === sport && isInCoverageArea({ lat: v.lat, lng: v.lng }));
}

export function liveVenuesFor(sport: Sport): LiveVenueSource[] {
  return forSport(LIVE_VENUES, sport);
}

export function linkOnlyVenuesFor(sport: Sport): LinkOnlyVenue[] {
  return forSport(LINK_ONLY_VENUES, sport);
}

// For the picker's "38 venues" line: in-area venues, live and link-only.
export function venueCountFor(sport: Sport): number {
  return liveVenuesFor(sport).length + linkOnlyVenuesFor(sport).length;
}
