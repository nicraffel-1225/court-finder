import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Finder } from "@/components/Finder";
import { isSiteSport } from "@/lib/courts/types";

// Every visit should see real current availability, not a snapshot baked
// in at build/deploy time (CLAUDE.md architecture rule 4).
export const dynamic = "force-dynamic";

type Params = Promise<{ sport: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.trim() ? v.trim() : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { sport } = await params;
  if (!isSiteSport(sport)) return {};
  return {
    title: `Court Finder: ${sport} courts in West London`,
    description: `Free ${sport} courts in West London from Ealing to Hyde Park, plus Putney, Barnes and Richmond, with a link to book on each venue's own site.`,
  };
}

export default async function SportPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const { sport } = await params;
  if (!isSiteSport(sport)) notFound();
  const query = await searchParams;
  const day = first(query.day);
  return (
    <Finder
      sport={sport}
      postcode={first(query.postcode)}
      day={day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null}
    />
  );
}
