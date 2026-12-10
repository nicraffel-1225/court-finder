# Coverage check

Step 2 of `docs/briefs/badminton.md`, 9 December 2026. This lists every venue checked against the
coverage area in `config/coverage-area.json`: West London from Ealing to Hyde Park, up to
Queen's Park / Kensal Rise, plus Putney, Barnes and Richmond.

"In" means the venue's own map point falls inside the polygon, using the same check the site
runs (`lib/area.ts`). Venues outside are hidden, not deleted.

## Venues the site has today

| Venue | Postcode | Sport | How it's shown | In area? |
|---|---|---|---|---|
| Ravenscourt Park | W6 0UL | Tennis | Live (LTA Play) | In |
| Southfield Rec | W4 5LD | Tennis | Live (LTA Play) | In |
| Queen's Park | NW6 6SG | Tennis | Live (LTA Play) | In |
| Dukes Meadows | W4 2RY | Tennis | Live (ProAgenda) | In |
| Chiswick | W4 2RP | Tennis | Live (Park Sports) | In |
| Gunnersbury Park Sports | TW8 9AG | Tennis | Link-only (Better) | In |
| Rocks Lane (Bishops Park) | SW13 0DB | Padel | Link-only (Playtomic) | In, but see note 1 |

**No current venue falls outside the area**, so `/tennis` will keep every venue it shows today.
Rocks Lane moves to `/padel`.

## Badminton venues considered for Step 3 (not added yet)

All badminton will be link-only for now (your decision after Step 1). This table is the in/out
check for the ones I'd add, so you can strike any before I do.

| Venue | Postcode | Operator | Badminton? | In area? |
|---|---|---|---|---|
| Gunnersbury Park Sports Hub | W3 8LQ | Better | Yes (9 courts) | In |
| Kensington Leisure Centre | W10 6EX | Better | Yes (40 and 60 min) | In |
| Phoenix Fitness Centre (White City) | W12 7DB | Better | Yes (40 and 60 min) | In |
| Chelsea Sports Centre | SW3 5PL | Better | **Not listed** in Better's feed | In |
| Roehampton Sport & Fitness Centre | SW15 4JB | Places Leisure | Yes | In |
| Putney Leisure Centre | SW15 1BL | Places Leisure | **Not listed** in the feed | In |
| Reynolds Sports Centre | W3 8EY | Everyone Active | Yes (55 min) | In |
| Elthorne Sports Centre | W7 2AD | Everyone Active | Yes (55 min) | In |
| Paddington Recreation Ground | W9 1PF | Everyone Active | Yes (55 min) | In |
| Little Venice Sports Centre | W2 1ND | Everyone Active | Yes, not on the brief's list | In |
| Academy Sport | W2 5EW | Everyone Active | Yes, not on the brief's list | In |
| Moberly Sports Centre | NW10 3NB | Everyone Active | Yes, not on the brief's list | In |
| Acton Centre | W3 6NE | Everyone Active | **Not listed** (gym only) | In |
| Westway Sports & Fitness Centre | W10 6RP | Everyone Active | **Not listed** (football, climbing) | In |
| Twyford | W3 | Everyone Active | **Not in the feed** | — |
| Brentford Fountain Leisure Centre | TW8 0HJ | Lampton Leisure | Yes | In (point approximate, note 2) |
| Shene Sports & Fitness Centre | SW14 8RG | Richmond Council, booked through Better | Yes | In (point approximate, note 2) |
| Willesden Sports Centre | NW10 3QX | leisurecentre.com | Yes | In, **just**: about 250 m inside the north edge (exact point from its open data) |
| Osterley Sports Centre | TW7 | Lampton Leisure | Yes | **Out** (Isleworth side) |

"Not listed" means the venue is in its operator's open data but has no badminton entry there.
In Step 3 I'll check each one's own booking page before adding it or leaving it out.

## Notes

1. **Rocks Lane's listing doesn't match itself.** The name and Playtomic link say "Bishops Park"
   (Fulham, SW6), but the postcode and map point are Rocks Lane's Barnes site (SW13 0DB). Both
   places are inside the area, so this doesn't change in/out. It does affect which venue the
   link opens and how far away it's shown to be. I haven't changed it. Which one did you mean?
2. **Approximate points.** These venues' feeds give no coordinates, so I placed them by street
   address. In Step 3 I'll confirm each exact location from the venue's own page before relying
   on it. Willesden matters most, since it's so close to the edge.
3. **How the polygon changed from the brief.** I moved three edges slightly so the brief's own
   test districts land the right way:
   - Hanwell (W7) is now in;
   - Queen's Park (NW6) is now in;
   - St John's Wood (NW8), east of Maida Vale/Edgware Road, is now out.
   Everything else is as the brief gave it.
4. **Postcode districts.** The brief's in/out cases all pass as tests (`lib/area.test.ts`).
   - **In:** W5, W12, SW3, NW6, SW15, SW13, SW14 and TW9.
   - **Out:** SW18, SW11, SW19, TW7, UB6 and W1 (Marylebone).
   A typed postcode is placed at its district's centre point, so near the edge the result
   follows the district, not the exact street. For example, all of TW10 counts as out, because
   its centre is in Ham. That puts the top of Richmond Hill (TW10) outside even though the brief
   includes it; Richmond town (TW9) is in. Venues are always checked by their own exact point,
   not their district.

## Step 3 outcome (9 December 2026)

I loaded each venue's own booking page once by hand. The 13 badminton venues added as link-only
(`lib/courts/linkOnly.ts`) are:
- **Better:** Gunnersbury Park Sports Hub, Kensington, Phoenix and Shene;
- **Places Leisure:** Roehampton;
- **Everyone Active:** Reynolds, Elthorne, Paddington Rec, Little Venice, Academy Sport and
  Moberly;
- **Lampton Leisure:** Brentford Fountain;
- **leisurecentre.com:** Willesden.

**Left out, because each one's own page lists no badminton:**
- **Putney Leisure Centre:** Places Leisure's page says badminton is "unavailable at this
  centre";
- **Chelsea Sports Centre**, **Acton Centre** and **Twyford**;
- **Westway Sports & Fitness Centre:** its page address returned "not found", and its open
  data lists football and climbing only.

**Osterley** is outside the area.
