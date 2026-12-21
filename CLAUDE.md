# CLAUDE.md — Worldwise

Guidance for Claude Code (and any AI collaborator) working in this repo.

## What this is

**Worldwise** is the flagship product of **Slickrock Studio**: a geography learning
platform that teaches *how the world works* through curiosity, context, and games —
not rote memorization. This repo is the **Phase 1 prototype**: a suite of geography
games for web + mobile.

Guiding principle: every feature should make someone more curious about the world.
Answer "why should I care?", not just "where is it?".

## Stack

- **Expo** (React Native + React Native Web) — one codebase runs on web, iOS, Android.
- Plain **JavaScript + JSX** (no TypeScript yet; `tsconfig.json` is for the parse/CI check only).
- **react-native-svg** for country outlines.
- Lightweight **state-based navigation** in `App.js` (no navigation library yet — add one
  deliberately when the screen count justifies it).

## Commands

```bash
npm install        # install deps
npm run web        # run in browser
npm start          # run on device via Expo Go (QR code)
npm test           # pure-logic engine tests (tsx, fast)
npm run typecheck  # tsc --noEmit parse/JSX check
npm run lint       # eslint (expo config)
npm run format     # prettier
npm run build:brand   # rasterize the app icon / adaptive icon / favicon / splash
                      #   from src/game/brandMark.js. Only needed if the mark changes
```

Backend (Phase 2+, needs Docker for the local stack):

```bash
npx supabase start     # local Postgres + Auth on :54321 (Studio :54323)
npx supabase db reset  # reapply every migration from scratch locally — the real schema check
npx supabase db push   # apply migrations to the linked cloud project (needs the DB password)
npx supabase stop      # shut the local stack down
```

Always keep `npm run web` and `npm test` green before committing.

**Auth/DB changes deserve more than a green test run.** The tests are pure, so they never touch
Postgres, RLS, or the UI. Two checks have each already caught a real bug that tests and typecheck
both missed: `supabase db reset` against a local Postgres (RLS policies without table GRANTs =
"permission denied" on every query), and driving the actual app in a browser (a client option that
silently dropped every web auth callback). If a change touches the schema or the session, run them.

**Three ways a correct-looking schema still returns nothing.** Each of these fails identically from
the client — an empty result or a permission error — and none is caught by tests or typecheck:
1. **RLS without GRANTs.** A policy says *which rows*; it never grants the table. Missing grants =
   "permission denied" on every query. Grant explicitly in the migration.
2. **A schema PostgREST doesn't serve.** Only `public` + `graphql_public` are exposed by default, so
   a custom schema (`content`) 404s with flawless grants and RLS. `config.toml` fixes local; the
   cloud project needs it set by hand in the Dashboard, and **no migration can carry that setting**.
3. **RLS enabled with no policy for the command.** RLS defaults to deny, so a `select`-only policy
   is what makes content public-read *and* write-protected — the absence of a write policy is the
   protection, not an oversight.

## Architecture

