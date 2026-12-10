import { describe, expect, it } from "vitest";
import { forSport, linkOnlyVenuesFor, LIVE_VENUES, liveVenuesFor, venueCountFor } from "./registry.ts";
import type { Sport } from "./types.ts";

// Made-up venues: two in the area (Ealing, Putney), one outside it (Wandsworth Town).
const fake = (name: string, sport: Sport, lat: number, lng: number) => ({ name, sport, lat, lng });
const VENUES = [
  fake("Ealing badminton hall", "badminton", 51.5134, -0.3022),
  fake("Putney padel club", "padel", 51.457, -0.2286),
  fake("Ealing tennis courts", "tennis", 51.5134, -0.3022),
  fake("Wandsworth badminton hall", "badminton", 51.4515, -0.1914),
];

describe("forSport", () => {
  it("returns a badminton venue only for badminton", () => {
    expect(forSport(VENUES, "badminton").map((v) => v.name)).toEqual(["Ealing badminton hall"]);
    expect(forSport(VENUES, "tennis").map((v) => v.name)).not.toContain("Ealing badminton hall");
    expect(forSport(VENUES, "padel").map((v) => v.name)).not.toContain("Ealing badminton hall");
  });

  it("never puts a padel venue in tennis results", () => {
    expect(forSport(VENUES, "tennis").map((v) => v.name)).toEqual(["Ealing tennis courts"]);
  });

  it("hides venues outside the coverage area without deleting them", () => {
    expect(forSport(VENUES, "badminton").map((v) => v.name)).not.toContain("Wandsworth badminton hall");
    expect(VENUES).toHaveLength(4);
  });
});

describe("the real venue lists", () => {
  it("has no padel venue among tennis results, live or link-only", () => {
    expect(liveVenuesFor("tennis").every((v) => v.sport === "tennis")).toBe(true);
    expect(linkOnlyVenuesFor("tennis").every((v) => v.sport === "tennis")).toBe(true);
    expect(linkOnlyVenuesFor("tennis").map((v) => v.name)).not.toContain("Rocks Lane (Bishops Park)");
    expect(linkOnlyVenuesFor("padel").map((v) => v.name)).toContain("Rocks Lane (Bishops Park)");
  });

  it("keeps every current tennis venue (all are inside the area)", () => {
    expect(liveVenuesFor("tennis")).toHaveLength(LIVE_VENUES.length);
  });

  it("counts in-area venues per sport", () => {
    expect(venueCountFor("tennis")).toBe(LIVE_VENUES.length + 1); // + Gunnersbury, link-only
  });

  it("lists the 13 badminton venues checked on 9 December 2026, all in the area and none in tennis", () => {
    expect(linkOnlyVenuesFor("badminton")).toHaveLength(13);
    expect(liveVenuesFor("badminton")).toHaveLength(0);
    expect(linkOnlyVenuesFor("tennis").some((v) => v.sport === "badminton")).toBe(false);
    expect(venueCountFor("badminton")).toBe(13);
  });

  it("gives every live venue a unique key", () => {
    const keys = LIVE_VENUES.map((v) => v.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
