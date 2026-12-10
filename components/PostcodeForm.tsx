// A plain GET form: submitting it reloads this sport's page with
// "?postcode=…", so it works with no JavaScript and the result is a link you
// can share. The postcode is only used on this site (lib/area.ts) — it's
// never sent anywhere else.
import type { SiteSport } from "@/lib/courts/types";

export function PostcodeForm({ sport, postcode }: { sport: SiteSport; postcode: string | null }) {
  return (
    <form className="postcode-form" action={`/${sport}`} method="get" role="search">
      <label className="postcode-label" htmlFor="postcode">
        Your postcode
      </label>
      <div className="postcode-row">
        <input
          id="postcode"
          name="postcode"
          className="postcode-input"
          defaultValue={postcode ?? ""}
          placeholder="e.g. W5 3QR"
          autoComplete="postal-code"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={10}
        />
        <button type="submit" className="postcode-button">
          Show nearest first
        </button>
      </div>
    </form>
  );
}
