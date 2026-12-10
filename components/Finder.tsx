// One finder page for every sport: /tennis, /padel and /badminton all render
// this with a different `sport`. It's the old homepage (app/page.tsx before
// 9 December 2026), with the venues coming from lib/courts/registry.ts
// instead of being hard-coded, so each sport only ever sees its own venues,
// inside the coverage area.
//
// Still streams each venue in independently (CLAUDE.md architecture rule 4):
// one <Suspense> per venue, so the page shell appears straight away.
import Link from "next/link";
import { Suspense } from "react";
import { distanceKm, locatePostcode, type LocatedPostcode, type Point } from "@/lib/area";
import { linkOnlyVenuesFor, liveVenuesFor, type LiveVenueSource } from "@/lib/courts/registry";
import { nextNDaysYmd } from "@/lib/courts/time";
import type { CourtSlot, LinkOnlyVenue, SiteSport } from "@/lib/courts/types";
import {
  getWeatherForVenues,
  summariseDailyAcrossVenues,
  type DaySummary,
  type HourlyForecastPoint,
  type LocationForecast,
} from "@/lib/weather/openMeteo";
import { DayStrip } from "./DayStrip";
import { parseFacilityLabel } from "./facility";
import { FilterProvider } from "./FilterProvider";
import { joinWithAnd, londonTimeLabel, postcodeOutcode, relativeDayLabelFromIso } from "./london";
import { Logo } from "./Logo";
import { PostcodeForm } from "./PostcodeForm";
import { SheetHeader } from "./SheetHeader";
import { OUT_OF_AREA_MESSAGE, SPORT_LABEL } from "./sports";
import { CheckAgain, SportSwitch } from "./SportSwitch";
import { TimeChips } from "./TimeChips";
import { VenueRows } from "./VenueRows";

// Badminton is played indoors, so a forecast next to each slot is just noise.
const SHOWS_WEATHER: Record<SiteSport, boolean> = { tennis: true, padel: true, badminton: false };

const BETTER_BADMINTON_RULES =
  "Better: book up to 7 days ahead, at most 4 players per court, and the person who booked must attend.";

// One shared forecast request per sport page, always for that sport's venues
// in their fixed registry order (not the postcode-sorted order) — so the
// cache key in lib/weather/openMeteo.ts stays the same however the page is
// sorted, and every section joins the same in-flight call. If it fails,
// everything just renders without weather.
async function getForecasts(venues: LiveVenueSource[]): Promise<(LocationForecast | null)[]> {
  if (venues.length === 0) return [];
  try {
    return await getWeatherForVenues(venues);
  } catch (err) {
    console.warn("Weather: couldn't load forecast:", err);
    return venues.map(() => null);
  }
}

async function getVenueWeather(venues: LiveVenueSource[], venue: LiveVenueSource): Promise<HourlyForecastPoint[] | null> {
  const all = await getForecasts(venues);
  const index = venues.indexOf(venue);
  return index >= 0 ? (all[index]?.hourly ?? null) : null;
}

function byDistance<T extends Point>(items: T[], from: Point | null): T[] {
  if (!from) return items;
  return items
    .map((item) => ({ item, d: distanceKm(from, item) }))
    .sort((a, b) => a.d - b.d)
    .map(({ item }) => item);
}

function formatKm(km: number): string {
  return km < 10 ? `${km.toFixed(1)} km away` : `${Math.round(km)} km away`;
}

interface EarliestSlot {
  slot: CourtSlot;
  venueName: string;
  bookingUrl: string;
  providerLabel: string;
}

async function findEarliestSlot(venues: LiveVenueSource[]): Promise<EarliestSlot | null> {
  const candidates: EarliestSlot[] = [];
  await Promise.all(
    venues.map(async (source) => {
      try {
        const venue = await source.load();
        if (venue.slots[0]) {
          candidates.push({
            slot: venue.slots[0],
            venueName: venue.name,
            bookingUrl: venue.bookingUrl,
            providerLabel: source.providerLabel,
          });
        }
      } catch (err) {
        console.warn(`Next free court: couldn't load ${source.name}:`, err);
      }
    })
  );
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.slot.startAt.localeCompare(b.slot.startAt));
  return candidates[0];
}

