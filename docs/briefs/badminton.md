# Brief: add badminton, a sport picker homepage and a West London coverage area

*For Claude Code. Updated 9 Dec 2026. Save as `docs/briefs/badminton.md` in the Court Finder folder, then paste the prompt at the bottom.*

## What we're building

1. **`/` becomes a sport picker.** It has three large choices, **Tennis**, **Padel** and **Badminton**, and nothing else to do on the page.
2. **Choosing a sport loads that sport's finder**, at `/tennis`, `/padel` or `/badminton`. Each finder looks and works the same as today's page: postcode, 8-day strip, time-of-day chips, court sheet, and "Check these on their own sites".
3. **Padel moves out of tennis** onto its own page. The tennis page then shows tennis only.
4. **Badminton gets its own data**, starting with Better's open OpenActive feed. Other badminton venues appear as link-only.
5. **One shared coverage area** applies to all three sports: West London north of the river, plus Putney, Barnes and Richmond (details below).

Keep the existing tennis behaviour exactly as it is, apart from padel moving out and the coverage area.

## The coverage area

**West London from Ealing to Hyde Park, north of the Thames, up to Queen's Park / Kensal Rise, plus Putney, Barnes and Richmond south of the river.**

- **Included, north of the river:** Ealing, West Ealing, Hanwell, Acton, Chiswick, Brentford, Gunnersbury, Shepherd's Bush, White City, Hammersmith, Fulham, Kensington, Chelsea, Notting Hill, Ladbroke Grove, North Kensington, Kensal Rise, Queen's Park, Maida Vale, Westbourne Park, Paddington and Bayswater.
- **Included, south of the river:** Putney (including Roehampton), Barnes, Mortlake, East Sheen, Kew and Richmond town (including Richmond Hill).
- **Excluded:**
  - Wandsworth Town, Battersea and Wimbledon;
  - Ham, Twickenham, Teddington and Hampton;
  - Greenford, Northolt, Southall, Isleworth, Osterley and anything further west;
  - Wembley and further north;
  - anywhere east of Park Lane / Edgware Road (Marylebone, Mayfair, Victoria).

Store the area as one polygon in a config file, e.g. `config/coverage-area.json`, so it can be widened later without touching code. Starting points (longitude, latitude), clockwise from the north-west corner. They're approximate, so refine them where the river bends:

```json
[
  [-0.335, 51.528], [-0.215, 51.545], [-0.185, 51.540], [-0.170, 51.528],
  [-0.159, 51.513], [-0.152, 51.503], [-0.150, 51.486], [-0.172, 51.482],
  [-0.188, 51.467], [-0.200, 51.462], [-0.205, 51.450], [-0.230, 51.440],
  [-0.255, 51.447], [-0.290, 51.447], [-0.305, 51.452], [-0.315, 51.465],
  [-0.312, 51.480], [-0.315, 51.487], [-0.335, 51.495], [-0.335, 51.528]
]
```

The south-eastern edge runs between Putney and Wandsworth Town (around Putney Bridge Road), then along the north edge of Putney Heath and Richmond Park. The western edge follows the river past Kew and Richmond, so Isleworth stays out.

**Rules:**
- A venue is shown only if its location falls inside the polygon. This applies to every sport, live or link-only.
- Venues outside are **hidden, not deleted**. Ingestion can still store them, so widening the area later is a config change.
- Feeds are still fetched as a whole; filtering happens when the site searches, not when data is ingested.
- If someone enters a postcode outside the area, say so plainly ("We only cover West London and Putney to Richmond for now") and show results from the nearest edge.

## Decisions already made

| Topic | Decision |
|---|---|
| URLs | `/` = picker, `/tennis`, `/padel` and `/badminton` = finders. A shared finder component takes `sport` as a prop, so there's no copy-pasted page. |
| Links | Keep URL parameters working, e.g. `/badminton?postcode=W5 3QR&day=2026-12-12`. A link that points to the old tennis homepage with query parameters redirects to `/tennis` with the same parameters. |
| Remembering the choice | Store the last sport chosen in localStorage, wrapped in try/catch. On `/`, highlight that card as "Last time". **Don't** redirect automatically; the picker always shows. |
| Switching sport | The finder header gets a small three-option switch (Tennis / Padel / Badminton). It keeps the postcode and day when you switch. |
| Padel | Its own card and page. Existing padel sources and venues move to `/padel` unchanged. A padel venue with no live source (e.g. Playtomic-only clubs) is link-only. Don't use Playtomic's unofficial API. |
| Data sources (badminton) | Use the same five-step sourcing order: open feed → partner API → unofficial public JSON → page reading → link only. Better (OpenActive) first. Everyone Active, Richmond Council and the Putney/Roehampton operator only if they have an open OpenActive feed. Nothing else gets scraped. |
| Refresh | Same as now: hourly at most, plus the manual "Check again" button. |
| Booking | Always link out to the operator's own booking page. We never book. |