```
App.js                     # App shell: holds ONE nav object (game/navigation.js) + global
                           #   progress/settings/interests + sync wiring. Renders the current
                           #   route inside AppChrome; no per-screen `returnTo` bookkeeping
src/
  constants.js             # Tunable gameplay numbers (round length, options, XP formula)
  theme.js                 # Design tokens — the single source of visual truth
  data/countries.js        # Country dataset + flagUrl()/outlineUrl() helpers
  data/whyItMatters.js     # Per-country "why it matters" facts (the context card)
  data/learningPaths.js    # M2.4 step 1: learning-path content model — one path per region, nodes
                           #   ordered easy→hard, derived from countries.js. getLearningPath(id)
  data/countryPages.js     # M2.2 country-page content model: getCountryPage(code) + hero (Brazil).
                           #   Since M2.3.5 this is the SEED SOURCE for Postgres and the offline
                           #   baseline — the same data, serving both ends
  data/contentSource.js    # M2.3.5 IO: fetchCountry(code) — Supabase + AsyncStorage cache + fallback.
                           #   Since the country-photo work it also embeds the approved hero row, so
                           #   country + photo share one request and one cache entry
  data/interests.js        # M2.3.6: interest catalog — stable slug + label + glyph, display order
  data/countryTopics.js    # Country-page fact sections: allowlist + label + glyph (colours in theme)
  data/achievements.js     # M2.5 step 1: badge catalog — slug/label/description/glyph/metric/threshold
  data/territories.js      # The 8 non-sovereign places the map draws — Greenland, Antarctica,
                           #   Western Sahara, Kosovo, Puerto Rico, New Caledonia, the Falklands,
                           #   the French Southern Lands. Each carries a `status` line
  data/worldMap.js         # AUTO-GENERATED paths: COUNTRY_PATHS (167 drawn states) +
                           #   TERRITORY_PATHS (8) + MICRO_PATHS (29 point symbols) + MAP_PATHS
  data/worldGeo.js         # M2.3.7: the globe's geometry — worldMap.js's pixels inverted back to
                           #   unit vectors at module load. Derived, never hand-edited
  game/questions.js        # Quiz engine: buildRound(mode) + buildDaily() → question objects
  game/scoring.js          # computeXp(score) — single source of truth for XP
  game/higherLower.js      # PURE Higher or Lower: fair-pair comparison, round building, the
                           #   superlinear streak bonus, and the value readout
  data/countryMetrics.js   # Bundled comparable numbers (population, area, land borders) derived
                           #   from countryContent.js — synchronous, no network
  data/currencies.js       # M2.7 step 1: code → { name, iso } currency lookup, sibling to
                           #   countryMetrics.js/countryTerrain.js rather than a COUNTRIES change.
                           #   Hand-compiled (no structured currency field in the Factbook/Wikidata
                           #   pipeline yet), the same way COUNTRIES' own `capital` column was
  data/languages.js        # M2.7 step 2: code → language-name lookup, sibling to currencies.js
                           #   and hand-compiled the same way — except a language, unlike a
                           #   currency, often has no single legal answer, so this picks whichever
                           #   co-official language is most commonly cited as primary. ALSO_OFFICIAL
                           #   lists the other co-official ones: accepted when TYPED (Medium/
                           #   Hard), never offered as a wrong option on Easy
  data/nationalAnimals.js  # M2.7 step 3: code → national-animal-name lookup, sibling to
                           #   currencies.js/languages.js, hand-compiled the same way — the LEAST
                           #   codified of the three, since fewer than half these states have ever
                           #   legislated one; where none exists this picks whichever animal is
                           #   most commonly cited (coat of arms, flag motif, naming origin)
  data/foodOrigin.js       # M2.7 step 4: code → dish-name lookup, sibling to currencies.js/
                           #   languages.js/nationalAnimals.js, hand-compiled the same way — "origin"
                           #   is a judgment call even more often than a national animal is, since
                           #   cuisines cross borders constantly (Jollof rice Ghana/Nigeria, pavlova
                           #   Australia/New Zealand, arepas Colombia/Venezuela, couscous across the
                           #   Maghreb, and more — real shared/disputed claims, not catalog noise)
  data/cities.js           # M2.7 step 5: code → largest-city-name lookup, sibling to currencies.js/
                           #   languages.js/nationalAnimals.js/foodOrigin.js, hand-compiled the same
                           #   way. The dataset that makes City Quiz distinct from Capital Quiz: most
                           #   countries' largest city IS their capital, but 37 of 196 genuinely
                           #   diverge (Turkey/Istanbul, Brazil/São Paulo, Nigeria/Lagos, and more)
  data/rivers.js           # M2.7 step 6: the first FEATURE-keyed data file (Rivers/Mountains/
                           #   Oceans), unlike currencies.js/languages.js/nationalAnimals.js/
                           #   foodOrigin.js/cities.js's per-country shape — keyed by RIVER, each
                           #   entry carrying every country it flows through, since the question's
                           #   subject is the river rather than one country. Fully wired end to end
                           #   (buildOne("river", …), buildRiverRound(), MODES.river, the Home tile)
  data/mountains.js        # M2.7 step 7.1: the second FEATURE-keyed data file, same shape as
                           #   rivers.js — keyed by RANGE, each entry carrying every sovereign state
                           #   it crosses. Pure data model + lookups only so far (countriesForRange,
                           #   rangesThrough) — no buildOne() branch yet (that's step 7.2)
  data/oceans.js           # M2.7 step 8.1: the third and last FEATURE-keyed data file, same shape
                           #   as rivers.js/mountains.js — keyed by OCEAN (Pacific/Atlantic/Indian/
                           #   Arctic only; the Southern Ocean has no sovereign-state entry to ask
                           #   about), each carrying every state with a coastline on it. Pure data
                           #   model + lookups only so far (countriesForOcean, oceansThrough) — no
                           #   buildOne() branch yet (that's step 8.2)
  game/progress.js         # PURE progress/streak logic — no storage, no network
  game/cloudSync.js        # PURE local-shape ⇄ Postgres-row mapping + max-merge
  game/syncStatus.js       # PURE M2.1: sync-health state machine — idle/ok/retrying/failed, and
                           #   describeSyncState() deciding what the player is told
  game/syncStore.js        # M2.1: the session's observable sync-health store. Mutable but RN-free
                           #   on purpose, so the pure suite can drive it
  game/syncPolicy.js       # PURE: which sink gets a round (or an interest write); whether to migrate
  game/contentSync.js      # PURE country-page ⇄ content.countries row mapping (both directions)
  game/contentPolicy.js    # PURE content cache: keys, content_version freshness, fallback resolver
  game/mediaPolicy.js      # PURE country photos: Wikidata P18 → Commons title, licence extraction,
                           #   Storage key/URL derivation, the credit line, and the transform-URL
                           #   ladder. Imported by BOTH the Node ingest script and the app
  game/landmarkPool.js     # PURE Phase 1 backlog, Landmark Quiz step 1: raw content.country_media
                           #   rows (spanning many countries) → one representative photo per
                           #   country, approved+landmark rows only, lowest position wins, narrowed
                           #   to real gameplay COUNTRIES (never a PLACES territory). The pure half
                           #   of the row→pool IO boundary; the fetch and the engine/UI wiring are
                           #   later steps
  game/brandMark.js        # PURE geometry for the compass mark: star points, ring, the
                           #   orthographic graticule, the three tones, and the kit's
                           #   level-of-detail rule. Shared by the RN component AND the Node
                           #   rasterizer — one source, so the app icon and the loading mark
                           #   are provably the same shape
  game/navigation.js       # PURE nav core: per-tab stacks (push/pop/switch/replace), route⇄URL
                           #   serialization, and popstate reconciliation. The single source of
                           #   truth for where you are and what Back means
  game/colorScheme.js      # PURE: system|light|dark preference x OS -> the scheme drawn
  lib/appearance.js        # IO beside it: reads the OS (useColorScheme), applies the scheme
                           #   to theme.js during render, syncs the web document/theme-color
  components/AppearanceSetting.js # System · Light · Dark, on Profile signed in AND signed out
  game/layout.js           # PURE responsive-chrome policy: bottom bar vs side rail, rail width,
                           #   whether the rail spells out its labels. One breakpoint decision
  game/interestPolicy.js   # PURE M2.3.6: validate/normalize an interest selection against the catalog
  game/practicePrefsPolicy.js # PURE M2.8 step 1: practice-preferences shape (focusRegions/difficulty/
                           #   streakGoal) + normalizePracticePrefs(). Reuses learningPaths.js's
                           #   regions and constants.js's DIFFICULTIES rather than new catalogs
  game/practicePrefsSync.js # PURE M2.8 step 2: practice prefs ⇄ the profiles row's own
                           #   difficulty_pref/focus_regions/streak_goal columns (no new join
                           #   table — difficulty_pref/focus_regions were seeded into profiles back
                           #   in M2.1 for this exact milestone). mergePracticePrefs() gives each
                           #   field its own merge rule rather than one blanket policy: focusRegions
                           #   unions, streakGoal takes the higher value, difficulty keeps whichever
                           #   side actually chose one away from the default
  game/interestPrompt.js   # PURE M2.3.6 step 6: the sign-up prompt gate — asked once, a skip counts
                           #   as answered, never re-nagged. Also owns Skip-vs-Cancel for the screen's
                           #   two contexts (step 7)
  game/onboardingPolicy.js # PURE Phase 1 backlog, Onboarding step 1: the first-run gate — same
                           #   asked-once/never-nagged shape as interestPrompt.js, but DEVICE-level
                           #   rather than signed-in-gated, since onboarding has to work before
                           #   anyone has an account. Also the "how to play" content (ONBOARDING_STEPS)
  game/contentChunks.js    # PURE M2.9 step 2: country row → retrievable chunks. Every chunk names
                           #   its country; indexes are positional (the upsert key)
  game/ragRanking.js       # PURE M2.9 step 3: interest-aware re-rank. Re-rank never filter; zero
                           #   interests degrades to the general ordering
  game/ragPrompt.js        # PURE M2.9 step 3: the grounding contract, source formatting, citation
                           #   parsing, and the measured similarity floor
  game/askLimits.js        # PURE M2.9 step 3-4: question validation, sliding-window rate limit,
                           #   and the durable per-user daily cap
  game/askGuardrails.js    # PURE M2.9 step 4: narrow safety screen. Matches requests for harmful
                           #   instructions, never topics — geography is legitimately full of war
  game/interestSync.js     # PURE M2.3.6: interest slugs ⇄ profile_interests rows, union-merge, diff
  game/mapZoom.js          # PURE zoom/pan math for the World Map screen (pinch/wheel/drag, clamped)
  game/globeRaster.js      # PURE inverse orthographic: for every pixel in the disc, which point of
                           #   the Earth is there? Fills an RGBA buffer from an equirectangular source
  game/mapLabels.js        # PURE label geometry: monospaced text width, and placing a hover tooltip
                           #   so it never covers the country it names or runs off the viewBox
  game/terrainTint.js      # PURE terrain classifier: reads a country's own Factbook climate and
                           #   landform prose (moisture, relief, the far north) with latitude as the
                           #   thermal axis. Latitude alone is only the fallback
  data/countryTerrain.js   # code → terrain class, resolved once from countryContent.js
  game/countryRound.js     # PURE "Play with X": the fact questions (borders, region, population,
                           #   area) that make a round about ONE country
  game/mapHitTargets.js    # PURE bounding-box + enlarged tap targets for small countries on the World Map
  game/mapRegions.js       # PURE region bounds + scale/pan math for the World Map's region-zoom presets
  game/globeProjection.js  # PURE M2.3.7: orthographic projection, horizon clipping, limb arcs,
                           #   the graticule (lat/lng grid, step 4.2)
  game/globeMotion.js      # PURE M2.3.7: spin/wrap/clamp, antimeridian-safe region centers + framing
  game/locatorRound.js     # PURE M2.3.7 step 2: Country Locator on the globe — neighbourhood
                           #   candidate selection, framing so all choices are visible, fill states,
                           #   and non-overlapping tap geometry
  game/masteryPolicy.js    # PURE: per-COUNTRY progress — new / inProgress / mastered — mined from
                           #   game_results.countries. An INDICATOR, never a gate: no node is ever
                           #   locked, for any player, in any path (a test pins it)
  game/achievementPolicy.js # PURE M2.5 step 1: computeAchievements(progress, results) — badge
                           #   unlock state + progress ratio, mined from progress.js/game_results
  game/levelPolicy.js      # PURE M2.5 step 5: computeLevel(xp) — an escalating leveling curve off
                           #   LEVEL_XP_BASE/LEVEL_XP_GROWTH (constants.js): current level, XP
                           #   banked toward the next, and a 0..1 progress ratio
  game/collectionPolicy.js # PURE M2.5 step 6.2: computeCollections(results, countries) — folds
                           #   game_results.countries into per-region collected/total/progress,
                           #   mined the same way masteryPolicy/achievementPolicy are. No UI yet
  game/bestTimePolicy.js   # PURE: Pro stopwatch personal bests. Keyed mode|tier|length;
                           #   more correct wins, then faster; a 0-score run is never a best.
                           #   Local-first (storage/personalBests.js), merged with bests derived
                           #   from game_results' tier/elapsed_ms (20261104120000). NO Pro game
                           #   counts down — Pro quiz rounds and both marathons are stopwatches
  game/questionCount.js    # PURE: questions per round — 10 for free, 2..unlimited for Pro
                           #   (hasFeature("questionCount")). Unlimited reaches buildRound as
                           #   Infinity and is resolved THERE to "the whole pool, once" —
                           #   never passed on to a helper that fills by repeating
  game/entitlements.js     # PURE M2.12 step 1: free|pro catalog + isUnlocked(mode, tier).
                           #   DEFAULT_TIER is "pro" — flipping that one constant is the
                           #   whole paywall; every call site already exists
  data/difficulties.js     # PURE M2.12 step 2: INTERACTION difficulty per mode (how you
                           #   answer). ORTHOGONAL to constants.js's DIFFICULTIES, which is
                           #   the country POOL filter (famous vs obscure). isTierBuilt()
                           #   separates "picked" from "buildable"
  game/answerMatch.js      # PURE M2.12 step 3: match | close | miss. The 0.90 ratio is a
                           #   SAFETY property — iceland/ireland, iran/iraq and gambia/zambia
                           #   are each ONE edit apart. Variants come from the alias table,
                           #   never from loosening the fuzz
  game/shapeSimilarity.js  # PURE M2.12 step 4: which outlines LOOK alike. Normalized to each
                           #   country's own bbox (so it measures shape, not area), 16x16
                           #   grid, Jaccard, aspect-penalised. Feeds Shape Expert
  game/locatorTiers.js     # PURE M2.12 step 5: the globe's four locator tiers. highlight and
                           #   restrictToCandidates move TOGETHER; borders-off implies terrain
  game/marathon.js         # PURE M2.12 step 7: the timed-run engine behind both pro games.
                           #   NEVER reads the clock — `now` is a parameter, and `isMatch` is
                           #   injected, which is why step 8 reused it untouched. Two clocks:
                           #   `durationMs: null` is a STOPWATCH (Name Every Country — counts
                           #   up, ends when done or on Finish); otherwise a countdown (Flags).
                           #   marathonRoundResult() persists a sitting via game_results.countries
  game/marathonTiers.js    # PURE M2.12 steps 7-8: a marathon tier as (prompt, answer) rather
                           #   than as branches — which is why the flag game needed no new UI
  game/speedRound.js       # PURE Phase 1 backlog, Speed Round steps 1 & 3: the free 60s-sprint
                           #   engine — a countdown clock + comboMultiplier(streak), scored by a
                           #   capped combo multiplier rather than marathon.js's single-pool count.
                           #   Takes a plain right/wrong boolean like marathon.js does, never a
                           #   target itself, since a sprint question can be any mixed free-mode
                           #   question shape. speedRoundResult() (step 3) builds the persisted
                           #   round object the same way marathonRoundResult() does, via the
                           #   existing countriesFromHistory() — xp: 0, a sprint awards its own score
  game/reviewPolicy.js     # PURE M2.12 step 9: per-country accuracy/recency -> a REASON
                           #   (recent-miss | low-accuracy | stale). Never-seen is a fourth
                           #   state, deliberately excluded from the study list
  game/leaderboardPolicy.js # PURE M2.6 step 1: rankLeaderboard(entries, currentUserId) — competition
                           #   ranking (ties share a rank) + a deterministic tie-break; topWithYou()
                           #   is the top N plus the player's own row when they're outside it. Also
                           #   step 3's entryFromLeaderboardRow() — leaderboard_global row ⇄ entry
                           #   shape, kept pure and tested rather than folded into the IO file
  game/shareCard.js        # PURE M2.6 step 6.1: buildDailyShareText({score, total, streak, rank}) —
                           #   the shareable Daily Challenge summary text. streak/rank are optional
                           #   since neither is available the instant a round ends (streak lives in
                           #   App.js's progress; rank needs its own leaderboard_daily fetch)
  hooks/useGlobeGestures.js # Drag-to-spin, pinch/wheel-to-zoom and flick momentum for a GlobeMap.
                           #   Used by BOTH the Explore map and the Country Locator
  auth/redirectPolicy.js   # PURE auth-redirect selection
  auth/redirect.js         # Platform lookups feeding redirectPolicy
  auth/AuthProvider.js     # Session context: user/session/loading + sign-in/out
  lib/supabase.js          # Supabase client (env-configured; publishable key)
  lib/history.js           # Web-history IO for navigation.js — pushState/popstate. No-op on native
  storage/progress.js      # AsyncStorage progress cache
  storage/cloudProgress.js # Cloud IO: upsert stats, log results, migrateLocalToCloud()
  storage/interests.js     # M2.3.6: AsyncStorage interest-selection cache
  storage/cloudInterests.js # M2.3.6 IO: fetch/push profile_interests rows, migrateLocalInterestsToCloud()
  storage/onboarding.js    # Phase 1 backlog, Onboarding step 2: AsyncStorage read/write for the
                           #   "completed" flag feeding onboardingPolicy.js's resolveOnboarding(),
                           #   same single timestamp-or-null shape as storage/interests.js's
                           #   INTERESTS_ASKED_KEY
  storage/practicePrefs.js # M2.8 step 2: AsyncStorage practice-preferences cache (focusRegions/
                           #   difficulty/streakGoal), same shape as storage/interests.js
  storage/cloudPracticePrefs.js # M2.8 step 2 IO: fetchPracticePrefs()/pushPracticePrefs() read/
                           #   update the signed-in player's own profiles row (difficulty_pref/
                           #   focus_regions/streak_goal) — never a second table — plus
                           #   migrateLocalPracticePrefsToCloud() for first sign-in
  storage/cloudLeaderboard.js # M2.6 step 3 IO: fetchGlobalLeaderboard(user, client) reads
                           #   public.leaderboard_global — signed-in only, the view grants
                           #   `authenticated` alone. Read by LeaderboardScreen (M2.6 step 4).
                           #   M2.6 step 5.3 adds fetchDailyLeaderboard(user, dayKeyString,
                           #   client), the same shape over public.leaderboard_daily, filtered
                           #   to the CALLER's own dayKey() — never a server-side "today"
  storage/cloudLandmarks.js # Phase 1 backlog, Landmark Quiz step 2: fetchLandmarkMedia(client) —
                           #   the first fetch spanning MANY countries at once rather than one
                           #   (contentSource.js's fetchCountry() is per-country). Public content,
                           #   no signed-in user required; returns the raw content.country_media
                           #   rows landmarkPool.js's landmarksByCountry()/landmarkCountryPool()
                           #   expect. No engine/UI wiring yet — that's steps 3-4
  components/QuizScreen.js  # One reusable quiz surface powering every mode
  components/WorldMap.js    # Flat tappable world map. SUPERSEDED by GlobeMap for the Country
                           #   Locator (M2.3.7 step 2); kept until the globe is checked on a device
  components/ExploreMap.js  # M2.3: flat tappable world map. SUPERSEDED by GlobeMap on the Explore
                           #   screen (M2.3.7); kept as the fallback until the globe is checked on a device
  components/GlobeMap.js    # M2.3.7: the globe — reprojects per frame, back face genuinely absent.
                           #   Terrain-shaded by climate band; hover tooltip; optional highlightCode
  components/CountryGlobe.js # The country page's hero: the globe spun to this country, lit up
  components/GlobeCard.js   # The globe on Home — the same GlobeMap and gestures, not a picture.
                           #   Square, because the SVG fits its square viewBox to the SHORTER side:
                           #   any non-square stage throws the difference away as empty ground
  components/BasemapToggle.js # Terrain ↔ simple map, on every globe. Reads settings.basemap
  components/GlobeTexture.js # WEB ONLY: the reprojected photographic basemap, on a <canvas> under
                           #   the SVG. Native has no canvas, so it falls back to classified fills
assets/globe/earth-relief.jpg # NASA Blue Marble, 2048x1024, PUBLIC DOMAIN. Bundled, not fetched
scripts/build-globe-texture.mjs # Rebuilds it from Wikimedia Commons (npm run build:globe-texture)
  components/CountryGallery.js # ADR 0006: approved landmark photos as a swipeable strip of
                           #   CountryPhoto cards, lazy-loaded as it scrolls, never gated on onLoad
  components/CountryPhoto.js # The approved hero photograph on a country page: reserved aspect
                           #   ratio, theme-toned placeholder, transform-URL fallback, credit caption
  components/FlagImage.js  # Quality step 1: a country flag `<Image>` with the same onError
                           #   fallback CountryOutline/CountryPhoto already have — a themed glyph
                           #   over the caller's own box, no layout shift. Used by QuizScreen,
                           #   LearningPathScreen, MarathonScreen, SpeedRoundScreen
  components/CompassMark.js # The mark, DRAWN (not a PNG): crisp at 1024, legible at 16, and
                           #   it comes apart — parts="globe" (ring + graticule) vs
                           #   parts="needle" (star + pivot), which is what SpinningMark needs
  components/Wordmark.js    # The lockup: mark + the two-tone name. Every brand rule the
                           #   wordmark has to keep lives here instead of being retyped
  components/SpinningMark.js # The loading indicator: the needle HUNTS (fast/slow/fast), the
                           #   globe drifts the other way at 1/20 the rate, a halo breathes on
                           #   the needle's period, and a finished load SETTLES on north
  components/BrandLoader.js # A whole-screen or whole-panel wait. Owns the kit's "no spinners
                           #   under 1s" rule as a `delay`, so a fast load shows nothing at all
  components/Skeleton.js    # Loading with a KNOWN SHAPE: 10% brand tint + a cream sweep.
                           #   Reserves the layout, so nothing jumps when content lands
  components/Material.js    # The kit's four composite grounds, drawn with react-native-svg —
                           #   base → ramp → grain → glow, in that order. <MaterialSurface>
                           #   is the ground-with-content-on-it form
  components/AnimatedNumber.js # A number that counts to its new value. Never animates its
                           #   FIRST value; `from` is the one exception (a round's XP award)
  components/ProgressTrack.js  # The kit's 8px pill, animated, reduce-motion aware
  components/PressableTint.js  # The press/hover vocabulary: tint + a spring sink on touch,
                           #   an e2 lift + lakewater border on pointer
  components/Glass.js      # Frosted glass chrome: web backdrop-filter / native expo-blur
  components/AppChrome.js   # The persistent nav shell: wraps the current screen, swaps
                           #   TabBar↔NavRail on layout.js's breakpoint. chrome={false} = focus mode
  components/TabBar.js      # Bottom tabs (mobile) — takes tabs as data, so it's extensible
  components/NavRail.js     # Left rail (desktop) — same data contract as TabBar, icons-only when narrow
  screens/HomeScreen.js    # The Play tab: the game hub
  screens/SettingsScreen.js # The Settings tab: appearance, sound, map style, interests, practice
  components/SegmentedSetting.js # One labelled segmented row — every Settings choice
  screens/ProfileScreen.js # The Account tab: signed-in identity, synced stats, where you stand
  screens/SignInScreen.js  # Magic link + Continue with Google
  screens/InterestsScreen.js # M2.3.6 step 1: "what are you curious about?" multi-select + Skip
  screens/PracticePrefsScreen.js # M2.8 step 3: "how do you want to practice?" — focus-region chips,
                           #   a difficulty chip row, and a streak-goal stepper, reached from a
                           #   "Practice" row on Profile. Sibling to InterestsScreen.js (same
                           #   pick/Done shape) but a separate screen and route — regions/difficulty/
                           #   goal are a distinct system from topic interests, per CLAUDE.md's M2.8
                           #   framing, even though both are chip pickers over a catalog
  screens/CountryPageScreen.js # M2.2 country page: outline hero, facts, neighbors, related games
  screens/CountryIndexScreen.js # M2.2 browsable/searchable country index
  screens/WorldMapScreen.js # M2.3: tap-to-explore world map with pinch/scroll-zoom + drag-to-pan
  screens/LearningPathScreen.js # M2.4: nav seam (step 3) + mastery states/tapping a node (step 4)
                           #   + a region-pill row generalizing to all five paths (step 5)
                           #   + fade/rise-in + fade/settle-out transitions (step 6.4)
  screens/GameSetupScreen.js # M2.12 step 2: the pre-game difficulty menu (/game/<mode>)
  screens/MarathonScreen.js # M2.12 steps 7-8: BOTH pro marathons. Owns the one real clock
                           #   and the rendering; every decision about the run is marathon.js
  screens/SpeedRoundScreen.js # Phase 1 backlog, Speed Round step 3: the free 60s sprint, mirroring
                           #   MarathonScreen's shape (owns the clock + rendering, game/speedRound.js
                           #   owns the run) — its own screen/route rather than a QuizScreen mode,
                           #   since every question is ordinary multiple-choice but the FLOW isn't
                           #   (endless stream, a clock that ends the run, combo-multiplied score)
  screens/ReviewScreen.js  # M2.12 step 9: study analytics — what to go and learn, reached
                           #   from Home AND Profile
  screens/OnboardingScreen.js # Phase 1 backlog, Onboarding step 3: the first-run welcome. Takes
                           #   over the whole frame from App.js BEFORE AppChrome/the tab shell ever
                           #   mounts (not a src/game/navigation.js route — the same reasoning
                           #   ProfileScreen swaps in SignInScreen rather than routing to it), gated
                           #   by game/onboardingPolicy.js's resolveOnboarding(). Deliberately
                           #   minimal so far — just ONBOARDING_STEPS[0] + one "Get started" action;
                           #   step 4 expands it into the full carousel + difficulty pick
  components/TypeAnswer.js # M2.12 step 3: the typed answer surface. One component for Medium
                           #   and Hard, because the ONLY difference is whether it suggests
  screens/AchievementsScreen.js # M2.5 hero screen (step 3): real locked/unlocked state + progress
                           #   bars via achievementPolicy.js, reached from a Profile row (step 4),
                           #   plus a level card via levelPolicy.js above the badge list (step 5)
  screens/LeaderboardScreen.js # M2.6 step 4: ranked rows via leaderboardPolicy.js's topWithYou() +
                           #   cloudLeaderboard.js's fetchGlobalLeaderboard(), a "you" row pinned
                           #   below the top 10 (or highlighted inline within it), reached from a
                           #   Profile row. Same loading/error/signed-out shape AchievementsScreen
                           #   and ReviewScreen already established
supabase/migrations/       # Schema as code (user domain + content domain, RLS, signup trigger)
supabase/functions/        # Edge Functions (Deno). ingest-embeddings: chunks + embeds country
                           #   content with the built-in gte-small model. ask: retrieval + grounded
                           #   generation (Claude), the only place ANTHROPIC_API_KEY exists
scripts/ingest-embeddings.mjs # Drives ingest-embeddings to completion (npm run ingest:embeddings)
scripts/fetch-country-photos.js # Wikidata P18 → Commons → Storage → a PENDING country_media row
scripts/approve-country-media.js # The only thing that publishes one (npm run media:approve)
scripts/build-brand-assets.js # Rasterizes brandMark.js into assets/icon.png, adaptive-icon.png,
                           #   splash.png and favicon.png. Hand-rolled PNG encoder (zlib is in
                           #   Node's stdlib) rather than a native image dependency
assets/brand/              # The kit's supplied PNGs — REFERENCE ONLY, nothing imports them.
                           #   See assets/brand/README.md for why
scripts/build-worldmap.mjs # One-off generator for data/worldMap.js (Natural Earth 110m)
scripts/seed-content.js    # Repeatable bundled-JSON → content.countries seed (npm run seed:content)
test/engine.test.js        # Pure-logic tests (no RN imports)
```

