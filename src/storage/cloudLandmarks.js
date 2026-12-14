// Phase 1 backlog, Landmark Quiz step 2: the IO half of the photo-pool
// boundary landmarkPool.js (step 1) defines. Every other mode's pool is a
// bundled catalog read synchronously; a landmark photo only exists once
// Danny's production ingest + review has approved a content.country_media
// row, so this is the first pool that comes from a live fetch spanning MANY
// countries at once — nothing else in the app does that today
// (contentSource.js's fetchCountry() is strictly per-country).
//
// Public content, the same as contentSource.js — no signed-in user required,
// since content.* grants select to anon and authenticated alike. RLS already
// narrows this to approved rows (see the country-media review migration);
// the kind filter here just keeps a hero row from ever reaching a landmark
// fetch. Returns the raw rows landmarksByCountry()/landmarkCountryPool()
// expect — no reshaping here, same split as every other pure/IO pair.
import { supabase } from "../lib/supabase";
import { GALLERY_KIND } from "../game/mediaPolicy";

// content.* is a separate schema from the user domain (see contentSource.js).
const CONTENT_SCHEMA = "content";

// Named explicitly rather than select("*"), the same reasoning
// contentSource.js gives: a column added later can't start silently
// inflating this fetch. `status` rides along defensively — RLS already
// hides pending rows from the app, but landmarkPool.js's own status check
// exists for a service-role read seeing everything, same as mediaPolicy.js's
// heroFromMediaRows().
const LANDMARK_MEDIA_COLUMNS =
  "country_code, kind, url, title, position, author, license, status";

// Never throws. A landmark round with no pool is step 4's "coming soon"
// empty state, not a crash — `error` lets a caller tell that apart from a
// genuine zero-row pool, the same distinction fetchRoundResults() draws.
export async function fetchLandmarkMedia(client = supabase) {
  try {
    const { data, error } = await client
      .schema(CONTENT_SCHEMA)
      .from("country_media")
      .select(LANDMARK_MEDIA_COLUMNS)
      .eq("kind", GALLERY_KIND);
    if (error) return { rows: [], error };
    return { rows: data ?? [], error: null };
  } catch (error) {
    return { rows: [], error };
  }
}
