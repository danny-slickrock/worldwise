// Phase 1 backlog, Landmark Quiz step 1: the pure photo-pool model — which
// countries a round of "name the country from this landmark" can draw from,
// and the representative photo each one offers.
//
// Unlike every other FEATURE-keyed catalog (rivers.js/mountains.js/oceans.js),
// there is no bundled data file here: a landmark photo is a real, licensed
// photograph, so it only exists once Danny's production ingest + human review
// (ADR 0006, mediaPolicy.js's GALLERY_KIND) has approved it in
// content.country_media. This module is the pure half of that boundary — it
// takes whatever raw rows an eventual fetch hands it and turns them into a
// gameplay pool, exactly the "decision is pure and tested, the IO sits beside
// it" split CLAUDE.md calls load-bearing. The fetch itself (and the engine/UI
// wiring that needs it) is later steps.
//
// No React Native or network import, so test/engine.test.js can exercise this
// directly under tsx.
import { COUNTRIES } from "../data/countries";
import { GALLERY_KIND, formatPhotoCredit } from "./mediaPolicy";

// One representative photo per country, derived from raw content.country_media
// rows that may span many countries at once (unlike mediaPolicy.js's
// galleryFromMediaRows, which only ever reshapes one country's own rows for
// the country-page gallery). Defensive about `status` for the same reason
// mediaPolicy.js is: RLS already hides pending rows from the app, but a
// service-role read (or a test fixture) sees everything.
//
// The lowest `position` wins — the ingest's own stable ranking (ADR 0006), so
// the photo a round shows is the same one the country page's gallery leads
// with, not an arbitrary pick. A row with no position sorts last rather than
// winning by default.
export function landmarksByCountry(rows) {
  const byCode = {};
  if (!Array.isArray(rows)) return byCode;

  for (const row of rows) {
    if (!row || row.kind !== GALLERY_KIND || !row.url) continue;
    if (row.status != null && row.status !== "approved") continue;
    const code = row.country_code;
    if (typeof code !== "string" || !code) continue;

    const position = Number.isInteger(row.position) ? row.position : Infinity;
    const current = byCode[code];
    if (current && current.position <= position) continue;

    byCode[code] = {
      position,
      photo: {
        url: row.url,
        title: typeof row.title === "string" && row.title.trim() ? row.title.trim() : null,
        credit: formatPhotoCredit(row),
      },
    };
  }

  const out = {};
  for (const code of Object.keys(byCode)) out[code] = byCode[code].photo;
  return out;
}

// The countries a Landmark round may actually ask about: real gameplay
// COUNTRIES (never PLACES' territories — a territory has no "which country"
// answer to be, the same reason the Flag Guesser never draws from PLACES),
// narrowed to whichever ones this fetch resolved a photo for. Early on, with
// only a handful of countries ingested (ADR 0006's pilot covers five), this
// is expected to be short — buildLandmarkRound (the engine step) is what
// decides how to fill a full-length round from a short pool, not this.
export function landmarkCountryPool(rows, countries = COUNTRIES) {
  const photos = landmarksByCountry(rows);
  return countries.filter((c) => photos[c.code]).map((c) => ({ ...c, photo: photos[c.code] }));
}