**The logo is geometry, not a PNG.** The brand kit ships the mark only as raster art and says so
itself: *"logo artwork is raster-traced … edges soften above ~150px. Commission or produce a true
SVG before shipping app icons."* An app icon is 1024px. `src/game/brandMark.js` is that redraw —
the mark as numbers — and it has **two** consumers, which is the whole reason it is pure:
`components/CompassMark.js` draws it on screen, and `scripts/build-brand-assets.js` rasterizes it in
plain Node into `assets/icon.png` and friends. A build script with its own hand-copied path is
exactly the thing that drifts, and nobody ever sees the home-screen icon and the loading mark side
by side to notice. The supplied PNGs live in `assets/brand/` as reference and are imported by
nothing. Four rules, all pinned by tests:
- **Level of detail SWAPS, it does not scale.** Kit: *"Below 32px use the simplified compass (star +
  ring + centre dot) — do not downscale the detailed artwork."* The simplified mark **keeps its
  ring** and loses only the graticule; reading that backwards is what rendered the desktop rail's
  28px lockup as a bare star. Below 20px the ring goes too, because a 1px circle 14px across fills
  in to a grey smudge.
- **The mark comes apart.** `parts="globe"` is the housing, `parts="needle"` is the star and pivot.
  That split is not decoration — it is what lets `SpinningMark` rotate a needle inside a fixed
  instrument instead of spinning a whole logo like a throbber.
- **The graticule is a real orthographic projection**, the same one `game/globeProjection.js` uses.
  It costs nothing to make the mark a small true Earth rather than an approximate one.
- **The tones are duplicated in `brandMark.js` rather than imported from `theme.js`**, because the
  Node rasterizer cannot reach theme.js's neighbours. That duplication is the risk, so a test
  asserts every value still equals its token.

**The chrome is GLASS; content is not.** `components/Glass.js` is a frosted pane — backdrop-filter
blur on web, expo-blur's BlurView on iOS/Android — under a warm tint (`colors.glassTint`, cream or
bark, never stock neutral) and a lit top edge. It is used for the CHROME only: the floating tab bar,
the floating desktop rail, and map overlays (`tone="map"`, which keeps the map's own 72% nightwood
plate). Cards that carry reading text stay opaque cream, by decision. The tint is opaque enough that
the chrome's inks clear 4.5:1 composited over pure black AND pure white — a test pins it, so raise
the tint before you lower it. The bar floats over the page, so every tabbed screen ends its scroll
content with `<ChromeSpacer />` (or reads `useChromeInset()` if it fills the viewport); a new tabbed
screen without one has its last row trapped under the glass.

**Materials are the cozy layer, and they have rules that are easy to break.** `theme.js`'s
`materials` holds the kit's four composite grounds as platform-neutral stops; `components/Material.js`
draws them with react-native-svg (which has linear gradients, radial gradients *and* patterns on web,
iOS and Android alike — `expo-linear-gradient` can express none of what these need). Always in the
order base → ramp → grain → glow: light falls *across* a surface, not under it.
- **Light enters from ONE corner.** Never two, never centred. Dusk lights from the top right; the
  walnut desk and the lantern from the lower left. A test asserts every glow in a material shares a
  corner — a composition lit from two has no light source.
- **At most TWO materials in one composition.** `AppChrome` spends one on every screen (paper is
  "the default page ground"), so a screen gets exactly one more. Home spends it on the Daily card's
  dusk wash, which is why the globe card there is a flat fill and its pine-grain wall lives on
  Explore instead.
- **Texture never sits behind body copy.** Materials are grounds and panels; the card laid on one
  stays flat `surfaceRaised`. That is what keeps the weave reading as paper rather than as dirt.
- **Type on a material never carries alpha, and lichen's floor RISES to 16px.** Inside the dusk
  wash's lit corner the ground reaches L≈0.12, where `onFillQuiet` measures 3.4:1 — so `materialInk()`
  reports the floor and components ask it instead of remembering. An 11px eyebrow on dark therefore
  takes **brass**, the kit's own eyebrow-on-dark pattern, not parchment-at-70%.
- **Grain periods are co-prime-ish (9/17/29/43/97) on purpose.** Beaten against each other they never
  align inside a viewport, so wood reads as figure rather than corduroy. A test refuses two equal
  periods.
- `walnut` is drawn and tested but deliberately **unused in the app**: the kit restricts it to "the
  ground *beneath* a device, card or artefact, never behind type", and no current surface is that.
  Reach for it in marketing and mockups, not to fill space.

**Dark mode is "the cartography room with the lamp turned low", and the tokens are LIVE.**
`theme.js` holds a light and a dark palette; `colors`, `type`, `hairline`, `materials` and
`topicAccents` are live views onto whichever scheme `setActiveScheme()` last chose, so reading a
token at render is already scheme-correct. Rules that are easy to break:
- **Never capture a token at module load.** A top-of-file `StyleSheet.create` or lookup table
  must be wrapped `themed(() => ...)`, which builds once per scheme. A bare one silently stays
  light forever. A scheme change is then an ordinary re-render — no remount, a round survives.
- **In dark, pine/lakewater/ember/status LIFT, so their fills carry nightwood, not parchment.**
  A label on a fill must go through `onFill(fill)` — `color: colors.onFill` on a `brand` fill is
  parchment on sage. A map panel's pine wall is `map.stage`, not `brand`.
- **`map.*` and `modeAccents` are identical in both schemes** — the map was already the dark stage.
  A mode accent used as TYPE goes through `accentInk()`.
- **Read the OS once, at the root** (`useOsColorScheme()` in App.js, passed down). Two
  `useColorScheme()` subscribers dropped a live OS flip on web.
- `DARK_GROUNDS` pins the dark contrast suite exactly as `LIGHT_GROUNDS` pins the light one.

