// The one coverage area every sport is limited to, and turning a postcode
// into a rough map point (docs/briefs/badminton.md, 9 December 2026).
//
// No database and no npm package: the area is a polygon in
// config/coverage-area.json, checked with a small point-in-polygon test, and
// a postcode is located by its district (the "W5" in "W5 3QR") using a
// built-in table in config/outcodes.json. Nothing a visitor types is sent to
// any outside service.
import coverageArea from "../config/coverage-area.json";
import outcodeTable from "../config/outcodes.json";

export interface Point {
  lat: number;
  lng: number;
}

type LngLat = [number, number];

const POLYGON = coverageArea.polygon as unknown as LngLat[];
const OUTCODES = outcodeTable.outcodes as unknown as Record<string, LngLat>;

// Ray casting: count how many polygon edges a line running east from the
// point crosses. An odd count means the point is inside.
export function isInPolygon(point: Point, polygon: LngLat[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const crosses = yi > point.lat !== yj > point.lat && point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

export function isInCoverageArea(point: Point): boolean {
  return isInPolygon(point, POLYGON);
}

// Straight-line distance, good enough for "which venue is nearest" across a
// few miles of London.
export function distanceKm(a: Point, b: Point): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// "w5 3qr" -> "W5", "W1U1AA" -> "W1U", "sw15" -> "SW15". null if it doesn't
// look like a UK postcode or postcode district at all.
export function postcodeDistrict(input: string): string | null {
  const compact = input.toUpperCase().replace(/\s+/g, "");
  if (!/^[A-Z]{1,2}\d[A-Z\d]?(\d[A-Z]{2})?$/.test(compact)) return null;
  // A full postcode always ends in digit-letter-letter; drop that part.
  const district = /\d[A-Z]{2}$/.test(compact) && compact.length >= 5 ? compact.slice(0, -3) : compact;
  return /^[A-Z]{1,2}\d[A-Z\d]?$/.test(district) ? district : null;
}

export interface LocatedPostcode {
  district: string;
  point: Point;
  inArea: boolean;
}

// null means we couldn't place it: not a postcode, or a district our table
// doesn't cover (it only holds West London and its neighbours).
export function locatePostcode(input: string): LocatedPostcode | null {
  const district = postcodeDistrict(input);
  if (!district) return null;

  let lngLat: LngLat | undefined = OUTCODES[district];
  if (!lngLat) {
    // Central districts are split ("W1" is really W1B, W1C, ... W1W). If
    // someone types just "W1", use the middle of its parts.
    const parts = Object.keys(OUTCODES)
      .filter((key) => new RegExp(`^${district}[A-Z]$`).test(key))
      .map((key) => OUTCODES[key]);
    if (parts.length === 0) return null;
    lngLat = [
      parts.reduce((sum, p) => sum + p[0], 0) / parts.length,
      parts.reduce((sum, p) => sum + p[1], 0) / parts.length,
    ];
  }

  const point = { lng: lngLat[0], lat: lngLat[1] };
  return { district, point, inArea: isInCoverageArea(point) };
}