async function NextFreeCourt({
  sport,
  venues,
  located,
}: {
  sport: SiteSport;
  venues: LiveVenueSource[];
  located: LocatedPostcode | null;
}) {
  const earliest = await findEarliestSlot(venues);
  const sportWord = sport === "tennis" ? "" : `${sport} `;
  // With a postcode, "near W5"; without one, the venues' own areas, as before.
  const areas = located
    ? located.district
    : joinWithAnd(Array.from(new Set(venues.map((v) => postcodeOutcode(v.postcode)).filter((a): a is string => !!a))));

  if (!earliest) {
    return (
      <section className="next-free">
        <p className="next-free-kicker">{areas ? `Near ${areas}` : "Nearby courts"}</p>
        <p className="next-free-headline">Nothing free in the next 8 days.</p>
      </section>
    );
  }

  const days = nextNDaysYmd(2);
  const dayLabel = relativeDayLabelFromIso(earliest.slot.startAt, days[0], days[1]);
  const timeLabel = londonTimeLabel(earliest.slot.startAt);
  const { name: courtName } = parseFacilityLabel(earliest.slot.facilityName);

  return (
    <section className="next-free">
      <p className="next-free-kicker">
        {areas ? `Next free ${sportWord}court near ${areas}` : `Next free ${sportWord}court`}
      </p>
      <p className="next-free-headline">
        {dayLabel} at {timeLabel}, {earliest.venueName} {courtName}
      </p>
      <a className="next-free-button" href={earliest.bookingUrl} target="_blank" rel="noopener noreferrer">
        Book on {earliest.providerLabel} →
      </a>
    </section>
  );
}

function NextFreeSkeleton() {
  return (
    <section className="next-free next-free--loading">
      <p className="next-free-kicker">Checking live times…</p>
      <p className="next-free-headline">Finding the next free court…</p>
    </section>
  );
}

function VenueSkeleton({ name }: { name: string }) {
  return (
    <div className="venue-block venue-block--loading">
      <div className="venue-row">
        <div className="venue-row-name">{name}</div>
        <div className="venue-row-meta">Checking live times…</div>
      </div>
      <div className="skeleton-cells" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className="skeleton-cell" />
        ))}
      </div>
    </div>
  );
}

function VenueLoadError({ name, providerLabel, bookingUrl }: { name: string; providerLabel: string; bookingUrl: string }) {
  return (
    <div className="venue-block venue-block--error">
      <p>
        Couldn&apos;t load live times for {name} just now.{" "}
        <a href={bookingUrl} target="_blank" rel="noopener noreferrer">
          Open {providerLabel}
        </a>{" "}
        to check.
      </p>
    </div>
  );
}

async function DayStripSection({ days, venues, showWeather }: { days: string[]; venues: LiveVenueSource[]; showWeather: boolean }) {
  if (!showWeather) return <DayStrip dailyWeatherByDay={null} />;
  const dailyWeatherByDay: Record<string, DaySummary> = summariseDailyAcrossVenues(await getForecasts(venues), days);
  return <DayStrip dailyWeatherByDay={dailyWeatherByDay} />;
}

async function VenueSection({
  source,
  allVenues,
  showWeather,
}: {
  source: LiveVenueSource;
  allVenues: LiveVenueSource[];
  showWeather: boolean;
}) {
  const weatherPromise = showWeather ? getVenueWeather(allVenues, source) : Promise.resolve(null);
  let venue;
  try {
    venue = await source.load();
  } catch (err) {
    console.warn(`Couldn't load ${source.name}:`, err);
    return <VenueLoadError name={source.name} providerLabel={source.providerLabel} bookingUrl={source.bookingUrl} />;
  }
  const weather = await weatherPromise;
  return <VenueRows venue={venue} venueKey={source.key} providerLabel={source.providerLabel} weather={weather} />;
}

function linkOnlyMeta(venue: LinkOnlyVenue, from: Point | null): string {
  const parts: string[] = [];
  if (venue.postcode) parts.push(venue.postcode);
  parts.push(venue.courtCount ? `${venue.sport}, ${venue.courtCount} courts` : venue.sport);
  if (from) parts.push(formatKm(distanceKm(from, venue)));
  return parts.join(", ");
}