**Motion has a vocabulary: slow, springy, Apple-like (Nov 2026).** Everything animated runs on
`theme.js`'s `motion` — durations ~1.7x the kit's originals (200/340/540/960ms), Apple's easing,
a 24px rise, and three SPRING configs (`entrance`, `press`, `bloom`) that overshoot slightly and
settle. The kit's original "no bounce" rule was retired by product decision; what replaced it is
pinned by tests: every spring is underdamped (ζ < 1) but never rings (ζ > 0.5), and the timed curve
itself never overshoots — overshoot belongs to springs only. Every piece still drops to its resting
state under reduce-motion — an explicit request from someone who may get physically ill, and more
dramatic motion makes honouring it matter more.
- **The loading indicator is the mark, and the needle hunts.** `SpinningMark` varies its rate across
  the turn (via a multi-stop interpolation, not a bezier — an ease-in-out across one revolution has
  zero velocity at both ends, so a loop visibly *stops* every turn). When loading ends it finishes
  the revolution and settles on north rather than vanishing mid-spin.
- **A known shape gets a `Skeleton`, not a spinner**, and `BrandLoader` enforces the kit's "no
  spinners under 1s" itself so callers cannot forget. There is no `ActivityIndicator` left in the app.
- **`PressableTint` is the whole press/hover vocabulary**: a tint plus a spring SINK to
  `motion.pressScale` (0.96) on touch that springs back with a slight overshoot, and an e2 lift plus a
  lakewater border on pointer. No sink under reduce-motion.
- **`FadeInUp` entrances spring**: opacity on a timed curve (a spring would flash past 100%), rise
  and scale (`entranceScale` 0.94 → 1) on the entrance spring. `rise={0}` also drops the scale, so a
  block inside a screen that itself rises never compounds into a wobble.
- **`AnimatedNumber` never animates its first value.** A total that merely happens to be on screen
  should not roll every time you open Profile. `from={0}` is the single exception, for the round's XP
  award, where arriving at the number *is* the event.
- **The nav pill blooms rather than travels** — on the `bloom` spring now. A pill that slides between tabs has to measure them —
  an onLayout pass per tab, re-measured on every rotation and font-scale change — to make the chrome
  lag a frame behind the tap. Each tab owns its own pill instead; they cross-fade, and the tapped tab
  responds on the same frame.

**Navigation is a real stack, per tab.** `src/game/navigation.js` holds four tabs (Play · Explore ·
Settings · Account), each with its own route stack; everything else is pushed onto the active one.
Learning paths are a route PUSHED from Play (not a tab); interests/practice live under Settings;
achievements/leaderboard/review under Account. `/profile` still resolves, to Account.
Switching tabs preserves the others, so a detour costs nothing. This replaced a hand-rolled
`returnTo`/`returnPathId` field that could only ever describe one hop back — which is why
Learning Path → Country → Play → exit used to land on Home. Three rules worth keeping:
- **Add a route to `ROUTES` *and* to `routeToPath`/`pathToRoute`.** A test asserts every route in
  the table round-trips through a URL, so a route with no path is a failing test, not a silent gap.
- **Pushing a tab root switches tabs instead of stacking** — that's what stops the Learn tab from
  ever sitting on top of itself with a Back button in between.
- **`chrome: false` is focus mode**, and the quiz is the only route that uses it. Every other
  surface keeps the tab bar/rail; a full-screen takeover with no way out but Back was the old
  behaviour and the main thing that read as clunky.

**A globe is presentational; the gestures are a hook.** `GlobeMap` renders whatever `spin`/`zoom` it
is handed and owns no input at all. Everything interactive — the 2-touch pinch claim, the drag
threshold, the web mousedown/wheel listeners, the momentum coast — lives in
`src/hooks/useGlobeGestures.js`. That split exists because it was got wrong once: the gesture layer
was welded inside `WorldMapScreen`, so when the Country Locator got the globe it got a still image
you could tap. Three rules:
- **Touch is handled by the hook, not by RN.** `surfaceProps` deliberately omits the PanResponder
  on web (RNW does not surface raw touches), so the hook binds `touchstart/move/end` itself. Without
  that the globe is completely inert on a phone — the Explore map told people to "drag to spin ·
  pinch to zoom" and did neither.
- **`axisLock` is what makes an embedded globe usable on a phone.** A finger on a globe inside a
  scrolling page is ambiguous; with the lock, the first movement decides — mostly horizontal spins,
  mostly vertical is handed back to the page. Home, the country page and the locator use it; the
  full-screen Explore map claims everything. It is enforced by setting `touch-action` on the node
  (`pan-y` vs `none`), NOT by preventDefault alone: browser gestures are decided before a touch
  listener runs, so without it a two-finger zoom on the map pinch-zooms the whole document.
- **Spread `surfaceProps` onto the view that SIZES the globe.** Its ref binds the web listeners and
  its `onLayout` feeds the drag-to-screen-pixels conversion; on any other node, drags don't track.
- **The hook's returned functions are identity-stable, deliberately.** A caller that re-frames from
  an effect must list them in its deps; with fresh identities every render that effect re-ran on
  every render, and since every drag frame is a `setState`, each frame snapped the globe back. The
  gestures fired perfectly and the globe looked completely inert.
- **Every globe zooms, and an EMBEDDED one never fights the page.** Pinch on touch everywhere. On
  web, an embedded globe uses `wheelZoomEnabled: "modifier"` (mapZoom.wheelShouldZoom): a plain
  wheel scrolls the page, ⌘/ctrl+wheel zooms — and a trackpad pinch arrives as ctrl+wheel, so it
  just works. Every globe also carries `GlobeZoomControls` (+/−), the discoverable affordance.
  Only the full-screen Explore globe takes the plain wheel. Zoom runs to `GLOBE_ZOOM_MAX` (32x);
  wheel zoom is multiplicative so the deep end doesn't crawl; one country frames with
  `zoomForCountry` (proportional margin — the old fixed 12° margin capped everything at ~4.8x).

**Terrain is derived from content, not from a formula.** `game/terrainTint.js` classifies each
country from the CIA World Factbook climate and landform lines already in `data/countryContent.js` —
the same reviewed text a player reads on the country page. Three traps it exists to avoid, each
found against the real prose and each one a place naive keyword matching gets it exactly backwards:
"temperate rather than arctic" is not an arctic claim (negations are stripped), "the Mediterranean
coast" is a location rather than a climate, and "subarctic" must never satisfy the arctic pattern.
The same words also mean different ground at different latitudes — "arid to semiarid" is cold steppe
at 48°N and hot desert at 25°S — which is why this is a hybrid rather than a lookup.

**The terrain basemap is a real photograph, reprojected per frame.**
`assets/globe/earth-relief.jpg` is NASA's Blue Marble — an *equirectangular* image, which is the one
projection the globe can resample cheaply, because pixel x maps linearly to longitude and pixel y to
latitude. `game/globeRaster.js` runs the projection BACKWARDS (screen pixel → point on the Earth →
texel) and fills a buffer; `components/GlobeTexture.js` puts that on a `<canvas>` beneath the SVG.
Four things to know before touching it:
- **The two layers are registered by construction, not by tuning.** The raster is handed the same
  centre and radius the SVG derives from `GLOBE_BASE_RADIUS`/`GLOBE_VIEW_SIZE`. It also covers the
  WHOLE container rather than the fitted square — the SVG lets the sphere overflow that square once
  zoomed, and a square photograph leaves two visible seams.
- **Countries draw `fill="transparent"`, not `fill="none"`,** when the raster is up. A none-filled
  path is not hit-testable, and every country has to stay tappable over the imagery.
- **Motion frames are adaptive and bilinear; settled frames are full size.** The motion budget
  (`GLOBE_RASTER_MOTION_*` in constants.js) steers itself toward ~8ms a redraw via the pure
  `adaptMotionBudget()`, between a 60k floor (the old fixed draft) and a 300k cap, shared by every
  globe on the page because it describes the device. Desktop settles near 250k; a phone near
  60-100k. Below that, phones are limited by the SVG borders' own per-frame cost, not the raster —
  measured: an old-build low-end phone redraws ~32/s at 60k nearest too. Going meaningfully further
  on a phone means reprojecting on the GPU (WebGL), not a bigger CPU budget.
- **The render loop is hand-inlined and allocates nothing per pixel.** `viewToWorld`/`vecToLonLat`/
  `sampleSmooth`/`texelIndex` stay exported as the reference, and a test re-derives every pixel of
  a rendered frame through them — inlined code drifts, and drift is imagery sliding off the borders.
- **Sample from a mip chain.** `buildMipChain()` box-halves the source once at load and
  `mipLevelFor()` picks the coarsest level with at least a texel per screen pixel. Pointwise
  sampling a 4096-wide source on a small globe shimmers in motion and is cache-miss-bound.
