import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { AREA_LINE } from "@/components/sports";
import { SportPicker } from "@/components/SportPicker";
import { venueCountFor } from "@/lib/courts/registry";
import { SITE_SPORTS, type SiteSport } from "@/lib/courts/types";

// "/" is the sport picker (docs/briefs/badminton.md, 9 December 2026). It
// fetches nothing from any booking site: counts come from the venue lists.
// Dynamic only so an old tennis link with parameters can be redirected.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Court Finder: tennis, padel and badminton courts in West London",
  description: "Find a free tennis, padel or badminton court in West London, from Ealing to Hyde Park, plus Putney, Barnes and Richmond.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function venueCounts(): Partial<Record<SiteSport, number>> {
  const counts: Partial<Record<SiteSport, number>> = {};
  for (const sport of SITE_SPORTS) {
    try {
      counts[sport] = venueCountFor(sport);
    } catch (err) {
      // A count is a nice extra: if it can't be worked out, show the card without one.
      console.warn(`Picker: couldn't count ${sport} venues:`, err);
    }
  }
  return counts;
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  // Before the picker, "/" was the tennis page. Keep any old link with
  // parameters (e.g. "/?postcode=W5&day=2026-12-12") working.
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const v of Array.isArray(value) ? value : [value]) {
      if (v != null) query.append(key, v);
    }
  }
  if (query.size > 0) redirect(`/tennis?${query.toString()}`);

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Logo />
        </div>
      </header>
      <main className="page picker">
        <h1 className="picker-heading">Find a free court in West London</h1>
        <SportPicker counts={venueCounts()} />
        <p className="picker-area">{AREA_LINE}</p>
        <footer className="site-footer">
          <p>Court Finder shows free courts. Booking and payment happen on each venue&apos;s own site.</p>
        </footer>
      </main>
    </>
  );
}
