# Data sources register

Historical record from the original citywide-search design (superseded 10 November 2026, see
docs/decisions.md — the project now covers a short, named list of courts instead; `ingest/discover.ts`
and the script that produced this no longer exist). Kept because the findings below are still
accurate reference material if a new provider ever needs checking.

Produced by `ingest/discover.ts` (Phase 1). It walked the OpenActive data catalogue collection and checked the first page of each candidate feed for real tennis/padel facilities (not table tennis) with a London address. It created no database and made no write of any kind.

Last run: 2026-11-05

## Providers from the build guide's table

| Provider | Feed found? | London tennis/padel seen? | Rung | Evidence |
| --- | --- | --- | --- | --- |
| ClubSpark (LTA) | no | no | link-only (for now) | no FacilityUse feed in this dataset site's distribution |
| Better (GLL) | [yes](https://better-admin.org.uk/api/openactive/better/facility-uses) | yes | 1 — OpenActive feed | e.g. "Tennis Lesson 121" at Queensmead Sports Centre (South Ruislip, HA4 OJE) |
| Park Sports (Royal Parks) | no | no | link-only (for now) | not present anywhere in the OpenActive data catalogue |
| Courtside (Tower Hamlets) | [yes](https://opendata.leisurecloud.live/api/feeds/TowerHamletsCouncil-live-facility-uses) | yes | 1 — OpenActive feed | e.g. "Tennis" at John Orwell Sports Centre (Tower Hamlets, E1W 2QD) |
| All Star / Enable (Wandsworth) | no | no | link-only (for now) | not present anywhere in the OpenActive data catalogue |
| Camden Active | no | no | link-only (for now) | not present anywhere in the OpenActive data catalogue |

## Notes

- **ClubSpark court slots**: the LTA's own feed (`lawntennisassociation.github.io`) only distributes `https://api.clubspark.uk/odi/public/courses` — participation courses, not court availability. No separate ClubSpark court-slot feed was found in the OpenActive catalogue.
- **Courtside (Tower Hamlets)**: found a real OpenActive feed from the London Borough of Tower Hamlets' own leisure centres (e.g. tennis at John Orwell Sports Centre, E1W), via their LeisureCloud/Gladstone system. It's not confirmed whether this is the same system as the "Courtside" branded outdoor park courts — worth checking by hand before relying on it.
- **Park Sports**: no dataset site in the catalogue matches Park Sports or the Royal Parks. Confirms the guide's plan to read their public pages in Phase 7a.
- **Playtomic**: not present in the OpenActive catalogue at all.
- This only checked Bookteq-hosted sites whose hostname names a London borough (Bookteq hosts ~80 small clubs nationwide; checking every one of them for every provider would be impolite for a one-off discovery pass).

## Hand-checked findings (5 November 2026)

Two specific venues Nic pointed at, checked by hand rather than by the script above.

- **Park Sports / Royal Parks has moved booking platforms.** Their site
  (`sportsandleisure.royalparks.org.uk`) now books through a SaaS called Flow
  (`sportsandleisureroyalparks.bookings.flow.onl`), not `parksports.co.uk` as
  this guide assumed. Confirmed in a real browser, no login needed: Hyde Park
  Courts showed real court-by-court tennis slots ("Tennis-60min", "2 spaces
  available" / "Fully booked") for a date a week out. The page loads this
  from `https://flow.onl/api/activities/venue/<slug>/activity/<sport>/v2/times`,
  but that endpoint 404s unless the request looks like it's coming from the
  booking page itself — it appears to check the browser is real, so we won't
  spoof headers to call it directly (same rule as not bypassing a CAPTCHA).
  Phase 7a's plan — read the rendered page with Playwright — is still the
  right approach; it just needs the new site, not the old one.
- **Everyone Active has a real tennis court at Paddington Recreation
  Ground** (W9 1PF, Maida Vale): "Tennis - Floodlit 50 Minutes" and "Tennis -
  Synthetic Court 50 Minutes", confirmed in their live OpenActive feed
  (`https://opendata.leisurecloud.live/api/feeds/EveryoneActive-live-facility-uses`).
  It didn't show up in the automated check above because that only reads the
  feed's first page (politeness budget for a one-off sweep); Paddington only
  appeared after paging in a few pages further. Everyone Active isn't in the
  build guide's original provider table, but this is a second real, open,
  London tennis source alongside Better and Tower Hamlets Council.
- **ClubSpark's booking pages are readable without logging in.** Checked
  `clubspark.lta.org.uk/WestHamPark/Booking/BookByDate` (and the LTA's own
  "Book a court" search links to several more London park venues: Queen's
  Park/Brent, Larkhall Park/Lambeth, Greenwich parks, Sheen Common, Brook
  Green). The page shows a full grid, every court, every hour, price vs.
  "Booked" — URL even says `role=guest`. **But** the JSON endpoint behind it
  (`clubspark.lta.org.uk/v0/VenueBooking/<venue>/GetVenueSessions`) is
  protected by Cloudflare: a direct request gets a 403 "Sorry, you have been
  blocked" page, not data. We won't try to get past that (same rule as not
  bypassing a CAPTCHA). A real browser (Playwright) rendering the actual
  page is the only approach that works here — same as Park Sports — it
  just needs its own decision-gate sign-off in `docs/decisions.md`, since
  only Park Sports is currently approved for page reading. ClubSpark's own
  terms also restrict passing *bookings* to third parties; read-only
  availability display is different, but worth knowing before approving it.


## Badminton feed check (9 December 2026)

Step 1 of `docs/briefs/badminton.md`. Checked by hand with a one-off script (not in the repo),
one request every 1.5 seconds, sending the project's usual User-Agent, between 22:08 and
about 22:45 GMT. About 120 requests in all, almost all of them paging through feeds to
measure their size.

### Summary

| Operator | Open feed? | Badminton as FacilityUse + Slot? | In-area venues with badminton | Can we read the next 8 days live on each page load? |
|---|---|---|---|---|
| Better (GLL) | yes | **yes** | Gunnersbury Park Sports Hub, Kensington Leisure Centre, Phoenix (White City) | **no**: roughly 200–350 requests per page load (see below) |
| Everyone Active | yes | yes | Reynolds, Elthorne, Paddington Rec, Little Venice, Academy Sport, Moberly | **no**: roughly 250+ requests per page load |
| Places Leisure (runs Putney and Roehampton) | yes | yes (Roehampton only) | Roehampton Sport & Fitness Centre | not measured (same platform as Everyone Active) |
| Lampton Leisure (Hounslow: Brentford Fountain) | yes | yes, but whole-hall blocks at £0 | Brentford Fountain | no, and the slots don't look like per-court hire |
| Richmond Council (Shene) | **no** feed in any OpenActive catalogue | — | — | link-only |

**Decision gates:**
- **(a) Is Better's badminton in the Slot feed?** It is, so this gate passes.
- **(b) Can we read it live, politely?** No. Both big feeds are built for copying the data once
  into your own store and then keeping it up to date. They aren't built for asking "what's free
  next week?" on each visit. This is the gate where the plan said to stop and discuss.

### Better (GLL)

- **Dataset site:** https://better-admin.org.uk/api/openactive/better
  - Feeds: `/facility-uses`, `/slots`, `/scheduled-sessions` and `/session-series`.
  - `robots.txt` is open (an empty `Disallow:`).
- **Licence:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The attribution needed
  is a visible credit, e.g. "Badminton times from Better (GLL) open data, CC BY 4.0".
- **How badminton appears:** as FacilityUse items named "Badminton 40min" or "Badminton 60min"
  (facility type "Badminton Court"), with matching Slot items. There are 204 badminton
  facility-uses across Better as a whole. It isn't only in sessions.
- **The named venues:**
  - **Gunnersbury Park Sports Hub** (W3 8LQ): "Badminton 60min", 9 courts listed.
  - **Kensington Leisure Centre** (W10 6EX): "Badminton 60min" with 10 courts listed, and
    "Badminton 40min" with 8.
  - **Phoenix Fitness Centre and Janet Adegoke Swimming Pool** (W12 7DB): "Badminton 40min" and
    "Badminton 60min", each listed as one generic entry. This is the "one row per venue" case
    from the brief.
  - **Chelsea Sports Centre** (SW3 5PL): in the feed, but gym only. No badminton is listed.
  - Putney and Roehampton aren't Better venues; see Places Leisure below.
- **Sample slot** (no in-area one was reached; see below why):
  - Whitehaven Sports Centre "Badminton 60min", 17 Dec 2026, 07:00–08:00 UTC (`PT1H`);
  - Adult £12.30;
  - 2 of 2 remaining;
  - booking link (from its facility-use):
    https://bookings.better.org.uk/location/whitehaven-sports-centre/badminton-60min.
    The in-area equivalents follow the same pattern, e.g.
    `…/location/kensington-leisure-centre/badminton-60min`.
- **Feed size:** this is what blocks "live on each page load".
  - The slots feed is ordered by when each slot last changed.
  - Better adds new slots in one batch each night at about 02:10 UTC, about **six weeks ahead**:
    the 2 Nov batch held 16 Dec slots, and the 7 Dec batch held 20 Jan slots. Each batch is
    about 5 pages of 500 slots, about 0.5 MB per page.
  - So the slots for the next 8 days sit about six weeks back in the feed. Reading them means
    walking about six weeks of history: very roughly **200–350 requests (100+ MB)**, or
    **4–6 minutes** at 1 request per second. That's per page load.
- **Do slots link to venues?** Partly. Of 2,222 slots sampled, only 1,071 pointed at a
  facility-use that exists in the facility-uses feed. This is the same gap logged for tennis on
  9 November.
- **Does it track bookings?** Unclear; probably not.
  - Every sampled slot had all its spaces remaining.
  - In the last 24 hours the feed held no updates at all to slots in the next 8 days. It only
    added new slots six weeks out and deleted old ones.
  - If bookings aren't recorded, Better's "free" would really mean "on the timetable".

### Everyone Active

- **Dataset site:** https://data.everyoneactive.com/OpenActive/
  - Feeds are on `opendata.leisurecloud.live`: `EveryoneActive-live-facility-uses` and
    `EveryoneActive-live-slots`.
  - `opendata.leisurecloud.live/robots.txt` just redirects to OpenActive's developer site, so it
    has no rules.
- **Licence:** CC BY 4.0.
- **How badminton appears:** as FacilityUse items called "Badminton 55 Minutes", with matching
  Slot items. Each slot names its court (e.g. "Artificial Clay (court 9)" for tennis).
- **The named venues:**
  - **Badminton listed:**
    - **Reynolds Sports Centre** (W3 8EY): standard price £16.60;
    - **Elthorne Sports Centre** (W7 2AD): £10.00;
    - **Paddington Recreation Ground** (W9 1PF).
  - **In the feed, but no badminton listed:**
    - **Acton Centre** (W3 6NE): gym and personal training only;
    - **Westway Sports & Fitness Centre** (W10 6RP): football and climbing only.
  - **Not in the feed:** **Twyford**.
  - **Also in area, with badminton, but not on the brief's list:**
    - Little Venice Sports Centre (W2 1ND);
    - Academy Sport (W2 5EW);
    - Moberly Sports Centre (NW10 3NB, Kensal Rise).
- **Sample slot:**
  - Paddington Rec tennis, 9 Dec 2026, 07:00–07:50 UTC (`PT50M`);
  - £17;
  - 0 of 1 remaining.
  - Booking links take the form
    `https://book.everyoneactive.com/Connect/landing.aspx?Site=0111&Activities=111BADM050SH001`
    (Elthorne badminton).
  - No in-area badminton slot was reached in the 13 pages read.
- **Does it track bookings?** Yes: "0 of 1 remaining" shows real bookings.
- **Feed size:**
  - The feed starts at today's slots. 13 pages (6,500 slots, about 40 of ~200 centres) didn't
    get past **today**.
  - At that rate the next 8 days is roughly **250+ requests per page load**, so it's too big to
    read live.

### Places Leisure (Putney and Roehampton)

- Confirmed operator: Places Leisure runs both Wandsworth centres.
- **Dataset site:** https://placesleisure.gs-signature.cloud/OpenActive/
  - Feeds: `PlacesLeisure-live-facility-uses` and `-slots` on `opendata.leisurecloud.live`.
- **Licence:** CC BY 4.0.
- **Putney Leisure Centre** (SW15 1BL): in the feed, but **no badminton** listed (only soft play
  and parties). So it will be link-only, if it offers badminton at all; to check in Step 3.
- **Roehampton Sport & Fitness Centre** (SW15 4JB): "Badminton" facility-use. Its slots weren't
  sampled yet.

### Lampton Leisure (Brentford Fountain)

- On `opendata.leisurecloud.live` (`LamptonLeisure-live-facility-uses` / `-slots`), CC BY 4.0.
- **Brentford Fountain** (TW8 0HJ): "Badminton 60min Per Court".
  - Its 55 sampled slots (9–18 Dec) were all £0, and only 1 had a space.
  - Each slot covers all 8 courts at once, so these look like whole-hall blocks rather than
    per-court hire.
  - Not usable as is.
- Osterley Sports Centre (TW7) also has badminton but is outside the area.
- 15 pages of the slots feed still hadn't reached its end.

### Richmond Council (Shene Sports & Fitness Centre)

- Not in any OpenActive data catalogue checked:
  - OpenActive's own catalogue list;
  - LeisureCloud;
  - Legend;
  - "singular".
- No open feed, so it's link-only, as the brief expected.

### Willesden Sports Centre (leisurecentre.com)

- A Legend dataset site exists (https://leisurecentre-openactive.legendonlineservices.co.uk/OpenActive),
  with a `facility-uses` feed. Not checked further yet; that's for Step 3 if we continue.