## Badminton is different from tennis in a few ways

- **Courts are indoors, in sports halls.** Hide the indoor/outdoor, surface and floodlight labels for badminton. Show the venue's court count instead (e.g. "5 courts").
- **Slots are often 40 or 55 minutes, not hourly.** `docs/design.md` already covers non-hourly slots in the court sheet; check that it holds for 40-minute grids.
- **The price depends on membership.** Feeds usually carry one standard price, but members and residents pay less. Show it as "from £11.30", with a one-line note: "Members and local residents often pay less."
- **Better's rules** go in a short info line on Better venues: booking opens up to 7 days ahead, at most 4 players per court, and the person who booked must attend.
- **Court names may be generic.** A venue may publish "Badminton court hire" rather than "Court 1–5". If so, show one row per venue with the number of courts free at each time, rather than one row per court.

**Padel:** keep the indoor/outdoor label, since it matters for padel. Slots are often 60 or 90 minutes; the court sheet must handle 90-minute slots.

## Step 1: check the feeds before building (no app changes)

Find the OpenActive dataset sites for **GLL/Better** and **Everyone Active**. Also check whether **Richmond Council's sports centres** and **Putney / Roehampton's leisure centre operator** (confirm who runs them) publish OpenActive. Record in `docs/data-sources.md`:

- whether badminton courts appear as **FacilityUse + Slot** items, or only as sessions;
- feed URLs, licence and attribution text;
- which of these in-area venues appear:
  - **Better:** Gunnersbury Park Sports Hub, Phoenix (White City), Kensington Leisure Centre, Chelsea Sports Centre
  - **Everyone Active**, if it publishes: Acton Centre, Reynolds (Acton), Twyford (Acton), Elthorne (Hanwell), Westway Sports & Fitness, Paddington Recreation Ground
  - **Richmond Council**, if it publishes: Shene Sports & Fitness Centre (East Sheen)
  - **Putney / Roehampton**, if published: Putney Leisure Centre, Roehampton Sport & Fitness Centre
- one sample slot per operator: start, end, price, spaces left, booking link.

**Decision gate:**
- If Better's badminton is in the Slot feed, continue.
- If it is only in sessions, stop and report back before going further. Don't scrape the Better website as a fallback.

## Step 2: data model and coverage filter

- Add `'badminton'` to the sport type wherever it's defined: the TypeScript types in `lib/courts/` and the Postgres `sport` enum, if the database exists. `'padel'` should already exist; check it.
- Add a required `sport` filter to every search/query function, so the three sports never mix.
- Add the coverage-area check (the polygon in config) to every search. Use PostGIS `ST_Covers` if the database exists, otherwise a small point-in-polygon function in `lib/`. Don't add an npm package for this without asking.
- If the tennis data source already reads the Better OpenActive feed, **extend that same adapter's activity filter** to include badminton rather than writing a second Better adapter. Map OpenActive activity "Badminton" to `'badminton'`.
- **Write `docs/coverage-check.md`**: a table of every venue currently in the data (all sports) with name, postcode and in/out of the area. I'll review it before any page changes.
- Tests:
  - a badminton facility is returned only for `sport = 'badminton'`;
  - a padel facility no longer appears in tennis results;
  - a 40-minute and a 90-minute slot are stored and displayed with the right start and end times in London time;
  - point-in-area cases:
    - **in:** W5 (Ealing), W12 (Shepherd's Bush), SW3 (Chelsea), NW6 (Queen's Park), SW15 (Putney), SW13 (Barnes), SW14 (East Sheen) and TW9 (Richmond / Kew);
    - **out:** SW18 (Wandsworth Town), SW11 (Battersea), SW19 (Wimbledon), TW7 (Isleworth), UB6 (Greenford) and W1 Marylebone;
  - existing tennis tests pass, except for venues the coverage check moves out of area.

## Step 3: link-only badminton venues (in area only)

These go in the "Check these on their own sites" list on `/badminton`. Confirm each booking URL loads and that badminton is actually bookable there before adding it.