- **Bilinear is why a 4096-wide source is worth its 800 KB**: with nearest-neighbour, zooming in
  only shows bigger rectangles. `texelCoords` returns EDGE space (`floor` = "which texel contains
  this longitude"), so the smooth sampler shifts by half a texel to reach centres — without that the
  imagery sits half a texel off the borders drawn on it.
- **WEB ONLY, deliberately.** Reprojecting needs a writable pixel buffer and React Native has no
  canvas, so on native `terrain` falls back to the per-country classified fills — a real map rather
  than a broken one. Doing better means a GL surface.

**Every globe takes a `basemap`, and it is a SETTING.** `terrain` is the realistic basemap;
`simple` is the kit's own map layer, one flat land colour, which reads borders better and is what
the Country Locator wants. Switching on one surface and finding another still flat would read as a
bug, so all of them read `settings.basemap`.

**Branch on the QUESTION's type, not the round's mode.** `QuizScreen` renders one surface per
`q.type`. A country round mixes types, and a locator question's `correct` is an ISO code while its
options are names — it is answered on the globe, not from a list — so `mode === "locator"` would
mark every locator answer inside a country round wrong, with no map on screen to explain why.

**Responsive is one decision, not two layouts.** `src/game/layout.js`'s `chromeLayout(width)` picks
bottom-bar vs side-rail; `TabBar` and `NavRail` share a data contract so `AppChrome` swaps one child.
Don't branch on width anywhere else — `theme.js`'s `constrain` still owns how wide *content* gets,
and `layout.js` owns the shape of the *chrome* around it.

**The pure/IO split is the load-bearing convention.** `test/engine.test.js` runs in plain Node via
tsx, so anything it imports must not reach React Native, expo, or the network. That's why each
piece of cloud/auth logic is split in two: the *decision* is pure and tested (`cloudSync.js`,
`syncPolicy.js`, `redirectPolicy.js`, `interestSync.js`), and the *IO* sits beside it
(`cloudProgress.js`, `redirect.js`, `cloudInterests.js`). Put new logic on the pure side by default;
a module that imports RN can't be tested here at all.

**COUNTRIES is the 196 sovereign states; PLACES is the atlas.** They are different lists on
purpose and the difference is load-bearing. `COUNTRIES` is the _gameplay_ dataset — quiz pools,
learning paths and region collections are all built from it, and "196" is asserted by the suite.
`PLACES` is `COUNTRIES` plus `data/territories.js`, and it is what the map draws, what search
finds, and what `getCountryPage` resolves. Reach for COUNTRIES on a country question and PLACES on
a place question; the bug the split prevents is Greenland turning up in the Flag Guesser.

- **A territory page must say it is one.** Every territory carries a `status` ("Autonomous
  territory of the Kingdom of Denmark", "Partially recognised state"), rendered where a country
  shows its capital. `capital` may be null — Antarctica has no government to have one — so every
  surface that shows a capital has to handle that, and the country index joins its subtitle rather
  than interpolating it.
- **Classification never travels through Postgres.** `contentSync` re-derives territory/status/
  sovereign from the bundled registry by code rather than reading columns. A column can be empty;
  a row seeded before those columns existed would return Greenland with no status, and a territory
  would render as a country through the one path that overrides the bundled baseline.
- **The three path tables are separate for a gameplay reason, not a cartographic one.**
  `COUNTRY_PATHS`' keys decide what the Country Locator can ask about, so it holds only countries
  with a real drawn outline. The 29 micro-states are point symbols: a dot carries position but no
  shape, so "find Tuvalu" would be four identical Pacific dots. They are explorable, not askable.
  Map surfaces read `MAP_PATHS`; gameplay reads the narrower tables.
- **Somaliland and Northern Cyprus have no ISO code**, so their land is merged into `so`/`cy` by
  the generator. That follows ISO and removes the hole without inventing a code for a place — or a
  position on it. Regenerating the map without the merge silently reopens two holes.
- **Antarctica is deliberately absent from the two flat maps.** It sits almost entirely below their
  inhabited-band crop, and equirectangular stretches it into the largest thing on the map. It draws
  correctly on the globe, which is the surface that matters.

**Data model.** A question is `{ type, country, prompt, correct, options[] }`.
Modes: `flag`, `capital`, `capitalReverse`, `shape`, `locator`, `higherLower`, `daily` (a deterministic mixed round, seeded by date), and `country` (a mixed round about ONE place, reached only from a country page's "Play with …" — it is meaningless without a subject, so it is not on Home).
`higherLower` is the one question shape that is a *pair* rather than a target country:
`{ type, metric, a, b, correct }`, where `correct` is the winning country's name so `QuizScreen`
compares it against the tapped option directly.
`locator` also carries `choices[]` ({code, name}) — its answer surface is a tappable world map, not text options.

**Assets are loaded at runtime**, not bundled: flags from flagcdn.com, outlines from the
mapsicon project (see `data/countries.js`). Keeps the app light and the repo small.

**A Factbook lookup goes through Wikidata's GEC code, and that is where content silently goes
missing.** Cyprus and Palestine spent the whole enrichment pass unpromoted — thin pages, and absent
from Higher or Lower, which draws its numbers from the same content — for no better reason than
Wikidata having no P901 for either. Two traps in that resolution, both now handled in
`scripts/fetch-country-sources.mjs`:

- **Never fall back from GEC to the ISO code.** It looks like the obvious fix and the two code
  spaces collide: ISO "de" is Germany, GEC "de" is Denmark. A blind fallback attaches the wrong
  country's prose to a page and nothing downstream catches it. `FACTBOOK_GEC_OVERRIDES` maps the
  handful by hand instead.
- **A place can span several Factbook entries.** The Factbook has no Palestine; it has the West
  Bank and the Gaza Strip. They stay labelled, separate excerpts rather than being merged into one
  blob, because merging is how a claim about Gaza ends up reading as a claim about the West Bank.
  The index build also excluded the `antarctica` folder, which is why Antarctica and the French
  Southern Lands were the only two landmasses with no source at all.

## Conventions

- **Reuse `theme.js` tokens** for all colors/spacing/type — never hardcode hex in components.
  `theme.js` is the Slickrock **Brand Identity Kit v3** expressed in code, and the kit's own first
  rule applies: semantic names, not literals — `colors.surfaceRaised`, never `"#FBF6EA"`.
- **Keep gameplay numbers in `constants.js`** and XP in `scoring.js` — no magic numbers in UI.
- **Maps are the hero.** Premium, timeless, map-first. Avoid childish or enterprise looks.
- **The app is light; the map is dark.** v3 reads as "a cartography room after dark": parchment
  (`surface`) is the page, cards are cream (`surfaceRaised`), body copy is bark ink (`text`), and
  pine (`brand`) is authority — wordmark, headings, primary buttons, active nav. Everything is
  **warm-biased, including the shadows** (`rgba(42,35,32,…)`, never neutral grey). Cool colour
  appears only as lakewater (`accent`), and only where something is live: water, routes, links,
  interactive state. The *one* surface that stays dark is the map: `map.ocean`, `map.land`, brass
  graticule and borders. Reaching for `map.*` means you are deliberately entering that dark stage.
  Roughly **70% parchment, 25% pine, 5% firelight, one warm accent per screen.**
- **Three v3 rules that are easy to break by accident, and are pinned by tests:**
  **Brass is decorative only** — 1.9:1 on parchment, so it is a rule, a fleck, a graticule, never
  type on light. **Ember and success are fills** — when a warm or green colour has to carry words
  that is `emberInk` / `successInk`. And **`accent` is not a link colour**: the kit's own table says
  lakewater is "links on cream, large only on parchment", so text links use `colors.link`, a
  deepened tint that clears 4.5:1 on both grounds. A raw `accent` FILL cannot carry a body-size
  label either (4.28:1) — every mode accent that wanted to be teal is a deepened tint of it.
- **Type on a dark ground never carries alpha.** An alpha tint over a gradient has no knowable
  contrast ratio. There are exactly two inks on dark — `onFill` (parchment) at any size and
  `onFillQuiet` (lichen) at 14px+ — and hierarchy comes from size, case and the mono/serif switch.
- **Depth is `elevation(1|2|3)`** — real soft shadows (e1 rest · e2 hover · e3 overlay), **bark**-
  tinted so they stay warm; a neutral shadow on parchment goes grey and dirty. Most separation is
  actually done by `hairline`, not by shadow. Never nest two elevations.
- **Weight lives in the font family, not `fontWeight`.** `fonts.display` is `Newsreader_500Medium`,
  `fonts.bodySemi` is `InstrumentSans_600SemiBold`, and so on. Each Google font weight registers as
  its own family declared at weight `normal`, so adding `fontWeight: "700"` on top makes the browser
  synthesise a second, fake bold. Pick the family; never set `fontWeight` in a component.
- **Three typefaces, three jobs.** **Newsreader** (a serif, as of v3) = display: wordmark, headings,
  numerals. Instrument Sans = body, UI labels, buttons. IBM Plex Mono = coordinates, eyebrows, map
  labels, data — **never sentences**. `type.eyebrow` (mono, uppercase, 12% tracked, emberInk) is
  this UI's structural voice.
- **Newsreader is never used below 17px** — the serif detail muddies; below that, drop to Instrument
  Sans. `type.h3` at 21 is the floor, and a test asserts no small role uses the serif.
- **The wordmark is two-tone and that is a brand rule, not a preference:** "World" in `brand`,
  "wise" in `accent`, Newsreader 600 — never one flat colour, never another face, never tightened
  past -0.012em tracking.
- **Spacing is a 4px base** (`spacing(n) === n * 4`), scale 4·8·12·16·24·32·48·64·88, "never an odd
  value". Card padding 20 mobile / 24 desktop; section rhythm 64/88.
- **A label on a fill goes through `onFill(fill)`.** Every brand fill carries parchment except
  `brass` and `accentLight`, which carry nightwood — parchment on brass is 1.9:1. That rule lives in
  one function so no component has to remember it, and `test/engine.test.js` drives its checks
  through the same function.
- **Check BOTH light grounds.** Cream and parchment differ by roughly half a stop and small type
  sits on both; `LIGHT_GROUNDS` exists so a contrast check cannot quietly pick whichever one passes.
  (v1.1's `textMuted` sat at 4.40:1 on the page and had to be pinned as a labels-only exception; the
  v3 ink ramp clears body contrast on both grounds all the way down to `textFaint`, and a test now
  asserts that so the exception cannot creep back.)
- **Prefer runtime data sources** over large embedded assets as the dataset grows.
- **One reusable surface over many bespoke screens** (see `QuizScreen.js`).

## Working style

- **One `ROADMAP.md` item per session.** Keep changes scoped; commit with a clear message.
  This keeps token usage predictable and history readable.
- **Do not scope-creep into later phases.** No classrooms, curriculum, or AI features yet —
  Phase 1 is games only.
- **Every commit stays runnable** (`npm run web`) and **green** (`npm test`).
- When adding a game, extend the engine + `QuizScreen` rather than duplicating logic.

## Roadmap

See [ROADMAP.md](./ROADMAP.md). **Phase 1 is complete** — all four load-bearing items shipped
(A: calendar-aware streaks · B: richer results · C: per-country context cards · D: tab bar).
Polish, extra game modes, and onboarding stay in the backlog — they are *not* a gate.

We are in **Phase 2** (Supabase; see [docs/phase-2-data-model.md](./docs/phase-2-data-model.md)).
**M2.1 — accounts & cloud sync is done and verified working in production (2026-09-04).** Getting
there took two fixes worth remembering. First, the M2.3.5 push found the live `public` schema empty
— no `profiles`, `user_stats`, or `game_results` — and the remote migration history table empty too,
so the user-domain migration had never reached the live project (or the project was reset); all
three migrations went up via `supabase db push --linked`. Second, and quieter: the signup trigger
fires only on INSERT into `auth.users`, so every account predating that push had no `profiles` row,
and `user_stats`/`game_results`/`profile_interests` all reference `profiles(id)`. Every cloud write
was failing with `23503 — Key is not present in table "profiles"` while the results screen showed
"+55 XP" and Profile read "✓ Synced". `20260904184056_backfill_orphan_profiles.sql` fixes it
(idempotent, applied to production), and the sync-visibility work below stops that class of failure
from hiding again. Re-verified end to end: sign-in → `profiles` row, round → `user_stats` bumped and
a `game_results` row. Vercel carries the Supabase env vars (`EXPO_PUBLIC_SUPABASE_URL`,
`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).

**A swallowed error still has to leave a trace.** `cloudProgress.js` deliberately never throws — a
failed sync must not interrupt play — and it returned `{ ok, error }` for a caller to handle.
Nothing ever handled it, and that is precisely how a total sync outage stayed invisible with all
four user tables at zero rows. The rule now: swallowing is fine, *silence* is not. A failed write
logs (`[worldwise:sync] <which write> failed — <code>: <message>`) and updates
`game/syncStore.js`, which ProfileScreen renders through the pure `describeSyncState()`. Never
write a UI string that claims success without checking that something actually succeeded — the old
unconditional "✓ Synced" line is the cautionary tale.

**A migration no longer needs the DB password.** Recent Supabase CLI versions provision a temporary
login role over the Management API, so on a linked project `db push`, `migration list`, `db dump`,
and `inspect db` all reach the remote database on the stored access token alone. What still needs a
human: the Dashboard's exposed-schemas setting, and the secret service-role key for seeding.
**Never use `supabase config push`** to set exposed schemas — it pushes all of `config.toml`
including `[auth]`, which would overwrite the live `site_url` with `http://127.0.0.1:3000` and wipe
the production redirect URLs.

**M2.2 — country pages is fully done**, including its "from the map" entry point. **M2.3 —
interactive maps — is now fully done too:** step 1 (a static tap-to-explore World Map screen), step
2 (pinch/scroll-to-zoom, drag-to-pan, and bounds/reset), step 3 (tap affordance polish: hover
highlight, larger hit targets for small countries, and a tap-point country-name label), step 4
(wiring the M2.2 map entry point both ways — tap-to-country-page from the map, and a "View on map"
link back from any country page), and step 5 (region maps: the pure region-bounds + viewport math in
`src/game/mapRegions.js`, the "World" + five-region pill row on the World Map screen, and the polish
pass — animating the scale/pan jump via `lerpView()` in `src/game/mapZoom.js`, an active-region label
on the map, and clearing the active pill on a manual pinch/drag/wheel so it never claims a match it
no longer has) are all shipped and verified in a real browser.

**M2.3.6 — learner interests is fully done end to end** (prompt screen, pure catalog +
policy module, `profile_interests` schema migration, the offline-first sync seam, a real
"Interests" settings row on Profile, replacing the temporary preview CTA, that shows a live
selection summary and reopens `InterestsScreen` seeded with whatever's already picked, and — step 6
— the sign-up prompt that actually asks). Steps 1-5 shipped the screen and every piece of its
plumbing but never wired a trigger, so for a while it was a settings screen wearing a sign-up
prompt's description; `game/interestPrompt.js` closed that gap. **Its rules are load-bearing, not
cosmetic: a skip is an answer, and the prompt is marked asked the moment it opens, not when a button
is pressed** — so dismissing with Back still counts. If you touch this, keep the invariant the test
suite pins: no input may ask without also marking, or the prompt repeats forever.
**M2.3.7 — the globe** (replacing the flat Explore map with a spinnable orthographic globe) has
landed step 1 (the globe itself) and all of step 4's polish: 4.1 ("spin to this country" from a
country page), 4.2 (the lat/lng graticule), 4.3 (a soft atmosphere/limb glow ringing the sphere's
silhouette), and 4.4 (spin momentum — a released drag/flick coasts and eases to a stop instead of
stopping dead) — see `src/components/GlobeMap.js` and `src/game/globeMotion.js`. Steps 2 (wiring
the Country Locator game onto the globe) and 3 (device verification) stay blocked on a product
call and a real device, respectively, so M2.3.7 has no unblocked work left until one of those
lands. M2.3.5 — content backend remains code-complete but blocked purely on Danny's live-project
steps (see below); no more code to write there until those land. M2.9 (the AI knowledge hub) is
next in milestone order after M2.3.7, but its own DANNY TO DO lead-time items (Anthropic API key
as an Edge Function secret, a spend cap, confirming the Supabase plan covers Edge Functions +
pgvector, and picking an embedding model)
aren't yet in place — check ROADMAP.md's DANNY TO DO section before starting its sub-checklist.
With M2.3.5, M2.3.7, and M2.9 all blocked on human-only steps, **M2.4 — learning paths** is now
the lowest-numbered milestone with unblocked work. It has a fresh ordered sub-checklist; step 1
(the pure content model, `src/data/learningPaths.js` — one path per region, walking
broad-to-specific via `countries.js`'s existing `region`/`difficulty` fields) and step 2 (the
mastery policy, `src/game/masteryPolicy.js` — `computeNodeStates(path, results)` mines a node's
locked/unlocked/mastered state from `game_results`' per-round score/difficulty, since that's the
finest signal tracked today; no new per-country stat or migration needed) step 3 (the
navigation seam — `openLearningPath(pathId)` opens `src/screens/LearningPathScreen.js` as a
full-screen overlay, same `openX`/`returnTo` pattern as country pages and the world map), and step 4
(the hero screen: node rows now show real locked/unlocked/mastered state from `masteryPolicy.js`'s
`computeNodeStates()`, fed by a new `fetchRoundResults(user)` in `src/storage/cloudProgress.js`
— cloud-only, since local storage never kept per-round history; tapping an unlocked or mastered node
opens that country's page via the same `returnTo` seam, reusing `CountryPageScreen`'s own Play
buttons rather than building a per-country round type), and step 5 (generalizing beyond the
temporary Africa-only Home tile: `LearningPathScreen` grew its own region-pill row, mirroring the
World Map's, so its one Home tile reaches all five paths by switching pills on the far side; the
World Map's existing region pills do double duty too — the active-region label over the globe is
now a `Pressable` that opens that region's path directly) are all done. Step 6 (the polish + a11y
pass) is fully done: step 6.1 (WCAG AA contrast audit — `success`/`error` as text now join the
existing accent sweep in `test/engine.test.js`; both already passed, so no token changed), step
6.2 (large tap targets — audited in a real browser; the Back button and region-pill chips already
carry `hitSlop` from steps 3/5, and node rows already clear 44×44 from their own content, so
nothing needed to change), step 6.3 (offline/error states — `fetchRoundResults(user)` now
returns `{ rows, error }` instead of swallowing a failed fetch into the same `[]` a genuine
no-history read produces, and `LearningPathScreen` shows a "couldn't load your progress" notice
for a signed-in player instead of silently mislabeling every locked tier), and step 6.4
(transitions — `LearningPathScreen` had shipped with no motion at all, since it was built after the
cross-cutting `FadeInUp` pass; it now gets a screen-level fade/rise-in/fade/settle-out, the same
shape `CountryPageScreen` uses, plus staggered `FadeInUp` groups for its header and node list).
**M2.4 — learning paths is now fully done end to end.**

**Next up:** with M2.3.5, M2.3.7, and M2.9 all blocked on human-only steps and M2.4 now done,
**M2.5 — Achievements, collections & deeper gamification** is the lowest-numbered milestone with
unblocked work. It now has an ordered sub-checklist, and step 1 — the badge catalog + pure policy
layer (`src/data/achievements.js` + `src/game/achievementPolicy.js`, mined entirely from existing
`progress.js`/`game_results` signals: streak, rounds-played, perfect-round, and mode-variety
badges, no new schema), step 2 (the navigation seam — an `achievements` route in
`src/game/navigation.js`, owned by the Profile tab, reached with `go({ name: "achievements" })`
and rendered by `App.js`), step 3 (the hero screen — `AchievementsScreen` now renders real
locked/unlocked state and progress bars via `computeAchievements()`, fed by local `progress` and
`fetchRoundResults(user)`), and step 4 (the real Profile entry point — `ProfileScreen` now runs its
own `fetchRoundResults(user)` through `computeAchievements()` and shows an "Achievements" row,
mirroring the Interests settings row, with a live "{unlocked} of {total} unlocked" summary,
replacing the temporary "Achievements (preview)" link), and step 5 (XP levels —
`src/game/levelPolicy.js`'s `computeLevel(xp)`, pure: an escalating per-level XP cost off
`LEVEL_XP_BASE`/`LEVEL_XP_GROWTH` in `constants.js`, surfaced as a level card above the badge list
on `AchievementsScreen`) are done. Region collectible sets are deliberately their own later step
rather than folded into step 1. Step 6 (collectible sets, e.g. "all of South America") now has its
own ordered sub-checklist; sub-step 6.1 — a `countries jsonb` column on `game_results` plus
`countriesFromHistory()` (`src/game/cloudSync.js`) turning `QuizScreen`'s per-question history into
`{ code, correct }` pairs — is done, capture-only with nothing reading it yet. Sub-step 6.2 — the
pure collection policy, `src/game/collectionPolicy.js`'s `computeCollections(results, countries)` —
is now also done: it folds every `game_results` row's `countries` array into the set of codes ever
answered correctly, then groups that against `countryIndex.js`'s regions into a per-region
`{ collected, total, progress }`, fed by `fetchRoundResults()` now also selecting `countries`.
Sub-step 6.3 — the navigation seam + hero surface — is now also done: no new route, since
`AchievementsScreen` already fetches round history for badges — it now also runs
`computeCollections()` and renders a "Collections" section below the badge list, one row per
region with a `ProgressTrack` and a `{collected}/{total}` readout (or "Complete ✓" at 100%),
mirroring the badge rows' own unlocked-label swap. Verified in a real browser. Step 6.4 (the closing
polish + a11y pass) is underway, broken into the same four chunks M2.4 step 6 used: 6.4.1 (contrast
audit) is done — unlike M2.4's audit, this one found a real gap rather than a clean bill of health.
`AchievementsScreen`'s level-card XP readout used `colors.brass` as an 11px eyebrow ink over the
`dusk` material's brightest corner (the same corner the oversized `CompassMark` bleeds off, and the
same reasoning `HomeScreen`'s "Daily challenge" kicker used); composited there, brass measures
~2.6:1 — well under even the 3:1 UI floor. It now uses `colors.onFill`, pinned by a
`test/engine.test.js` check that composites the corner from `materials.dusk`'s own data rather than
a hand-typed hex. `HomeScreen`'s kicker likely shares the same shortfall and is flagged in
ROADMAP.md as a follow-up, deliberately left untouched here since fixing it is outside M2.5's scope.
**6.4.2 (large tap targets) is also done, and also found a real gap.** Click-testing (bisecting the
exact pixel row a click stops registering, not just reading the JSX) found `AchievementsScreen`'s
Back button's real web tap target stops at 42px even though its `Pressable` carries `hitSlop={12}`:
**react-native-web never implements `hitSlop` on `Pressable`** — only the legacy `Touchable*` mixin
references it, and that feeds the responder system, not browser hit-testing — so on web a
`Pressable`'s tap target is exactly its visible box, full stop. Fixed with `paddingBottom: spacing(3)`
instead of `spacing(2)`, reaching 46px. Every other M2.5-owned target (Profile's "Interests"/
"Achievements" rows, ~78px; "Sign out", 46px) already cleared 44px from padding alone, so nothing
else in this milestone needed a change — but the same reasoning likely undersizes every other
`hitSlop`-only target in the app (M2.3's region-pill chips and locator targets included), flagged in
ROADMAP.md as a follow-up rather than fixed here, since that sweep is a different milestone's surfaces.
**6.4.3 (offline/error states) is also done, and also found a real gap.** The fetch-failure notice
itself already existed (step 3 built it, mirroring `LearningPathScreen`'s own "couldn't load your
progress" text), but nothing covered the window *before* that fetch resolves: `results` reads as
`[]` while `fetchRoundResults(user)` is still in flight, identical to "no rounds yet," so a
signed-in player briefly saw every badge and every region at 0 before the real numbers landed a
beat later — the same "app takes progress away and gives it back" bug `LearningPathScreen`'s own
`loadingResults` flag exists to avoid, just never ported here. `AchievementsScreen` now carries the
same flag (`Boolean(user)`, since signed-out local totals need no fetch) and renders `Skeleton`
rows in place of both the badge list and the Collections section while loading. Verified for real
in a browser via Playwright against a static export, with a routed network delay/failure and a
spoofed signed-in session in `localStorage` (no live Supabase project reachable from this
environment) — captured the skeleton frame mid-fetch, then the resolved error notice, then
re-confirmed the signed-out real-content path was unaffected by the new branch.
**6.4.4 (transitions) is also done, closing out M2.5 end to end.** `AchievementsScreen` had shipped
with no motion of its own, since it was built after the cross-cutting `FadeInUp` pass. It now
fades/rises in on mount and fades/settles out on Back, via a `screenAnim` `Animated.Value` and a
`handleExit()` that defers `onExit` until the exit animation finishes — the exact
`screenStyle`/`handleExit` shape `CountryPageScreen` and `LearningPathScreen` already use — and
every existing staggered `FadeInUp` on the screen now passes `rise={0}`, since the screen itself
already rises and a second rise on top would overshoot the 8-16px band. Verified in a real browser
(Playwright/Chromium, static export, placeholder Supabase env, client-side nav to `/achievements`):
a faded/risen early frame, a mid-cascade frame, the settled screen, and a mid-fade frame after
tapping Back that confirmed Back waits for the animation before actually navigating home.
**M2.5 — Achievements, collections & deeper gamification is now fully done end to end.**

**Next up:** with M2.3.5, M2.3.7, and M2.9 still blocked on human-only steps and M2.4/M2.5 both
done, **M2.6 — Leaderboards & light social** is the lowest-numbered milestone with unblocked work.
It has an ordered sub-checklist (see ROADMAP.md): step 1, the pure ranking policy —
`src/game/leaderboardPolicy.js`'s `rankLeaderboard()` (competition ranking: tied scores share a
rank, the next distinct score skips ahead by the tie count, plus a deterministic name/id tie-break)
and `topWithYou()` (the top `LEADERBOARD_TOP_N` rows, plus the player's own ranked row pinned on
when they're outside it); step 2, `public.leaderboard_global` — a narrow public-read view over
`profiles`+`user_stats` (`user_id`/`display_name`/`xp` only), grant-revoked down to `authenticated`
only, mirroring `content.*`'s public-read pattern (M2.3.5) rather than `user_stats`/`game_results`'s
owner-only one, verified against a real local Postgres 16 since this environment's egress policy
blocks the Docker-based `supabase start`; step 3, `storage/cloudLeaderboard.js`'s
`fetchGlobalLeaderboard()`, mapped through a pure `entryFromLeaderboardRow()`; and step 4,
`screens/LeaderboardScreen.js` (ranked rows, a pinned/highlighted "you" row, and
loading/error/signed-out states mirroring `AchievementsScreen`/`ReviewScreen`), reached from a new
"Leaderboard" row on Profile — are all done. The view itself hasn't reached production yet
(Danny's `supabase db reset`/`db push` are still pending), so step 4 was verified in a real browser
against mocked `leaderboard_global` responses rather than a live leaderboard. **Step 5 (the Daily
Challenge leaderboard) has its own ordered sub-checklist**, mirroring steps 1-4's schema → mapping →
IO → screen shape. Sub-steps 5.1 (`public.leaderboard_daily`, scoped to `mode = 'daily'` rows and
exposing `daily_date` as a plain column rather than filtering it server-side — `game_results.daily_date`
is stamped from the player's own clock, so a server-side `current_date` filter would show the wrong
day to players in different timezones), 5.2 (`entryFromDailyLeaderboardRow()`, a sibling to step 3's
mapping over the `score` column instead of `xp`), and 5.3 (`fetchDailyLeaderboard(user, dayKeyString,
client)` in `cloudLeaderboard.js`, filtered to the caller's own `dayKey(new Date())`) are all done.
**Sub-step 5.4 is also done, closing out M2.6 step 5 end to end:** `LeaderboardScreen` now has a
Global/Daily toggle swapping which fetch + mapping feeds its existing ranked-row rendering, and a
signed-in player with no Daily row today reads as its own "haven't played yet" notice rather than a
fetch error, verified in a real browser against mocked responses. **M2.6 step 6 (a shareable Daily
Challenge score card) now has its own ordered sub-checklist; sub-step 6.1 — a pure
`buildDailyShareText({score, total, streak, rank})` text builder, `src/game/shareCard.js` — is
done.** Streak and rank aren't available the instant a Daily round ends (streak lives one level up
in `App.js`'s `progress`; rank needs its own `fetchDailyLeaderboard` call), so both are optional
inputs the builder omits gracefully today. **Sub-step 6.2 is also done:** `App.js` now passes
`streakStatus(progress, dayKey(new Date())).count` down to `QuizScreen` as a new `dailyStreak`
prop — kept separate from the screen's existing `streak` state, which is Higher or Lower's
unrelated in-round comparison streak — and the Daily result card shows a "🔥 {N}-day streak" line
whenever it's positive. Verified in a real browser (Playwright/Chromium, static export, placeholder
Supabase env): seeded a 4-day streak last played yesterday, played a full Daily round, and the
result card read "🔥 5-day streak", confirming it reflects today's just-applied increment rather
than yesterday's count. **Sub-step 6.3 is also done:** `QuizScreen` now fetches the player's own
Daily rank the moment a Daily round ends (signed-in only) via `fetchDailyLeaderboard()` +
`topWithYou()`, reusing M2.6 step 1's already-tested ranking policy rather than adding any new
logic — a fetch error, a signed-out player, and "no row for this player yet" all already read as
`topWithYou`'s existing `you === null`/error shapes, so every degrade-gracefully case falls out for
free. The result card now shows a "Ranked #N today" line under the streak line once it resolves.
Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase env, a spoofed
signed-in session, and a mocked `leaderboard_daily` response ranking the player 2nd of 3): the
result card read "Ranked #2 today", with the leaderboard request firing only after the round
finished; a second signed-out run confirmed no fetch and no rank line. **Sub-step 6.4 (the Share
button) is also done:** an outlined pill on the Daily result card wired to RN's `Share` API, feeding
it `buildDailyShareText()` with the round's streak and rank. react-native-web's `Share.share()`
rejects outright on desktop browsers without `navigator.share`, so that rejection falls back to
`navigator.clipboard.writeText` and the button reads "Copied!" — verified in a real browser via that
exact fallback path. **Sub-step 6.5 (the closing polish + a11y pass) is underway**, the same four
chunks M2.4/M2.5 used: 6.5.1 (contrast audit) found the result card's
`resultKicker`/`resultScore`/`resultPct` hardcoded `colors.onFill` instead of routing through
`onFill(meta.accent)`, reading as parchment-on-brass (1.9:1) on `capitalReverse`'s card — fixed by
computing `cardInk = onFill(meta.accent)` once and applying it card-wide, and dropping two opacity
values the kit's "no alpha on dark" rule forbids. 6.5.2 (large tap targets) found the Share button's
web tap target was 32px because react-native-web's `Pressable` ignores `hitSlop` (the same M2.5 step
6.4.2 trap) — fixed with `paddingVertical: spacing(3)` to clear the 44px floor. 6.5.3 (offline/error
states) found a real false-success bug: RN's `Share.share()` on iOS *resolves* (never rejects) with
`action: Share.dismissedAction` when the player backs out of the native share sheet without picking
a target, and `handleShareDaily` was treating every resolve as success — showing "Shared!" for a
share that never happened, exactly the pattern the M2.1 section below warns against by name. It now
checks for `dismissedAction` and leaves the button at rest instead. Android and the web fallback were
already correct (Android's intent always resolves immediately with no way to report completion; the
web path already treats a cancelled `navigator.share()`'s `AbortError` as a no-op). **Sub-step 6.5.4
(transitions) is also done, closing out M2.6 step 6 end to end.** The result ("done") screen had no
transition of its own — the per-block `FadeInUp` cascade inside it handled entrance for each piece,
but nothing animated between the question view and the result view, and Done/Play again cut away
instantly, unlike every other milestone's own closing-step screen. `QuizScreen` now carries a
`resultAnim` value that fades/rises the whole result view in when `done` flips true (every inner
`FadeInUp` now passes `rise={0}` so the outer rise isn't compounded, the same convention
`CountryPageScreen`'s blocks use), and a `finishResult(callback)` that fades/settles it back out
before calling `onExit` or `onPlayAgain` — Play again routes through it too, since remounting
`QuizScreen` with a fresh round is as much a transition as Done leaving the quiz. Verified in a real
browser (Playwright/Chromium, static export, placeholder Supabase env): played a full Daily round,
confirmed the card eases in, tapped Done and captured a genuinely partial fading/rising frame before
Home appeared, then repeated it for Play again and captured the same mid-fade frame before a fresh
Question 1 mounted. **M2.6 step 6 (the shareable Daily Challenge score card) is now fully done end
to end.** Step 7 — Friends — is next in M2.6's order and is **blocked on a product/privacy decision,
not a technical one**: a follow/friend model lets one account discover and contact another, a
materially different exposure than a leaderboard's rank-plus-display-name, and squarely the kind of
call ROADMAP.md's own DANNY TO DO section already reserves for Danny (see "Decide the under-13
posture" — the same reasoning applies here, just not yet written down for Friends specifically until
this pass). **M2.6 is therefore blocked at step 7**, and the daily build moved on to the next
lowest-numbered milestone with unblocked work: **M2.7 — Game library expansion**, whose ordered
sub-checklist (ordered by data shape: per-country single-fact games first, the Rivers/Mountains/
Oceans feature-based games last) now has its own step 1 done — **Currency Quiz**. `src/data/
currencies.js` is a new code → `{ name, iso }` lookup (hand-compiled general knowledge, like
COUNTRIES' own `capital` column, since the Factbook/Wikidata pipeline carries no structured currency
field yet); `game/questions.js` gained one `buildOne("currency", …)` branch whose distractors are
deduped by CURRENCY NAME rather than by country, so two eurozone countries in one round can't offer
"Euro" twice as if they were different answers — and, for the same reason, there is deliberately no
`currencyReverse` direction, since two dozen countries sharing the euro means "which country uses
the Euro?" has no single correct answer. `QuizScreen` needed one line (reusing the `flag` branch's
flag image for the prompt media); scoring, feedback and the context card were already generic.
Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase env): the new
Home tile renders with its own accent, a round opens, and a question reads correctly with four
distinct options including the right answer. **Step 2 — Language Quiz — is also done.** Same shape:
`src/data/languages.js`, hand-compiled like `currencies.js`, except a language more often has no
single legal answer the way a currency does — several states name two or more co-official
languages with no single "the" one, so this picks whichever is most commonly cited as primary
(usually the most widely spoken, occasionally a constitutionally "national" language distinct from
a co-official administrative one, e.g. Ireland's Irish over English) and says so in a comment, the
same "worth a second pair of eyes" note `currencies.js` itself carries. `game/questions.js` copies
`currency`'s `buildOne` shape including its dedupe-by-NAME distractor logic, needed even more here
since a language is shared across far more countries than any currency is. Forward direction only,
for the same reason `currencyReverse` doesn't exist. `MODES.language` takes a new accent
(`"#6B4035"`, ember deepened and reddened — a third tint of the ember family, not a new hue) and
joins `MODE_TIERS` as `"free"`; `QuizScreen` reuses the same flag-image line `flag`/`currency`
already share. Verified in a real browser the same way: the Home tile renders next to Currency
Quiz with its own accent and an "A" glyph, and "What is the official language of Kyrgyzstan?"
showed four distinct options with the right answer (Kyrgyz) among them. **Step 3 — National Animal
Quiz — is also done**, same shape again via `src/data/nationalAnimals.js` — the LEAST codified of
the three per-country facts so far, since fewer than half of `COUNTRIES` have ever legislated an
official one; where none exists it picks whichever animal is most commonly cited (coat of arms,
flag motif, naming origin). **Step 4 — Food Origin Quiz — is also done**, via `src/data/
foodOrigin.js`, copying `nationalAnimal`'s shape including its dedupe-by-NAME distractor logic —
load-bearing here, since "origin" is itself a judgment call even more often than a national animal
is (Jollof rice between Ghana and Nigeria — the real "Jollof wars" rivalry — pavlova between
Australia and New Zealand, arepas between Colombia and Venezuela, couscous across the Maghreb, and
more). `MODES.foodOrigin` takes a new lakewater-cooled-toward-slate accent and an "F" glyph.
Verified in a real browser the same way: the Home tile renders with its own accent next to National
Animal Quiz, and "Which dish originated in Central African Republic?" showed four distinct options
with the right answer (Gozo) among them. **Step 5 — City Quiz — is also done**, via `src/data/
cities.js` — a code → largest-city-name lookup, hand-compiled the same way as the other four. This
is the step the milestone's own warning was about: `capital` already exists on `COUNTRIES`, so a
dataset that just mirrored it would be Capital Quiz with extra steps. Most countries' largest city
IS their capital and those entries are left alone, but 37 of 196 are a genuine, well-known split
(Turkey/Istanbul, Brazil/São Paulo, Nigeria/Lagos, Australia/Sydney, the US/New York City,
Switzerland/Zürich, and more) — pinned by a test asserting at least 30 such divergences, so a
regression that quietly collapsed the dataset back onto `capital` fails loudly. `MODES.city` takes
a greyed, stone-toned tint of pine and a "C" glyph. Verified in a real browser the same way: the
Home tile renders next to Food Origin Quiz, and "What is the largest city of Congo?" showed four
distinct options — Tashkent, Muscat, Brazzaville, Bamako — with the right answer (Brazzaville)
among them. **M2.7's first five steps — the "one new per-country fact" games — are now all done.**
**Step 6, Rivers — the first of the milestone's three feature-based games (a river touches several
countries, not one) — now has its own ordered sub-checklist, and sub-step 6.1 is done:**
`src/data/rivers.js`, a FEATURE-keyed data model (26 major rivers, each carrying every country it
flows through) rather than the per-country shape steps 1-5 used, settling the milestone's own
planning question — multiple choice over country names, the safe default mirroring every other
mode, with the river as the question's subject rather than the country. Deliberately no
`foodOrigin.js`-style disputed "primary" claimant: which countries a river flows through is an
uncontroversial, verifiable fact, so every country it touches is an equally correct answer. Pure
data + two lookup helpers (`countriesForRiver`, `riversThrough`) only — no engine wiring yet.
**Sub-step 6.2 (engine integration) is also done:** `game/questions.js` gains a `buildOne("river",
…)` branch whose target is a river rather than a country — `correct` is sampled fresh per question
from the river's own country list (so repeat plays don't always name the same one), distractors
come from every country NOT on that list (the inverse of the other M2.7 games' dedupe-by-name
rule, since here any country the river touches is also a correct answer), and `country` still
carries the sampled country's full record so the context card and history logging work unchanged.
A dedicated `buildRiverRound()` feeds `buildRound()` — mirroring `buildHigherLowerRound`'s own
carve-out — since a river round samples the `RIVERS` catalog directly rather than going through
`poolFor()`'s country pool. `MODES.river` takes a lakewater tint deepened toward navy and joins
`MODE_TIERS`/`FREE_MODES` as `"free"`. **Sub-step 6.3 is also done, closing out M2.7 step 6 (Rivers)
end to end:** `QuizScreen` gets a `q.type === "river"` prompt-media branch reusing the
capital/capitalReverse text-badge treatment — a "RIVER" eyebrow over the river's name (`q.river`),
since a river has no flag to show — and `HomeScreen`'s `GAME_GRID` adds `"river"` after `"city"`.
Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase env): the Home
tile renders with its own navy accent and "R" glyph, a round opens with a legible river question in
the badge treatment and four distinct correct-inclusive options, and answering renders the usual
right/wrong marks plus a "Why it matters" card for the sampled country. See ROADMAP.md's M2.7 entry
for the full writeup. **M2.7 step 7, Mountains** — the same feature-based data model and
answer-surface decision Rivers already settled, applied to a new catalog — has its pure data model
(7.1) and engine integration (7.2, `buildOne("mountain", …)` + `buildMountainRound()` +
`MODES.mountain` + `MODE_TIERS.mountain = "free"`) both done, mirroring Rivers' own 6.1/6.2.
**Sub-step 7.3 is also done, closing out M2.7 step 7 (Mountains) end to end:** `QuizScreen` gets a
`q.type === "mountain"` prompt-media branch reusing the river branch's text-badge treatment exactly
— a "Range" eyebrow over the range's name (`q.range`) — and `HomeScreen`'s `GAME_GRID` adds
`"mountain"` after `"river"`. Verified in a real browser (Playwright/Chromium, static export,
placeholder Supabase env): the Home tile renders with its own granite accent and "M" glyph next to
River Quiz, a round opens with a legible "Which of these countries does the Pamir Mountains cross?"
question in the badge treatment and four distinct correct-inclusive options, and answering renders
the usual right/wrong marks plus a "Why it matters" card for the sampled country (Tajikistan).
**M2.7 step 7 (Mountains) is now fully done end to end.** **M2.7 step 8, Oceans** — the
milestone's third and final feature-based game — now has its own ordered sub-checklist mirroring
Rivers'/Mountains', and sub-step 8.1 (the pure `src/data/oceans.js` feature-keyed data model —
Pacific/Atlantic/Indian/Arctic, each carrying every sovereign state with a coastline on it; the
Southern Ocean is deliberately excluded since Antarctica isn't a sovereign state in `countries.js`,
so it has no "which country" question to ask) is done, reusing Rivers'/Mountains' own
answer-surface decision rather than re-litigating it. **Sub-step 8.2 (engine integration) is also
done:** `buildOne("ocean", …)`, `MODES.ocean` (a further-navy tint of lakewater, distinct from
river's own teal-leaning cast), and `MODE_TIERS.ocean = "free"` are all wired in, mirroring Rivers'/
Mountains' own 6.2/7.2. One real difference: `OCEANS` has only four entries — fewer than
`ROUND_LENGTH` — so a straight `sample(OCEANS, count)` would have silently handed back a
4-question round instead of 8; `buildOceanRound()` instead cycles a freshly shuffled `OCEANS` to
fill the round, the same repeat-to-fill approach `narrowToCodes()` already uses elsewhere in
`questions.js` for a short weak-spot set. **Sub-step 8.3 is also done, closing out M2.7 step 8
(Oceans) end to end:** `QuizScreen` gets a `q.type === "ocean"` prompt-media branch reusing the
river/mountain text-badge treatment exactly — an "OCEAN" eyebrow over the ocean's own name
(`q.ocean`) — and `HomeScreen`'s `GAME_GRID` adds `"ocean"` after `"mountain"`. Verified in a real
browser (Playwright/Chromium, static export, placeholder Supabase env): the Home tile renders with
its own navy accent and "O" glyph next to Mountain Quiz, a round opens with a legible "Which of
these countries borders the Pacific Ocean?" question in the badge treatment and four distinct
correct-inclusive options, and answering renders the usual right/wrong marks plus a "Why it
matters" card for the sampled country. **M2.7 — Game library expansion is now fully done end to
end**, all eight steps shipped and verified in a real browser.

**Next up:** with M2.3.5, M2.3.7, and M2.9 still blocked on human-only steps and M2.4/M2.5/M2.6
step 1-6/M2.7 all done, **M2.8 — Personalization** is the lowest-numbered milestone with unblocked
work. It now has an ordered sub-checklist, and step 1 — the pure preferences data model + policy,
`src/game/practicePrefsPolicy.js`'s `normalizePracticePrefs()` over `{ focusRegions, difficulty,
streakGoal }`, reusing `learningPaths.js`'s regions and `constants.js`'s `DIFFICULTIES` rather than
new catalogs, with new `STREAK_GOAL_MIN`/`STREAK_GOAL_MAX` bounds in `constants.js` for the one
genuinely new value — is done, mirroring the "pure model first" order M2.4/M2.5/M2.6/M2.7 each
started with. **Step 2 — the offline-first storage/sync seam — is also done.** It mirrors M2.3.6's
`storage/interests.js` → `storage/cloudInterests.js` → `game/interestSync.js` shape, but with one
real difference the schema work turned up: `profiles` already carries `difficulty_pref`/
`focus_regions` columns, seeded in the M2.1 migration as a deliberate seam for this exact
milestone, so there's no new join table the way `profile_interests` was — only `streak_goal` is
genuinely new (`supabase/migrations/20261018130615_add_profile_streak_goal.sql`, a nullable column
with a 1–365 check constraint; no new grants/RLS needed, since the M2.1 migration's existing
`authenticated` CRUD grant and "own profile" policy on `profiles` already cover it).
`src/game/practicePrefsSync.js` is the pure translation plus `mergePracticePrefs()`, which gives
each field its own first-sign-in merge rule rather than one blanket policy (focusRegions unions,
streakGoal takes the higher value, difficulty keeps whichever side chose one away from the
default); `src/storage/practicePrefs.js`/`src/storage/cloudPracticePrefs.js` are the IO.
**Step 3 — the Profile UI, `src/screens/PracticePrefsScreen.js` — is also done**: focus-region
chips, a difficulty chip row, and a streak-goal stepper, reached from a "Practice" row on Profile,
verified in a real browser. **Step 4 is now also done: `buildRound()` actually reads these
preferences.** `src/game/questions.js` gains `narrowToRegions(pool, regions, count)` — a soft
PREFERENCE, unlike Review's `only` (an explicit "these exact codes" request), so it falls back to
the untouched pool rather than repeating a thin focus, and is skipped outright whenever `only` is
also set so a passive focus can never swallow a weak-spot practice request. `App.js`'s `openGame()`
and `startTieredRound()` now pass `practicePrefs.difficulty`/`practicePrefs.focusRegions` through a
new `regions` parameter on `openQuiz()` into the `quiz` route, and `QuizScreen` threads a new
`regions` prop straight into `buildRound()`'s opts. Verified in a real browser (Playwright,
static export): seeding `worldwise.practicePrefs.v1` with an Africa-only focus and starting a plain
Flag Guesser round made only African flag requests (Seychelles, Gambia); the same run with no
focus set spanned Europe and Oceania, confirming the default is unchanged. **Step 5 — reading
`streakGoal` as a target — is now also done, closing out M2.8 end to end.** `src/game/progress.js`
gains a pure `streakGoalProgress(count, goal)`: `null` when no goal is set (so a player who never
opened Practice sees nothing added, rather than a bogus "0 of 0"), otherwise `{ goal, met, ratio }`
with `ratio` clamped to 1 so an overshot streak still reads as a full bar. `HomeScreen` takes a new
`streakGoal` prop (`App.js` passes `practicePrefs.streakGoal` straight through) and renders a second
line in the streak banner only when a goal is set — "3 of your 9-day goal" over a `ProgressTrack`
bar, or "🎉 9-day goal reached!" over a full `success`-tinted bar once met — reusing
`AchievementsScreen`'s own `ProgressTrack` + `colors.brand` convention for the in-progress bar.
Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase env): seeded a
3-day streak played today with a 9-day goal and confirmed the banner read "3 of your 9-day goal"
over a partial bar, then bumped the seeded streak to 9 and confirmed it switched to "🎉 9-day goal
reached!" over a full bar. **M2.8 — Personalization is now fully done end to end.**

**M2.3.5 — content backend is done end to end in production** (2026-09-04). The migration is
applied, `content` is exposed in the Dashboard, and the seed has run: `content_version` 5, 196 rows
in `content.countries`. Verified against the live site — a country page fetches the version and the
row (both 200) and caches the result stamped with the live version, which only happens on the
remote-fetch path, so it is genuinely reading Postgres and not the bundled fallback; anon writes are
refused with 401. **The `country_media` follow-up is closed in code** (2026-09-09) — see the country
photos section below.

Country content has a public-read `content.*` schema, a repeatable seed (`npm run seed:content`), and a fetch
layer that caches per country against `content_version` and falls back to bundled JSON. The bundled
dataset did *not* go away — it's the seed source and the offline baseline at once, so both agree by
construction.

Verified end-to-end on a local Postgres: migration applied from scratch, seeded, public read
confirmed, writes denied for anon *and* authenticated, and an edit made directly in Postgres
appeared on a country page in the browser — then a second edit's version bump invalidated the cache
and the app refetched. The migration itself is now applied to the live project too; exposing the
schema and seeding remain Danny's — see **DANNY TO DO** in ROADMAP.md.

Phase 2 is milestone-based, not day-by-day — take one scoped, reviewable chunk at a time.

## The AI knowledge hub (M2.9) — decisions worth not relitigating

- **Generation is Anthropic Claude, Haiku by default** for in-app "dive deeper", with the model name
  in a single config constant so Sonnet can swap in without a code hunt.
- **Embeddings are Supabase's built-in gte-small** (384-dim, normalized) — no external embedding
  vendor and no second API key. It is only reachable from the **Edge runtime**: `Supabase.ai.Session`
  has no Node equivalent, which is why ingestion is an Edge Function rather than a plain script.
- **Retrieval and generation run server-side in Edge Functions.** `ANTHROPIC_API_KEY` lives only in
  Edge secrets — never in the repo, `.env`, or the client bundle.
- **Grounding is the product requirement, not a nicety.** The audience includes students, so answers
  come only from retrieved `content.*` chunks and are always cited. Two mechanical consequences that
  are easy to undo by accident: every chunk must name its country (an unattributed fact gets
  misattributed), and shrinking content must *delete* its orphaned chunks (retired text otherwise
  stays retrievable and citable).
- **gte-small truncates at 512 tokens silently**, so chunks are capped well under it. An over-long
  chunk embeds only its head while its citation claims the whole passage.
- **gte-small's cosine similarities live in a high, narrow band — never guess a threshold.** An
  intuitive-looking floor of 0.25 admits every question ever asked. Measured, on-topic sits at
  0.83–0.93 and off-topic/adversarial at 0.68–0.79, so the floor is 0.80. If the corpus changes
  materially, re-measure rather than reasoning about what "low similarity" ought to mean.
- **A correct refusal is not a grounding failure.** Scoring "did the answer cite anything?" marks a
  well-behaved "the sources don't cover this" as ungrounded, which would punish the exact behaviour
  the rules ask for. The model emits an explicit `NO_ANSWER` marker and `answerStatus()` returns
  `declined` / `cited` / `ungrounded`. Keep the three states if you touch this.
- **The model is named in exactly one constant** (`MODEL` in `supabase/functions/ask/index.ts`,
  currently `claude-haiku-4-5` — note: no date suffix). Swapping in Sonnet is a one-line change.
- **The Edge runtime's binding constraint is isolate CPU, not wall clock.** Embedding in-process
  trips `WORKER_LIMIT` ("CPU time hard limit reached") long before any timeout — ~10 chunks per
  invocation locally. Anything that embeds in bulk must batch and resume, not just run faster.

**Two Postgres privilege traps, both caught the hard way.** The first is documented above (RLS
without GRANTs). The second is its mirror image and bit during M2.9 step 4: **Supabase's default
privileges grant EXECUTE on new `public` functions — and INSERT/UPDATE/DELETE on new `public` tables
— directly to `anon` and `authenticated`.** `revoke ... from public` does *not* take back a grant
held by a named role, so a function you believed was service-role-only is callable by every signed-in
user. On a `security definer` function, where RLS does not apply at all, that is a straight
privilege escalation. Always `revoke all ... from anon, authenticated` explicitly, then grant back
exactly what is needed — and test it with `set role authenticated`, because reading the migration
will not reveal it.

## Country photos — decisions worth not relitigating

See [docs/adr/0002-country-photos.md](./docs/adr/0002-country-photos.md) and the runbook,
[docs/country-photo-review.md](./docs/country-photo-review.md).

- **The source is Wikidata `P18`**, resolved from the ISO alpha-2 code (`P297`) we already key
  `content.countries` on. It is the entity's *canonical representative image*, so it is the same
  image on every run — which is what makes ingestion idempotent and review finite. An image search
  is none of those things. **`P18` is a draft, not an answer:** it returns flags, coats of arms,
  maps and satellite photos often enough that review is the point, not a formality.
- **Nothing is displayed until a human approves it.** `content.country_media.status` defaults to
  `'pending'` and the public-read policy is `status = 'approved'`, so a draft is unreadable by
  anon/authenticated *at the database*. Never re-open that by filtering in the client instead —
  this is a product used by children, and a database-level gate cannot be dropped by a refactor.
- **Approving bumps `content_version`; ingesting embeddings must not.** Images are the most visible
  thing on a country page, so clients have to refetch to see them. Embeddings are invisible to a
  reader and a bump would just make every device redownload content that reads identically.
- **Licensing is structured and enforced.** CC BY and CC BY-SA both require attribution and BY-SA
  requires the licence be named, so `author`/`license`/`license_url`/`source_url` are columns, and a
  row missing an author or a licence is **refused** by the approval path. `formatPhotoCredit()` owns
  the wording in one place, the way `onFill()` owns label colour.
- **Images are re-hosted, never hotlinked.** A Commons file can be renamed, replaced or deleted;
  re-hosting is what makes "approved" mean the image that was actually approved. The stored object
  is already a 1600px Commons rendition, so the bucket stays small.
- **Storage transforms are an optimisation with a fallback, never a dependency** — image
  transformation is a Pro-plan feature. `CountryPhoto` falls back to the plain object URL on error.
- **Do not gate an image's visibility on `onLoad`.** The first version faded in on that callback and
  shipped a photo that had loaded and was permanently invisible: react-native-web never fired it, so
  the animated opacity stayed at 0 over a 200 OK bitmap. Caught only by screenshotting the real
  page. A pop-in is a far better failure than a photo that is there and cannot be seen.

## The mission (don't lose this)

Worldwise exists to help people understand the world — not by memorizing facts, but by
discovering the stories, relationships, and context that make every place meaningful.
Geography is the first subject because it provides the context for every other discipline.
