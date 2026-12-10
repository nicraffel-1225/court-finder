"use client";

// The small Tennis / Padel / Badminton switch in each finder's header, plus
// the "Check again" link. Both keep the postcode and the day currently
// selected (which lives in FilterProvider, client-side), so switching sport
// or re-checking doesn't drop you back to today.
import Link from "next/link";
import { useEffect } from "react";
import { SITE_SPORTS, type SiteSport } from "@/lib/courts/types";
import { useFilters } from "./FilterProvider";
import { finderHref, rememberSport, SPORT_LABEL } from "./sports";

function useSelectedDayParam(): string | null {
  const { days, selectedDay } = useFilters();
  // Today is the default, so it doesn't need to be in the link.
  return selectedDay === days[0] ? null : selectedDay;
}

export function SportSwitch({ sport, postcode }: { sport: SiteSport; postcode: string | null }) {
  const day = useSelectedDayParam();

  // Landing on a finder (from the picker, the switch or a shared link) counts
  // as choosing that sport, for the picker's "Last time" mark.
  useEffect(() => {
    rememberSport(sport);
  }, [sport]);

  return (
    <nav className="sport-switch" aria-label="Choose a sport">
      {SITE_SPORTS.map((s) => (
        <Link
          key={s}
          href={finderHref(s, { postcode, day })}
          className="sport-switch-option"
          aria-current={s === sport ? "page" : undefined}
        >
          {SPORT_LABEL[s]}
        </Link>
      ))}
    </nav>
  );
}

function RefreshIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 4v6h6M20 20v-6h-6M5.5 15a7 7 0 0 0 12.3 2.5M18.5 9A7 7 0 0 0 6.2 6.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckAgain({ sport, postcode }: { sport: SiteSport; postcode: string | null }) {
  const day = useSelectedDayParam();
  return (
    <Link className="check-again" href={finderHref(sport, { postcode, day })} aria-label="Check times again">
      <RefreshIcon />
      <span className="check-again-label">Check again</span>
    </Link>
  );
}