| Venue | Area | Operator / how it's booked |
|---|---|---|
| Shene Sports & Fitness Centre | East Sheen | Richmond Council: LBRUT Sports app or council booking site; £17 an hour standard, £16 with a Richmond Card. Link-only unless Step 1 finds an open feed. |
| Putney Leisure Centre | Putney | Confirm operator and badminton offer in Step 1 |
| Roehampton Sport & Fitness Centre | Roehampton | Confirm operator and badminton offer in Step 1 |
| Brentford Fountain Leisure Centre | Brentford (Kew Bridge) | Lampton Leisure (Hounslow Council). Check badminton is offered. |
| Willesden Sports Centre | Kensal Rise edge, NW10 | leisurecentre.com booking. Check it's inside the polygon. |
| Everyone Active: Acton Centre, Reynolds, Twyford, Elthorne, Westway, Paddington Rec | Acton, Hanwell, North Kensington, Maida Vale | Everyone Active app, **only if Step 1 found no open EA feed** |

Write each link's text to say where it goes, e.g. "Open Richmond Council booking", per `docs/design.md`.

## Step 4: the sport picker homepage (`/`)

Follow `docs/design.md` for tokens, type and copy.

- **Layout:** the logo and one line ("Find a free court in West London") above three large cards in a row on desktop, stacked on a phone. Each card has the sport name in condensed heavy Archivo, a simple line icon, and a one-line count, e.g. "38 venues". Counts come from the database and include only in-area venues; if the query fails, show the card without a count.
- **Area line:** under the cards, in muted text: "Ealing to Hyde Park and up to Queen's Park, plus Putney, Barnes and Richmond."
- **Icons:** simple original line drawings, a tennis ball, a padel racket and a shuttlecock, in court green. Ball yellow stays reserved for free slots and the main booking button, so the cards are not yellow.
- **Accessibility:** each card is a real link (`<a href="/badminton">`), the whole card is clickable, there is a visible focus ring, it works with the keyboard, and the cards are at least 44px tall on a phone.
- **No postcode box on the picker.** The postcode is asked on the finder page as today, pre-filled if the URL has one.
- **Page title and meta description** per page, e.g. "Court Finder: badminton courts in West London".

## Step 5: the padel and badminton finders

Both use the shared finder with these differences:

- **Headline answer** names the sport: "Next free badminton court: today at 18:40, Gunnersbury Park Sports Hub".
- **Badminton labels** follow the notes above (court count instead of surface/indoor; "from" prices; Better rules line).
- **Padel** keeps the indoor/outdoor label and handles 90-minute slots.
- **Empty state:** if no live slots are within range, say so in plain English and show the link-only list straight away.
- The "Times checked at" stamp and "Check again" work exactly as on tennis.

## Step 6: housekeeping

- Add an entry to `docs/decisions.md` dated 9 Dec 2026: "Added badminton; padel moved to its own page; `/` is now a three-sport picker; coverage limited to West London from Ealing to Hyde Park (north of the river, up to Queen's Park/Kensal Rise) plus Putney, Barnes and Richmond, stored as a polygon in config; Better OpenActive is the only confirmed live badminton source; other venues link-only; no scraping."
- Update `CLAUDE.md` if it lists the supported sports or the area.
- Add the OpenActive attribution for any new feed to the sources page.

## Done when

- [ ] `docs/data-sources.md` has the Step 1 findings, and you've read them
- [ ] `docs/coverage-check.md` lists every venue as in or out, and you've reviewed it
- [ ] `/` shows the three-card picker on desktop and phone, with venue counts and the area line; the last-chosen sport is marked, with no auto-redirect
- [ ] `/tennis` looks and works like the old homepage, minus padel and out-of-area venues; old links with parameters redirect there
- [ ] `/padel` shows the padel venues that used to be on the tennis page (in-area only)
- [ ] `/badminton` shows live Better slots near W5 3QR (Ealing) and W12 7DB (White City), with "from" prices and the Better rules line
- [ ] Putney (SW15) and Richmond (TW9) postcodes return results; a Wandsworth Town (SW18) postcode gets the "we only cover…" message
- [ ] The header switch moves between all three sports and keeps postcode and day
- [ ] The link-only list shows only in-area venues, including Shene, every link loads, and the link text says where it goes
- [ ] All tests pass
- [ ] `docs/decisions.md` has the new entry

## Prompt

```text
Read docs/briefs/badminton.md, CLAUDE.md, docs/design.md, docs/decisions.md and the
code in app/ and lib/courts/ before doing anything. Use Plan mode: show me a plan
that maps each step of the brief onto the files you will change, and wait for my OK.

Then work through the brief one step at a time. Stop and show me:
- docs/data-sources.md after Step 1 (if Better's badminton is not in the Slot feed,
  do not continue);
- docs/coverage-check.md in Step 2, before changing any pages.
Keep tennis behaviour unchanged apart from padel moving to /padel and the coverage
area. Do not scrape any site or use Playtomic's unofficial API, do not add npm
dependencies without asking, fetch feeds politely (1 request per second). Run the
tests after each step. Ask me before committing.
```