function LinkOnlySection({
  sport,
  venues,
  from,
  hasLiveVenues,
}: {
  sport: SiteSport;
  venues: LinkOnlyVenue[];
  from: Point | null;
  hasLiveVenues: boolean;
}) {
  if (venues.length === 0) return null;
  const intro =
    sport === "tennis"
      ? "These venues don't let other sites read their times, so they open in a new tab."
      : "We can't read live times for these venues yet, so each link opens the venue's own booking page in a new tab.";
  return (
    <section className="link-only">
      <h2 className="link-only-heading">{hasLiveVenues ? "Check these on their own sites" : `${SPORT_LABEL[sport]} venues`}</h2>
      <p className="link-only-intro">{intro}</p>
      {venues.map((venue) => (
        <article key={venue.name} className="link-only-card">
          <div>
            <h3>{venue.name}</h3>
            <p className="link-only-meta">{linkOnlyMeta(venue, from)}</p>
            {sport === "badminton" && venue.providerLabel === "Better" && (
              <p className="link-only-rules">{BETTER_BADMINTON_RULES}</p>
            )}
          </div>
          <a className="link-only-link" href={venue.bookingUrl} target="_blank" rel="noopener noreferrer">
            Open {venue.providerLabel} →
          </a>
        </article>
      ))}
    </section>
  );
}

function PostcodeNotice({ postcode, located }: { postcode: string | null; located: LocatedPostcode | null }) {
  if (!postcode) return null;
  if (!located) {
    return (
      <p className="area-notice" role="status">
        We couldn&apos;t place &ldquo;{postcode}&rdquo;. Try a West London postcode like W5 3QR. Showing every venue.
      </p>
    );
  }
  if (!located.inArea) {
    return (
      <p className="area-notice" role="status">
        {OUT_OF_AREA_MESSAGE} Showing the venues closest to {located.district} first.
      </p>
    );
  }
  return null;
}

export function Finder({ sport, postcode, day }: { sport: SiteSport; postcode: string | null; day: string | null }) {
  const days = nextNDaysYmd(8);
  const checkedAt = londonTimeLabel(new Date().toISOString());
  const located = postcode ? locatePostcode(postcode) : null;
  const from = located?.point ?? null;

  const liveVenues = liveVenuesFor(sport); // fixed order: used for the weather request
  const sortedLive = byDistance(liveVenues, from);
  const linkOnly = byDistance(linkOnlyVenuesFor(sport), from);
  const hasLiveVenues = liveVenues.length > 0;
  const showWeather = SHOWS_WEATHER[sport];

  return (
    <FilterProvider days={days} initialDay={day ?? undefined}>
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="logo-link" aria-label="Court Finder: choose a sport">
            <Logo />
          </Link>
          <SportSwitch sport={sport} postcode={postcode} />
          {hasLiveVenues && (
            <div className="site-header-meta">
              <span className="checked-at">Times checked at {checkedAt}</span>
              <CheckAgain sport={sport} postcode={postcode} />
            </div>
          )}
        </div>
      </header>

      <main className="page">
        <PostcodeForm sport={sport} postcode={postcode} />
        <PostcodeNotice postcode={postcode} located={located} />

        {hasLiveVenues ? (
          <>
            <Suspense fallback={<NextFreeSkeleton />}>
              <NextFreeCourt sport={sport} venues={liveVenues} located={located} />
            </Suspense>

            <Suspense fallback={<DayStrip dailyWeatherByDay={null} />}>
              <DayStripSection days={days} venues={liveVenues} showWeather={showWeather} />
            </Suspense>
            <TimeChips />
            <div className="court-sheet">
              <SheetHeader />
              {sortedLive.map((source) => (
                <Suspense key={source.key} fallback={<VenueSkeleton name={source.name} />}>
                  <VenueSection source={source} allVenues={liveVenues} showWeather={showWeather} />
                </Suspense>
              ))}
            </div>
          </>
        ) : (
          <section className="next-free">
            <p className="next-free-kicker">{SPORT_LABEL[sport]}</p>
            <p className="next-free-headline">No live {sport} times yet.</p>
            <p className="empty-state-text">
              None of these venues lets us read its free courts live yet, so check and book on each one&apos;s own site
              below.
            </p>
          </section>
        )}

        <LinkOnlySection sport={sport} venues={linkOnly} from={from} hasLiveVenues={hasLiveVenues} />

        <footer className="site-footer">
          <p>Court Finder shows free courts. Booking and payment happen on each venue&apos;s own site.</p>
          {hasLiveVenues && showWeather && (
            <p>
              Weather data by{" "}
              <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
                Open-Meteo.com
              </a>{" "}
              (CC BY 4.0).
            </p>
          )}
          {located && (
            <p>Postcode areas: ONS data, Open Government Licence v3.0. Contains OS and Royal Mail data © Crown copyright.</p>
          )}
        </footer>
      </main>
    </FilterProvider>
  );
}
