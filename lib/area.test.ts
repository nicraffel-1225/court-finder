import { describe, expect, it } from "vitest";
import { distanceKm, isInCoverageArea, isInPolygon, locatePostcode, postcodeDistrict } from "./area.ts";

describe("postcodeDistrict", () => {
  it("takes the district from a full postcode, with or without a space", () => {
    expect(postcodeDistrict("W5 3QR")).toBe("W5");
    expect(postcodeDistrict("w12 7db")).toBe("W12");
    expect(postcodeDistrict("W1U1AA")).toBe("W1U");
    expect(postcodeDistrict("SW15 1BL")).toBe("SW15");
  });

  it("accepts a district on its own", () => {
    expect(postcodeDistrict("sw15")).toBe("SW15");
    expect(postcodeDistrict("TW9")).toBe("TW9");
  });

  it("rejects things that aren't postcodes", () => {
    expect(postcodeDistrict("")).toBeNull();
    expect(postcodeDistrict("Ealing")).toBeNull();
    expect(postcodeDistrict("12345")).toBeNull();
  });
});

describe("coverage area (brief's test cases)", () => {
  const inside = ["W5", "W12", "SW3", "NW6", "SW15", "SW13", "SW14", "TW9"];
  const outside = ["SW18", "SW11", "SW19", "TW7", "UB6", "W1U", "W1H", "W1"];

  it.each(inside)("%s (in the area) is inside", (district) => {
    expect(locatePostcode(district)?.inArea).toBe(true);
  });

  it.each(outside)("%s (outside the area) is outside", (district) => {
    const located = locatePostcode(district);
    expect(located).not.toBeNull();
    expect(located?.inArea).toBe(false);
  });

  it("also holds for the edge cases the polygon was refined for", () => {
    expect(locatePostcode("W7 2AD")?.inArea).toBe(true); // Hanwell
    expect(locatePostcode("NW8")?.inArea).toBe(false); // St John's Wood, east of Maida Vale
  });

  it("works on a venue's own coordinates", () => {
    expect(isInCoverageArea({ lat: 51.4970754, lng: -0.2385688 })).toBe(true); // Ravenscourt Park
    expect(isInCoverageArea({ lat: 51.5145, lng: -0.1265 })).toBe(false); // Covent Garden
  });

  it("returns null for a district the table doesn't hold", () => {
    expect(locatePostcode("M1 1AA")).toBeNull();
  });
});

describe("isInPolygon", () => {
  const square: [number, number][] = [
    [0, 0], [0, 1], [1, 1], [1, 0], [0, 0],
  ];
  it("is true inside a square and false outside it", () => {
    expect(isInPolygon({ lng: 0.5, lat: 0.5 }, square)).toBe(true);
    expect(isInPolygon({ lng: 1.5, lat: 0.5 }, square)).toBe(false);
  });
});

describe("distanceKm", () => {
  it("is about 2 km from Ravenscourt Park to Southfield Rec", () => {
    const d = distanceKm({ lat: 51.4970754, lng: -0.2385688 }, { lat: 51.5026387, lng: -0.2636881 });
    expect(d).toBeGreaterThan(1.5);
    expect(d).toBeLessThan(2.2);
  });
});
