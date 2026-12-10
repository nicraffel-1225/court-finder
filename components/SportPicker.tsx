"use client";

// The three big sport cards on "/". Each is a plain link, so it works with no
// JavaScript; the script only adds the "Last time" mark (from localStorage,
// never an automatic redirect) and remembers a choice when a card is used.
import { useEffect, useState } from "react";
import { SITE_SPORTS, type SiteSport } from "@/lib/courts/types";
import { SportIcon } from "./SportIcons";
import { recallSport, rememberSport, SPORT_LABEL } from "./sports";

export function SportPicker({ counts }: { counts: Partial<Record<SiteSport, number>> }) {
  const [lastSport, setLastSport] = useState<string | null>(null);

  useEffect(() => {
    // Read after the first paint: the server can't know what this browser chose.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLastSport(recallSport());
  }, []);

  return (
    <ul className="sport-cards">
      {SITE_SPORTS.map((sport) => {
        const count = counts[sport];
        const isLast = sport === lastSport;
        return (
          <li key={sport}>
            <a
              href={`/${sport}`}
              className="sport-card"
              data-last={isLast || undefined}
              onClick={() => rememberSport(sport)}
            >
              {isLast && <span className="sport-card-last">Last time</span>}
              <SportIcon sport={sport} />
              <span className="sport-card-name">{SPORT_LABEL[sport]}</span>
              {count != null && (
                <span className="sport-card-count">
                  {count} {count === 1 ? "venue" : "venues"}
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
