// Simple original line drawings for the picker cards, in court green.
// Decorative only (aria-hidden): each card's text already names the sport.
import type { SiteSport } from "@/lib/courts/types";

const common = {
  width: 56,
  height: 56,
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "var(--court)",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function TennisBall() {
  return (
    <svg {...common}>
      <circle cx="24" cy="24" r="17" />
      <path d="M10.5 13.5c6 4.5 6 16.5 0 21" />
      <path d="M37.5 13.5c-6 4.5-6 16.5 0 21" />
    </svg>
  );
}

function PadelRacket() {
  return (
    <svg {...common}>
      <path d="M20 6c7.2 0 13 5.4 13 12.5 0 6-3.6 10.5-8.6 12.6L22 36h-4l-2.4-4.9C10.6 29 7 24.5 7 18.5 7 11.4 12.8 6 20 6Z" />
      <path d="M18 36v7.5a2 2 0 0 0 4 0V36" />
      <circle cx="15" cy="15" r="1.2" />
      <circle cx="20" cy="13" r="1.2" />
      <circle cx="25" cy="15" r="1.2" />
      <circle cx="15" cy="21" r="1.2" />
      <circle cx="20" cy="19" r="1.2" />
      <circle cx="25" cy="21" r="1.2" />
      <circle cx="20" cy="25" r="1.2" />
    </svg>
  );
}

function Shuttlecock() {
  return (
    <svg {...common}>
      <path d="M18.5 32.5a5.5 5.5 0 1 0 11 0Z" />
      <path d="M18.5 32.5 11 7h26l-7.5 25.5" />
      <path d="M21 32.5 19 7M24 32.5V7M27 32.5 29 7" />
      <path d="M13.5 15.5h21M15.8 23.5h16.4" />
    </svg>
  );
}

export function SportIcon({ sport }: { sport: SiteSport }) {
  if (sport === "tennis") return <TennisBall />;
  if (sport === "padel") return <PadelRacket />;
  return <Shuttlecock />;
}
