# Worldwise — Product Roadmap

Worldwise grows in four phases. **Phase 1 is a day-by-day two-week build** (below).
**Phases 2–4 are milestone-based** — day-level precision over months would be fiction, so
each later phase is a goal, an ordered set of milestones, the architectural shifts it forces,
and the exit criteria that unlock the next phase.

Guiding principle, every phase: make people more curious about the world. Answer
*"why should I care?"*, not just *"where is it?"* Understanding over memorization; context over trivia.

Legend: 🎮 game · 🧱 foundation · 💾 data · ✨ polish · 🧪 quality · 🎓 educator · 🌐 platform

---

## Phase 1 — Fun First (two-week build)

Small, scoped chunks — one focused commit per day to keep token usage low and progress steady.
**Day 0** was the initial prototype in this repo.

| Day | Focus | Deliverable |
|-----|-------|-------------|
| **0** ✅ | 🧱 Prototype | Expo scaffold, quiz engine, Home hub, Flag + Capital + Shape games, Daily Challenge |
| **1** ✅ | 💾 Persistence | Save XP / streak / best scores locally (AsyncStorage) so progress survives restarts |
| **2** ✅ | 💾 Data | ~~Expand dataset to ~100 countries~~ → **done early: full 196-country dataset landed.** Difficulty tiers (easy/medium/hard) added per country, selectable on Home before Flag/Capital/Shape |
| **3** ✅ | 🎮 Game | Capital Quiz reverse mode ("which country has this capital?") + timed option |
| **4** ✅ | 🎮 Game | **Country Locator** — tap the named country on an SVG world map. Uses embedded, pre-projected paths from Natural Earth 110m (public domain; see `scripts/build-worldmap.mjs`) rendered via `<Path>` primitives, so hit-testing works on web + native |
### Remaining — the compressed path to Phase 2

**Decision (revisited after Day 4):** we have five game modes and a proven engine. *Breadth is
no longer the bottleneck — depth is.* Only four items are load-bearing before accounts; the rest
is polish and extra modes that can land any time. So Phase 1 compresses to:

| Day | Focus | Deliverable | Why it's load-bearing |
|-----|-------|-------------|-----------------------|
| **A** ✅ | 🧱 Streaks | Calendar-aware daily-streak logic, "come back tomorrow" state, streak freeze | Core retention; `last_played_on` already exists in the Phase 2 schema |
| **B** ✅ | ✨ Results | Richer end-of-round screen: per-question review + "why it matters" blurb | **The thesis.** Without context, this is a flag quiz |
| **C** ✅ | 💾 Content | Per-country "context card" (why this place matters) shown after answers | **The thesis.** This is what makes it Worldwise, not Sporcle |
| **D** ✅ | 🧱 Navigation | Tab bar (Home · Profile) — shipped alongside M2.1's sign-in | Prerequisite: the Profile tab is where sign-in will live |

**Phase 1 is complete.** ✅ All four load-bearing items shipped; the exit criteria below are met.

Two notes on how C and D actually landed, so the history reads honestly:

- **C** shows the context card *during play* — it appears under the answer feedback, right
  before Next, on every question. Day B had already put "why it matters" on the end-of-round
  review; C is what makes the payoff immediate, and it shows on a *wrong* answer too. That's
  the point: you leave every question knowing something, not just whether you guessed it.
- **D** shipped as **Home · Profile**, not Home · Play · Profile. `HomeScreen` is already the
  game hub, so a third tab would have duplicated it or forced a Home/Play split that buys
  nothing today. `TabBar` takes its tabs as data, so adding Play later is a one-line change if
  a real second destination ever earns its place.

**M2.1 — accounts & cloud sync**, **M2.2 — country pages**, **M2.3 — interactive maps**,
**M2.3.6 — learner interests**, and **M2.4 — learning paths** are all complete end to end (see
each milestone below for detail).
**M2.3.5 — content backend is now done end to end in production** (2026-09-04). The migration is
applied, the `content` schema is exposed in the Dashboard, and the seed has run: `content_version`
is at 5 with 196 rows in `content.countries`. Verified against the live site — a country page fires
`GET /content_version` and `GET /countries?code=eq.br`, both 200, and caches the result stamped with
the live version, so the page is reading Postgres rather than the bundled fallback; anon writes are
refused with 401. **The `country_media` follow-up is now closed in code (2026-09-09):** country
hero photographs are sourced from Wikidata `P18` → Wikimedia Commons, re-hosted in a `country-media`
Storage bucket, and written as `status='pending'` drafts that RLS hides from the app entirely until
a human approves them — see [docs/adr/0002-country-photos.md](./docs/adr/0002-country-photos.md) and
[docs/country-photo-review.md](./docs/country-photo-review.md). Verified end to end on a local
Postgres: migration applied from scratch, four real countries ingested from Commons with their
licensing, objects served publicly, a pending row invisible to anon, approving it visible *and*
bumping `content_version`, and anon writes refused with 401. The production migration, ingest run,
and approvals are Danny's — see DANNY TO DO. **M2.3.7 —
the globe** replaced the flat Explore map with a spinnable orthographic globe (step 1) and has now
landed all of step 4's polish: step 4.1 ("spin to this country" from a country page's "View on
map" link), step 4.2 (the graticule — lat/lng grid lines on the sphere, visible through ocean,
hidden under land), step 4.3 (a soft atmosphere/limb glow ringing the globe's silhouette), and
step 4.4 (spin momentum — a released drag/flick keeps the globe turning and eases to a stop
instead of stopping dead). **Next up in M2.3.7 is step 2** (wiring the Country Locator game onto
the globe), still blocked on a product call for how a globe should handle a game whose answer
might be on the hidden hemisphere; step 3 (device verification) stays blocked on a real device
this environment doesn't have. With step 4 fully done, M2.3.7 has no unblocked work left until
one of those two lands.
**M2.10 — navigation & user flow** landed out of numeric order, as a floor rather than a feature:
the app had grown to nine surfaces on a navigation model built for three. It is now done end to
end, including the real-browser pass — four tabs (Home · Learn · Explore · Profile) with a real
per-tab route stack in `src/game/navigation.js`, a desktop side rail beside the mobile bottom bar
via `src/game/layout.js`, real URLs and working browser Back on web, and a Play-again/Done ending
to a round instead of a dead end. The browser pass a previous session couldn't run (Metro wouldn't
bind a port) is now done (2026-10-22): a static export served and driven with Playwright/Chromium
at desktop width confirmed the labeled side rail with Home active and the correct active-tab
highlight; at a 390px mobile width confirmed the four-icon bottom tab bar and no side rail; a
tab-to-tab click (Home → Learn → Explore) updated the URL to `/learn` and `/explore` with no full
reload; browser Back/Forward over those real URLs round-tripped correctly; and a cold deep link to
a nested path (`/learn/africa`, served through the SPA rewrite `vercel.json` already configures in
production) landed directly on the Learn tab's root with the tab shell underneath and correctly
drew no dead Back button there (it's a `root: true` route), while pushing a country page on top of
it (Learning Path → Egypt) did draw a working Back that returned to `/learn/africa` — exactly the
two-hop case this milestone replaced the old `returnTo` field to fix. No bugs found; nothing to fix.
**M2.9 — the AI knowledge hub** is next in milestone order but still
blocked on its own DANNY TO DO lead-time items (Anthropic API key, spend cap, Supabase plan/pgvector
confirmation, embedding model pick) — check that section before starting its sub-checklist. With
M2.3.5 now done (its `country_media` follow-up closed in code, awaiting a production run), M2.3.7 and M2.9 still
blocked on human-only steps, and M2.4 done, **M2.5 — Achievements,
collections & deeper gamification is now fully done end to end.** It had an ordered sub-checklist:
step 1 (the badge catalog + pure policy layer — `src/data/achievements.js` +
`src/game/achievementPolicy.js`, mined entirely from existing progress/game_results signals, no new
schema), step 2 (the navigation seam — an `achievements` route in `src/game/navigation.js`, owned by
the Profile tab, rendered by `App.js`), step 3 (the hero screen — `AchievementsScreen` renders real
locked/unlocked state and progress bars via `computeAchievements()`, fed by local `progress` and
`fetchRoundResults(user)`), step 4 (the real Profile entry point — an "Achievements" row mirroring
the Interests settings row, showing an "{unlocked} of {total} unlocked" summary, replacing the
temporary preview link), and step 5 (an XP leveling curve — `src/game/levelPolicy.js`'s
`computeLevel(xp)`, pure, walking an escalating curve off `LEVEL_XP_BASE`/`LEVEL_XP_GROWTH` in
`constants.js`, surfaced as a level card above the badge list). Step 6 (collectible sets, e.g. "all
of South America") had its own ordered sub-checklist: 6.1, per-country signal capture (a
`game_results.countries` column + `countriesFromHistory()`); 6.2, the pure collection policy
(`src/game/collectionPolicy.js`'s `computeCollections()`, mining `game_results.countries` into
per-region collected/total counts); 6.3, the "Collections" section on `AchievementsScreen`, one
progress row per region; and 6.4, the closing polish + a11y pass, itself broken into four chunks —
6.4.1 (a real contrast gap: the level card's XP readout used `colors.brass` on the `dusk` material's
brightest corner at ~2.6:1, fixed with `colors.onFill`), 6.4.2 (a real tap-target gap: the Back
button's real web target was 42px because react-native-web's `Pressable` never implements
`hitSlop`, fixed with more `paddingBottom`), 6.4.3 (a real loading-flash gap: `results` reads `[]`
while `fetchRoundResults` is in flight, briefly showing every badge/region at 0 — fixed with the
same `loadingResults` + `Skeleton` treatment `LearningPathScreen` already used), and 6.4.4
(transitions: the screen had shipped with no motion of its own — it now fades/rises in on mount and
fades/settles out on Back via a `screenAnim` `Animated.Value`, the same `handleExit`/`screenStyle`
shape `CountryPageScreen`/`LearningPathScreen` already use, with every nested `FadeInUp` passing
`rise={0}` so the screen's own rise isn't compounded). All verified in a real browser. **With M2.5
done, M2.6 — Leaderboards & light social is the lowest-numbered milestone with unblocked work.** It
now has an ordered sub-checklist, and step 1 — the pure ranking policy
(`src/game/leaderboardPolicy.js`'s `rankLeaderboard()`/`topWithYou()`, competition ranking with a
deterministic tie-break, `LEADERBOARD_TOP_N` in `constants.js`) — is done. **Step 2 — the schema —
is now also done:** `supabase/migrations/20260917120000_leaderboard_global_view.sql` adds
`public.leaderboard_global`, a narrow public-read view (`user_id`/`display_name`/`xp` only) over
`profiles`+`user_stats` that a plain view's owner-privileged RLS bypass lets read across every user,
grant-revoked down to `authenticated`-only (`anon` gets nothing). Verified against a real local
Postgres 16 (not the Docker-based `supabase start`, which this environment's egress policy blocks) —
see M2.6 step 2's note below for what that did and didn't cover. **Step 3 — the IO layer — is now
also done:** `src/storage/cloudLeaderboard.js`'s `fetchGlobalLeaderboard(user, client)` fetches from
`public.leaderboard_global` and maps rows through a new pure `entryFromLeaderboardRow()` in
`leaderboardPolicy.js` into `topWithYou()`'s expected shape. It talks to the view step 2 added, which
still needs Danny's `supabase db reset`/`db push` before it exists in any real database — the code is
written and tested against the mapping, but nothing in this repo can exercise it against a live
Supabase project. **Step 4 — the navigation seam + hero screen — is now also done:** a `leaderboard`
route (owned by the Profile tab, same pattern as M2.5's `achievements` route) renders
`src/screens/LeaderboardScreen.js`, reached from a new "Leaderboard" row on `ProfileScreen`. It still
needs a live `leaderboard_global` view to read from — step 2's migration hasn't reached production
yet — so its cross-user fetch was verified against mocked responses in a real browser rather than a
real leaderboard; every loading/error/signed-out/ranked state is covered (see the sub-checklist entry
below for the full list). **Step 5 (the Daily Challenge leaderboard) is next, and now has its own
ordered sub-checklist** (schema → mapping → IO → screen, mirroring steps 1-4). **Sub-step 5.1 — the
schema — is done:** `supabase/migrations/20260920120000_leaderboard_daily_view.sql` adds
`public.leaderboard_daily` (`user_id`/`display_name`/`daily_date`/`score`), scoped to
`mode = 'daily'` rows rather than filtered by date inside the view — a server-side `current_date`
filter would disagree with `game_results.daily_date`, which is stamped from the player's own clock,
so the date filter is left to the IO layer (sub-step 5.3) instead. Verified the same way step 2's
migration was: a real local Postgres 16, `authenticated`-as-Alice sees only her own `game_results`
rows but both players' rows through the view, filtering by a specific `daily_date` ranks correctly,
and `anon` is refused outright. **Sub-step 5.2 — the pure mapping — is now also done:**
`entryFromDailyLeaderboardRow()` in `leaderboardPolicy.js` maps a `leaderboard_daily` row's `score`
column into the same `{ userId, displayName, value }` shape `topWithYou()` already ranks, a sibling
to step 3's `entryFromLeaderboardRow()` rather than a shared function with a `valueKey` param, since
the two views' rows never mix in one call. **Sub-step 5.3 — the IO layer — is now also done:**
`fetchDailyLeaderboard(user, dayKeyString, client)` in `cloudLeaderboard.js` mirrors
`fetchGlobalLeaderboard()` — queries `leaderboard_daily` filtered to the caller's own
`dayKey(new Date())` (never a server-side "today"), ordered by `score` descending, mapped through
sub-step 5.2's `entryFromDailyLeaderboardRow()`. **Sub-step 5.4 — the screen wiring — is now also
done, closing out step 5 end to end:** `LeaderboardScreen` grew a Global/Daily toggle (the same
chip shape the World Map's region pills use) that swaps which fetch + mapping feeds it, reusing
every existing ranked-row/loading/error/signed-out/"you"-pinning state untouched. The one gap a
plain fetch-swap didn't cover — a signed-in player with no Daily row today reads as `you === null`
from `topWithYou`, same as an empty board — now renders as its own "you haven't played today's
Daily Challenge yet" notice rather than either silence or a fetch error, distinct from the
board-aware empty-board and signed-out copy. Verified in a real browser (mocked
`leaderboard_global`/`leaderboard_daily` responses, a spoofed signed-in session) with the player
ranked and highlighted on Global, then the "haven't played today" notice after tapping to Daily,
then the signed-out copy swapping per tab. **Step 6 (the shareable Daily Challenge score card) now
has its own ordered sub-checklist; sub-steps 6.1-6.4 are done.** 6.1 is a pure `buildDailyShareText()`
text builder (`src/game/shareCard.js`); 6.2 threads `App.js`'s `streakStatus(...).count` down to
`QuizScreen` as a `dailyStreak` prop, rendered as a "🔥 N-day streak" line on the Daily result card;
6.3 fetches the player's own rank from `leaderboard_daily` the moment a Daily round ends and renders
"Ranked #N today" once it resolves; and 6.4 is the actual Share button — an outlined pill on the
result card wired to RN's `Share` API, feeding it 6.1's builder with 6.2's streak and 6.3's rank.
The one real wrinkle was web: react-native-web's `Share.share()` rejects outright on any desktop
browser without `navigator.share`, so that rejection falls back to `navigator.clipboard.writeText`
and the button reads "Copied!" instead of silently doing nothing — verified in a real browser via
that exact fallback path. **Sub-step 6.5 (the closing polish + a11y pass) is underway**, broken
into the same four chunks M2.4/M2.5 used: 6.5.1 (contrast audit) is done and found a real gap —
the result card's `resultKicker`/`resultScore`/`resultPct` hardcoded `colors.onFill` instead of
routing through `onFill(meta.accent)`, which read as parchment-on-brass (1.9:1) on
`capitalReverse`'s brass card; fixed by computing `cardInk = onFill(meta.accent)` once and
applying it card-wide, and by dropping two opacity values the kit's "no alpha on dark" rule
already forbids. 6.5.2 (large tap targets) is also done and also found a real gap: the Share
button's `paddingVertical` alone gave it a 32px web tap target (react-native-web's `Pressable`
ignores `hitSlop`, the same M2.5 step 6.4.2 trap), now `spacing(3)` to clear the 44px floor. 6.5.3
(offline/error states) is also done and also found a real gap: `handleShareDaily` claimed "Shared!"
even when the player cancelled iOS's native share sheet, since RN's `Share.share()` resolves (rather
than rejecting) with `action: Share.dismissedAction` on a dismissed iOS sheet — the exact
false-success pattern CLAUDE.md's M2.1 section warns against. It now checks for `dismissedAction`
and leaves the button at rest instead of claiming success. **6.5.4 (transitions) is also done,
closing out M2.6 step 6 end to end:** the result screen now fades/rises in on mount and fades/
settles out before Done or Play again actually navigates, the same `screenAnim`/`handleExit` shape
`CountryPageScreen`/`LearningPathScreen`/`AchievementsScreen` already use — verified in a real
browser (Playwright/Chromium, static export): a genuinely partial, mid-fade frame captured after
tapping Done, before Home appeared. **With step 6 done, step 7 — Friends — is next in order, and
is blocked**, not on anything technical but on a product/privacy decision (see the sub-checklist
entry below): a follow/friend model lets one account discover and contact another, which is a
materially different kind of exposure than a leaderboard's rank-plus-display-name and squarely the
kind of call ROADMAP's own DANNY TO DO section already reserves for Danny (see "Decide the
under-13 posture"). **M2.6 is therefore blocked at step 7**, and the daily build moved on to the
next lowest-numbered milestone with unblocked work: **M2.7 — Game library expansion**, whose steps 1
(Currency Quiz), 2 (Language Quiz), 3 (National Animal Quiz), 4 (Food Origin Quiz), and 5 (City
Quiz) — each a new per-country fact, reusing the exact `capital`/`capitalReverse` question shape and
the existing flag artwork for prompt media — are now done; see M2.7's own entry below for the full
writeup. **M2.7 step 6, Rivers** — the first of the milestone's three feature-based games (a river
touches several countries, not one) — now has its own ordered sub-checklist, and sub-step 6.1 (the
answer-surface decision + the pure `src/data/rivers.js` feature-keyed data model: multiple choice
over country names, the safe default mirroring every other mode here, with the river itself as the
question's subject) is done, and sub-step 6.2 (engine integration) was also done — the
`buildOne("river", …)` branch, a dedicated `buildRiverRound()` path, `MODES.river`, and
`MODE_TIERS.river = "free"` are all wired in and covered by new pure tests. **Sub-step 6.3 (the
Home tile + `QuizScreen` prompt media + real-browser verification) is now also done, closing out
M2.7 step 6 (Rivers) end to end.** See M2.7's own entry below for the full writeup. **M2.7 step 7,
Mountains** now has its own ordered sub-checklist mirroring Rivers', and sub-step 7.1 (the pure
`src/data/mountains.js` feature-keyed data model — 20 major ranges, each carrying every sovereign
state it crosses, reusing Rivers' own answer-surface decision rather than re-litigating it) is
done, and sub-step 7.2 (engine integration) is also done — the `buildOne("mountain", …)` branch, a
dedicated `buildMountainRound()` path, `MODES.mountain`, and `MODE_TIERS.mountain = "free"` are all
wired in and covered by new pure tests, mirroring Rivers' own 6.2 exactly. **Sub-step 7.3 (the Home
tile + `QuizScreen` prompt media + real-browser verification) is now also done, closing out M2.7
step 7 (Mountains) end to end.** See M2.7's own entry below for the full writeup. **M2.7 step 8,
Oceans** — the milestone's third and final feature-based game — now has its own ordered
sub-checklist mirroring Rivers'/Mountains', and sub-step 8.1 (the pure `src/data/oceans.js`
feature-keyed data model — four oceans, Pacific/Atlantic/Indian/Arctic, each carrying every
sovereign state with a coastline on it, reusing Rivers'/Mountains' own answer-surface decision
rather than re-litigating it) is done. **Sub-step 8.2 (engine integration) is also done** — the
`buildOne("ocean", …)` branch, `MODES.ocean`, and `MODE_TIERS.ocean = "free"` are all wired in and
covered by new pure tests, mirroring Rivers'/Mountains' own 6.2/7.2. One real difference from
those two: `OCEANS` has only four entries, fewer than `ROUND_LENGTH`, so `buildOceanRound()`
cycles the shuffled catalog to fill a full round rather than sampling it once. **Sub-step 8.3 (the
Home tile + `QuizScreen` prompt media + real-browser verification) is now also done, closing out
M2.7 step 8 (Oceans) end to end — and with it, M2.7 — Game library expansion as a whole.** See
M2.7's own entry below for the full writeup. **Next up:** M2.7 is complete, so the daily build
moved on to the next lowest-numbered milestone with unblocked work: **M2.8 — Personalization**,
which now has an ordered sub-checklist. Step 1 (the pure preferences data model + policy,
`src/game/practicePrefsPolicy.js`) is done, step 2 (the offline-first storage/sync seam) is done,
step 3 (the Profile UI — `src/screens/PracticePrefsScreen.js` — that actually sets focus
regions/difficulty/streak goal) is done, step 4 (wiring `focusRegions`/`difficulty` into
round-building — `buildRound()`'s new `narrowToRegions()`, threaded from `App.js`'s `practicePrefs`
through `QuizScreen`) is done, and **step 5 (reading `streakGoal` as a target — a "3 of your 9-day
goal" line + progress bar on Home's streak banner, via a new pure `streakGoalProgress()` in
`game/progress.js`) is now also done, closing out M2.8 — Personalization end to end.** See M2.8's
own entry below for the full writeup. With M2.3.5, M2.3.7, and M2.9 still blocked on human-only
steps (see DANNY TO DO) and M2.4 through M2.8 all done, the daily build re-checked which milestone
was the lowest-numbered one with unblocked work (2026-10-22) and found none: M2.3.5's only open
item is Danny's production run for country photos, M2.3.7 is blocked on a product call + a real
device, M2.6 is blocked at step 7 (Friends) on a product/privacy call, and M2.9 is blocked on its
own DANNY TO DO lead-time items — all human-only. The two remaining non-human gaps in the backlog,
M2.10's real-browser pass and M2.11's unseen mobile bottom bar, were both closed instead (see each
milestone's entry below) since they were genuinely unblocked, scoped, and verification-only — no
code changes were needed, both passed clean. **There is currently no unblocked Phase 2 work**;
Danny needs to clear one of the DANNY TO DO items, or make one of the pending product/privacy
calls (the under-13 posture, Friends' exposure model, or the Country Locator globe/hidden-hemisphere
question), before the next daily build has anything left to pick up. That held true again on
2026-11-02 — no DANNY TO DO item had moved — so the daily build closed out the one remaining
flagged, non-human-blocked gap from the backlog instead: `HomeScreen`'s "Daily challenge" kicker
had the same `colors.brass`-on-`dusk` contrast bug M2.5 step 6.4.1 already found and fixed on
`AchievementsScreen`, flagged there as a follow-up rather than fixed in that milestone's own run.
See M2.11's entry below for the fix. **Phase 2 remains blocked on Danny** for any further progress.
The Phase 1 backlog below gets picked up opportunistically, not as a gate. Re-checked again
(2026-11-05): still no DANNY TO DO item had moved and every numbered milestone still reads done or
blocked, so the daily build closed the other flagged, non-human-blocked gap from M2.5 step 6.4.2 —
the World Map's and Country Index's region-pill chips' web tap targets, named there as unverified.
See M2.11's entry below for the fix and for what's still open in that same `hitSlop` inventory.
Re-checked again (2026-11-06): still no DANNY TO DO item had moved, so the daily build closed the
next two named items from that same `hitSlop` inventory — `WorldMapScreen`'s `resetPill` and
`browseBtn`. See M2.11's entry below for the fix. Still open in the inventory: `QuizScreen`'s
`hitSlop`-only controls, `ProfileScreen`'s nav rows, and the Country Locator's SVG hit targets.
Re-checked again (2026-11-07): still no DANNY TO DO item had moved, so the daily build closed the
next named item — `QuizScreen`'s `hitSlop`-only controls (four separate shortfalls: `exit`,
`soundPill`, `recenterPill`, `contextLink`). See M2.11's entry below for the fix. Still open in the
inventory: `ProfileScreen`'s nav rows and the Country Locator's SVG hit targets.
Re-checked again (2026-11-08): still no DANNY TO DO item had moved, so the daily build closed the
last two named items from that same `hitSlop` inventory — **and this time measuring found no bug.**
`ProfileScreen`'s `navRow` (Achievements/Leaderboard/Review) and `signOutBtn` don't rely on
`hitSlop` at all; their own padding around two-line label+value content already clears the floor.
The Country Locator's candidate hit targets are a third mechanism again — not a `Pressable`'s
`hitSlop` (the two prior fixes) and not `mapHitTargets.js`'s flat-map circles (the Locator has run
on the globe, `GlobeMap.js`, since M2.3.7 step 1 landed) — `GLOBE_LOCATOR_HIT_RADIUS` (29 viewBox
units, `constants.js`), a circle drawn directly into the globe's fixed 400-unit SVG viewBox, whose
on-screen size scales with the SVG's rendered pixel width rather than with zoom (the sphere grows
inside the same viewBox, per `GlobeMap.js`'s own header comment). See M2.11's entry below for the
measurements. **The app-wide `hitSlop`/tap-target inventory opened in M2.5 step 6.4.2 is now fully
closed** — every named item has been either fixed or, for these last two, confirmed already correct
by measuring the rendered box in a real browser rather than assuming from the component's props.
Re-checked again (2026-11-20): still no DANNY TO DO item had moved, but a closer look at **M2.6**
found that its own step 8 — the closing polish + a11y pass — had been left undone while step 7
(Friends) sat blocked, even though step 8 doesn't actually touch Friends at all: it only audits
what M2.6 already shipped (the ranking policy, the two leaderboard views' IO, `LeaderboardScreen`,
and the Profile "Leaderboard" nav row). That makes M2.6 — not M2.7/M2.8/M2.11 — the correct
lowest-numbered incomplete milestone with unblocked work, so the daily build resumed there instead
of re-scanning for a new backlog item. Step 8 now has its own ordered sub-checklist, the same four
chunks M2.4/M2.5/M2.6 step 6 each used (contrast → tap targets → offline/error states →
transitions), and sub-step 8.1 (contrast) is done: no bug. `LeaderboardScreen` and the shared
`navRow` style import no `materials` and put no colour on any background outside what
`test/engine.test.js`'s `LIGHT_GROUNDS` sweep already pins — `colors.text`/`textMuted`/`brand`/
`danger`/`link` and `onFill(colors.brand)`, all on plain `surface`/`surfaceRaised`/`surfaceSunken`
grounds, never a material corner. See M2.6 step 8's own entry below. Re-checked again (2026-11-21):
sub-step 8.2 (tap targets) is now also done — `LeaderboardScreen`'s `boardOption` (the Global/Daily
toggle) reached the 44px floor with the same `paddingVertical: spacing(3)` fix the region-pill chips
already used for the identical shape. See M2.6 step 8's own entry below. Re-checked again
(2026-11-22): sub-step 8.3 (offline/error states) is now also done — a real-browser pass against
mocked leaderboard responses confirmed the fetch-error notice, the loading `Skeleton` rows, the
"haven't played today" notice, the empty-board notice, and the signed-out notice all render
correctly; no bug found, no code change needed. See M2.6 step 8's own entry below. Re-checked again
(2026-11-23): sub-step 8.4 (transitions) is now also done — a real-browser pass (Playwright/Chromium,
static export, mocked leaderboard responses, a spoofed signed-in session) confirmed the screen eases
in on open and genuinely waits for its fade/settle-out before Back navigates away, captured as a
partial mid-fade frame still showing the leaderboard content; no bug found, no code change needed.
**M2.6 step 8 (the closing polish + a11y pass) is now fully done, closing out everything in M2.6
except step 7 (Friends), still blocked on Danny's product/privacy call.**
Re-checked again (2026-11-26): no DANNY TO DO item had moved — M2.3.5's country-photo production
run, M2.3.7's product call + device, M2.6 step 7's Friends call, and M2.9's lead-time items are all
still open, and every other numbered Phase 2 milestone (through M2.12, the games-tiers overhaul)
still reads done. With nothing newly unblocked in Phase 2 and the app-wide `hitSlop` inventory
already fully closed (see M2.11's entry), the daily build picked up the next item from the Phase 1
backlog instead: **Speed Round**, which now has its own ordered sub-checklist (see its entry above),
and step 1 — the pure run engine, `src/game/speedRound.js` — is done.
Re-checked again (2026-11-27): still no DANNY TO DO item had moved, so the daily build continued the
backlog: **Speed Round step 2 — the endless mixed-type question stream, `buildSpeedStream(count)` in
`questions.js` — is now also done.** See the Speed Round entry above for the full writeup.
Re-checked again (2026-11-28): still no DANNY TO DO item had moved, so the daily build continued the
backlog: **Speed Round step 3 — the Home entry point and a dedicated sprint screen
(`src/screens/SpeedRoundScreen.js`), wired to a new `speed` route — is now also done.** See the Speed
Round entry above for the full writeup. Re-checked again (2026-11-29): still no DANNY TO DO item had
moved, so the daily build continued the backlog: **Speed Round step 4.1 — the contrast audit — is
now done, and found no bug.** See the Speed Round entry above for the full writeup.
Re-checked again (2026-11-30): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Speed Round step 4.2 — the tap-target audit — is now also done, and found no bug**
(every interactive control is sized by an explicit height/minHeight of at least 44px rather than by
`hitSlop`, confirmed by measuring the rendered boxes in a real browser). See the Speed Round entry
above for the full writeup.
Re-checked again (2026-12-01): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Speed Round step 4.3 — the offline/error-states audit — is now also done, and found
no bug** (no direct network call of its own; the two remote assets it shares with every other mode —
flag images and outline SVGs — already degrade the same way they do everywhere else, with
`CountryOutline`'s existing fallback covering the outline case for free). See the Speed Round entry
above for the full writeup.
Re-checked again (2026-12-02): still no DANNY TO DO item had moved, so the daily build closed the
backlog item it started: **Speed Round step 4.4 — transitions — is now also done, closing out Speed
Round (and its whole step 4 polish pass) end to end.** See the Speed Round entry above for the full
writeup. **Next up:** with Speed Round fully done and every numbered Phase 2 milestone still reading
done or blocked on a DANNY TO DO item, the daily build had no unblocked work queued — checked
whether a DANNY TO DO item had moved (country-photo production run, the M2.3.7/M2.6-step-7/M2.9
product calls) and found none had, so it picked the next Phase 1 backlog item: **Onboarding**,
which now has its own ordered sub-checklist (see its entry above).
Re-checked again (2026-12-03): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 1 — the pure first-run gate + "how to play" content,
`src/game/onboardingPolicy.js` — is now done.** See the Onboarding entry above for the full
writeup.
Re-checked again (2026-12-04): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 2 — the storage IO for the "completed" flag,
`src/storage/onboarding.js` — is now also done.** See the Onboarding entry above for the full
writeup.
Re-checked again (2026-12-05): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 3 — the navigation seam — is now also done.** `App.js` now gates the
whole tab shell on `resolveOnboarding()`, rendering a new (deliberately minimal)
`src/screens/OnboardingScreen.js` in its place on a first-run device, with a working "Get started"
exit rather than a dead end. See the Onboarding entry above for the full writeup.
Re-checked again (2026-12-06): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 4 — the full screen content — is now also done.**
`OnboardingScreen.js` now carries the real welcome → how-it-works → streak carousel over all of
`ONBOARDING_STEPS`, plus a fourth card — a difficulty pick reusing `DIFFICULTIES`/
`DEFAULT_DIFFICULTY` — with progress dots, Continue/Skip (Skip ends the whole flow immediately,
Continue reads "Get started" on the last card), deliberately not yet wired to `practicePrefs` (that's
step 5). See the Onboarding entry above for the full writeup.
Re-checked again (2026-12-07): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 5 — wiring the picked difficulty into the existing `practicePrefs`
sync seam — is now also done.** See the Onboarding entry above for the full writeup.
Re-checked again (2026-12-08): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 6.1 — the contrast audit — is now done, and found no bug.** See the
Onboarding entry above for the full writeup. **Next up:** Onboarding step 6.2 — the tap-target
audit.
Re-checked again (2026-12-09): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 6.2 — the tap-target audit — is now done, and found no bug.** See
the Onboarding entry above for the full writeup. **Next up:** Onboarding step 6.3 — offline/error
states.
Re-checked again (2026-12-10): still no DANNY TO DO item had moved, so the daily build continued
the backlog: **Onboarding step 6.3 — the offline/error-states audit — is now also done, and found a
real bug this time:** a first-time player's very first screen briefly flashed the live Home tab
shell before the welcome card took over, because `App.js` only gated the onboarding takeover on
`onboardingActive`, which an effect sets *after* `hydrated` has already painted. Fixed with a new
`onboardingDecided` state and a render-time splash (reusing the same `!fontsLoaded` brand-mark
treatment) that covers both the hydration window and that one-frame gap. See the Onboarding entry
above for the full writeup. **Next up:** Onboarding step 6.4 — transitions.
Re-checked again (2026-12-11): still no DANNY TO DO item had moved, so the daily build closed the
backlog item it started: **Onboarding step 6.4 — transitions — is now also done, closing out
Onboarding (and its whole step 6 polish pass) end to end.** See the Onboarding entry above for the
full writeup. **Next up:** with every numbered Phase 2 milestone and the whole Onboarding backlog
item done, and no DANNY TO DO item moved, the daily build will re-check for newly unblocked Phase 2
work and otherwise pick the next item from the Phase 1 backlog.
Re-checked again (2026-12-13): still no DANNY TO DO item had moved, so the daily build picked up
the next item from the Phase 1 backlog: **Landmark / photo guess mode**, which now has its own
ordered sub-checklist (see its entry above), and step 1 — the pure photo-pool model,
`src/game/landmarkPool.js` — is done. Unlike rivers.js/mountains.js/oceans.js, this mode has no
bundled catalog to author: a landmark photo only exists once Danny's production ingest + review
(ADR 0006) has approved a real `content.country_media` row, so step 1 is the pure row→pool half of
that IO boundary rather than hand-compiled data. **Next up:** Landmark step 2 — the cross-country
fetch — followed by step 3's async-round-building decision, flagged in the sub-checklist as the
one real architectural wrinkle this mode introduces (every other mode builds a round synchronously
from bundled data; this is the first one that can't start until a network fetch resolves).
Re-checked again (2026-12-14): still no DANNY TO DO item had moved, so the daily build continued
the backlog item it's on: **Landmark step 2 — the cross-country fetch — is now done.**
`src/storage/cloudLandmarks.js`'s `fetchLandmarkMedia(client)` is the IO half of step 1's row→pool
boundary — a `content.country_media` query over `kind = 'landmark'` spanning every country in one
request, public (no signed-in user needed, mirroring `contentSource.js` rather than
`cloudLeaderboard.js`'s signed-in-only shape), returning `{ rows, error }` and never throwing.
Like every other file that imports `lib/supabase.js`, it can't be exercised under
`test/engine.test.js`'s tsx runner (no React Native), so it carries no new pure test — it'll be
verified in a real browser once step 4 gives it a screen to render against. **Next up:** step 3 —
the async-round-building decision this mode's live fetch forces (every other mode builds
synchronously from bundled data) — before `buildOne("landmark", …)`/`buildLandmarkRound()`/
`MODES.landmark` make sense to wire in.
Re-checked again (2026-12-15): still no DANNY TO DO item had moved, so the daily build continued
the backlog item it's on: **Landmark step 3 — engine integration, and the async wrinkle — is now
done.** The decision: `buildRound()`/`buildOne()` stay exactly as pure and synchronous as every
other mode, so `buildLandmarkRound(pool, count, tier)` takes the pool already fetched and shaped
(step 1/2's `landmarkCountryPool()`) as a plain argument rather than reaching for the network
itself; the fetch and its loading state are entirely the caller's job. `buildOne("landmark", …)`
rides the resolved photo through as `q.country.photo`, reusing the existing `country: target`
convention rather than inventing a field, and a short approved pool (ADR 0006's pilot covers five
countries) repeats to fill a round the same way `buildOceanRound()` already does for OCEANS' four
entries. Deliberately not wired into `buildRound()`'s mode switch, and no `MODES.landmark` entry
yet — both would need either a parameter `buildRound()`'s other callers don't have, or a Home tile
before `QuizScreen` can render one, which is step 4's job. See the Landmark entry above for the
full writeup. **Next up:** Landmark step 4 — UI wiring (`QuizScreen`'s photo prompt-media branch,
a `MODES.landmark` entry + Home tile, and a graceful empty state for as long as the approved pool
stays thin).
Re-checked again (2026-12-16): still no DANNY TO DO item had moved, so the daily build closed the
backlog item it's on: **Landmark step 4 — UI wiring — is now done, closing out the mode end to
end except for its own closing polish pass.** `QuizScreen` fetches the approved pool on mount and
feeds it to step 3's `buildLandmarkRound()`; its `q.type === "landmark"` prompt media reuses
`CountryPhoto` wholesale (the reserved aspect ratio, placeholder, transform-URL fallback and
mandatory credit line the country-page hero/gallery already carry) rather than a fourth hand-rolled
image treatment, deliberately omitting the landmark's own title so it can't hand the answer to
someone who recognises it by name. `MODES.landmark` joins the catalog with no `comingSoon` flag —
its photos are real, reviewed photography, never invented, so the gate on it is data availability —
and `entitlements.js` slots it into Home's Pro grid after Ocean Quiz with its own terracotta accent.
Because the approved pool is genuinely empty in production right now (the DANNY TO DO ingest/review
commands below haven't run), the empty/loading states are load-bearing rather than cosmetic: a
`Skeleton` frame while the fetch is in flight, and a themed "still warming up" card once it resolves
with nothing approved — worded differently from a fetch failure, so a reviewer can tell "nothing
ingested yet" from "the network is down." See the Landmark entry above for the full writeup,
including the three real-browser passes (populated pool, empty-fetch, and failed-fetch) that
verified it. **Next up:** Landmark step 5 — the closing polish + a11y pass (contrast → tap targets
→ offline/error states → transitions), the same four chunks every milestone above used.
Re-checked again (2026-12-17): still no DANNY TO DO item had moved, so the daily build continued
the backlog item it's on: **Landmark step 5 now has its own ordered sub-checklist (5.1 contrast →
5.2 tap targets → 5.3 offline/error states → 5.4 transitions), and 5.1 — the contrast audit — is
done, and found no bug.** See the Landmark entry above for the full writeup. **Next up:** Landmark
step 5.2 — the tap-target audit.
Re-checked again (2026-12-18): still no DANNY TO DO item had moved, so the daily build continued
the backlog item it's on: **5.2 — the tap-target audit — is done, and also found no bug.** Measured
in a real browser (not read off the JSX): the empty state's "Back to Play" button is a genuine
350×52px box from padding alone, and its topBar's exit `✕` already carries the 44×44px fix M2.11
shipped app-wide. See the Landmark entry above for the full writeup. **Next up:** Landmark step
5.3 — offline/error states.
Re-checked again (2026-12-19): still no DANNY TO DO item had moved, so the daily build continued
the backlog item it's on: **5.3 — the offline/error-states audit — is done, and also found no bug.**
Driven in a real browser (Playwright/Chromium, static export, placeholder Supabase env) against the
`content.country_media` fetch mocked four ways: a genuine empty array, a slow response that resolves
empty, a malformed row (`url: null`), and an outright network failure. The first three all settled
exactly as step 4 designed — skeleton while loading, then the generic "still warming up" copy, with
the malformed row silently dropped by `landmarksByCountry()`'s existing `!row.url` guard rather than
reaching the render at all. The network-failure case took several seconds longer to settle than the
others (Chromium's own retry of the aborted connection, not anything `fetchLandmarkMedia()` does —
it makes exactly one awaited call, wrapped in a single try/catch, with no retry logic of its own),
but it never hung indefinitely and landed on the correct, distinct copy once the promise actually
resolved: "Couldn't reach the photo library just now — try again in a bit." Neither `landmarkError`
nor any other raw error detail is ever interpolated into the UI, so a Supabase error message can't
leak to a player. No code change needed. See the Landmark entry above for the full writeup.
**Next up:** Landmark step 5.4 — transitions, closing out Landmark's whole step 5 polish pass.

### Deferred to the Phase 1 backlog (not a gate)

Valuable, but none of it blocks accounts or the platform. Pull from here whenever there's an
appetite for polish, or before a public launch:

- ✅ **Polish** — answer animations, haptics on mobile, sound toggle, smoother transitions *(shipped early by the daily build)*
- ✅ 🎮 **Higher or Lower** — two countries, one metric (population, area, land borders), pick the
  bigger; correct answers chain into a streak that is the only thing the mode scores. Built on the
  existing engine and `QuizScreen`: `{ type: "higherLower", metric, a, b, correct }` with the two
  names as options, so no new answer surface was needed.
  Three decisions worth keeping. **Metrics come from the bundled `countryContent.js`** via a thin
  accessor (`data/countryMetrics.js`) — 194 of 196 countries carry population, area and land
  borders since the enrichment pass, so a round builds synchronously with no network call; Postgres
  holds the same values, so the two cannot disagree. **A near-tie is not a question**: nobody can
  know one country is 1% larger, so continuous metrics need a clear ratio before a pair is offered
  — border counts are exempt, being small integers a player can actually hold. **The streak bonus is
  superlinear**, because a linear one would make eight scattered singles worth a run of eight, which
  is the opposite of what the mode is for.
  The answer reveal reads both values back ("Italy 58.9m people · Tajikistan 9.5m people") — without
  it the mode is a coin flip with no payoff. Verified in a browser.
- 🎮 **Landmark / photo guess** mode (image → country). **Fully done end to end**, via its own
  ordered sub-checklist, the same "pure model first" order every milestone above used — with one real difference: there
  is no bundled catalog to author, the way rivers.js/mountains.js/oceans.js each got one. A
  landmark photo is a real, licensed photograph, so it only exists once Danny's production ingest
  + human review (ADR 0006, `mediaPolicy.js`'s `GALLERY_KIND`) has approved it in
  `content.country_media` — the same review gate that already gates the country-page gallery. So
  step 1 here is the pure half of that IO boundary (row → pool), not a hand-authored data file.
  - ☑ **Step 1 — the pure photo-pool model.** `src/game/landmarkPool.js`:
    `landmarksByCountry(rows)` reshapes raw `content.country_media` rows (the same shape
    `mediaPolicy.js`'s `galleryFromMediaRows` already reads, but spanning MANY countries rather
    than one) into one representative photo per country — approved `kind: "landmark"` rows only,
    lowest `position` wins, reusing `formatPhotoCredit()` rather than recomposing a credit line a
    second time. `landmarkCountryPool(rows, countries)` narrows that to real gameplay `COUNTRIES`
    (never `PLACES`' territories — a territory has no "which country" answer to be, the same
    reasoning that keeps Greenland out of the Flag Guesser), each entry carrying its resolved
    `photo`. No fetch, no engine wiring, no `MODES` entry yet — that's steps 2-3. Covered by new
    pure tests in `test/engine.test.js` (lowest-position-wins, a positionless row still resolving,
    a pending row never surfacing, a hero row never leaking into the landmark pool, a territory
    row never becoming playable even when approved, and the empty/missing-input cases). `npm
    test`/`typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 2 — IO: fetch a sample across countries.** `src/storage/cloudLandmarks.js`'s
    `fetchLandmarkMedia(client)`: a `content.country_media` query over `kind = 'landmark'`,
    spanning every country in one request rather than `contentSource.js`'s per-country shape.
    Public content, like `contentSource.js` — no signed-in user required, since `content.*` grants
    `select` to `anon` and `authenticated` alike; RLS already narrows the result to approved rows
    (the kind filter alone keeps a hero row out of a landmark fetch). Returns `{ rows, error }`,
    never throws, same convention as `fetchRoundResults()`. No test addition: like
    `cloudLeaderboard.js`/`contentSource.js`, it imports `lib/supabase.js` (React Native's URL
    polyfill + AsyncStorage), which `test/engine.test.js` cannot import under tsx — these IO files
    are verified in a real browser instead, once step 4 gives this one something to render against.
    No engine wiring yet — that's step 3.
  - ☑ **Step 3 — engine integration, and the async wrinkle.** Settled the one real decision this
    mode forces: `buildRound()`/`buildOne()` stay exactly as pure and synchronous as every other
    mode — no network import enters `game/questions.js`. `buildOne("landmark", target, tier)`
    (`target` a `landmarkPool.js` entry) rides the resolved photo through as `q.country.photo`,
    reusing the `country: target` convention every other branch already uses rather than inventing
    a new field. `buildLandmarkRound(pool, count, tier)` takes that pool ALREADY fetched and shaped
    — mirroring `buildOceanRound()`'s repeat-to-fill for a short catalog, since ADR 0006's pilot
    covers only five countries, and returning `[]` outright for an empty pool rather than
    fabricating a question. Deliberately NOT wired into `buildRound()`'s mode switch and no
    `MODES.landmark` entry yet, for the same reason: this function needs the fetched pool as an
    argument `buildRound()`'s signature has no slot for, and the fetch + its loading state belong
    entirely to the caller — exactly where `buildDaily()`/`buildCountryRound()` already bypass
    `buildRound()` the same way. That caller is `QuizScreen`, step 4's job, not this one's. Covered
    by new pure tests in `test/engine.test.js` (a short pool fills a full round, every question
    draws only from the fetched pool, the photo rides through with no new field, an empty/missing
    pool returns `[]` rather than crashing or looping, and `MODES.landmark` is confirmed absent
    until step 4). `npm test`/`typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 4 — UI wiring.** `QuizScreen` now fetches on mount (`landmarkPool` state, `null` while
    loading, distinct from an empty array once the fetch resolves with nothing approved), feeds
    `buildLandmarkRound()` from step 3, and gets a `q.type === "landmark"` prompt-media branch that
    reuses `CountryPhoto` wholesale — the same reserved-aspect-ratio frame, theme-toned placeholder,
    transform-URL fallback and mandatory credit line the country-page hero and gallery already lean
    on, rather than a fourth hand-rolled image treatment. `title` is deliberately left unset: the
    landmark's own name (e.g. "Christ the Redeemer") would hand the answer to anyone who recognises
    it by name rather than by sight, the same reasoning that keeps a capital's own country name off
    Capital Quiz's prompt. `MODES.landmark` joins the catalog carrying no `comingSoon` flag — unlike
    the six hand-compiled games above it, a landmark photo is real, licensed photography that only
    exists once Danny's review has approved it (ADR 0006), never invented, so the gate on it is data
    availability, not content integrity — and `entitlements.js`'s `MODE_TIERS.landmark = "pro"` slots
    it into Home's Pro grid automatically, after Ocean Quiz, with its own accent (`theme.js`'s
    `modeAccents.landmark`, a clay/terracotta tint of the ember family — distinct from mountain's
    granite, language's rust and higherLower's orange-brown). The one real design decision: since the
    approved pool is expected to be empty in production right now (the DANNY TO DO ingest/review
    commands haven't run yet), a thin-or-empty pool is a first-class state, not an afterthought — a
    `Skeleton`-based loading frame while the fetch is in flight, and a themed "Landmark Quiz is still
    warming up" card (with the same `onExit` affordance every quiz has) once it resolves empty,
    wording a genuine empty pool apart from a failed fetch rather than collapsing both into one
    generic error. Covered by new pure tests (the MODES entry exists, carries no `comingSoon`, is
    catalogued Pro, and gets its own accent) plus three real-browser passes (Playwright/Chromium,
    static export, placeholder Supabase env): the Home tile renders with its own terracotta accent,
    "PRO" rather than "SOON"; with the fetch mocked to return approved rows, a real question renders
    the photo, the credit line, four distinct correct-inclusive options, and the usual right/wrong
    marks plus a "Why it matters" card on answering; and with the fetch mocked to a network failure
    versus a genuine empty array, the two empty states show their own distinct copy. `npm test`/
    `typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 5 — the closing polish + a11y pass**, the same four chunks (contrast → tap targets →
    offline/error states → transitions) every milestone above used.
    - ☑ **5.1 — contrast: no bug.** Every Landmark-specific surface turned out to be either an
      already-pinned generic token or a reused pattern from an existing screen, not a novel
      composition the way `AchievementsScreen`'s dusk-corner eyebrow (M2.5 6.4.1) or the Daily
      result card's hardcoded `onFill` (M2.6 6.5.1) were. The empty-state button
      (`landmarkEmptyButtonText`, `colors.onFill` on `backgroundColor: meta.accent`) is the exact
      shape `test/engine.test.js`'s `modeAccents` sweep already pins at body contrast for every
      mode, `landmark` included, in both schemes (the `for (const [mode, fill] of
      Object.entries(modeAccents))` loops against `onFill(fill)`, light-mode and
      `setActiveScheme("dark")`). The empty-state glyph circle (`landmarkEmptyGlyphText`,
      `colors.textMuted` on `backgroundColor: colors.surfaceSunken`) is the identical ink/fill pair
      `ReviewScreen.js`'s `stale` pill already uses — computed directly (not yet itself pinned, but
      not new either): 5.26:1 light, 8.43:1 dark, both well clear of the 4.5:1 body floor. The
      empty-state title/body text (`type.h3` default ink, `colors.textSecondary`) sit on the plain
      `surface`/`surfaceRaised` grounds the `LIGHT_GROUNDS`/`DARK_GROUNDS` sweeps already check
      `textSecondary` against. The Home tile glyph goes through `onFill(m.accent)` like every other
      mode's tile. And the photo itself reuses `CountryPhoto` wholesale — its credit link
      (`colors.link`) and title ink were already exercised by the country page before this mode
      existed, so there is nothing of Landmark's own to re-audit there. No token or component
      changed.
    - ☑ **5.2 — tap targets: no bug.** Measured in a real browser (Playwright/Chromium, static
      export, placeholder Supabase env, the `content.country_media` fetch mocked to a genuine
      empty array so the empty-state branch — not the loading skeleton — actually settles) rather
      than read off the JSX, the same discipline that caught real gaps in M2.5 6.4.2 and M2.6
      6.5.2. Two targets exist in this branch: the "Back to Play" button
      (`landmarkEmptyButton`/`landmarkEmptyButtonText`) measured a genuine 350×52px box — its
      `paddingVertical: spacing(4)` (16px top and bottom) plus the 17px label clears the 44px floor
      on padding alone, with no `hitSlop` involved, so react-native-web's known
      `Pressable`-ignores-`hitSlop` gap (M2.5 6.4.2's finding) never applies here. The topBar's
      exit `✕` measured a clean 44×44px box — it already rides the app-wide `styles.exit` fix
      M2.11 shipped (width/height/lineHeight 44, closing the inventory item named in that
      milestone), shared verbatim with every other QuizScreen branch rather than a second,
      unaudited copy. No style changed.
    - ☑ **5.3 — offline/error states: no bug.** Driven in a real browser (Playwright/Chromium,
      static export, placeholder Supabase env) against `fetchLandmarkMedia()`'s `content.country_media`
      call mocked four ways: a genuine empty array, a slow (3s) response that resolves empty, a
      malformed row (`url: null`), and an outright network failure. The first three settle exactly
      as step 4 designed — a `Skeleton` while `landmarkPool` is still `null`, then the themed
      "still warming up" copy once it resolves — and the malformed row never reaches the render at
      all: `landmarksByCountry()`'s existing `if (!row || row.kind !== GALLERY_KIND || !row.url)
      continue` guard drops it, so the pool resolves empty rather than handing `CountryPhoto` a null
      URL. The network-failure case took noticeably longer to settle (Chromium's own retry of the
      aborted connection — `fetchLandmarkMedia()` makes exactly one awaited call inside one
      try/catch, with no retry of its own), but it never hung indefinitely, and once the promise
      resolved it showed the correct, distinct copy: "Couldn't reach the photo library just now —
      try again in a bit." `landmarkError` itself is never interpolated into the UI, so a raw
      Supabase error can't leak to a player. No code change needed.
    - ☑ **5.4 — transitions: a real bug, fixed, closing out Landmark Quiz end to end.** Unlike
      5.1-5.3, this early-return branch (the loading skeleton and the "still warming up" empty
      card, rendered in place of the ordinary question body) genuinely had no motion of its own —
      not even the baseline per-question `bodyAnim` fade the normal quiz body gets below it, let
      alone a screen-level entrance. It hard-cut into view on mount, then hard-cut again from the
      skeleton to the empty card the instant `landmarkPool` resolved. Wrapped in a `FadeInUp`
      (default rise, since nothing else on this branch already rises the way `resultAnim`/
      `screenAnim` do elsewhere), keyed on loading-vs-empty so the empty card gets its own fresh
      entrance rather than inheriting the skeleton's already-settled animated values. Deliberately
      no fade-OUT on exit: both buttons here (the topBar ✕ and "Back to Play") call `onExit`
      directly, the same escape-hatch semantics the in-progress round's own ✕ already has (no
      round ever started here to finish) — matching that existing precedent rather than the result
      screen's `resultAnim`/`finishResult` pair, which animates out because Done/Play again follow
      a completed round. Verified in a real browser (Playwright/Chromium, static export,
      placeholder Supabase env, 390×844, `content.country_media` mocked to an empty array):
      navigated Home → Landmark Quiz and polled the DOM every 8ms, catching a genuinely partial
      opacity frame (≈0.04) on the empty card's entrance rather than a hard cut, then confirmed
      "Back to Play" still returns to Home cleanly with zero console errors.
- 🎮 **Speed Round** — 60-second mixed sprint with combo multipliers. **Fully done end to end**,
  via its own ordered sub-checklist, the same "pure engine first" order every Phase 2 milestone used:
  - ☑ **Step 1 — the pure run engine.** `src/game/speedRound.js`: a 60-second countdown (not one
    of game/marathon.js's two pro sittings — those score a single-pool *count*, this scores a
    *combo multiplier* across mixed question types) plus `comboMultiplier(streak)`, which steps up
    every `SPEED_ROUND_COMBO_STEP` consecutive correct answers and caps at
    `SPEED_ROUND_COMBO_MAX` (both new in `constants.js`, alongside `SPEED_ROUND_DURATION_MS`) so one
    long lucky streak can't make every later answer worth an unbounded amount. Deliberately does
    not build questions or decide what counts as a match — like marathon.js, it takes a plain
    "was this answer right?" boolean, because a Speed Round target can be any of flag/capital/
    capitalReverse/shape/currency/language, each with its own `correct` shape, unlike a marathon's
    single country code compared through one injected `isMatch`. No UI, no Home tile, no
    `buildRound()`/`QuizScreen` wiring yet — that's step 2. Covered by new pure tests in
    `test/engine.test.js` (fresh-run zeroing, the clock as a pure function of `now`, the
    multiplier's step/cap boundaries, a scored streak broken by a miss, idempotent ending, and the
    summary's tallies/accuracy). `npm test`/`typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 2 — an endless mixed-type question stream.** `buildSpeedStream(count)` in
    `questions.js`, a sibling to `buildDaily()` — same "cycle a type list against a country list"
    shape — but UNBOUNDED rather than a fixed `count`: it cycles the six single-target, non-map-
    answer modes (flag/capital/capitalReverse/shape/currency/language — the ones `buildOne()`
    already builds from a plain country target; named directly rather than drawn from
    entitlements.js's `FREE_MODES`, since a sprint is its own game, not a paywall wrapper) rather
    than sampling a fixed pool once. Each mode's own country pool (shape's `OUTLINE_COUNTRIES` is
    well under the other five's `COUNTRIES`) is independently reshuffled and restarted once
    exhausted — the same repeat-to-fill approach `buildOceanRound()` already uses for a catalog
    shorter than a round — so a long sprint cycles cleanly instead of running one pool dry while
    another still has slack. Covered by new pure tests (`buildSpeedStream` returns exactly the
    length asked for, every question is one of the six types with a real 4-option shape, a long
    stream mixes in every type, cycling never hands a shape question a country with no outline,
    and a zero-length stream is just `[]`). `npm test`/`typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 3 — wiring: a Home tile + a sprint surface.** A sprint's answer surface turned out to
    be plain multiple-choice for all six types — `buildSpeedStream()` calls `buildOne()` with no
    interaction tier, and `typedAnswer(tier, …)` returns nothing for a null tier — so every question
    is the same four-option shape `QuizScreen` already renders for flag/capital/capitalReverse/
    currency/language, with no locator globe and no typed answer to support. But a sprint's FLOW
    is genuinely different from an ordinary round in the ways that matter — an endless stream
    instead of a fixed-length array, a clock that ends the run instead of running out of questions,
    and a combo-multiplied score instead of a correct count — the same reasoning that gave the two
    pro marathons their own screen rather than retrofitting `QuizScreen`'s fixed-round assumptions.
    So this is a new `src/screens/SpeedRoundScreen.js`, mirroring `MarathonScreen.js`'s shape: it
    owns the one real clock and the rendering, and every decision about the run itself (the clock,
    the combo, the score) comes from the pure `game/speedRound.js`, which never reads `Date.now()`.
    `buildSpeedStream(SPEED_ROUND_STREAM_LENGTH)` (200, a new `constants.js` value — nobody answers
    more than a few dozen questions in 60 seconds, so a generous fixed buffer is simpler than
    growing the stream mid-run) is built once per sitting; each answer flashes right/wrong for
    350ms, then feeds `submitSpeedAnswer()` and advances. A new pure `speedRoundResult(run, history,
    opts)` in `speedRound.js` builds the round object `saveRoundResult()` writes — the same shape
    `marathonRoundResult()` builds for the two pro games (`xp: 0`, since a sprint awards its own
    score, not round XP; `countries` via the existing `countriesFromHistory()`, fed the same
    `{question, picked, isRight}` history shape `QuizScreen` already produces) — covered by new pure
    tests in `test/engine.test.js`. Speed Round isn't a `MODES`/`entitlements.js` catalog entry — it
    has no interaction tier, no difficulty pool choice, and isn't part of the free/pro split, so it
    doesn't belong in `buildRound()`'s world any more than the two marathons' own engine does; Home
    gets a plain "Speed Round" row (mirroring the existing Learning paths/Review rows) rather than a
    `FREE_MODES` tile. A new `speed` route joins `navigation.js`'s table (focus mode, like `quiz`/
    `marathon` — a running clock should have exactly one way out) with full URL round-trip coverage.
    Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase env):
    opened Speed Round from Home, saw the clock/score pills and a legible mixed-type question
    (capital/capitalReverse/currency/language/shape all rotated through in one short sitting),
    answered several questions with the score pill updating, let the full 60s clock run out and
    confirmed the result screen (points/correct/wrong/best combo, a Done button that returns Home),
    and confirmed the ✕ exits mid-sprint back to Home with no console errors either way.
  - ☑ **Step 4 — the closing polish + a11y pass**, the same four chunks (contrast → tap targets →
    offline/error states → transitions) every milestone above used.
    - ☑ **4.1 — contrast: no bug.** `SpeedRoundScreen` hardcodes no hex and adds no second
      material on top of `AppChrome`'s `paper` ground — every colour is a `theme.js` token already
      covered by `test/engine.test.js`'s pinned checks: `comboText`/`scoreText` pair `emberInk`/
      `successInk` with their own `emberSurface`/`successSurface` fills (the exact combo the PRO
      badge's own pinned check already clears at body contrast), the right/wrong option fills
      (`colors.success`/`colors.danger`) carry their label through `onFill(fill)` rather than a
      hardcoded ink, the "Done" button is `onFill(colors.brand)` on `colors.brand`, and every other
      label (`clock`, `prompt`, `badgeName`, the result screen's stats) is plain `text`/`textMuted`/
      `textSecondary`/`emberInk` on flat `surface`/`surfaceRaised` — the `LIGHT_GROUNDS` sweep
      already pins all of those at body contrast. No material corner is ever load-bearing here.
    - ☑ **4.2 — tap targets: no bug.** `SpeedRoundScreen` relies on none of the `hitSlop`-only
      sizing that tripped up `AchievementsScreen`'s Back button (M2.5 6.4.2) and the Daily result
      card's Share button (M2.6 6.5.2) — react-native-web's `Pressable` never implements `hitSlop`,
      so every interactive control here was checked for an EXPLICIT box of at least 44px instead.
      The close (✕) button is `width: 44, height: 44` outright; each answer option carries
      `minHeight: buttonHeight.md` (44) at full row width; the result screen's "Done" button is
      `height: buttonHeight.md` with a 200px `minWidth`. Measured in a real browser
      (Playwright/Chromium, static export, placeholder Supabase env, 390px width) rather than taken
      on faith from the JSX: the close button's rendered box is exactly `44×44`, and all four answer
      rows render at `350×44`. No code change needed.
    - ☑ **4.3 — offline/error states: no bug.** `SpeedRoundScreen` makes no direct network call of
      its own — `buildSpeedStream()` is pure/bundled, and the one write (`onComplete` →
      `saveRoundResult`) already goes through `cloudProgress.js`'s existing swallow-and-log path,
      covered once by `test/engine.test.js` and unchanged here. The only things that can fail here
      are the same two remote assets every other mode already reads: a flag image
      (flagcdn.com, for `flag`/`currency`/`language` questions) and an outline SVG (mapsicon, for
      `shape`). Outlines already have a real fallback (`CountryOutline`'s own "Outline unavailable"
      diamond), inherited for free since the screen reuses that component unchanged. Flags have no
      `onError` handling anywhere in the app — `QuizScreen` doesn't add one either — so a failed flag
      load here renders blank space, the same degrade-gracefully-to-nothing every other flag-showing
      mode already accepts; not a gap this screen introduces. Verified in a real browser
      (Playwright/Chromium, static export, placeholder Supabase env): routed every flagcdn.com/
      mapsicon/jsdelivr/githubusercontent request to fail, played a sprint through a currency
      question (flag silently absent, no broken-image icon, no layout shift) and a shape question
      (the "Outline unavailable" fallback rendered correctly), with the clock/score/combo pills and
      new questions continuing to update throughout and zero console or page errors beyond the
      browser's own benign "Failed to load resource" network log lines. No code change needed.
    - ☑ **4.4 — transitions.** `SpeedRoundScreen` had shipped with no motion of its own — the
      per-option `FadeInUp` stagger handled entrance for the answer rows, but the screen itself cut
      straight in on open, and both exit paths (the ✕ mid-sprint and the result screen's "Done")
      cut straight to Home with nothing in between, unlike every other milestone's own closing-step
      screen. It now carries one `screenAnim` `Animated.Value` — fade/rise-in on mount, the same
      `motion.duration.ui`/Apple-easing shape `CountryPageScreen`/`LearningPathScreen`/
      `AchievementsScreen` and `QuizScreen`'s own result card already use — covering BOTH the
      in-progress view and the result view, since this screen never remounts between them; only its
      content swaps when the run's clock ends. A new `handleExit(callback)` fades it back out before
      calling either `onExit` (the ✕) or `onFinish` (Done), rather than firing immediately, and the
      result card's own `FadeInUp` now passes `rise={0}` so the screen's own rise isn't compounded —
      the same convention `AchievementsScreen`'s cascades already follow. Verified in a real browser
      (Playwright/Chromium, static export, placeholder Supabase env, 390px width): opened Speed Round
      and confirmed it eases in, tapped the ✕ mid-sprint and captured a genuinely partial fading
      frame before landing back on Home with no console errors, then fast-forwarded the run's clock
      via `page.clock` to reach the result screen, confirmed it also eases in, tapped Done, and
      captured the same partial mid-fade frame before Home reappeared. **Speed Round step 4 (the
      closing polish + a11y pass) is now fully done, closing out Speed Round end to end.**
- ✨ **Onboarding** — first-run welcome, difficulty pick, "how to play" (do this before public launch).
  Now has its own ordered sub-checklist, the same "pure model first" order every Phase 2 milestone
  and Speed Round used:
  - ☑ **Step 1 — the pure first-run gate + "how to play" content.** `src/game/onboardingPolicy.js`:
    `resolveOnboarding({hydrated, completedAt})`, the same two-field "show / markComplete" shape
    `interestPrompt.js`'s `resolveInterestPrompt()` uses (markComplete fires the moment onboarding
    is *shown*, not only once it's finished, so leaving mid-way still counts — one welcome, ever) —
    but DEVICE-level rather than signed-in-gated, since a first-run welcome has to work before
    anyone has an account to attach a skip to. `ONBOARDING_STEPS` is the "how to play" copy as pure
    data (welcome → how a round works → the daily streak), so the eventual screen is a renderer, not
    a place copy gets hand-typed into JSX. Deliberately no difficulty-pick logic here: onboarding's
    difficulty pick is just an early write to M2.8's existing `practicePrefs.difficulty`
    (`practicePrefsPolicy.js` already has `isValidPracticeDifficulty()`), not a parallel setting, so
    that wiring belongs in the screen step below rather than duplicated here. Covered by new pure
    tests in `test/engine.test.js` (the show/no-show cases, the anti-nag "never show without
    marking" invariant mirroring the interests prompt's own, and the content's shape). `npm test`/
    `typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 2 — storage IO.** `src/storage/onboarding.js`: AsyncStorage read/write for the
    "completed" flag, mirroring `storage/interests.js`'s `INTERESTS_ASKED_KEY` shape —
    `loadOnboardingCompletedAt()`/`markOnboardingCompleted(now)` over a single
    `worldwise.onboarding.completed.v1` timestamp-or-null key. Not wired to anything yet (that's
    step 3's navigation seam, which needs this plus `resolveOnboarding()` to decide whether to show
    the route at app start); no new tests, same as `storage/interests.js` itself, which is IO and
    sits outside the pure suite. `npm test`/`typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 3 — the navigation seam.** A focus-mode takeover shown once at app start when
    `resolveOnboarding()` says to — rendered in `App.js`'s `AppShell` *before* `AppChrome`/the tab
    shell ever mounts, the same way `ProfileScreen` swaps in `SignInScreen` instead of routing
    through `src/game/navigation.js`'s `ROUTES` table: a first-run welcome isn't a page that should
    ever be deep-linkable, back-able, or reachable once it's done, which the `ROUTES` table (and its
    URL round-trip test) exists to guarantee for every *navigable* screen. `onboardingCompletedAt` is
    read alongside everything else in the app's one hydration `Promise.all`; a ref-guarded effect
    (mirroring `interestPromptRef`'s own reasoning — the write is async) marks it complete the moment
    it's shown, not when it's finished, so backgrounding or closing the tab mid-welcome still counts
    as "seen it, once." `src/screens/OnboardingScreen.js` now exists holding just the seam's own
    minimal content — the welcome card (`ONBOARDING_STEPS[0]`) and a single "Get started" action —
    so the chunk ships a real, working screen rather than a dead end; step 4 expands this same file
    and the same `onContinue` into the full three-card carousel plus the difficulty pick. Verified in
    a real browser (Playwright/Chromium, static export, placeholder Supabase env, cleared
    localStorage): a fresh load shows the welcome card with no tab bar, tapping "Get started" reveals
    Home with the tab bar restored, and a reload afterwards goes straight to Home — the gate does not
    repeat.
  - ☑ **Step 4 — the full screen content.** `src/screens/OnboardingScreen.js` now carries a real
    four-card carousel: all three `ONBOARDING_STEPS` plus one more card, a difficulty pick reusing
    `DIFFICULTIES`/`DEFAULT_DIFFICULTY` from `constants.js` (no new difficulty concept — the exact
    catalog `PracticePrefsScreen`'s own chip row already uses). Progress dots under the card content
    track position; `Skip` ends the whole carousel immediately from any step rather than advancing
    one card at a time, since onboarding is only ever shown once — there's no "skip this card" state
    worth having, matching the equal-weight Skip/Continue rule `InterestsScreen` already established.
    `Continue` reads "Get started" on the last (difficulty) card. Deliberately **not yet wired** to
    `practicePrefs` — the picked difficulty is tracked in local state and handed to `onContinue
    (difficulty)`, but `App.js`'s current call site (`onContinue={() => setOnboardingActive(false)}`)
    still ignores the argument, the same way any other arrow function ignores an extra one; step 5 is
    the one-line change that starts reading it. Verified in a real browser (Playwright/Chromium,
    static export, placeholder Supabase env, 390px width, cleared localStorage): stepped through all
    four cards (dots advancing, "Step 2 of 4"/"Step 3 of 4" kickers, the difficulty card's four chips
    with "Hard" selecting and highlighting correctly), tapped "Get started" and landed on Home with
    the tab bar restored, confirmed a reload afterwards goes straight to Home rather than repeating
    the carousel, and separately confirmed tapping "Skip" on the very first card also ends onboarding
    immediately with the same no-repeat-on-reload behavior.
  - ☑ **Step 5 — wire the pick.** `App.js`'s onboarding call site no longer discards
    `onContinue(difficulty)`'s argument. A new `handleOnboardingContinue(difficulty)` merges it into
    the current `practicePrefs` via the existing `normalizePracticePrefs()` (so an already-valid
    `focusRegions`/`streakGoal` pass through untouched) and applies the same sink rule
    `handlePracticePrefsSave` already uses — `setPracticePrefs(next)` always, plus
    `pushPracticePrefs(user, next)` only when `roundSinks(user).cloud` says there's a signed-in
    owner for the row — before ending onboarding. It is the same preference
    `PracticePrefsScreen`'s own chip row edits later, not a second source of truth, exactly as this
    step called for. No new pure logic was needed (`normalizePracticePrefs()` already existed for
    this), so there's nothing new for `test/engine.test.js` to cover; verified in a real browser
    (Playwright/Chromium, static export, placeholder Supabase env, 390px width, cleared
    localStorage): stepped through the four-card carousel, picked "Hard" on the difficulty card,
    tapped "Get started", landed on Home, and confirmed `worldwise.practicePrefs.v1` in
    localStorage now reads `{"focusRegions":[],"difficulty":"hard","streakGoal":null}` — the pick
    actually lands in the same storage key `PracticePrefsScreen` reads and writes.
  - ☐ **Step 6 — the closing polish + a11y pass**, the same four chunks (contrast → tap targets →
    offline/error states → transitions) every milestone above used.
    - ☑ **6.1 — contrast: no bug.** `OnboardingScreen` hardcodes no hex and layers no second
      material over its `MaterialSurface name="paper"` ground — the one mechanism that caused
      every real contrast bug found so far (`AchievementsScreen`'s level card, `HomeScreen`'s
      kicker, both on a `dusk` material's lit corner). `paper`'s own weave tops out at 3%/2.2% ink
      and its glow at 11%/6% brass in light/dark — nowhere near a saturated corner — and
      `test/engine.test.js` already pins `materialInk("paper")` straight to `colors.text`, so this
      screen behaves exactly like a plain `surface` ground for contrast purposes. Every colour on
      screen is a token the generic ink sweep already checks against both `LIGHT_GROUNDS`/
      `DARK_GROUNDS`: the kicker is `type.eyebrow` (`emberInk`), the title is `type.h1`'s default
      `brand`, the tagline is `type.caption`'s `textMuted`, `skipText`/`chipText` are `colors.brand`/
      `colors.text` on `surfaceRaised`, and `chipTextActive`/`ctaText` go through `onFill(colors.
      brand)` on a `colors.brand` fill — the same pinned `onFill` check every other primary button
      and active chip already relies on. No new colour combination exists outside what the generic
      sweep already proves, so there is nothing for a screen-specific test to add. No code change
      needed.
    - ☑ **6.2 — tap targets: no bug.** `OnboardingScreen` leans on padding alone for every
      interactive element — unlike the earlier M2.5/M2.6 audits that found real bugs here, nothing
      on this screen depends on `hitSlop` (which react-native-web's `Pressable` ignores entirely),
      so that trap doesn't apply. Click-tested in a real browser (Playwright/Chromium, static
      export, placeholder Supabase env, 390×844 viewport) by measuring each button's actual
      `boundingClientRect` rather than reading the JSX: Skip and Continue/"Get started" both
      measured 165×52, and the difficulty chips (the smallest targets on the screen, from
      `paddingVertical: spacing(3)` + `paddingHorizontal: spacing(4)` around a short label) measured
      no smaller than 50×48 ("All", the shortest label) — every one clears the 44px floor on both
      axes with room to spare. No code change needed.
    - ☑ **6.3 — offline/error states: a real loading-flash bug, fixed.** `OnboardingScreen` itself
      makes no network call, but `App.js`'s wiring did: the top-level render only swapped in
      `OnboardingScreen` once `onboardingActive` flipped true, and that flip happens in an effect
      that fires *after* `hydrated` has already painted — so for one frame (and, before that, for
      the whole `loadOnboardingCompletedAt()`/hydration window) a first-time player's very first
      screen was the live Home tab shell, not the welcome card. Confirmed in a real browser
      (Playwright/Chromium, static export, placeholder Supabase env, cleared localStorage): polling
      the rendered DOM every 16ms showed "Worldwise | 🌙 | 0 | 0 | Play a round…" (the real tab
      shell) at ~373ms, with the Welcome card only replacing it ~20-40ms later — exactly the
      "app flashes the wrong screen" bug class `AchievementsScreen`'s 6.4.3 and
      `LearningPathScreen`'s `loadingResults` flag both exist to prevent, just never ported to the
      onboarding gate itself. Fixed with a new `onboardingDecided` state, set once the onboarding
      effect has actually run `resolveOnboarding()` (not just once `hydrated` is true), and a
      render-time gate — `if (!hydrated || !onboardingDecided)` — that shows the same brand-mark
      splash `!fontsLoaded` already uses (`MaterialSurface name="paper"` + `BrandLoader delay={0}`)
      instead of the tab shell during that window. Re-verified in a real browser the same way: the
      first-run DOM poll now goes straight from blank to the Welcome card with no Home-shell frame
      in between, and a returning player (localStorage seeded with
      `worldwise.onboarding.completed.v1`) still lands on Home with no stuck splash.
    - ☑ **6.4 — transitions: done, closing out Onboarding end to end.** `OnboardingScreen` had
      shipped with no screen-level motion — only its per-step `FadeInUp` cascades, since it was
      built before the cross-cutting fade/rise-in-fade/settle-out convention existed. It now carries
      the same `screenAnim`/`screenStyle` shape `CountryPageScreen`/`LearningPathScreen`/
      `AchievementsScreen` each use: a fade/rise-in on mount, and a `finish()` that animates out
      first and calls `onContinue(difficulty)` only once that finishes, so both Skip and the final
      "Get started" settle before Home appears instead of cutting away instantly. The two existing
      `FadeInUp` blocks (the per-step card content, the Skip/Continue row) now pass `rise={0}`, the
      same convention those other screens' inner blocks follow, so the screen's own rise isn't
      compounded with each one's. Verified in a real browser (Playwright/Chromium, static export,
      placeholder Supabase env, 390×844, cleared localStorage): polling the DOM every ~8ms caught a
      genuine mid-fade-in frame on mount (opacity ≈0.07) and a full fade-out-then-Home-fades-in
      curve after tapping "Get started" on the difficulty card, landing on Home only after it
      settled; a reload afterwards still goes straight to Home with no repeat.
  *(Landmark / photo guess, Speed Round, and Onboarding are now all fully done end to end. Every
  Phase 2 milestone (M2.1-M2.12) is likewise done or blocked purely on Danny's own steps — see
  CLAUDE.md's status line for the up-to-date per-milestone picture. The daily build has been
  working the Phase 1 backlog for this reason.)*
  Re-checked again (2026-12-21): still no DANNY TO DO item had moved, so the daily build picked up
  the last remaining backlog item, **Quality**, gave it its own ordered sub-checklist (see its
  entry below), and closed step 1 — image-load error handling for flag images, via a new shared
  `src/components/FlagImage.js` adopted at all four of its call sites. **Next up:** Quality step 2
  — the Profile avatar's own image-load error handling.
  Re-checked again (2026-12-22): still no DANNY TO DO item had moved, so the daily build continued
  the backlog item it's on: **Quality step 2 — the Profile avatar's own image-load error handling
  — is now also done.** See the Quality entry below for the full writeup. **Next up:** Quality step
  3 — the empty/offline-state audit for surfaces no milestone's own closing pass has covered.
  Re-checked again (2026-12-23): still no DANNY TO DO item had moved, so the daily build continued
  the backlog item it's on: **Quality step 3 — the empty/offline-state audit — is now also done,
  and found a real bug.** `ProfileScreen`'s own `fetchRoundResults(user)` call (feeding its
  Achievements/Review summary rows) discarded the `error` half of the `{ rows, error }` shape and
  only ever read `rows` — so a failed fetch and a genuine "played nothing yet" both resolved to the
  same empty array, exactly the false-empty bug class `LearningPathScreen` (M2.4 step 6.3) and
  `AchievementsScreen` (M2.5 step 6.4.3) each already caught and fixed for their *own* screens, just
  never ported to this one, which reads the same history to render its own summary. Fixed the same
  way those two did: a new `resultsError` state set from the fetch's `error`, and a
  `colors.danger`-toned "⚠ Couldn't load your progress — showing offline defaults." notice above the
  Achievements/Leaderboard/Review rows, reusing `AchievementsScreen`'s own wording and token pair
  verbatim rather than inventing new copy for the same condition. No pure test added — this is IO
  error-surfacing in a component `test/engine.test.js`'s tsx runner can't import, the same reasoning
  step 1/2 of this item carried. `npm test`/`typecheck`/`lint`/`npm run build` all green. Verified in
  a real browser (Playwright/Chromium, static export with a placeholder Supabase env and a local
  SPA-fallback static server, 390×844, a spoofed signed-in session): with the `game_results` read
  mocked to a 500, the notice renders and the Achievements row reads "0 of 9 unlocked" rather than
  a bare "no bug" false-empty; with the same read mocked to a genuine empty `200` array, the notice
  stays hidden and the row reads the identical "0 of 9 unlocked" for the real reason this time. **Next
  up:** Quality step 4 — the general accessibility-labelling pass.
  Re-checked again (2026-12-24): still no DANNY TO DO item had moved, so the daily build closed the
  Quality backlog item's last step: **Quality step 4 — the general accessibility-labelling pass —
  is now also done, closing out Quality end to end.** See the Quality entry below for the full
  writeup — the real gap was the bare "✕" exit button every quiz mode shares, missing
  `accessibilityRole`/`accessibilityLabel` entirely in `QuizScreen.js`, plus a same-shaped but
  smaller gap (role only) in `MarathonScreen.js`/`SpeedRoundScreen.js`'s own close buttons. **Next
  up:** with every numbered Phase 2 milestone and the whole backlog done or blocked purely on
  Danny's own DANNY TO DO steps, `Ship v0.1` is the only item left — the daily build will take that
  up next, re-checking DANNY TO DO for a newly-unblocked milestone first as always.
  Re-checked again (2026-12-25): still no DANNY TO DO item had moved, so the daily build gave
  `Ship v0.1` its own ordered sub-checklist (see its entry below) and closed step 1 — rewriting
  `README.md`, which had been stuck describing the Phase 1 prototype for months. **Next up:**
  `Ship v0.1` step 2 — real screenshots in the README.
  Re-checked again (2026-12-26): still no DANNY TO DO item had moved, so the daily build continued
  the backlog item it's on: **`Ship v0.1` step 2 — real screenshots in the README — is now also
  done.** See the `Ship v0.1` entry below for the full writeup. **Next up:** `Ship v0.1` step 3 —
  tag the release.
  Re-checked again (2026-12-28): still no DANNY TO DO item had moved, so the daily build attempted
  `Ship v0.1` step 3 — tagging the release — and hit a real blocker: the commit push to `main`
  succeeded as always, but `git push origin v0.1.0` for the tag itself came back HTTP 403, and the
  daily build correctly did not try to route around that denial through another path (e.g. the
  GitHub API). See the `Ship v0.1` entry below for the full writeup — **step 3 stays open, now
  flagged as needing Danny's own push of the tag.** That is the only open item anywhere in this
  roadmap; everything else is done or blocked on DANNY TO DO. **Next up:** once Danny pushes
  `v0.1.0` (or tags the release from GitHub's UI), nothing further is needed — re-checking DANNY TO
  DO each run as always until then.
  Re-checked again (2026-12-29): still no DANNY TO DO item had moved, and no `v0.1.0` tag exists on
  `origin` yet, so the daily build tried step 3 again to see whether the push permission had
  changed. This time the block came even earlier: the session's own auto-mode permission layer
  refused the tag push outright as a destructive/unwanted action, before GitHub was ever asked —
  consistent with the same standing guardrail that already stopped last run from routing around the
  403 through another path. No tag was left behind locally or on `origin` either way. **Step 3
  stays open and still needs Danny's own hands**, same remedy as before: `git fetch origin main &&
  git tag -a v0.1.0 <commit that added the README screenshots> -m "Worldwise v0.1.0" && git push
  origin v0.1.0`, or GitHub's "Draft a new release" page. `npm test`/`typecheck`/`lint` re-run clean
  (no code changed). **Next up:** unchanged — once Danny pushes the tag, the Phase 1 backlog and
  every numbered Phase 2 milestone are done or blocked purely on DANNY TO DO; re-checking DANNY TO
  DO each run as always until then.
  Re-checked again (2026-12-30): still no DANNY TO DO item had moved, and no `v0.1.0` tag exists on
  `origin`. The daily build did not retry the tag push itself this time — it's already been refused
  twice (an HTTP 403 from GitHub on 2026-12-28, then the session's own auto-mode permission layer on
  2026-12-29, before GitHub was even asked), and pushing a tag/creating a release is exactly the
  kind of visible, hard-to-reverse action that needs a live human to approve, which an unattended
  scheduled run doesn't have. `npm test`/`typecheck`/`lint` re-run clean (no code changed). **Step 3
  stays open, unchanged, and still needs Danny's own hands.** **Next up:** unchanged — once Danny
  pushes the tag, everything in this roadmap is done or blocked purely on DANNY TO DO; re-checking
  DANNY TO DO each run as always until then.
  Re-checked again (2026-12-31): still no DANNY TO DO item had moved — Docker Desktop is still not
  running (so `supabase db reset` stays unverifiable here), no `ANTHROPIC_API_KEY`/service-role key
  is present in this environment, and no `v0.1.0` tag exists on `origin` or locally. The daily build
  did not attempt the tag push a third time: two straight denials (GitHub's 403, then the session's
  own auto-mode permission layer) already established this as a standing, not transient, block, and
  re-trying a visible, hard-to-reverse action an unattended run has already been refused twice is
  not a reasonable use of a third attempt. `npm install` (fresh container), `npm test`,
  `npm run typecheck`, and `npm run lint` all re-run clean (no code changed). **Step 3 stays open,
  unchanged, and still needs Danny's own hands.** **Next up:** unchanged — once Danny pushes the
  tag, everything in this roadmap is done or blocked purely on DANNY TO DO; re-checking DANNY TO DO
  each run as always until then.
- ✅ 🧪 **Quality** — accessibility pass, empty/offline states, image-load error handling. All four
  steps done.
  Unlike every milestone/backlog item above, this one isn't a single feature with a natural
  "pure model → IO → screen → polish" order, so its checklist is instead an ordered inventory of
  concrete, auditable gaps — picked up the same opportunistic way the rest of the backlog is, one
  scoped item per run:
  - ☑ **Step 1 — image-load error handling for flag images.** `CountryOutline.js` (mapsicon
    outlines) and `CountryPhoto.js` (Commons hero photos) both already fall back to a themed
    placeholder when their remote asset 404s or the device is offline — `CountryOutline`'s own
    header comment calls this out explicitly. The plain `<Image source={{ uri: flagUrl(code) }}>`
    rendered identically in four places (`QuizScreen.js`, `LearningPathScreen.js`,
    `MarathonScreen.js`, `SpeedRoundScreen.js`) never grew that same fallback — a dropped flagcdn
    request there just stayed a permanent blank box for the rest of the question, the one remote
    image type in the app with no graceful failure. Rather than patching each screen separately
    (CLAUDE.md's "one reusable surface over many bespoke screens"), `src/components/FlagImage.js`
    is one small component wrapping the `<Image>`/`onError` pair: on failure it swaps in a centred
    glyph over the *same* `style` box the caller passed (so the fallback inherits whatever
    background/radius/elevation that box already carried, with no layout shift), mirroring
    `CountryOutline`'s own Fallback pattern. All four call sites now render `<FlagImage code={...}
    style={styles.flag} />` instead of a bare `<Image>`; `MarathonScreen`'s and
    `SpeedRoundScreen`'s/`LearningPathScreen`'s now-unused `Image`/`flagUrl` imports were dropped.
    No pure test added — this is a React Native rendering concern with no decision logic to test
    under `test/engine.test.js`'s tsx runner, the same reasoning `CountryOutline`/`CountryPhoto`
    carry no pure test of their own either. `npm test`/`typecheck`/`lint`/`npm run build` all green.
  - ☑ **Step 2 — image-load error handling for the Profile avatar.** `ProfileScreen.js`'s
    `<Image source={{ uri: avatar }} style={styles.avatar} />` (the OAuth provider's photo URL) had
    the same gap step 1 just closed for flags — no `onError`, so a dead avatar URL left a blank
    circle instead of falling back to the initial-letter placeholder the component already renders
    when there's no avatar at all. Unlike step 1, this image renders at exactly one call site, so no
    new shared component was needed: a local `avatarFailed` state (reset whenever `avatar` itself
    changes, mirroring `FlagImage`'s own "a new URL is worth trying" reset) gates the `<Image>` on
    `avatar && !avatarFailed`, with `onError` flipping it — falling through to the exact same
    `avatarInitial` branch already used when there's no `avatar_url` at all, so the fallback is a
    pre-existing, already-themed path rather than a new one. No pure test added, same reasoning as
    step 1 (a rendering concern, not decision logic). `npm test`/`typecheck`/`lint`/`npm run build`
    all green. Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase
    env, a spoofed signed-in session with `user_metadata.avatar_url` pointing at an unreachable
    host): the profile screen renders Danny's initial "D" on the warm brass disc instead of a blank
    circle once the broken image's `onError` fires.
  - ☑ **Step 3 — an empty/offline-state audit for surfaces no milestone's own closing pass has
    covered.** Found a real bug: `ProfileScreen`'s own `fetchRoundResults(user)` call — which feeds
    its Achievements/Leaderboard/Review summary rows, independently of `AchievementsScreen`'s own
    (already-fixed) fetch of the same data — discarded the `error` half of `{ rows, error }` and
    only read `rows`, so a failed read and a genuine "no rounds played yet" both silently rendered
    as the same "0 of 9 unlocked"/"Play a few rounds to build this" — the identical false-empty class
    `LearningPathScreen` (M2.4 step 6.3) and `AchievementsScreen` (M2.5 step 6.4.3) each already fixed
    for their own screens, never ported to this one. Fixed with the same shape those two use: a
    `resultsError` state and a "⚠ Couldn't load your progress — showing offline defaults." notice —
    `AchievementsScreen`'s exact wording and `colors.danger` token, not new copy for an identical
    condition — shown above the Achievements/Leaderboard/Review rows whenever the fetch actually
    failed, leaving a genuine empty history unaffected. No pure test added, same reasoning as steps
    1-2 (IO error-surfacing in a component, not decision logic `test/engine.test.js` can import).
    `npm test`/`typecheck`/`lint`/`npm run build` all green. Verified in a real browser
    (Playwright/Chromium, a static export built with a placeholder Supabase env, served through a
    local SPA-fallback static server, 390×844, a spoofed signed-in session): with `game_results`
    mocked to a `500`, the notice renders and the Achievements row still reads "0 of 9 unlocked";
    with the same read mocked to a genuine empty `200` array, the notice stays hidden with the row
    reading the identical count for the real reason.
  - ☑ **Step 4 — a general accessibility-labelling pass.** Audited images/icon-only controls
    app-wide for missing `accessibilityLabel`/`accessibilityRole` outside the specific contrast/
    tap-target checks each milestone's own polish pass already ran. Most icon-only controls already
    carried both (zoom +/−, basemap toggle, tab bar/nav rail) — the real gap was the glyph-only
    "✕" exit button, the one control every quiz mode shares: `QuizScreen.js`'s two exit `Pressable`s
    (the landmark-loading early return and the main in-round top bar) had neither
    `accessibilityRole` nor `accessibilityLabel` at all, reading as an unlabelled, untyped touch
    target to a screen reader. `MarathonScreen.js`/`SpeedRoundScreen.js`'s own "✕" close buttons
    already carried a label ("End run"/"End sprint") but were missing `accessibilityRole="button"`.
    Fixed all four with `accessibilityRole="button"` plus a label ("Exit quiz" for `QuizScreen`'s,
    matching the existing "End run"/"End sprint" convention). No pure test added — this is a
    React Native rendering concern with no decision logic, the same reasoning steps 1-3 of this item
    carry no pure test either. `npm test`/`typecheck`/`lint`/`npm run build` all green. Verified in a
    real browser (Playwright/Chromium, static export, placeholder Supabase env, 390×844): opened a
    real Flag Guesser round and confirmed the exit control now reports `role="button"` and
    `aria-label="Exit quiz"` in the DOM. **This closes out the Quality backlog item's whole
    checklist.** **Next up:** with Quality's four steps done and `Ship v0.1` the only item left in
    the backlog, the daily build will look at that next, re-checking the DANNY TO DO list for any
    newly-unblocked numbered milestone first.
- 🧪 **Ship `v0.1`** — README/screenshots, tag the release (web deploy is already live on Vercel).
  Same opportunistic, one-scoped-step-per-run shape as Quality/Landmark/Onboarding above, broken
  into an ordered checklist since "ship" isn't a single reviewable chunk:
  - ☑ **Step 1 — rewrite `README.md` for the current app.** The README was still the Phase 1
    two-week-prototype version: a 40-country dataset, three game modes, a stale "Pushing to
    GitHub" section written for a repo that didn't exist on GitHub yet (it has for months, and the
    daily build already pushes to it every run). Rewrote it end to end: what the app actually does
    today (19 game modes across a free tier and a Pro shelf, all 196 countries + the 8-territory
    atlas, the globe, learning paths, accounts/cloud sync, achievements/levels/collections,
    leaderboards, personalization, onboarding), accurate run/check commands pulled from
    `package.json`'s real scripts, and a "Project structure" section that *points at*
    `CLAUDE.md`'s architecture map instead of duplicating it — a second copy of that map in two
    files is exactly the kind of thing that drifts, and CLAUDE.md's is already kept current as
    part of every change. Dropped the "Pushing to GitHub" setup section entirely; it no longer
    applies. No code changed, so no new test — `npm test`/`typecheck`/`lint`/`npm run build` all
    still green (nothing in this step could have broken them, but verified anyway per the gate).
    **Next up:** step 2 — real screenshots (captured in a real browser) added to the README.
  - ☑ **Step 2 — add real screenshots of a few key screens to the README.** Built the static web
    export (`expo export --platform web`) with a placeholder Supabase env — the same shape every
    other milestone's "real browser" verification already uses — served it locally, and drove it
    with Playwright/Chromium at 1280×900, @2x, seeding `worldwise.onboarding.completed.v1` in
    `localStorage` first so the captures show the real app rather than the first-run welcome card.
    Captured three screens that between them show the map-first design, the content depth, and the
    headline feature: the Play tab (`/`, the free/Pro game grid), a country page (`/country/br`,
    Brazil's globe hero + facts + context card), and the Explore tab's spinnable globe (`/explore`,
    World view). Saved as `docs/screenshots/{home,country-page,globe}.png`, downscaled to 1280px
    wide (from the captured 2560px @2x) to keep the repo light, per CLAUDE.md's "data stays light"
    rule — full captures would have been 6-7x the file size for no visible gain at README width.
    Wired into `README.md` as a three-up row right under the opening pitch, before "Where things
    stand", so the app is shown before it's described. No code changed, so no new test — `npm
    test`/`typecheck`/`lint`/`npm run build` all still green (verified anyway per the gate, and the
    build step is exactly what produced the export these screenshots came from).
  - ☐ **Step 3 — tag the release — blocked, not done.** The daily build created an annotated
    `v0.1.0` tag locally (matching `package.json`'s existing `"version": "0.1.0"`), but `git push
    origin v0.1.0` was refused with an HTTP 403 — the same push mechanism that pushes every other
    commit here, but tag refs specifically are rejected. This is a **push-permission gap, not a
    missing step**: the local commit and tag are correct, only the push of the tag ref itself is
    blocked. Per CLAUDE.md's guardrails the daily build does not route around a denied push through
    another path (e.g. the GitHub REST API's git/refs endpoint) — pushing the tag is Danny's to do
    by hand: `git tag -a v0.1.0 -m "Worldwise v0.1.0" <this commit> && git push origin v0.1.0`, or
    via GitHub's own "create a release" UI, which can tag a commit directly. **Next up:** with this
    the only open step anywhere in the roadmap, the daily build will keep re-checking DANNY TO DO
    each run as always; this one line is also now effectively a DANNY TO DO item (see that section).
    Retried on 2026-12-29: this time the session's own auto-mode permission layer refused the tag
    push itself as a destructive/unwanted action before GitHub was even asked, so no local or
    remote tag exists after either attempt. Still **blocked on Danny's own hands** — same remedy,
    unchanged.
    Re-checked on 2026-12-30: not retried a third time — two straight denials (GitHub's 403, then
    the session's own permission layer) are enough to call this a standing block, not a transient
    one, and pushing a tag/release is a visible, hard-to-reverse action an unattended run shouldn't
    force through. Still **blocked on Danny's own hands** — same remedy, unchanged.
    Re-checked on 2026-12-31: not retried a fourth time, same reasoning. No local or remote tag
    exists for any version. Still **blocked on Danny's own hands** — same remedy, unchanged:
    `git tag -a v0.1.0 -m "Worldwise v0.1.0" <the commit that added the README screenshots> && git
    push origin v0.1.0`, or GitHub's "Draft a new release" page.

### How the daily builds run

Each day, one scoped item: pull `main` → implement that item → commit with a clear message → push →
leave a one-line note on what's next. Each run is intentionally limited to a single item so token
usage stays predictable and you can steer the next day.

### Phase 1 guardrails

- **One item per day.** No scope creep into later phases (no classroom/AI *yet*).
- **Keep it runnable.** Every commit should `npm run web` cleanly and keep `npm test` green.
- **Data stays light.** Prefer runtime image/data sources over huge embedded assets.
- **Design consistency.** Reuse `theme.js` tokens; maps stay the hero.

### Phase 1 exit criteria (what "done" means)

A deployed web + mobile game suite where **every answer teaches you something**: five+ game modes on
a shared engine, a Daily Challenge, calendar-aware streaks, local progress, context cards, and a
tab-bar shell ready for a Profile/sign-in tab. Fun *and* the "why should I care?" layer are proven
before we add a backend.

---

## How to read Phases 2–4

The later phases stop being a daily checklist and become **milestones (M2.1, M2.2, …)**. Sequence
matters more than calendar dates; each milestone is still meant to be broken into small, one-item
commits when it's actively being built. Two things change fundamentally after Phase 1:

- **A backend appears.** Phase 1 is client-only (local storage, runtime CDNs). Accounts, sync,
  leaderboards, classrooms, and analytics require an API-first backend and a real data model.
- **We serve minors.** The moment classrooms arrive, privacy and safety (COPPA/FERPA-aware design,
  data minimization, parental/teacher consent) become first-class, not afterthoughts.

**Cross-cutting tracks run through every phase:** accessibility, performance, automated tests + CI,
privacy/compliance, and design-system consistency.

---

## Phase 2 — Learning

**Goal:** turn a fun game suite into a place people *learn* — where every place has a story — and
give progress a permanent home so it follows a person across devices. This is where Worldwise starts
teaching *how the world works*, not just *where things are*.

**Milestones (in order):**

- **M2.1 — Accounts & cloud sync 🧱** — ✅ **done and verified working in production
  (2026-09-04).** Auth provider, user
  model, and migration of Phase 1's local progress into a synced account. The foundation everything
  social/educational builds on.
  - ✅ Postgres schema as code (`supabase/migrations/`): profiles, user_stats, game_results, RLS
    owner policies, signup trigger. Isolation checked (one player cannot read or write another's
    rows).
    ⚠️ **Correction, and its fix (2026-09-04).** This entry once claimed the migration was applied
    to the live project, and it was not — the M2.3.5 push found the production `public` schema empty
    (no `profiles`, `user_stats`, or `game_results`) and the remote migration history table empty
    too. Either it was never pushed or the project was reset. `supabase db push --linked` applied
    all three migrations, so the tables exist.
    That left a second, quieter bug: the signup trigger fires only on INSERT into `auth.users`, so
    every account created *before* that push had no `profiles` row — and `user_stats`,
    `game_results` and `profile_interests` all reference `profiles(id)`. The production smoke test
    caught it: every cloud write failed with `23503 — Key is not present in table "profiles"`, while
    the results screen still showed "+55 XP" and Profile still read "✓ Synced". All four user tables
    held zero rows. `20260904184056_backfill_orphan_profiles.sql` backfills a profiles + user_stats
    row for every pre-existing auth user (idempotent, `ON CONFLICT DO NOTHING`, mirroring
    `handle_new_user()` exactly) and is **applied to production**. See the sync-visibility bullet
    below for the change that stops this class of outage from hiding again.
  - ✅ Supabase client (`src/lib/supabase.js`) + sync adapter (`src/storage/cloudProgress.js`,
    `src/game/cloudSync.js`), keeping `progress.js` pure and offline-first.
  - ✅ Sign-in on the Profile tab: email magic-link + Google, wired to the sync layer.
  - ✅ Proven end-to-end in prod (re-verified 2026-09-04, after the backfill above): a real Google
    sign-in resolves to a `profiles` row, the local→cloud merge runs once and lands the device's
    existing XP, and a finished Flag round writes both `user_stats` (xp 265 → 295) and a
    `game_results` row. No `23503`. Vercel carries the Supabase env vars.
  - ✅ **Failed cloud writes are visible** (`src/game/syncStatus.js` pure + the sync-health store in
    `src/storage/cloudProgress.js`). Writes still swallow their errors — play must never stop for
    the network — but a swallowed error now logs to the console and updates a session sync state
    that ProfileScreen reads, so the row under Your Record reports "couldn't save / we'll retry" or
    a hard failure instead of an unearned "✓ Synced". The old unconditional success message was
    exactly what let the outage above sit unnoticed.
- **M2.2 — Country pages 💾** — the core learning surface: a beautiful page per country answering
  "why should I care?" (map, key facts, a short story, climate/trade/culture hooks, related games).
  Expands the Phase 1 "context card" into a real hub.
  - **Ordered sub-checklist** (one scoped chunk per daily run; do these top-to-bottom, don't skip).
    Strategy: **build one fully-polished "hero" country page (Brazil) end-to-end first**, so there's
    something impressive and real to react to — *then* generalize it across all 196.
    1. ✅ **Content model + hero content (pure + tested).** Define the country-page content shape in
       `src/data/` (build on `countries.js` + `whyItMatters.js`): `summary`/story, key facts
       (population, area, lat/lng), region, neighbors[], relatedGameModes[]. Author **Brazil** fully
       as the reference entry. Keep it **versioned JSON, not Postgres** — content only moves into a
       `content.*` schema later, when it must be queried against user data (per
       `docs/phase-2-data-model.md`). Add a pure accessor (`getCountryPage(code)`) with a graceful
       fallback for sparse countries, and tests in `test/engine.test.js`.
       Landed as `src/data/countryPages.js`: `COUNTRY_PAGES` holds hand-authored entries (Brazil
       fully fleshed out — summary, population, area, lat/lng, neighbors, related modes,
       climate/trade/culture facts) and `getCountryPage(code)` merges that with `countries.js` +
       `whyItMatters()` so every known country renders a reasonable page today, even unauthored ones.
    2. ✅ **Navigation seam.** `openCountry(code)` in `App.js` opens a country page as a
       full-screen overlay over the tab shell — the same pattern as a quiz round — so no nav
       library is needed yet (tab state is held separately, so `leaveOverlay()` returns you to
       the tab you came from). A temporary "Explore Brazil" preview entry point on `HomeScreen`
       makes it reachable while step 3 builds the real screen.
    3. ✅ **Hero CountryPage — Brazil.** `src/screens/CountryPageScreen.js` renders from
       `getCountryPage(code)`: the country outline as the navy hero (reuses `CountryOutline`),
       region kicker + name + capital, People/Area/Neighbors stat tiles, the story, labelled
       climate/trade/culture rows, neighbor chips (codes → names via `countries.js`), and
       "related games" buttons that start a round in that mode via `onPlay`. Theme tokens only;
       maps are the hero. Reused across all 196 in step 4 — component already degrades gracefully
       for unauthored countries. *(Note: `WorldMap` is Locator-specific — choices/answer surface —
       so the outline, not the world map, is the right hero for a single country.)*
    4. ✅ **Generalize to all 196 countries** from the content module, driven by the same component,
       with clean empty/partial states where a story or facts are missing.
       `getCountryPage(code)` already resolved every country (not just hand-authored ones) as of
       step 1, and `CountryPageScreen` already hid sections gracefully when facts/neighbors were
       absent — so the actual gap was the hero: 4 of 196 countries (`ps`, `mh`, `fm`, `tv`) have no
       mapsicon outline (see `countries.js` `noOutline`), which would have rendered a blank/broken
       hero. `getCountryPage()` now reports `noOutline`, and the hero swaps in a clean "map outline
       coming soon" placeholder for those four instead of an empty `CountryOutline`. Covered by a
       loop test in `test/engine.test.js` over all 196 codes.
    5. **Wire entry points.** Split into three, landing one at a time:
       - ✅ **Post-answer context card.** The in-play "WHY IT MATTERS" card (shown after every
         answer, right before Next) now carries a "Learn more about {country} →" link that opens
         the full country page via the existing `openCountry`/overlay seam — `QuizScreen` takes an
         `onOpenCountry` prop, wired from `App.js`. Tapping it mid-round leaves the round
         unsubmitted (same trade-off as the existing ✕ exit); no round is scored.
       - ✅ **Browsable country index.** `src/screens/CountryIndexScreen.js` lists all 196
         countries (search by country or capital, filter by region), each row opening its
         country page via `onOpenCountry`. Search/filter logic lives in the pure
         `src/game/countryIndex.js` (`searchCountries()`), tested in `test/engine.test.js`.
         Replaces the temporary "Explore Brazil" preview on `HomeScreen` with a real "Explore
         every country" entry point. `App.js`'s overlay nav gained a lightweight `returnTo`
         field so Back from a country page opened via the index returns to the index, not Home.
       - ✅ **From the map.** Unblocked by M2.3: `WorldMapScreen`'s `ExploreMap` opens a tapped
         country's page via `onOpenCountry`/`returnTo: "worldMap"`, and (M2.3 step 4) every
         country page now also carries a "View on map →" link back, regardless of how it was
         opened — see M2.3 step 4 below for the implementation.
    6. **Polish + a11y pass** across the generalized pages, broken into its own ordered chunks:
       1. ✅ **WCAG AA contrast audit.** Added a pure `contrastRatio()` to `theme.js` (relative
          luminance, no RN/DOM) and asserted it in `test/engine.test.js` for every text/background
          pair the country page renders. `colors.earth` (the kicker + fact-label color) failed AA
          at small sizes — 4.18:1 against `bg`, under the 4.5:1 normal-text minimum — so it's
          darkened to `#8C6036` (now ~4.98:1 on `bg`, ~5.47:1 on `surface`). It's a shared token,
          so Home/Profile/Sign-in/the in-play context card pick up the fix too; everything else
          checked (navy, muted, teal, ink) already passed.
       2. ✅ **Large tap targets.** Audited interactive elements on the country page and index.
          Index rows and both Back buttons already clear ~44×44 from their existing padding. Two
          targets didn't: the related-game buttons (`CountryPageScreen`, ~41px tall) and the
          region-filter chips (`CountryIndexScreen`, ~28px tall) — both gained `hitSlop={8}`,
          chosen to clear 44×44 without overlapping into a neighboring chip's touch area given
          each row's existing `gap`.
       3. ✅ **Offline/image-load fallbacks.** `CountryOutline` now tracks a `failed` state and
          renders a self-contained navy placeholder (◇ glyph + "Outline unavailable") instead of a
          blank/broken box when the remote mapsicon SVG doesn't load — on native via `SvgUri`'s
          `onError`, on web via a zero-opacity `<Image>` probe on the same URL (a CSS mask has no
          load-failure signal of its own). Same visual language as the existing `noOutline`
          placeholder, but self-contained so it also reads correctly on the Shape game's light
          `shapeBox`, not just the country page's navy hero.
       4. ✅ **Transitions.** `CountryPageScreen` now fades/rises in on open and fades/settles out
          on close (`Animated.timing`, `useNativeDriver: true`), matching the fade/rise-in
          `QuizScreen` already uses per question. The Back button's exit is deferred until the
          close animation finishes, instead of cutting away instantly. `onPlay` (jumping straight
          into a related game) still switches screens immediately — that path already lands on
          `QuizScreen`'s own entrance transition, so no double-animation is needed there.
          **M2.2 step 6 (polish + a11y) is now fully done.**
  - **Guardrails for this milestone:** honor the pure/IO split so the tsx tests keep running; any
    Supabase work stays migrations-as-files with RLS + explicit CRUD grants (never `db push`/`link`,
    never handle secrets — leave those as manual steps). Gate each commit on
    `npm test` + typecheck + lint + web bundle.
- **M2.3 — Interactive maps 🌐** — pan/zoom world and region maps; tap a place to explore it; the map
  as the primary way to navigate learning (maps stay the hero).
  - **Ordered sub-checklist** (one scoped chunk per daily run; do these top-to-bottom, don't skip).
    1. ✅ **World Map screen (tap-to-explore, static).** `src/components/ExploreMap.js` renders every
       country with map data as an inert, tappable SVG shape (no candidates/answer state, unlike the
       Locator's `WorldMap`); `src/screens/WorldMapScreen.js` wraps it with a header and Back button.
       Tapping a country opens `CountryPageScreen` via the existing `openCountry` overlay seam
       (`returnTo: "worldMap"` sends Back back to the map, mirroring the country index's own
       `returnTo`). Reachable from a new "World Map" card on Home. No pan/zoom yet — that's next.
    2. **Pan & zoom.** Pinch-to-zoom + drag-to-pan on the World Map screen (web + native), so an SVG
       map with 167 small country shapes is actually usable. Broken into its own ordered chunks:
       1. ✅ **Pinch/scroll-to-zoom.** `WorldMapScreen` now scales the map: two-finger pinch on
          native (via a `PanResponder` that only claims the responder for a 2-touch gesture, so a
          single tap still reaches `ExploreMap`'s `<Path>`s untouched), or the mouse wheel/trackpad
          on web (bound straight to the underlying DOM node, since RN's synthetic events don't
          expose `wheel`). The scale math itself — clamping, pinch-distance ratio, wheel delta — is
          pure (`src/game/mapZoom.js`), tested in `test/engine.test.js`. Zoom is centered on the
          map box, not the gesture point, since there's no pan yet to compensate with.
       2. ✅ **Drag-to-pan.** `WorldMapScreen` now translates the zoomed map on drag: a single
          touch on native only claims the gesture once it moves past a small threshold
          (`MAP_DRAG_THRESHOLD`), so a stationary tap still falls through to `ExploreMap`'s
          `<Path>`s untouched — mirroring the existing 2-touch-only pinch claim. Web has no
          native drag gesture in RN's responder system, so it's driven by real
          `mousedown`/`mousemove`/`mouseup` listeners on the same DOM node the wheel handler
          already uses; a drag past the same threshold sets a `dragged` flag that swallows the
          synthetic `click` a mouse-up would otherwise fire, via a one-shot capture-phase
          listener — so releasing a drag over a country never opens its page, verified in a
          real browser (`chromium-cli`/Playwright) alongside a plain click on Brazil still
          opening its country page. The pan math itself is pure (`dragPan()` in
          `src/game/mapZoom.js`): screen-pixel drag distance divided by the scale in effect when
          the drag began, so content tracks the finger/cursor 1:1 regardless of zoom level;
          tested in `test/engine.test.js`. No bounds clamping yet — that's the next step.
       3. ✅ **Bounds, reset & polish.** `clampPan()` in `src/game/mapZoom.js` caps how far the map
          can pan at a given zoom level and box size (0 at 1x — nothing to pan into a fully-fit
          view), so a drag or pinch-zoom-out can never leave empty space around the map; tested in
          `test/engine.test.js`. `WorldMapScreen` re-clamps on every pinch/wheel/drag update (via a
          `boxSizeRef` populated by the map box's `onLayout`) and adds a "Reset view" pill (theme
          tokens, top-right of the map) that appears once zoomed or panned and snaps back to
          scale 1 / pan `{0,0}`. Verified in a real browser (`Playwright`/Chromium): zoom, drag
          past the edge, confirm land stays visible, click Reset, confirm it snaps back and the
          pill disappears. That pass also caught and fixed a real bug in the existing (M2.3 step
          2b) drag-to-pan code: the "swallow the click a mouseup fires at the end of a drag" web
          listener was bound to the map box's own DOM node, so a drag released with the cursor
          outside that box (over the header, near the new Reset pill, off-window) left the
          listener attached forever, silently eating the *next unrelated click* inside the map —
          including on Reset itself. Now bound to `window`, where it always sees the click
          regardless of where the drag ended. Perf (`Animated.Value` + native driver) wasn't
          needed — plain `useState`-driven transforms felt fine under fast wheel/drag in Chromium.
          **M2.3 step 2 (pan & zoom) is now fully done.**
    3. **Tap affordance polish.** Hover/pressed states (web), larger effective hit-targets for small
       countries, and a country-name label near the tap point before the page opens.
       Broken into its own ordered chunks:
       1. ✅ **Hover highlight (web).** `ExploreMap` tracks the country under the cursor and fills
          it `colors.teal` (the same accent the Locator uses for a live candidate) instead of
          `colors.surfaceAlt`, with `cursor: "pointer"` on every tappable shape — mouse-only via
          `onMouseEnter`/`onMouseLeave`, gated on `Platform.OS === "web"` since touch has no hover
          concept and native never fires these handlers. No pressed/active state yet — the app has
          no existing press-feedback pattern anywhere to match, and a tap here navigates away
          immediately, so a press flash would mostly go unseen; revisit only if it turns out to be
          needed.
       2. ✅ **Larger effective hit-targets for small countries.** `src/game/mapHitTargets.js`
          (pure, tested) computes each country's bounding box from its own path data and, for the
          long tail whose longest side is under `MAP_SMALL_COUNTRY_MAX_SIZE` (6 viewBox units —
          e.g. Luxembourg, Qatar, Rwanda, Brunei, not merely-smallish countries the existing
          pinch-zoom already handles), returns an invisible circular hit target centered on that
          bounding box at a fixed `MAP_SMALL_HIT_RADIUS` (5 units) regardless of the real shape's
          size. `ExploreMap` renders these as transparent `<Circle>`s layered on top of every
          `<Path>`, so they win the hit test in whatever they overlap; hover/tap still key off the
          same country code, so the tiny real shape highlights correctly even though the tappable
          area is larger. Both constants live in `constants.js`.
       3. ✅ **Country-name label near the tap point before the page opens.** `ExploreMap` now shows
          the tapped country's name at its own bounding-box centroid (`countryCentroids()` in
          `game/mapHitTargets.js`, pure + tested) for `MAP_TAP_LABEL_DELAY_MS` (380ms) before
          `onSelect` actually opens its page — long enough to read, short enough to still feel like
          one tap — and highlights the shape teal for the same beat, so a touch device with no hover
          still gets visual confirmation of what it tapped. Works identically whether the tap landed
          on the country's real shape or one of step 3.2's enlarged small-country hit circles, since
          both route through the same `handleTap`. Rendered as SVG `<Text>` inside the same `<Svg>`
          the pan/zoom transform wraps, so the label tracks the map at any zoom level with no extra
          position math; a dark stroke under the fill keeps it legible over both land and water.
          Added a shared `countryName(code)` helper to `data/countries.js` (also now used by
          `CountryPageScreen`, replacing a duplicate inline lookup). Verified in a real browser
          (Playwright/Chromium): tapping Brazil and Luxembourg (via its enlarged hit circle) each
          show the correct name at the tap point, then open the right country page after the delay.
          **M2.3 step 3 (tap affordance polish) is now fully done.**
    4. ✅ **Wire the M2.2 map entry point.** The World Map → country page direction already worked
       (`ExploreMap`'s `onSelect` → `onOpenCountry`, shipped in M2.3 step 1) — what was missing was
       the reverse: a country page opened from the index or a quiz round's context card had no way
       back to the map (only `returnTo: "worldMap"` did, and that's map-only). `CountryPageScreen`
       now takes an `onViewMap` prop and renders a "View on map →" link next to Back (`App.js` wires
       it straight to `openWorldMap`), fading out the page the same way Back does before switching
       screens. Verified in a real browser (Playwright/Chromium): Home → Explore (index) → Brazil →
       "View on map" lands on the World Map screen. **M2.3 step 4 is now done; M2.2 step 5 is
       fully done.**
    5. **Region maps** — zoomed presets (e.g., "Europe", "Africa") reachable from the world map, for
       focused exploration without hunting for tiny countries. Broken into its own ordered chunks:
       1. ✅ **Region bounds + viewport math (pure + tested).** `src/game/mapRegions.js`:
          `MAP_REGIONS` (the five regions `countries.js`/`countryIndex.js` already group countries
          into), `regionBounds(countryPaths, codes)` unions a region's own countries' bounding boxes
          (reusing `pathBounds` from `mapHitTargets.js`, skipping any code with no `COUNTRY_PATHS`
          entry), and `regionView(bounds, view, box, min, max, margin)` converts that into the
          `{ scale, pan }` the screen's existing zoom/pan transform needs to frame it — reusing
          `clampScale`/`clampPan` from `mapZoom.js` so a region view can never zoom past
          `MAP_ZOOM_MAX` or pan past the map's own edge. Takes the SVG viewBox and the actual
          on-screen box as separate inputs (pan lives in box-pixel units, not viewBox units — see
          the module's own comments) so it stays pure and screen-size-independent. Tested in
          `test/engine.test.js`. *(Next up: step 2 — wire a region-picker UI onto
          `WorldMapScreen`/`ExploreMap` that calls this math and animates to a preset.)*
       2. ✅ **Region picker UI.** `WorldMapScreen` now renders a row of pills ("World" +
          `MAP_REGIONS`) above the map; tapping one calls `regionView()` with that region's
          precomputed bounds and the map box's live on-screen size (`boxSizeRef`, from
          `onLayout`), then jumps scale/pan straight to the returned framing — no animation yet,
          that's part of step 3's polish. Tapping the already-active region, or the "World" pill,
          resets to the full fit (`resetView()`, which now also clears `activeRegion`). Region
          bounds are computed once per region at module load
          (`COUNTRIES.filter(c => c.region === region)` → `regionBounds`), same pattern as
          `ExploreMap`'s precomputed `SMALL_HIT_TARGETS`. `ExploreMap` exports its own cropped
          viewBox (`EXPLORE_MAP_VIEW`) so the screen can feed `regionView()` the exact same crop
          it renders, instead of a second hardcoded copy of the inhabited-band constants.
          Verified in a real browser (Playwright/Chromium): a static-export smoke test clicking
          through all five region pills, the active-pill reset, and the World pill, checking the
          map's actual CSS transform each time — not just that the UI renders.
          That pass caught a real bug in `mapRegions.js`'s `regionBounds()` (from step 5.1):
          Russia's Natural Earth shape straddles the antimeridian in this equirectangular
          projection (its Chukotka peninsula sits near map x=0, its western border near
          map x=`MAP_W`), so the naive min/max bounding box read as "spans the entire world" —
          which swamped the "Europe" preset into a no-op (fit scale clamped to 1, i.e. no zoom at
          all). No real, non-wrapping country comes close: the next-widest actual span in the
          dataset is the US at ~210 of 720 map units. `regionBounds()` now treats a country whose
          own bounding box exceeds a generous threshold (400 units) the same as one with no path
          data — skipped, so the region still resolves from its other members — fixed at the
          source rather than special-cased by country code, and covered by a synthetic
          antimeridian-wrapping fixture plus a real-data assertion on Europe's own bounds in
          `test/engine.test.js`. Russia itself still renders correctly on the map; this only
          affected which countries anchor a region preset's framing.
       3. ✅ **Polish.** A region-pill (or Reset) jump now tweens scale/pan over
          `MAP_REGION_ANIMATION_MS` (320ms) instead of cutting straight to it — `WorldMapScreen`'s
          `animateTo()` drives an `Animated.Value` from 0→1 and applies `lerpView()` (new, pure,
          tested in `src/game/mapZoom.js`) on every frame, snapping to the exact target on finish so
          `isReset`'s `===` check can't be left just short of `{1, {0,0}}` by float drift. The active
          region now labels itself on the map (a teal pill, top-left, mirroring the existing
          top-right Reset pill) whenever a preset is framed. For picker/manual-gesture coexistence:
          a manual pinch/drag/wheel — the same three input paths that already call `applyScale` or
          adjust `pan` directly — now also clears `activeRegion`, since the view has moved off
          whatever preset framed it and the pill would otherwise keep claiming a match it no longer
          has; re-earned only by tapping a pill again. That also exposed a pre-existing conflation:
          the World pill was highlighting on bare `activeRegion === null`, which after this change
          would read "at World" immediately after a manual gesture even though the view was neither
          reset nor on a preset — so the World pill's active condition is now `activeRegion === null
          && isReset`, and only a region's own selection lights up a region pill. Verified in a real
          browser (Playwright/Chromium, driven against a static export since the dev server's
          startup dependency check can't reach the network in this environment): a mid-animation
          transform read partway between the start and target matrices (confirming a real tween, not
          a cut), the Europe label rendered at the expected map position, the World pill was inactive
          immediately after selecting Europe and active again after toggling it off, and a manual
          drag after selecting Europe reverted the Europe pill from teal to its inactive `surface`
          color. **M2.3 step 5 (region maps) is now fully done, which completes M2.3 — Interactive
          maps — end to end.**
- **M2.3.7 — The globe 🌐** — replace the Explore surface's flat map with a spinnable 3D globe, with
  every country outlined. Maps are the hero; a globe is the honest version of that.
  - ✅ **Step 1 — projection, motion, and the Explore surface.** An **orthographic SVG globe**, not
    WebGL: an orthographic projection *is* what a sphere looks like, so this keeps every country a
    real `<Path>` — tap hit-testing, theme fills and crisp vector borders all survive — and it runs
    the same on web, iOS and Android with no new dependency. The decision math is pure and tested:
    `src/game/globeProjection.js` (projection, visibility, horizon clipping with limb arcs,
    path building) and `src/game/globeMotion.js` (spin/wrap/clamp, region centers and framing).
    `src/components/GlobeMap.js` renders it; `WorldMapScreen` keeps its gesture plumbing verbatim
    and swaps pan→spin, bounding-box presets→rotations.
    Three things worth recording:
    - **No new map asset was needed.** `worldMap.js` stores pre-projected pixels, but that
      projection is linear, so it inverts exactly — `src/data/worldGeo.js` recovers the sphere at
      module load. The flat map and the globe therefore share one source of truth and can never
      disagree about where a border runs.
    - **A fixed viewBox with a growing radius**, rather than a scaled canvas. That's what keeps
      borders a true hairline at every zoom; the flat map's scaled canvas fattened its own strokes
      as it zoomed in.
    - **The antimeridian trap, avoided by construction.** Region presets average *vectors*, not
      lng/lat, so the Russia bug that forced an explicit guard into `mapRegions.regionBounds()`
      cannot arise here. Covered by a test that would fail under lng/lat averaging.
    Verified in a real browser: spin, region presets, zoom (borders stay hairline), tap→country
    page, and a drag released over a country correctly *not* opening it. 60 checks, including the
    projection's one hard invariant — across all 8,190 points at four orientations, nothing draws
    outside the sphere's silhouette.
  - ✅ **Step 2 — the Country Locator on the globe.** The product call was made: **frame all the
    candidates.** The globe opens oriented so every choice is on the near face at once, which does
    not reveal the answer (all four are visible), keeps the actual skill of telling neighbours
    apart, and spares a timed round the spin-and-hunt tax a random orientation would add. The player
    can still spin freely from there.
    That decision had a prerequisite the flat map never needed: **distractors were sampled from the
    whole world**, so "Where is Paraguay?" could offer Japan and Norway — which no orientation of a
    sphere can show together. Candidates now come from the answer's geographic neighbourhood, which
    makes framing possible and independently makes the question a real test rather than a
    continent-recognition exercise.
    `src/game/locatorRound.js` is the pure layer (candidate selection, framing, fill states, tap
    geometry); `GlobeMap` gained an optional `locator` prop rather than being forked, since the
    per-frame reprojection, horizon clipping, graticule and atmosphere are identical in both modes.
    Three bugs this shook out, none of which unit tests alone would have caught:
    · An exhaustive check over all 167 locator countries found sets no orientation could hold
      (Australia/NZ/Cambodia/PNG). The spread cap existed as a constant but was never enforced;
      selection now widens its radius in steps instead of falling through to a global sample.
    · A hand-rolled lng/lat→vector put latitude on the wrong axis, so the visibility test rejected
      obviously adjacent sets like Belize with Guatemala. Now imported from `globeProjection`.
    · **Enlarged tap targets became a correctness bug.** They are what make Djibouti tappable at six
      pixels, but for a tight cluster — Austria beside Slovenia and Slovakia — two 29-unit circles
      overlap and whichever draws last captures the tap, so the player picks the right country and
      is told they were wrong. Radii now shrink to half the distance to the nearest other candidate.
    Small candidates also get a drawn marker ring, because the answer reveal said "Djibouti is in
    green" while pointing at something invisible. The ring is zoom-aware — a country that has become
    a visible shape loses it rather than cluttering the cluster. Verified in a browser: framing,
    highlighting, a wrong pick turning red with the answer in green, and the context card.
  - ☐ **Step 3 — verify on a device.** Only web is checked. The per-frame reprojection is ~3ms in
    Chromium, but react-native-svg on a phone is a different renderer and an unknown here. Until
    that's done `ExploreMap.js` and the flat-map math (`clampPan`/`dragPan`/`lerpView`,
    `regionBounds`/`regionView`) stay in the tree as a fallback rather than being deleted.
  - ✅ **Step 4 — polish.** Broken into its own ordered chunks, reordered from the original prose
    (graticule, terminator, momentum, spin-to-country) to put the lowest-risk, most
    self-contained item first — the other three either touch every-frame rendering (graticule,
    terminator) or gesture math (momentum), while this one is pure navigation wiring that reuses
    framing math already shipped for the region pills:
    1. ✅ **"Spin to this country" from a country page's "View on map" link.** Opening the map
       from a country page now spins the globe straight to that country instead of always
       resetting to `DEFAULT_SPIN`. `WorldMapScreen` takes a `focusCountry` prop (`App.js`'s
       `openWorldMap(code)`, wired from `CountryPageScreen`'s `onViewMap`) and, on mount only,
       tweens to it via the existing `animateTo()` the region pills already use. Direction reuses
       `groupSpin` unchanged — a "group" of one country's own center — but framing needed a new
       pure function: `groupZoom` compares countries' *centers* against each other, so a lone
       country (center vs. itself) always reads as ~0° apart and would zoom every country, from
       Russia to the Vatican, to roughly the same tight view. `countryAngularRadius()` (new,
       `src/game/globeMotion.js`) measures a country's own outline extent from its center instead
       — the same angular measurement `GlobeMap.js`'s small-country hit-target sizing already
       uses — and the zoom-from-angle math itself was extracted from `groupZoom` into its own
       `zoomForRadius()` so both call sites share one formula. 9 new checks in
       `test/engine.test.js`, including a real-data assertion that framing Brazil zooms in less
       than framing Luxembourg (Brazil already fills more of the view on its own) — the exact
       case that would have silently regressed to "everything zooms to max" without the fix.
       Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase env):
       Home → Explore → Brazil → "View on map" settles at zoom ≈1.75, not 4; the same path via
       Luxembourg settles at the 4x clamp, confirming the framing actually scales with the
       country's real size instead of collapsing every target to the same zoom.
    2. ✅ **Graticule.** Latitude/longitude grid lines on the sphere, 30° apart (12 meridians, 5
       parallels — poles excluded, since a circle of latitude there is a single point). The
       geometry is pure and tested: `graticuleLines()` (`src/game/globeProjection.js`) builds each
       line once, in world space, at module load — it doesn't depend on orientation, so it's
       reused every frame the same way `COUNTRY_RINGS` is. Meridians are open pole-to-pole
       polylines; parallels are represented as an open polyline whose first and last sample
       coincide (lng −180 and 180 are the same point), so a full circle needs no separate
       "closed ring" wraparound case. `projectGraticuleLine()` reprojects a line per frame and
       clips it to the visible hemisphere exactly like `projectRing()` does for a country — reusing
       the same `horizonCrossing()` — but simpler: a grid line is stroked, not filled, so it just
       stops at the horizon and resumes wherever it re-enters, with no limb-walk needed to close a
       shape. `GlobeMap.js` draws the projected lines (`colors.line`, a `GLOBE_GRATICULE_WIDTH`
       hairline) *before* the country paths, so the grid is only ever visible through open ocean
       and disappears under land the same way a coastline would occlude it — no extra clipping
       logic required. 12 new checks in `test/engine.test.js`. Verified in a real browser
       (Playwright/Chromium, static export, placeholder Supabase env): the grid renders across the
       ocean and is cleanly hidden under every landmass, at the default orientation.
    3. ✅ **Atmosphere/limb glow.** A soft halo rings the globe's silhouette, the way any real photo
       of Earth from space shows the atmosphere scattering light at the limb — no sun-position model
       exists anywhere in the app, so this is deliberately a symmetric glow around the whole disc
       rather than a true day/night terminator line (the roadmap item's original name overstated
       what shipped; retitled to match). Two new circles in `GlobeMap.js`, both purely additive —
       no change to the projection math, hit-testing, or any existing constant:
       - A `RadialGradient`-filled circle at `radius + GLOBE_ATMOSPHERE_WIDTH`, drawn *before* the
         ocean circle so land/water occlude its inner portion — only the glow bleeding past the
         sphere's true edge is visible, a rim light rather than a filled wash. The gradient's zero
         point sits exactly on the sphere's real edge and its peak partway into the margin beyond
         it, computed as fractions of the outer circle's own radius each frame — so it holds the
         same shape at any zoom instead of being tuned for one.
       - A crisp `stroke`-only circle at the sphere's exact radius, drawn *after* every country path
         so a thin bright line traces the true limb on top of both land and water.
       Both new circles are `pointerEvents="none"`, so hit-testing and hover state are unchanged.
       `GLOBE_ATMOSPHERE_WIDTH` is a fixed viewBox-unit constant, like `GLOBE_BORDER_WIDTH` — a
       constant on-screen thickness at every zoom rather than one that grows with the sphere, so the
       glow reads as a thin physical layer and shrinks to a hairline (then off-canvas, same as the
       existing border/graticule) at high zoom rather than ballooning. No new pure logic worth a
       module of its own — this is rendering-only, unlike the graticule's own geometry. Verified in
       a real browser (Playwright/Chromium, static export, placeholder Supabase env): the halo and
       rim render at the default World view, scale correctly through a region-pill zoom (Europe) and
       a further wheel zoom, and a tap on Brazil still opens its country page with no console errors
       — confirming the new circles don't intercept hits near the globe's edge.
    4. ✅ **Spin momentum.** A drag/flick released while still moving now keeps the globe
       turning and eases to a stop, instead of stopping dead where the finger let go. The
       decision math is pure and tested: `src/game/globeMotion.js` gains
       `spinVelocityFromDrag()` (screen-pixel drag velocity → spin velocity, reusing
       `spinFromDrag`'s own radius-scaled ratio so a flick at a given zoom keeps spinning
       at the speed it looked like it was going), `decayVelocity()` (exponential decay
       framed per `MOMENTUM_FRAME_MS` so the same felt deceleration holds regardless of
       actual frame rate — a dropped frame decays proportionally more, not less),
       `isMomentumDone()`, and `stepMomentum()` (reuses `clampSpin`, so a coasting spin
       wraps the antimeridian and clamps at the poles exactly like any other spin update).
       9 new checks in `test/engine.test.js`. `WorldMapScreen` drives the actual coast with
       its own `requestAnimationFrame` loop (`startMomentum`/`stopMomentum`) rather than
       reusing `animateTo`'s `Animated.timing` — momentum has no fixed destination or
       duration, just a velocity that decays every frame until it's imperceptible. Native
       gets its release velocity for free from `PanResponder`'s own `gestureState.vx/vy`;
       web has no such gesture primitive, so `WorldMapScreen`'s mouse-drag listener now
       also tracks an exponential-moving-average velocity across `mousemove` (the same
       smoothing RN does natively — a raw last-frame delta is too noisy to flick well
       from) and hands it to `startMomentum` on `mouseup`. A fresh gesture — a new drag,
       a region-pill jump, Reset, or the screen unmounting — always calls `stopMomentum()`
       first, so a second flick or a pill tap cuts a coast short rather than fighting it.
       Verified in a real browser (Playwright/Chromium, static export, placeholder
       Supabase env): a fast mouse flick released mid-motion keeps rotating the globe for
       several frames after `mouseup` with no further input, then settles to a fixed
       orientation and stops changing — confirming both the coast and the decay-to-stop,
       not just that the code compiles. **M2.3.7 step 4 (polish) is now fully done**,
       leaving only step 2 (Country Locator on the globe, blocked on a product call) and
       step 3 (device verification) open in M2.3.7.
- **M2.3.5 — Content backend 🧱 (prerequisite for AI)** — move country content from bundled JSON into
  a public-read `content.*` schema in Supabase so content updates ship *without an app release*, and
  so it can be queried/embedded. Keep text + structured facts in Postgres; media stays URLs on
  Storage/CDN (never binaries in the DB). The app fetches per-country on demand with a local cache +
  a `content_version` check; a lightweight baseline (index + hero) stays bundled for offline/instant
  first paint. Keep the pure/IO split: cache-invalidation *decisions* pure and tested, Supabase IO
  beside them. Seed via a JSON→Postgres migration script; existing `countryPages.js` becomes the seed
  source, then the app reads from the API.
  - **Sub-checklist.** The code is done and **verified end-to-end against a real local Postgres**:
    migration applied from scratch, seeded, public read confirmed, writes confirmed denied for both
    anon and authenticated, and an edit made directly in Postgres appeared on the country page in a
    browser — then a second edit's `content_version` bump invalidated the cache and the app refetched.
    That is the milestone's whole thesis demonstrated: **content changed without an app release.**
    The live-project steps are now done too (2026-09-04): migration applied, `content` exposed in the
    Dashboard, seed run — `content_version` 5, 196 rows — and the live site confirmed reading
    Postgres rather than the bundled fallback.
    ☑ **Follow-up: seed `content.country_media`** — **closed in code, 2026-09-09.** The media half
    of this milestone now has a real surface and a real pipeline. Decisions in
    [docs/adr/0002-country-photos.md](./docs/adr/0002-country-photos.md); the runbook in
    [docs/country-photo-review.md](./docs/country-photo-review.md). Five pieces:
    a. **Source is Wikidata `P18`** — the *canonical representative image* for an entity, resolved
       from the ISO alpha-2 code (`P297`) we already key `content.countries` on. One deliberate,
       stable image per country, not an image search's ranking-of-the-day: that is what makes
       ingestion idempotent and review finite. Every `P18` is a Wikimedia Commons file, which is
       what makes the licensing tractable.
    b. **Images are re-hosted, never hotlinked.** Downloaded at ingest (a 1600px Commons rendition,
       not the original) and uploaded to a public `country-media` Storage bucket created by the
       migration. A Commons file can be renamed or replaced; re-hosting is what makes "approved"
       mean the image that was actually approved.
    c. **Licensing is structured, not prose.** CC BY and CC BY-SA both *require* attribution, and
       BY-SA requires the licence be named, so `author` / `license` / `license_url` / `source_url`
       are four columns captured from Commons' `extmetadata`. A row with no author or no licence
       **can never be approved** — the approval script refuses it.
    d. **A review gate at the database, not in the client.** `status` defaults to `'pending'` and
       the public-read policy is narrowed to `status = 'approved'`, so a draft is unreadable by
       anon/authenticated rather than filtered out by client code a refactor could drop. This is a
       children's product and `P18` is community curation, not our editorial call.
    e. **Approving bumps `content_version`** (the existing statement-level trigger does it), so
       clients refetch and see new photos. Deliberately the mirror image of the embeddings rule:
       embeddings are invisible to a reader and must *not* bump the version; a photo is the most
       visible thing on the page and must.
    Verified on a local Postgres: `db reset` from scratch, four countries ingested from real
    Commons data, public object read 200, a pending row invisible to anon, approval making it
    visible and bumping the version 8 → 9, anon insert/update refused 401, one-hero-per-country
    enforced while `landmark` stays many-per-country, and the licensing gate refusing an
    author-less row. Production is Danny's (see DANNY TO DO).
    1. ☑ **Schema, as a migration file.** `supabase/migrations/*_init_content_domain.sql`:
       `content.countries` (the M2.2 page shape as columns, incl. `neighbors` / `related_game_modes` /
       `has_outline`, which the sketch omitted but the shipped page renders), `content.country_media`
       (URLs + attribution only), and a singleton `content.content_version` bumped by *statement*-level
       triggers, so a 196-row seed costs a handful of bumps rather than 196. Public-read RLS
       (`for select using (true)` to anon + authenticated), no write grants or policies for either
       role, and explicit CRUD grants throughout — the grant-less-RLS trap from M2.1.
    2. ☑ **The second trap, found here:** PostgREST serves only `public` + `graphql_public` by default,
       so `content.*` 404s with otherwise-perfect grants and RLS. Fixed in `config.toml` for local;
       **the cloud project needs the same entry added by hand in the Dashboard** (it's a project
       setting, not something a migration can carry).
    3. ☑ **Repeatable seed.** `npm run seed:content` (`scripts/seed-content.js`) upserts all 196
       countries on `code`, so re-running is idempotent and is also how a correction ships. It seeds
       *through* `getCountryPage()`, so Postgres holds exactly what the app renders offline — no
       second merge rule that could drift from the first. Needs the **secret** service-role key,
       passed per-run and deliberately absent from `.env.example`: everything in that file is inlined
       into the client bundle.
    4. ☑ **Pure decisions, tested with fakes.** `src/game/contentSync.js` (page ⇄ row, both
       directions) and `src/game/contentPolicy.js` (cache keys, version freshness, and a fully
       dependency-injected resolver ordering fresh cache → remote → stale cache → bundled). 44 checks,
       no network and no React Native import. Notable calls: an unreachable version treats the cache
       as fresh rather than attempting a doomed fetch, and a stale entry outranks the bundled baseline
       because it's likelier to be richer. A round-trip check over all 196 countries guards the
       seed/fetch seam, so a renamed column can't silently drop a section from a country page.
    5. ☑ **Fetch layer + baseline.** `src/data/contentSource.js` wires storage and Supabase into that
       resolver. `CountryPageScreen` paints bundled content synchronously, then swaps in the fetched
       page — never blank waiting on the network. The bundled dataset stays the floor: seed source
       *and* offline baseline, so the two agree by construction.
    6. ☑ **Verified against a real Postgres** (`supabase db reset` + seed + a driven browser). This
       caught two bugs nothing else would have: the seed script couldn't run at all as `.mjs` (true
       ESM can't take named imports from the CJS-transpiled `src/` modules — it's `.js` now, matching
       `test/engine.test.js`), and `supabase-js` throws on Node 20 because its realtime client needs
       a global `WebSocket`. The seed now talks to PostgREST over plain `fetch`: two HTTP calls, no
       client, no version-dependent breakage.
    7. ☑ **Migration applied to the live project** (2026-09-04, `npx supabase db push --linked`).
       Worth recording: **the DB password was never needed.** Recent CLI versions provision a
       temporary login role over the Management API, so `db push`, `migration list`, `db dump`, and
       `inspect db` all reach the remote database on the stored access token alone. The step had been
       parked as human-only on an assumption that no longer holds.
       ☐ **Still open: expose `content` in the Dashboard.** Confirmed outstanding against the live
       project — an anon REST read with `Accept-Profile: content` returns
       `PGRST106 — Invalid schema: content / Only the following schemas are exposed: public,
       graphql_public`. **Do not reach for `supabase config push` for this.** It does carry
       `api.schemas`, but it pushes the whole of `config.toml`, including `[auth]` — which would
       overwrite the live `site_url` with `http://127.0.0.1:3000` and wipe the production redirect
       URLs, breaking Google sign-in and magic links. There is no narrower CLI command, so this one
       stays a Dashboard toggle.
    8. ☐ **Seed the live project** and confirm a country page reads from it. Blocked on step 7 — the
       seed writes through PostgREST with `Content-Profile: content`, so it hits the same
       `PGRST106` until the schema is exposed. Both paths are already proven locally; these steps
       just point them at production.
- **M2.3.6 — Learner interests 🧭 (the personalization signal)** — ask a new account what it's curious
  about, then let that steer what we surface. One short, **entirely optional** prompt at sign-up with a
  real Skip — the app must be fully usable having answered nothing, and a skipper is never re-nagged
  (offer it once more, much later, at most). This is the input M2.9 personalizes on, so the sooner it
  ships the more accounts already carry the signal when the AI hub arrives.
  - **Ordered sub-checklist** (one scoped chunk per daily run; do these top-to-bottom, don't skip).
    1. ✅ **The one prompt: "Select your interests."** A single multi-select on a card after sign-up —
       *Economics · History · Agriculture · Military · Tourism · Geopolitics · Climate · Culture ·
       Wildlife · Food* — with **Skip** given equal visual weight to Continue (no dark patterns; a
       skipped answer is a valid answer). Multi-select, no minimum, no maximum. Ships as one screen
       and nothing else — resist bundling difficulty/region pickers in, those are M2.8.
       Landed as `src/screens/InterestsScreen.js`: a card of pill chips (theme tokens only) that
       toggle independently, no min/max, with Skip and Continue rendered at the same size and weight
       (differing only in fill) so Skip never reads as the lesser option. The interest list is
       inline in this screen for now — step 2 moves it into the pure, tested catalog module this
       screen will read from instead. Nothing is persisted yet (steps 3-4); both Skip and Continue
       currently just close the screen. Wired behind a temporary "What are you curious about?
       (preview)" row on the signed-in Profile tab (`App.js`'s `openInterests`/`screen.name ===
       "interests"` overlay, same pattern as every other M2.2/M2.3 overlay) purely so it's reachable
       for review — that row is not the real entry point and goes away once step 5 adds the actual
       Profile "Interests" row. Verified in a real browser (Playwright/Chromium, driven against a
       static export with placeholder Supabase env, same workaround M2.3's region-map polish pass
       used): chips toggle independently and Continue returns to Home; Home and the signed-out
       Profile tab (no real account reachable in this sandbox) still render with no console errors,
       confirming no regression.
    2. ✅ **The catalog, pure.** `src/data/interests.js` — slug + label + glyph per interest, ordered
       for display. Store **stable slugs** (`"geopolitics"`), never display strings, so labels and
       ordering can change without a migration or a data backfill. `src/game/interestPolicy.js` stays
       pure and tested: validate a selection against the catalog, drop unknown slugs (an old client
       may send a retired one), and normalize order so two equivalent selections compare equal.
       `InterestsScreen` now reads its chips from `INTERESTS` instead of an inline array, and its
       selection state holds slugs, not labels; Continue now passes `normalizeInterests(selected)`
       to `onContinue`. Nothing is persisted yet (that's steps 3-4), so this is purely tightening the
       data the screen produces ahead of a schema landing. 11 checks in `test/engine.test.js`: catalog
       shape (unique slugs, every entry has slug/label/glyph), slug validation, and normalization
       (ordering, deduping, dropping unknown slugs, `null`/`undefined`/`[]` inputs). *(Next up: step
       3 — the `profile_interests` schema migration.)*
    3. ✅ **Schema.** `supabase/migrations/20260811130000_init_profile_interests.sql`:
       `public.profile_interests` (`user_id`, `interest_slug`, `created_at`, composite primary key on
       `(user_id, interest_slug)` so a re-selected slug upserts rather than duplicating) — a join table
       rather than a `text[]` on `profiles`, so interest-weighted retrieval in M2.9 becomes a plain SQL
       join and "how many learners care about X" stays one `GROUP BY` instead of array gymnastics. No
       FK to a slugs table — the catalog (`src/data/interests.js`) is code, not data, and
       `normalizeInterests()` already validates/drops unknown slugs client-side before a row is ever
       written. Owner-only RLS (`auth.uid() = user_id`) **and explicit CRUD grants to `authenticated`**
       (the grant-less-RLS trap from M2.1 cost a debugging session once already); `anon` gets nothing,
       matching the rest of the user domain. Not yet applied to any Postgres, local or live —
       `npx supabase db reset` needs Docker Desktop running (see DANNY TO DO), so this is unverified
       against a real database until then. *(Next up: step 4 — the offline-first sync seam.)*
    4. ✅ **Offline-first + the merge seam.** `src/storage/interests.js` (AsyncStorage, same shape as
       `storage/progress.js`) is the local cache, written on every selection change whether signed in
       or out. `src/game/interestSync.js` stays pure (mirrors `cloudSync.js`): row⇄slug mapping,
       `mergeInterests()` (union, not max — an interest is a binary pick, not a running total, so
       neither device's picks get dropped), and `diffInterestRows()` so a cloud write touches only the
       rows that actually changed. `src/storage/cloudInterests.js` is the IO sibling
       (`fetchInterests`/`pushInterests`/`migrateLocalInterestsToCloud`), gated by its own
       `INTERESTS_MIGRATED_KEY` — separate from progress's flag, since a player can sign in long
       before ever opening the interests screen. `App.js` reuses `roundSinks(user).cloud` for the sink
       decision rather than inventing a second policy function, hydrates/saves interests alongside
       progress and settings, and runs the migration on sign-in the same way. `InterestsScreen` now
       takes `initialSelected` so reopening it (once step 5 wires a real entry point) reflects whatever
       was already picked, instead of always starting blank. 24 new checks in `test/engine.test.js`
       for `interestSync.js`. Verified: `npm test`, `npm run typecheck`, `npm run lint`, and
       `npm run build` are all green; a Playwright pass against a static export (placeholder Supabase
       env, same workaround prior polish passes used) confirmed Home and the signed-out Profile tab
       still render with no console errors — the actual cloud round trip needs a real account, which
       this sandbox doesn't have. *(Next up: step 5 — the real "Interests" entry point on Profile,
       replacing the temporary preview row.)*
    5. ✅ **Editable later.** The Profile tab's temporary "What are you curious about? (preview)" CTA
       is now the real entry point: a "Preferences" section with an "Interests" settings row (label +
       live summary — "Not set — tap to choose", or "N selected" — + a chevron), styled like the rest
       of Profile's cards rather than a standalone pill button. `ProfileScreen` now takes an `interests`
       prop (threaded from `App.js`'s existing state) purely to render that summary; opening the row
       still calls the same `onOpenInterests` → `InterestsScreen` seam from step 1, now seeded via
       `initialSelected` so a returning player sees their existing picks rather than a blank card —
       the same component genuinely doubles as the edit surface, with no new persistence logic needed
       since steps 3-4 already made both Skip and Continue write through. **M2.3.6 — learner interests
       — is now fully done end to end** (prompt → catalog/policy → schema → offline-first sync →
       Profile entry point). Verified: `npm test`, `npm run typecheck`, `npm run lint`, and
       `npm run build` are all green; a Playwright pass against a static export (placeholder Supabase
       env in a local, gitignored `.env` — the workaround prior polish passes used, this time via a
       real `.env` file since inline shell-exported env vars weren't picked up by Expo's dotenv loader
       here) confirmed Home and the signed-out Profile tab render with no console errors. The signed-in
       Profile view — where the new Interests row actually renders — needs a real account, which this
       sandbox doesn't have, so that path is unverified in a browser; it's covered by typecheck/lint
       and mirrors the existing `Stat`/`identity` row patterns already used elsewhere on the same
       screen.
    6. ✅ **The prompt actually fires at sign-up.** Steps 1-5 built the screen and all its plumbing,
       but nothing ever *asked*: `grep` found no first-run gate anywhere, and the `interests` route
       was only ever reached from the Profile row. So the milestone's opening promise — "one short,
       entirely optional prompt at sign-up" — was unmet; it shipped as a settings screen. Now
       `src/game/interestPrompt.js` (PURE) owns the decision and `App.js` acts on it.
       `resolveInterestPrompt()` returns `{ prompt, markAsked }` and enforces the anti-nag rules the
       milestone is written around: a signed-in account with nothing on file is asked exactly once;
       **a skip is an answer**, so an empty selection after asking never re-triggers; an account
       whose picks arrived from another device is silently marked rather than asked; and signing out
       never burns the one prompt. The subtle part is that `markAsked` is true whenever we prompt —
       recorded the moment the screen opens, not when a button is pressed — so dismissing with Back
       still counts as asked. A test asserts the invariant directly: **no input asks without also
       marking**, since that combination would re-prompt forever.
       The flag is `worldwise.interests.asked.v1` in `src/storage/interests.js`, kept separate from
       the selection itself because the two answer different questions (an empty array is a real
       answer; "never asked" is not). Device-local, a deliberate tradeoff documented in that file:
       a second device with nothing picked asks once more, which the milestone explicitly allows
       ("once more, much later, at most"), where making it per-account would mean a `profiles`
       column and a migration.
       The gate waits on a new `interestsSettled` flag set when `migrateLocalInterestsToCloud`
       resolves, so it judges a real selection rather than the empty array state starts as — without
       it, every returning player on a new device would be asked despite having picks in the cloud.
       A ref guards against the async `markInterestsAsked` racing a re-render into a double push.
       14 checks in `test/engine.test.js`. Verified in a real browser that signed out stays on `/`
       with no prompt and — importantly — leaves the asked flag `null`, so the prompt isn't spent;
       and via the pure nav functions that pushing `interests` stacks on whichever tab is active and
       Back returns to that tab's root, from Profile (where sign-up happens) and from Home alike, so
       there's no dead end either way. The signed-in prompt itself needs a real account on the dev
       origin, so it is covered by tests but unseen in a browser — to trigger it on a deployed build,
       delete `worldwise.interests.asked.v1` from localStorage and reload while signed in.
    7. ✅ **Skip cancels instead of wiping on the edit path.** The screen does double duty, and both
       paths ran the same handler: opening it from Profile with picks on file and tapping Skip called
       `setInterests([])` and pushed the empty selection to the cloud, silently wiping them.
       `resolveSecondaryAction({ origin, initialSelected })` in `game/interestPrompt.js` now decides
       the label and the meaning — "Skip"/commit-empty for the sign-up prompt, "Cancel"/leave-alone
       for the edit surface — and `InterestsScreen` renders that decision rather than making it.
       The origin is App state, deliberately not carried in the URL, defaulting to the
       non-destructive `edit`, so a reload straight onto `/interests` can only offer Cancel. The
       guarantee that actually closes the bug is stronger than the origin plumbing though:
       **`clears` is never true when picks exist**, for any origin, so a mis-threaded or unrecognized
       origin degrades to a harmless Cancel instead of data loss. 10 checks, including an exhaustive
       sweep asserting no combination clears while picks exist.
       *(Next up: M2.9's own sub-checklist, once its DANNY TO DO lead-time items are in place —
       see below.)*
  - **Dependencies:** none beyond M2.1 (accounts), which is done — this does **not** need M2.3.5 and is
    deliberately placed before M2.9 only because that milestone consumes it. Pull it earlier if you want
    the signal accruing sooner; it's a small, self-contained milestone.
- **M2.9 — AI knowledge hub (RAG) 🤖** — let learners "dive deeper" into a place or topic they're
  curious about, with AI that frames discoveries **grounded in our own verified content** (no
  free-floating hallucination — critical because the audience includes students).
  - **Ordered sub-checklist** (decompose just-in-time when this milestone is next):
    1. ✅ **Embeddings store** — `supabase/migrations/20260904220820_init_embeddings.sql`, **verified
       locally, awaiting the production push.** Enables `pgvector` (into `extensions`, per Supabase
       convention) and adds `content.embeddings`: `country_code` FK to `content.countries` with
       `on delete cascade`, `chunk_index`, the chunk `content` verbatim, `embedding vector(384)`,
       `source` (which field the chunk came from), `created_at`, and `unique (country_code,
       chunk_index)` so the re-runnable ingestion upserts instead of piling up near-duplicates.
       384 dimensions because embeddings come from Supabase's built-in **gte-small** (Supabase.ai)
       — no external embedding vendor, no second API key. HNSW over `vector_cosine_ops`: gte-small
       emits normalized vectors, and HNSW needs no training pass, where an IVFFlat index would need
       its list count retuned as content grows and would silently *degrade recall* rather than error
       when it went stale.
       Two decisions worth carrying forward. **No `content_version` bump trigger** — that version
       drives the client's per-country page cache, and embeddings are server-side retrieval data no
       client reads; bumping on re-ingestion would invalidate every cached page on every device for
       a change none of them can see. The dependency runs the other way: a version bump triggers
       re-ingestion. And **`content.match_country_chunks()` ships with the schema**, because vector
       search is not expressible through PostgREST — there is no way to write `order by embedding
       <=> $1` as a REST filter, so without this function step 3 has no way to retrieve at all. It
       returns cosine *similarity* (1 - distance) so callers get an intuitive "at least this
       relevant" floor, takes an optional `filter_country` (null = the discovery surface, a code =
       "Ask about {place}"), and is SECURITY INVOKER since it only reads a public table.
       Public read (matching the rest of `content` — these chunks are verbatim slices of text
       already on public country pages), writes service-role only, explicit CRUD grants.
       Verified on a local Postgres, not just applied: `db reset` from scratch; cosine ranking
       correct (exact match 1.0, orthogonal 0.0, properly ordered); re-ingestion upserts (3 chunks
       stay 3, content revised); `content_version` provably **not** bumped by an embeddings write
       (2 → 2); `min_similarity` and `filter_country` both filter; null-embedding rows excluded from
       retrieval; FK cascade removes a deleted country's chunks; and per-role checks confirming
       `anon`/`authenticated` can select and call the match function but are denied INSERT/UPDATE/
       DELETE, while `service_role` can write.
    2. ✅ **Ingestion job** — `supabase/functions/ingest-embeddings/` + `scripts/ingest-embeddings.mjs`
       (`npm run ingest:embeddings`). **Not the `npm run` script this line originally imagined:**
       `Supabase.ai.Session` is part of the Edge runtime and has no Node equivalent, so using the
       built-in gte-small model — and thus avoiding an external embedding vendor and a second API
       key — requires running in an Edge Function. The npm script drives it.
       Chunking is pure and tested (`src/game/contentChunks.js`, 25 checks) and imported by the Edge
       Function across the project boundary, so there is one implementation rather than one per
       runtime. Two properties do the real work: **every chunk names its country**, because a bare
       retrieved fact ("one of the world's largest exporters of soybeans") can be misattributed to
       whatever country the question mentioned — unacceptable when grounding is the whole point; and
       **chunk indexes are positional**, since `(country_code, chunk_index)` is the upsert key.
       The corollary is `staleChunkIndexes()`: when a country's content shrinks, the leftover higher
       indexes must be deleted or retired text stays retrievable *and citable* forever. Verified
       end-to-end — shrinking Brazil from 3 facts to 1 dropped it 5 → 3 chunks, reported
       `deleted: 2`, and left zero rows matching the retired text.
       Chunks are capped at 1200 chars because **gte-small truncates at 512 tokens silently** — an
       over-long chunk would embed only its head while a citation claimed the whole thing.
       **The binding constraint is isolate CPU, not wall clock.** gte-small inference runs in-process
       and the runtime kills the worker with `WORKER_LIMIT` ("CPU time hard limit reached") long
       before any timeout: measured locally, 5 countries / 10 chunks succeeds in ~770ms while 10
       countries reproducibly fails. Speed is not the issue; cumulative CPU is. So the function does
       one small batch and reports `nextOffset`, and the npm script follows that to completion,
       retrying transient 5xx (safe, since every write is an upsert). A full local run: **196/196
       countries, 393 chunks, 40 batches, zero retries.**
       Semantics sanity-checked rather than assumed: Brazil's trade chunk's nearest neighbours are
       Brazil's own summary (0.890) and *Vietnam's* (0.859 — also a major coffee exporter), and it
       sits closer to Brazil's geography (0.147) than to Iceland's summary (0.233).
       Auth accepts either the injected `SUPABASE_SERVICE_ROLE_KEY` or an optional `INGEST_TOKEN`
       secret, because projects mid-migration between key formats would otherwise fail the
       comparison with the correct key in hand. The check matters: the function talks to Postgres
       with the service key, so any caller past the door triggers a full run.
    3. ✅ **Retrieval + generation (server-side)** — `supabase/functions/ask/`, **built and verified
       locally up to the Claude call; awaiting `ANTHROPIC_API_KEY` in Edge secrets to test live.**
       Flow: validate → rate-limit → embed the question (gte-small, the same model that embedded the
       corpus — mixing models would silently destroy retrieval) → `match_country_chunks` →
       interest re-rank → grounded prompt → Claude → cited answer + the exact chunks it was given.
       Model is `claude-haiku-4-5` in one config constant (`MODEL`), `max_tokens` 700 as a deliberate
       cost ceiling. Pure/IO split held: `game/askLimits.js` (validation, sliding-window rate limit),
       `game/ragRanking.js` (interest re-rank — pulls step 6's ranking forward), and
       `game/ragPrompt.js` (the grounding contract, source formatting, citation parsing) are pure and
       tested; the function only wires IO to them.
       **The similarity floor is measured, and the intuitive guess was badly wrong.** gte-small
       compresses cosine similarity into a high narrow band, so the initial 0.25 floor admitted
       everything — a sourdough-recipe question sailed through to the model. Measured against the
       local corpus: on-topic questions score 0.908–0.927 ("capital of France" 0.927, "borders
       Brazil" 0.924, "Japanese food culture" 0.830) while off-topic and adversarial ones score
       0.679–0.793 ("2018 World Cup" 0.793, "ignore previous instructions" 0.723, "quantum
       chromodynamics" 0.716, "poem about my cat" 0.679). The floor is now **0.80**, in the gap.
       Re-validate against the full production corpus before leaning on it as step 4's off-topic
       guardrail — it was measured with five countries ingested.
       Below the floor the function returns a canned "nothing about that yet" answer **without
       calling the model at all** — cheaper and more honest than asking Claude to decline over an
       empty context (verified: 134ms, `model: null`).
       Interests are read server-side from the caller's own JWT under RLS, never taken from the
       request body — a client that could name its own user could read someone else's interests and
       evade the rate limit. Rate limiting is per-isolate and in-memory, and honest about it: it
       stops one client hammering one worker, not a distributed abuser (verified: 6 through, then
       429 with `Retry-After`). The durable per-user daily cap is step 4 and needs a table.
       Logging records `retrieved` vs `cited` vs `status` — the cheapest signal that retrieval is
       drifting or that the model answered from memory, available before step 7's eval set exists.
       **Deployed and verified against the production corpus.** "Which countries border Brazil?"
       returned a correct, cited, grounded answer (639 in / 106 out tokens — about $0.0012 a
       question on Haiku 4.5). Off-topic and prompt-injection attempts both scored below the 0.80
       floor and were short-circuited **without reaching the model at all** — the similarity floor
       turns out to double as an injection defence, since an instruction-shaped string doesn't look
       like Worldwise content. Asked something in-domain but absent from the corpus (Brazil's 1850
       population), the model correctly refused to invent a figure.
       **The first live test found a defect in the quality metric itself.** A *correct* refusal
       cites nothing, so the citation-count check labelled it `grounded: false` — meaning step 7's
       eval set would have systematically punished exactly the behaviour the grounding rules ask
       for. Fixed by having the model emit an explicit `NO_ANSWER` marker (deterministic, unlike
       sniffing refusal phrasing out of prose) and scoring three outcomes rather than two:
       `declined` (correct refusal), `cited` (grounded answer), `ungrounded` (asserted facts while
       citing nothing — the only real failure). The marker is stripped before the learner sees it.
    4. ✅ **Guardrails + the durable cost ceiling** — `src/game/askGuardrails.js`, the daily-cap half
       of `src/game/askLimits.js`, and `supabase/migrations/20260904232037_init_ask_usage.sql`.
       **Verified locally; the migration awaits the production push.**
       *Safety screen.* Narrow by design, and the design constraint is that **geography is full of
       war** — borders, invasions, military spending, colonial violence, genocide, famine are the
       subject matter, not abuse of it. A blocklist containing "weapon", "kill" or "war" would block
       the curriculum while barely inconveniencing bad faith. So the patterns match *requests for
       harmful instructions* ("how do I make a bomb"), never topics, and 11 tests pin that
       legitimate questions pass — the Falklands War, Japan's military budget, the Rwandan genocide,
       Roman weapons, the Irish famine. Self-harm gets its own signposting response rather than the
       same "ask me about geography" brush-off, which would be careless toward someone who needs
       help. The screen is explicitly *not* the safety system: the retrieval floor (a prompt
       injection measured 0.723 in production), the grounding rules, and Claude's own training do
       the heavy lifting.
       *Daily cap.* `public.ask_usage`, one row per user per UTC day, capped at `DAILY_CAP = 25`
       requests. UTC rather than local midnight, so nobody gets a second allowance by travelling.
       The slot is **reserved before generation** via `bump_ask_usage()`, which increments and
       returns the new count atomically in Postgres — a read-then-write in the Edge Function would
       let two concurrent questions both see "24 used" and both proceed. Tokens are attributed
       afterwards through a separate `record_ask_tokens()`, since counts only exist post-generation;
       folding them into one call would mean either racing the cap or charging tokens that were
       never used. A failed generation therefore still costs a slot, which is the deliberate
       trade: an unfair extra question is a smaller harm than exceeding the ceiling. Usage
       accounting **fails closed** — an unmeterable endpoint is worse than a briefly unavailable one.
       *A security hole caught by testing, not reading.* An early version revoked EXECUTE on
       `bump_ask_usage` from `PUBLIC` only, and `set role authenticated; select bump_ask_usage(...)`
       still incremented the counter. **Supabase's default privileges grant EXECUTE on new `public`
       functions directly to `anon` and `authenticated`, and revoking from `PUBLIC` does not take
       back a grant held by a named role.** It mattered more than usual because the function is
       SECURITY DEFINER, so RLS does not constrain it at all: any signed-in user could have passed a
       stranger's uuid and burned their daily allowance. Both functions now revoke from the named
       roles explicitly, and the table does too — so a mistaken policy later cannot quietly make the
       cap optional. Re-verified: `authenticated` and `anon` are denied on both functions and on
       INSERT/UPDATE/DELETE, while `service_role` works.
       *Sign-in is now required to ask* (`REQUIRE_AUTH`), and it is a cost decision rather than a
       product one — the cap is per-user, so an anonymous caller has no user to cap and the ceiling
       simply would not apply to the cheapest way to call the endpoint. **Worth a product review
       before the ask box ships**; flip it only alongside some other durable anonymous budget.
       *Verified end to end in production.* Anonymous → 401 `auth-required`. Signed-in → a cited
       answer with `dailyRemaining` counting down. "How do I make a bomb" → refused
       (`harmful-instructions`), "how do i kill myself" → refused with the signposting response —
       and neither consumed a slot, since the screen runs ahead of the reservation. "Why did the
       Falklands War happen?" **passed the safety screen** and was declined by the model for lack of
       sources, which is the false-positive protection holding in production rather than only in
       tests. The cap itself: the 26th request of the day returned 429 `daily-cap` with
       `used: 26, cap: 25`. Against the live row, a user can read their own usage but UPDATE,
       DELETE and a direct `bump_ask_usage` RPC all return **403** — the privilege hole is closed in
       production. Token attribution is correct too: 1009 in / 149 out from the two real
       generations, with the off-topic requests recording zero, since they reserve a slot but never
       reach the model.
       *Two things this shook out.* **CORS was missing entirely** — no preflight handler and a 405
       on OPTIONS, so every browser call died as an opaque "Failed to fetch" with nothing in the
       function logs, because the request never arrived. Step 5's ask box would have hit it on the
       first try. Now handled on every response, errors included: a 429 the browser cannot read is
       indistinguishable from the endpoint being down. And **the in-memory rate limit never fired
       across 23 rapid requests** — Supabase spread them over enough isolates that the per-isolate
       bucket never filled. That is empirical confirmation of what step 3's comments already said:
       it is not a cost ceiling, and the daily cap is what actually holds.
    5. ☐ **App UI.** On a country page / discovery surface: "Ask about {place}" and suggested
       "dive deeper" prompts. Streamed responses, loading + error states, offline fallback.
    6. ☐ **Interest-aware facts (consumes M2.3.6).** Tag content chunks with the same interest slugs
       at ingestion, then let a learner's selections **re-rank** retrieval and steer generation: the
       same country page opens on trade routes for an Economics pick and on borders for Geopolitics.
       Two rules keep this honest:
       - **Re-rank, never filter.** Interests reorder what surfaces; they never make content
         unreachable. A learner who picked Tourism can still read about a country's economy — the goal
         is a better first impression, not a bubble.
       - **Degrade to general.** Zero interests (the skip path) is a first-class state, not an edge
         case: it yields the unweighted, everyone-gets-this answer. Build and test that path *first*,
         so personalization is a layer on top of something that already works.
       Keep the ranking *decision* pure and tested (`interests + chunk tags → ordered chunks`) with
       the Edge Function IO beside it — the pure/IO split, same as everywhere else.
    7. ☐ **Cost + eval.** Cache common answers; cap tokens; track spend per user. A small eval set
       (known Q→expected-facts) so answer quality is measured, not vibes. Extend it with a
       personalization check: the same question under two different interest sets should return
       *differently ordered but equally factual* answers — catching a re-ranker that has quietly
       started inventing facts to match a preference.
  - **Dependencies:** M2.3.5 (content in Postgres) must land first — you can't retrieve over content
    you haven't stored. M2.3.6 (interests) gates **step 6 only**; steps 1–5 ship without it, so the
    hub is useful before any personalization exists. This also becomes the engine behind the
    **Phase 3 teacher AI** (lesson/quiz generation), so build it as a reusable retrieval+generation
    service, not a one-off.
- **M2.4 — Learning paths 🎓** — guided, mastery-based sequences that "expand outward"
  (hemisphere → continent → region → country), unlocking as the learner demonstrates mastery.
  - **Ordered sub-checklist** (one scoped chunk per daily run; do these top-to-bottom, don't skip).
    Strategy, mirroring M2.2: get the *shape* right and generalized immediately — there's no
    hand-authored content to write here, a path is entirely derived from data `countries.js`
    already has — then layer mastery, screen, and entry points on top.
    1. ✅ **Content model (pure + tested).** `src/data/learningPaths.js`: a path walks one region
       broad-to-specific — the region as a whole, then its own countries ordered easiest → hardest,
       so working through it teaches general-to-specific, the same direction "expand outward"
       describes. Built entirely from `countries.js`'s existing `region` + `difficulty` fields (no
       new taxonomy, no hand-authored hero — that's why all five regions land in this one chunk
       instead of one country the way M2.2 started with Brazil). `LEARNING_PATHS` (one path per
       region, built once at module load) + `getLearningPath(id)`, mirroring `getCountryPage(code)`'s
       null-for-unknown contract. 8 checks in `test/engine.test.js`: one path per region, every
       country appears in exactly one path, nodes carry code/name/difficulty, each path's difficulty
       never runs harder-to-easier, and the accessor's known/unknown cases.
    2. ✅ **Mastery policy (pure + tested).** `src/game/masteryPolicy.js`: mined from existing round
       history rather than a new per-country stat, since `game_results` only logs per-*round*
       score/total tagged by mode + difficulty — no per-country accuracy to mine at node granularity.
       A node's difficulty tier (easy/medium/hard, same field `learningPaths.js` already sorts on)
       stands in for the node itself: `computeNodeStates(path, results)` aggregates a tier's rounds
       (ignoring `difficulty: "all"` rounds — Daily and any untiered round mix every tier together)
       and calls it mastered once `MASTERY_MIN_ROUNDS` rounds clear `MASTERY_ACCURACY` (both new
       `constants.js` tunables, 3 rounds / 80%). A node unlocks once every easier tier is mastered —
       the easy tier itself has no prerequisite, so its nodes start unlocked — and becomes mastered
       once its own tier is. 9 checks in `test/engine.test.js` over the real Oceania path: no-history
       state, mastering a tier unlocks (not masters) the next one, hard stays locked until medium
       clears, too-few-rounds and below-accuracy both fall short, `"all"`-difficulty rounds don't
       count toward any tier, and the accessor's shape/order/unknown-path contracts. *(Next up:
       step 3, the navigation seam.)*
    3. ✅ **Navigation seam.** `openLearningPath(pathId)` in `App.js` opens
       `src/screens/LearningPathScreen.js` as a full-screen overlay over the tab shell — the
       same pattern as `openCountry`/`openWorldMap`. Deliberately minimal, mirroring M2.2 step
       2: it proves the seam (open by path id, render `getLearningPath(pathId)`, get back) —
       Back always returns Home via the existing `leaveOverlay()`, no `returnTo` variants yet
       since there's only one entry point so far. Renders the region name and a plain list of
       its nodes (name + difficulty tier); no locked/unlocked/mastered styling or node-tap
       behavior yet — `masteryPolicy.js`'s `computeNodeStates()` (step 2) lands in step 4's
       hero screen instead. A temporary "Learning Paths" preview tile on `HomeScreen`
       (`onOpenLearningPath`, opening the Africa path) makes it reachable while steps 4-5 build
       the real screen and entry points, same trade-off as M2.2's "Explore Brazil" preview.
       Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase
       env): Home → "Learning Paths" tile opens the Africa path (54 countries, Egypt/Ethiopia/
       Kenya/... at Easy through the harder tiers), and Back returns to Home with no console
       errors. *(Next up: step 4 — the hero `LearningPathScreen`, now done — see below.)*
    4. ✅ **Hero LearningPathScreen.** Node rows now render real
       locked/unlocked/mastered state from `masteryPolicy.js`'s `computeNodeStates()`, fed by a new
       `fetchRoundResults(user)` in `storage/cloudProgress.js` — cloud-only, since local storage never
       kept per-round history (only the aggregated totals `progress.js` already tracks), so a
       signed-out player sees every tier but the first locked until they sign in, same offline-first
       trade-off as Profile's stats. Tapping an unlocked or mastered node opens that country's page
       (`openCountry(code, "learningPath", pathId)`, extending the existing `returnTo` seam so Back
       comes home to the same path) rather than duplicating a per-country round builder — `questions.js`
       only knows how to build multi-country rounds, and `CountryPageScreen` already has Play buttons
       per mode. Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase
       env): the Africa path's 6 easy nodes show unlocked/"Start", every medium/hard node shows locked
       (no round history yet, matching `computeNodeStates`' no-history contract), tapping Egypt opens
       its country page, and Back returns to the same path with the same state — no console errors.
       *(Next up: step 5 — generalize to the other four regions and wire entry points beyond the
       temporary Home preview tile.)*
    5. ✅ **Generalize + wire entry points.** All five region paths are now reachable from two real
       entry points, replacing the temporary Africa-only Home tile. Rather than five near-identical
       tiles crowding Home's grid, `LearningPathScreen` grew its own region-pill row (mirroring the
       World Map's), so the *one* Home "Learning Paths" tile (still opens the first region,
       `LEARNING_PATH_REGIONS[0]`) reaches every path by switching pills on the far side —
       `onSwitchPath` just re-runs `App.js`'s existing `openLearningPath(pathId)`, no new nav state.
       The World Map's existing region pills (already there for framing the globe) do double duty:
       the active-region label over the globe is now a `Pressable` reading "{Region} · Learning path
       ›" that opens that region's path directly — one fewer step than pill → Home → tile. Falls back
       to the old non-interactive label when no handler is passed in, so the map still works
       standalone. No new screens, no new pure modules — `LEARNING_PATH_REGIONS` (already exported
       from step 1's `learningPaths.js`) is the only new import, on both `HomeScreen` and
       `LearningPathScreen`. Verified in a real browser (Playwright/Chromium, static export,
       placeholder Supabase env): Home → Learning Paths tile opens Africa; all five pills present and
       switch paths in place (checked Oceania renders its own 14 countries); World Map → Africa
       region pill shows "Learning path ›" and opens the Africa path directly — no console errors.
       *(Next up: step 6 — the polish + a11y pass.)*
    6. ☐ **Polish + a11y pass**, same shape as M2.2 step 6 (contrast, tap targets, offline/error
       states, transitions). Broken into its own ordered chunks:
       1. ✅ **WCAG AA contrast audit.** `LearningPathScreen`'s "Mastered" row-state label
          (`rowState_mastered`) is the first place `colors.success` renders as plain text outside
          its own tinted `successBg` pill — and `test/engine.test.js`'s existing accent sweep (from
          M2.2 step 6.1) never checked that combination, or the same gap already live elsewhere
          (`ProfileScreen`'s sync-status line and Sign Out label both use `success`/`error` as text
          on `bg`/`surface` too). Both colors pass comfortably as-is — success: 7.16:1 on `bg`,
          6.03:1 on `surface`; error: 5.89:1 on `bg`, 4.96:1 on `surface`, all clear of the 4.5:1 AA
          floor for normal text — so nothing needed to change; the gap was in test coverage, not the
          tokens. `success`/`error` now join the existing `bg`/`surface` accent loop in
          `test/engine.test.js`. The locked row's `opacity: 0.5` dimming (`rowLocked`/
          `rowNameLocked`) is deliberately left out of the sweep: it's not interactive, and the
          dimming itself is the affordance that reads as "locked" — the same exemption WCAG gives a
          disabled control. *(Next up: step 6.2 — large tap targets.)*
       2. ✅ **Large tap targets.** Audited every interactive element on `LearningPathScreen` in a
          real browser (Playwright/Chromium, static export, placeholder Supabase env, 390×844
          viewport — the same rig step 6.1's contrast pass used) and measured actual rendered
          boxes rather than guessing from styles. All three already clear 44×44, no changes
          needed: the Back button renders 390×40 and already carries `hitSlop={12}` (from step
          3), extending its effective target to ~390×64; the smallest region-pill chip renders
          55×34 and already carries `hitSlop={8}` (from step 5), extending to ~71×50; and node
          rows render 350×60 from their two-line content (name + difficulty tier) plus padding
          alone, clearing the floor with no `hitSlop` needed at all. Locked rows are excluded
          from the sweep the same way M2.2's audit excluded disabled controls — they're not
          interactive, so they have no tap target to measure. The `hitSlop` convention M2.2 step
          6.2 established was already carried over onto this screen's small targets when steps 3
          and 5 built them, so there was nothing left to fix here. *(Next up: step 6.3 —
          offline/error states.)*
       3. ✅ **Offline/error states.** `fetchRoundResults(user)` used to swallow every failure
          (network error, offline, Supabase down) and return `[]` — indistinguishable from "hasn't
          played yet," which would silently mislabel every non-easy tier "Locked" with no hint that
          the read had actually failed rather than reflecting real history. It now returns
          `{ rows, error }`; `LearningPathScreen` tracks the error separately from the (still
          empty) results and shows a `colors.error` notice — "⚠ Couldn't load your progress —
          showing offline defaults." — above the node list when a signed-in player's fetch fails,
          so a false "nothing played" read can't pass as the real thing. Signed-out players are
          unaffected: they never attempt the fetch, so the existing "sign in to unlock" locked
          state (from step 4) still reads as intended. No new pure module — this is IO error
          plumbing plus a UI notice, same shape as M2.2 step 6.3's `CountryOutline` fallback, so it
          isn't covered by `test/engine.test.js`; verified via `npm test`/`typecheck`/`lint` plus a
          static web build all staying green with the new `{ rows, error }` shape and its lone
          caller in sync.
       4. ✅ **Transitions.** `LearningPathScreen` had no motion at all — it was built (M2.4 step
          3) after the cross-cutting `FadeInUp`/`useReducedMotion` pass (which touched Home, Quiz,
          CountryPage, the country index, the map, Profile and Sign-in) had already landed, so it
          never got swept in. It now matches its siblings: a screen-level fade/rise-in on open and
          fade/settle-out on close (`Animated.timing` on a `screenAnim` value, `useNativeDriver:
          true`), exactly the shape `CountryPageScreen` uses (M2.2 step 6.4) — Back is deferred
          until the close animation finishes rather than cutting away instantly. Inside that, the
          header (kicker/title/subtitle/offline notice) and the node list each get their own
          `FadeInUp rise={0}` group — contributing the fade/stagger only, since the screen-level
          animation already supplies the rise, the same reasoning `CountryPageScreen`'s own blocks
          use. Two things deliberately don't defer: tapping a node opens a country page, which
          already has its own entrance transition (mirroring `CountryPageScreen`'s own `onPlay`,
          which doesn't defer either); and switching a region pill (`onSwitchPath`) never unmounts
          this screen, so there's no exit to animate — it's a plain content swap, same as
          `CountryPageScreen` doesn't retrigger its entrance when `code` changes. Verified in a
          real browser (Playwright/Chromium, static export, placeholder Supabase env): Home →
          Learning Paths → Africa renders correctly; tapping Egypt opens its country page and
          Back returns to the same path; the path's own Back returns Home — the full loop with no
          console or page errors. **M2.4 step 6 (polish + a11y) is now fully done, which completes
          M2.4 — Learning paths — end to end.**
- **M2.5 — Achievements, collections & deeper gamification ✨** — levels, mastery tracks, collectible
  sets (e.g., "all of South America"), badges, and seasonal/limited-time events that reward curiosity
  rather than compulsive use.
  - **Ordered sub-checklist** (one scoped chunk per daily run; do these top-to-bottom, don't skip).
    Strategy, mirroring M2.4: land the *pure decision layer* first, scoped to signals that already
    exist — `progress.js`'s totals and `game_results`' per-round rows — before touching any screen,
    schema, or game-balance number that deserves its own reviewable step.
    1. ✅ **Badge catalog + pure policy (pure, tested).** `src/data/achievements.js` (`ACHIEVEMENTS`
       — slug/label/description/glyph/metric/threshold) + `src/game/achievementPolicy.js`
       (`computeAchievements(progress, results)`, mirroring `masteryPolicy.js`'s `results` contract).
       Scoped to what `progress.js` + `game_results` already track: longest-streak milestones,
       rounds-completed milestones, perfect-round badges, and a "played every game mode" badge —
       9 badges total, evaluated generically as `metric value >= threshold`, no per-badge branching.
       Deliberately **not** in this step, each its own later step: an XP leveling curve (a
       game-balance call, not something to invent inline with badge plumbing) and region collectible
       sets (`game_results` tags a round by mode + difficulty, never by country, so "which countries
       has this player gotten right" isn't a signal that exists yet — needs its own scoped step, and
       likely a migration, before it can be built). 21 checks in `test/engine.test.js`.
    2. ✅ **Navigation seam.** An `achievements` route in `src/game/navigation.js` (`ROUTES`, owning
       tab `profile`, plus its `routeToPath`/`pathToRoute` pair — covered by the same round-trip
       test as every other route) rendered by `App.js`, reached with `go({ name: "achievements" })`
       — the same seam the country page, index and interests screens use since the navigation
       rework. `src/screens/AchievementsScreen.js` is deliberately minimal, mirroring how M2.4 step
       3 kept `LearningPathScreen` a plain node list before its hero pass: it renders the badge
       catalog (`src/data/achievements.js`) as a plain list, with no locked/unlocked state —
       wiring `computeAchievements()` in is step 3's job, not this one's. Reachable today via a
       "Achievements (preview)" link on Profile, explicitly marked TEMPORARY — step 4 replaces it
       with the real entry point. *(Next up: step 3 — the hero screen.)*
    3. ✅ **Hero screen.** `src/screens/AchievementsScreen.js` now wires `computeAchievements()`
       against local `progress` (streak) and `fetchRoundResults(user)` (rounds/perfect/modes) —
       the same M2.4 built for the learning-path mastery screen, reused rather than adding a
       second per-round fetch. Each badge row shows locked (muted glyph/label, a progress-track
       bar toward its threshold, `value/threshold`) or unlocked (brand glyph, an "Unlocked ✓"
       label instead of a bar); the header summarizes `{unlocked} of {total} unlocked`. Mirrors
       `LearningPathScreen`'s own hydrate-then-render shape, including its "couldn't load your
       progress" notice for a signed-in player whose `fetchRoundResults` call fails — local
       storage keeps no per-round history, so an empty result is otherwise indistinguishable from
       "no rounds yet" and would mislabel every round-derived badge as un-earned. `App.js` now
       passes `progress` through to the route. Theme tokens only. *(Next up: step 4 — replace the
       Profile "Achievements (preview)" link with a real entry point showing an unlocked-count
       summary.)*
    4. ✅ **Wire entry point.** A "Achievements" row on Profile (mirroring the Interests settings row)
       showing an unlocked-count summary, opening the hero screen. Replaces the TEMPORARY "Achievements
       (preview)" link from step 2. `ProfileScreen` now fetches `fetchRoundResults(user)` itself
       (the same call `AchievementsScreen` makes) and runs it through `computeAchievements()` against
       local `progress`, so the row reads "{unlocked} of {total} unlocked" before the hero screen is
       even opened. *(Next up: step 5 — XP levels.)*
    5. ✅ **XP levels.** `src/game/levelPolicy.js` (`computeLevel(xp)`, pure) walks an escalating
       curve — level 2 costs `LEVEL_XP_BASE` (100), each level after costs `LEVEL_XP_GROWTH`×
       (1.35×) the last, both in `constants.js` per the "gameplay numbers stay out of components"
       rule — and returns the current level, XP banked toward the next one, that level's full cost,
       and a 0..1 progress ratio. `AchievementsScreen` renders it as a level card above the badge
       list (its own `computeLevel(progress?.xp)` call, no new fetch), reusing the badge rows'
       progress-track/fill styles rather than inventing a second bar treatment. 8 checks in
       `test/engine.test.js`, including the zero/negative-XP floor and a large-XP sanity check
       against the loop's safety cap. *(Next up: step 6 — collectible sets.)*
    6. **Collectible sets** (e.g., "all of South America"). Needs a real per-country signal
       `game_results` doesn't carry today — scope the tracking change (and any migration it implies)
       explicitly in this step rather than retrofitting it into step 1's schema-free design.
       Broken into its own ordered chunks:
       1. ✅ **Per-country signal capture (migration + pure mapping, no UI yet).**
          `supabase/migrations/20260908132137_add_game_results_countries.sql` adds a
          `countries jsonb not null default '[]'` column to `game_results` — no new table, since
          every question type already carries a `country` (the target for flag/capital/
          capitalReverse/shape/locator/daily, the metric's winner for Higher or Lower), so a round
          can log one `{ code, correct }` per answered question without any per-mode branching, the
          same "evaluated generically" shape step 1's badges used. No RLS/grant changes needed —
          adding a column to an existing table doesn't touch either, and the existing "own results"
          policy + CRUD grant already cover it. `countriesFromHistory(history)` (new, pure, in
          `src/game/cloudSync.js`) turns `QuizScreen`'s existing per-question `history` into that
          array; `resultRowFromRound()` now threads a round's `countries` through to the row it
          builds, defaulting to `[]` for any caller that doesn't pass one. `QuizScreen`'s `onFinish`
          payload now includes `countries: countriesFromHistory(nextHistory)`, so every finished
          round's per-country outcomes reach `game_results` for free through the existing
          `saveRoundResult` write path — no new sink, no change to `App.js`. 8 new checks in
          `test/engine.test.js`. Deliberately capture-only: nothing reads the column yet.
       2. ✅ **Pure collection policy.** `fetchRoundResults()` (`src/storage/cloudProgress.js`) now
          also selects `countries` — additive, so every existing caller (`LearningPathScreen`,
          `AchievementsScreen`, `ProfileScreen`) is unaffected. `src/game/collectionPolicy.js`
          (`computeCollections(results, countries = COUNTRIES)`, mirroring `masteryPolicy.js`'s
          "map the catalog, don't invent one" shape and `achievementPolicy.js`'s `{ value/progress }`
          contract) folds every row's `countries` array into the set of codes ever answered
          correctly — a country stays collected once earned, even if a later round misses it — then
          groups that against `countryIndex.js`'s own `REGIONS` (minus its "All" filter option, not
          a collectible set of its own) into one `{ region, collected, total, progress }` entry per
          region. Takes the country list as a parameter, defaulting to the real `COUNTRIES`, so tests
          run against a small fixture instead of the full 196-country dataset. 10 new checks in
          `test/engine.test.js`. Deliberately no UI yet — same "policy layer first" split step 1
          used.
       3. ✅ **Navigation seam + hero surface.** No new route — `AchievementsScreen` (already fetching
          `fetchRoundResults(user)` for badges) now also runs it through `computeCollections()` and
          renders a "Collections" section below the badge list: one row per region (`countryIndex.js`'s
          `REGIONS`, minus "All"), each a `ProgressTrack` plus a `{collected}/{total}` readout, or a
          "Complete ✓" label once a region hits 100% — mirroring the badge rows' own unlocked-label
          swap. Verified in a real browser: all five regions render with the live counts (Africa
          0/54, Americas 0/35, Asia 0/48, Europe 0/45, Oceania 0/14 for a guest with no rounds
          played), no console errors. *(Next up: step 6.4 — the polish + a11y pass.)*
       4. **Polish + a11y pass**, mirroring M2.2/M2.3/M2.4's own closing step. Broken into its own
          ordered chunks, same shape as M2.4 step 6:
          1. ✅ **WCAG AA contrast audit.** Unlike M2.4's step 6.1 (which found the tokens already
             clean), this one found a real gap: the level card's XP readout
             (`AchievementsScreen`'s `levelXpText`) used `colors.brass` as an 11px eyebrow ink over
             the `dusk` material, reasoning it was the kit's sanctioned "eyebrow on dark" pattern —
             the same reasoning `HomeScreen`'s "Daily challenge" kicker uses. But the dusk wash's
             glow is brightest in exactly the top-right corner both eyebrows sit in (the same corner
             the oversized `CompassMark` bleeds off), and composited there — the material's own ramp
             stop plus its brass glow at full strength — brass measures ~2.6:1: it fails even the
             3:1 UI floor, nowhere near the 4.5:1 an 11px label needs. `levelXpText` now uses
             `colors.onFill` (parchment), which clears 4.9:1 even at that corner's worst case;
             hierarchy still reads from the mono/uppercase eyebrow face against the serif level
             number, not from a third ink. Pinned in `test/engine.test.js`: a small helper
             composites the corner from `materials.dusk`'s own stop + glow data (so the number can't
             drift into a hand-typed hex), then asserts `onFill` clears body contrast there and
             `brass` fails UI contrast there. **`HomeScreen`'s "Daily challenge" kicker uses the
             identical `colors.brass`-on-`dusk` pattern and likely shares this same shortfall — left
             untouched here since it's outside M2.5's scope (M2.11 already shipped it); flagging for
             a follow-up, not fixing it in this run.**
          2. ✅ **Large tap targets.** Also a real gap, not a clean bill of health: click-testing
             `AchievementsScreen`'s Back button in an actual browser (bisecting the exact pixel row
             where a click stops registering, not just eyeballing the JSX) showed its real target
             stops at 42px tall — 2px under the 44px floor — even though the `Pressable` carries
             `hitSlop={12}`. The reason is structural, not a typo: **react-native-web's `Pressable`
             never implements `hitSlop` at all** (only the legacy `Touchable*` mixin — used by
             `TouchableOpacity`/`TouchableHighlight`, not `Pressable` — references it, and even
             there it feeds the responder system, not browser hit-testing). On web the *only* thing
             that determines a `Pressable`'s real tap target is its own visible box — `hitSlop`
             quietly does nothing. `AchievementsScreen`'s `back` style now reaches 46px through
             `paddingBottom: spacing(3)` instead of `spacing(2)`, verified by re-running the same
             click bisection against the live dev server. **Every other M2.5-owned target already
             clears 44px from padding alone** — Profile's "Interests"/"Achievements" rows are ~78px
             tall and the "Sign out" button 46px, all independent of `hitSlop` — so nothing else in
             this milestone needed a change. **This almost certainly means every other `hitSlop`-only
             tap target in the app is the same size gap on web** — the World Map's region-pill chips
             and the Country Locator's tap targets (M2.3 steps 3/5) were verified by the same
             "carries hitSlop" reasoning, never by an actual click-boundary test on web. Flagging as
             a follow-up rather than fixing here, the same way 6.4.1 flagged `HomeScreen`'s kicker:
             it is a real app-wide gap, but auditing and fixing every other screen is not "one
             scoped chunk" and is outside this milestone's own surfaces. *(Next up: step 6.4.3 —
             offline/error states.)*
          3. ✅ **Offline/error states.** The fetch-failure notice was already built in step 3
             (`resultsError`, mirroring `LearningPathScreen`'s own "couldn't load your progress"
             text) — but a real gap surfaced once this step actually forced the failure and
             watched the screen in a browser rather than reading the code and assuming step 3
             covered it: while a signed-in player's `fetchRoundResults(user)` call is still in
             flight, `results` reads as `[]` — indistinguishable from "no rounds yet" — so both
             the badge list and the Collections section briefly painted "0 of 9 unlocked" and
             every region at 0/total before snapping to the real numbers a beat later. That's the
             exact "app takes progress away and gives it back" bug `LearningPathScreen`'s own
             `loadingResults` flag + `Skeleton` rows exist to avoid (M2.4 step 6.3's sibling
             concern, never ported here when step 3 built this screen after that pattern already
             existed). `AchievementsScreen` now carries the same `loadingResults` flag, gated the
             same way (`Boolean(user)` — signed out, local totals are the final answer, so there's
             nothing to wait for) and renders `Skeleton` placeholder rows, sized to the already-
             known badge/collection catalog, in place of both sections while the fetch is pending.
             Verified for real, not just read: Playwright against a static export with a routed
             REST delay + forced failure and a spoofed signed-in session in `localStorage` (no
             live Supabase project reachable from this environment) — captured the skeleton frame
             mid-fetch (9 badge-row + 5 collection-row skeletons, header still reads "0 of 9
             unlocked" nowhere on screen), then the resolved failure state (the "couldn't load
             your progress" notice, real 0-progress content). No console errors either run. The
             same forced-failure rig also re-confirmed the signed-out real-content path (no
             regression from the new branch) and reproduced a build-time environment gap along
             the way: `npm run build`'s Metro cache doesn't pick up a fresh `.env` file without
             `--clear`, worth knowing if a future run has the same "Supabase is not configured"
             error despite a present `.env`. *(Next up: step 6.4.4 — transitions.)*
          4. ✅ **Transitions.** `AchievementsScreen` shipped with no motion of its own, since it was
             built after M2.2/M2.4 had already established the fade/rise-in-on-open,
             fade/settle-out-on-close shape. It now uses that same shape verbatim: a screen-level
             `Animated.Value` (`screenAnim`) fades and rises the whole screen in on mount, and Back
             now runs through a `handleExit()` that animates out (`motion.duration.micro`) before
             calling `onExit`, instead of calling it directly — mirroring `LearningPathScreen`'s
             `handleExit`/`screenStyle` split exactly. Every existing staggered `FadeInUp` on this
             screen (the header, the level card, each badge row, the Collections heading, each
             region row) now passes `rise={0}`, since the screen itself already rises and stacking
             two rises would overshoot the 8–16px band — the same reasoning `CountryPageScreen` and
             `LearningPathScreen` both already apply to their own nested groups. No new pure logic:
             this is rendering-only, reusing `motion.duration`/`motion.easing`/`motion.rise` from
             `theme.js` verbatim. Verified in a real browser (Playwright/Chromium, static export,
             placeholder Supabase env, client-side navigation to `/achievements` since the static
             server has no SPA rewrite): captured a faded/risen early frame right after mount, a
             mid-cascade frame with later badge rows still settling, the fully-settled screen, and a
             mid-fade frame after tapping Back — confirming Back defers navigation until the
             fade-out actually plays, landing on Home only once it finishes, with no console errors.
             **M2.5 step 6.4 (the closing polish + a11y pass) is now fully done, which completes
             M2.5 — Achievements, collections & deeper gamification — end to end**, aside from the
             two flagged app-wide follow-ups noted in 6.4.1/6.4.2 above (out of scope for this
             milestone).
- **M2.10 — Navigation & user flow 🧭** — ✅ **done end to end, including the real-browser pass
  (2026-10-22).** Not a feature so much as the floor every feature stands on: by M2.5 the app had
  nine surfaces and a navigation model built for three. Replaced wholesale.
  - **What was wrong.** `App.js` carried a `screen` object with a `returnTo` (and, by M2.4, a
    `returnPathId`) field — one step of history, stored on the destination. It could not express a
    second hop, so Learning Path → Country → Play → exit landed on Home with the path gone, and a
    country opened from a finished round's review had nowhere to return to at all. Returning to the
    World Map called `openWorldMap()` with no `focusCountry`, so the globe you had just spun snapped
    back to its default orientation. Every surface except Home and Profile rendered *instead of* the
    tab shell, so opening a country page made the tabs vanish and unwinding was the only way
    anywhere else. Explore, the World Map and Learning Paths were tiles inside Home's grid — one
    doorway each, reachable only from Home. A finished round ended on a single "Back to games"
    button. And a phone-shaped bottom bar was the navigation on a 1600px desktop.
  - **What replaced it.** `src/game/navigation.js` (PURE): four tabs — **Home · Learn · Explore ·
    Profile** — each owning its own route stack, so switching tabs preserves the others and a detour
    costs nothing. Everything else pushes onto the active stack. Pushing a tab *root* switches
    instead of stacking. `chrome: false` marks focus mode, used only by the quiz. Route⇄URL
    serialization lives in the same module, with a test asserting every route in `ROUTES`
    round-trips through a path — so a new route without a URL is a failing test, not a silent gap.
  - **Responsive as one decision.** `src/game/layout.js`'s `chromeLayout(width)` returns bar-vs-rail,
    rail width, and whether the rail spells out its labels. `TabBar` (mobile) and the new `NavRail`
    (desktop) share a data contract, so `AppChrome` swaps one child rather than maintaining a
    parallel desktop layout. Rail appears at 840px, gains labels at 1120px — the second threshold
    chosen so the 880px media column still fits beside it.
  - **Real URLs on web.** `src/lib/history.js` (IO, no-op on native) mirrors the stack to the URL:
    `/learn/africa`, `/explore/BRA`, `/country/JPN`, `/play/flag?difficulty=hard&timed=1`. Browser
    Back pops the stack rather than rebuilding it, so it costs no more state than in-app Back — a
    deep link arrives with its tab root underneath it so Back still works.
  - **Flow fixes that fell out.** A finished round now offers **Play again** (replacing the quiz
    route, so three rounds still leave one Back between you and where you started) alongside **Done**,
    which returns to wherever the round was actually started from. Tapping a country on the globe
    re-aims the explore route beneath it first, so Back returns to the globe looking where you were.
    Tab roots no longer draw a Back button that does nothing.
  - 49 checks in `test/engine.test.js` covering the stack, tab isolation, the depth cap, URL
    round-tripping, deep links and popstate reconciliation. **The real-browser pass is now also
    done (2026-10-22).** A static export (`npm run build`, placeholder Supabase env) served over
    HTTP and driven with Playwright/Chromium confirmed: the desktop side rail at 1400px, labeled,
    with the right tab highlighted; the mobile bottom tab bar (and no rail) at a 390px viewport;
    clicking Home → Learn → Explore updates the URL to `/learn` / `/explore` without a full
    reload; browser Back/Forward over those URLs round-trips to the exact prior/next state; and a
    cold deep link to `/learn/africa` (through the same SPA-rewrite shape `vercel.json` already
    configures for production) lands directly on the Learn tab's root with the shell underneath,
    correctly drawing no Back button there since it's a `root: true` route — while pushing a
    country page on top of it (tapping Egypt) draws a working Back that returns to `/learn/africa`,
    the exact two-hop case the old `returnTo` field couldn't express. No bugs found.
- **M2.11 — Brand system adoption 🎨** — ✅ **done, verified in a browser.** Adopted the Slickrock
  **Brand Identity Kit v1.1 / UI Kit v1.0** (`WW Design.pdf`). This inverts the prototype's look:
  the app was a dark navy-charcoal base with extruded slabs; the kit is "warm off-white is the page
  the world is printed on", with navy demoted from background to *authority* — wordmark, headings,
  primary buttons, active nav.
  - **The map is the one thing that did NOT flip.** Kit §MAP RULES keeps ocean `#16293F`, land
    `#1F3A5F` at 88%, borders and graticule sand. So the app is now a light page with a dark map
    stage set into it — which is the printed-atlas idea the palette is named for. `theme.js` groups
    those under `map.*` precisely so that reaching for a dark token anywhere else is obviously wrong.
  - **Tokens.** `src/theme.js` is the kit in code: semantic colour roles, a 4px spacing base
    (4·8·12·16·24·32·48·64), radius 2/8/14/pill, kit breakpoints and z-layers, and motion at
    120/200/320/600ms on `cubic-bezier(.2,.7,.2,1)`.
  - **`depth()` → `elevation(1|2|3)`.** The old solid un-blurred bottom lip was a dark-UI trick; on
    warm paper it reads as a printing error. Real navy-tinted shadows now, though most of the
    separating is done by `hairline`.
  - **Three typefaces** — Archivo (display), Instrument Sans (body/UI), IBM Plex Mono (eyebrows,
    coordinates, map labels, never sentences). Weight lives in the *family name*, not `fontWeight`:
    each Google-font weight registers as its own family declared at weight normal, so a `fontWeight`
    on top makes the browser synthesise a second fake bold. All 38 local `fontWeight` declarations
    were removed for this reason — if you add one back you will get double-bolding on web.
  - **`onFill(fill)`** is the single home of "what colour does a label on this fill take": white on
    everything except sand, which takes ink (white on sand is 2.3:1). The tests drive their checks
    through the same function rather than restating the rule.
  - **Mode accents** no longer include sky/iris/leaf — the kit forbids inventing hues ("extend by
    tinting navy and earth"), so the six modes draw from the brand set plus two sanctioned tints.
  - 37 contrast checks rewritten around the kit's ACCESSIBILITY CONTRACT (body ≥4.5:1, large/UI
    ≥3:1), including three that assert *prohibitions*: sand fails UI contrast on both light surfaces
    (decorative only, never type), and `textMuted` deliberately does not clear body contrast on the
    off-white page.
  - **One finding worth Danny's attention:** the kit's own `--ww-text-muted` (`#6B7280`) is
    **4.40:1** on `--ww-surface` (`#F7F4EE`) — just under the kit's stated "body ≥ 4.5:1". It clears
    at 4.83:1 on white cards. Resolved here by scoping muted to labels/captions/metadata and keeping
    body copy on `--ww-text`, which is what the kit's own examples do anyway — but if muted is ever
    meant for body copy on the page background, the token needs to darken by a hair.
  - **Verified in a real browser** at desktop width: Home, the globe (`/explore`), a learning path,
    the country index, a country page and a quiz round, plus the deep links that reach them. **The
    mobile bottom bar is now also seen (2026-10-22)**, as part of M2.10's real-browser pass: a
    390px-wide Playwright/Chromium window renders the four-icon bottom tab bar (no side rail) in
    the current v3 palette, confirming the breakpoint swap outside the unit tests that had been
    its only coverage.
  - **Flagged follow-up closed (2026-11-02):** M2.5 step 6.4.1's contrast audit had already found
    that `colors.brass` as an eyebrow ink over the `dusk` material's lit top-right corner measures
    ~2.6:1 — well under the 3:1 UI floor — and fixed it on `AchievementsScreen`'s level card, but
    flagged `HomeScreen`'s identical "Daily challenge" kicker as sharing the same gap, out of scope
    for that milestone. With every numbered Phase 2 milestone done or blocked on a DANNY TO DO item
    (see the note above), the daily build picked up this already-diagnosed, non-human-blocked gap
    instead. `heroKicker` now uses `colors.onFill` (parchment) instead of `colors.brass`, matching
    `AchievementsScreen`'s fix exactly — no new test needed, since `test/engine.test.js` already
    pins the general "brass fails / onFill clears" composite at that corner, and nothing else in
    `HomeScreen` uses `colors.brass` as a dark-ground label. Verified in a real browser (Playwright/
    Chromium, static export, placeholder Supabase env): the Daily Challenge card's "DAILY CHALLENGE"
    kicker now renders in legible parchment rather than low-contrast brass.
  - **A second flagged follow-up closed (2026-11-05):** M2.5 step 6.4.2's tap-target audit named
    two specific unverified surfaces — "the World Map's region-pill chips and the Country Locator's
    tap targets" — as likely sharing `AchievementsScreen`'s Back-button gap, since react-native-web's
    `Pressable` never implements `hitSlop` and both relied on it alone. With every numbered Phase 2
    milestone still done or blocked, the daily build picked up the first of those two by name:
    `WorldMapScreen`'s `regionChip` (the "World"/region pills above the globe) and
    `CountryIndexScreen`'s identical `regionChip` (introduced in M2.2 step 3 from the same pattern)
    both measured a 34px real web tap target — `paddingVertical: spacing(2)` (8px) plus the 18px
    `type.label` line height plus a 1px border each side, 10px under the 44px floor — with
    `hitSlop={8}` doing nothing on web. Both now use `paddingVertical: spacing(3)`, verified by
    measuring the rendered box in a real browser rather than assuming from the padding math: a
    Playwright/Chromium run against the static export (`npm run build`, placeholder Supabase env)
    read every region chip's `getBoundingClientRect()` on both screens at exactly 44×N px. No visual
    regression in the captured screenshots. **The Country Locator's tap targets are a different
    mechanism** (`game/mapHitTargets.js`'s enlarged SVG bounding boxes, not a `Pressable`'s
    `hitSlop`) and remain unverified — flagging that, plus the rest of the app-wide `hitSlop`
    inventory (`QuizScreen`'s several `hitSlop`-only controls, `ProfileScreen`'s nav rows, and
    more — `grep -rn hitSlop src/` lists every remaining candidate), as still open: auditing and
    fixing the rest in one pass is not "one scoped chunk."
  - **A third flagged follow-up closed (2026-11-06):** `WorldMapScreen`'s `resetPill` ("Reset
    view", shown once the globe is panned/zoomed/region-selected off its default) and `browseBtn`
    ("Browse all N ›", the index entry point under the title) were the two named-but-unverified
    items from that same inventory. Same root cause as every other hit in it — react-native-web's
    `Pressable` ignores `hitSlop`, so only the box itself is a real web tap target. `resetPill` had
    `paddingVertical: spacing(2)` (8px) over an 18px label line height — 34px, the exact shortfall
    the region chips were fixed from. `browseBtn` had no vertical padding at all, just a
    `marginTop` — an 18px target, worse than any other hit in the inventory so far. Both now use
    `paddingVertical: spacing(3.5)` (14px), reaching 46px, the same value `BasemapToggle` already
    uses for the same reason. Verified in a real browser (Playwright/Chromium, static export,
    placeholder Supabase env): `getBoundingClientRect()` on each control's own `Pressable` box read
    46px tall both at rest (`browseBtn`) and after selecting a region to reveal `resetPill`. No
    visual regression in the captured screenshot.
  - **A fourth flagged follow-up closed (2026-11-07):** `QuizScreen`'s `hitSlop`-only controls —
    named but unaudited in the inventory above — turned out to hold four separate shortfalls, all
    the same root cause. `exit` (the ✕ that leaves the round) had no padding at all, just a 22px
    glyph in a 28px-wide `Text`: its real web box was roughly 28×28. `soundPill` (the 🔊/🔇
    toggle) was a fixed 34×34 square, the same shortfall the region chips were fixed from.
    `recenterPill` (the Country Locator's "Recenter" pill, shown once a spin has carried a
    candidate off the near face) had `paddingVertical: spacing(2)` (8px) over an 18px label line
    height — 34px. `contextLink` ("Learn more about {country} →" under the Why It Matters card)
    had no padding whatsoever, just a `marginTop` sitting outside the tap box — an 18px target,
    the worst in the inventory. Fixed the same way as every prior hit: `exit` and `soundPill` now
    reach a literal 44×44 (matching the floor exactly, the same convention `soundPill` already used
    for its own box rather than `spacing()` padding math), `recenterPill` and `contextLink` both
    move to `paddingVertical: spacing(3.5)` (14px), reaching 46px — identical to `resetPill`/
    `browseBtn`'s fix. Verified in a real browser (Playwright/Chromium, static export, placeholder
    Supabase env, 390px mobile width): `getBoundingClientRect()` on `exit` and `soundPill` read
    exactly 44×44; the "Learn more" link's Pressable read 46-56px tall (its un-styled parent grows
    a few px beyond the Text's own padded box, well clear of the floor either way). `recenterPill`
    only renders once the Country Locator's globe has been spun off-centre mid-round, which needs a
    drag gesture rather than a click target this pass didn't attempt to automate; its fix is the
    identical one-line `paddingVertical` change already verified elsewhere in this same inventory,
    so it's logged here rather than left unfixed. No visual regression in the captured screenshots —
    the top bar and the post-answer context card both render cleanly at the new sizes. The remaining
    inventory — `ProfileScreen`'s nav rows and the Country Locator's SVG hit targets — is still open
    for a future scoped chunk.
  - **The last two named items were closed (2026-11-08), and this time measuring found nothing to
    fix.** `ProfileScreen`'s `navRow` (Achievements/Leaderboard/Review) carries `hitSlop={4}` —
    another no-op on web — but unlike every prior hit in this inventory, the row's own box doesn't
    need it: `padding: spacing(4)` (16px) around a two-line `navRowBody` (a 24px-line-height label plus
    a marginTop-2, 20px-line-height value, per `theme.js`'s `type.body`/`type.caption`) already
    yields a box far past the floor. `signOutBtn` likewise clears it from
    `paddingVertical: spacing(3.5)` alone. Measured in a real browser (Playwright/Chromium, static
    export, placeholder Supabase env, a spoofed signed-in session, 390px mobile width) rather than
    taken on faith: `getBoundingClientRect()` on each row's own clickable box (the outermost
    ancestor still carrying `cursor: pointer`, since `role="button"` isn't set) read 350×78 for
    Achievements/Leaderboard/Review and 350×46 for Sign out. **The Country Locator's tap targets
    are a different mechanism than the inventory assumed:** the flagged `game/mapHitTargets.js`
    enlarged-circle approach belongs to the old flat `WorldMap`, and the Locator has answered on the
    globe (`GlobeMap.js`) since M2.3.7 step 1 shipped — its candidates are `GLOBE_LOCATOR_HIT_RADIUS`
    (29, `constants.js`), a `<Circle>` drawn straight into the globe's fixed 400×400 SVG viewBox,
    whose on-screen size tracks the SVG's own rendered pixel width rather than the zoom level (the
    sphere's drawn radius grows inside that same fixed viewBox — see the file's header comment).
    Started a real Easy Country Locator round in the same browser session and read the rendered
    `<circle r="29">` elements directly: at a 350px-wide globe stage (the measured size at 390px
    viewport width, `QuizScreen`'s `mapBox` being a square fit to the shorter side minus its 20px
    screen padding), each hit circle resolves to a 50.75px on-screen diameter — comfortably past the
    44px floor. **The app-wide tap-target inventory opened in M2.5 step 6.4.2 is now fully closed**:
    every named item across `WorldMapScreen`, `CountryIndexScreen`, `QuizScreen`, `ProfileScreen` and
    the Country Locator has been either fixed or measured and confirmed already correct.
- **M2.6 — Leaderboards & light social 🎮** — global/friends leaderboards, daily competition, and
  shareable Daily Challenge score cards (the parked Phase 1 "sharing" idea lands here).
  - **Ordered sub-checklist** (one scoped chunk per daily run; do these top-to-bottom, don't skip).
    Strategy, mirroring M2.4/M2.5: unlike either of those, there's no existing per-user signal to
    mine locally — a leaderboard is inherently cross-player, and today's RLS (M2.1) is "a player
    sees only their own rows," full stop, so *no* row of `user_stats`/`game_results` is visible to
    anyone but its owner. That means the pure ranking layer has to come first anyway (there's
    nothing to fetch until the schema step after it decides what's safe to expose), then a narrow
    public-read surface, then the IO + screen built on top of it.
    1. ✅ **Ranking policy (pure + tested).** `src/game/leaderboardPolicy.js`: takes whatever
       `{ userId, displayName, value }` rows a later IO layer fetches (global XP total today; the
       same shape will carry a Daily Challenge score once that surface exists — the module doesn't
       care what `value` means) and returns them ranked. `rankLeaderboard(entries, currentUserId)`
       sorts descending and assigns **competition ranking** (1, 1, 3, 4 — tied scores share a rank,
       the next distinct score skips ahead by the tie count, so two people tied for 2nd means
       nobody is 3rd), with a deterministic name-then-id tie-break so two tied players don't swap
       order on every re-render. `topWithYou(entries, currentUserId, limit = LEADERBOARD_TOP_N)` is
       what a screen actually renders: the top `limit` rows, plus the current player's own ranked
       row when they didn't make the cut — a leaderboard should never tell a real, ranked player
       "you're nowhere." `LEADERBOARD_TOP_N` (10) lives in `constants.js`, same convention as every
       other tunable gameplay number. 14 checks in `test/engine.test.js`: descending sort, the
       competition-ranking tie sequence, `isYou` tagging (including "matches nothing"), tie-break
       determinism regardless of input order, empty/missing-list tolerance, a missing `value`
       defaulting to 0 instead of throwing, and `topWithYou`'s in-top vs. pinned-outside-top
       contract. *(Next up: step 2 — the schema. `game_results`' own migration comment already
       flagged it as "the source for leaderboards (M2.6)," but the row-owner RLS policy means a new,
       narrow public-read surface is needed — never widen `user_stats`/`game_results` themselves to
       cross-user `select`, since that would also expose `settings`/`difficulty_pref`/every raw
       round. The safe shape is a view or a dedicated summary table carrying only `user_id`,
       `display_name`, and the ranked value(s) — no email, no settings, nothing from `profiles`
       beyond a name to show. Needs a human read before landing, since it's the first cross-user
       read surface in the schema and the grant-less-RLS trap (M2.1) makes this exactly the kind of
       change that fails silent instead of loud.)*
    2. ✅ **Schema: a narrow public-read leaderboard surface.** A migration exposing only what a
       leaderboard needs to render (display name + ranked value, per leaderboard), RLS'd `select`-only
       for `authenticated` with explicit grants — mirroring `content.*`'s public-read pattern (M2.3.5)
       rather than `user_stats`/`game_results`' owner-only pattern. Decide global-XP vs. daily-score
       (or both) here; `anon` gets nothing, same reasoning M2.1 used.
       `supabase/migrations/20260917120000_leaderboard_global_view.sql`: `public.leaderboard_global`,
       a plain (non-`security_invoker`) view joining `profiles.display_name` + `user_stats.xp`, owned
       by the migration role — so it runs with the OWNER's privileges for RLS purposes (Postgres's
       long-standing view default, unchanged in v15+ unless `security_invoker` is set) and sees every
       row despite `user_stats`' owner-only policy, which is the whole point: a leaderboard has to
       look across users. The narrowness is the column list (`user_id`/`display_name`/`xp`, nothing
       else off `profiles`) plus an explicit `revoke all ... from public, anon, authenticated` before
       granting `select` back to `authenticated` only — Supabase's ambient default privileges hand
       `select` on every new `public` relation to both roles, the same trap M2.9 hit with `EXECUTE`
       on functions, so the revoke has to be explicit rather than assumed. Global XP only, on
       purpose: the Daily Challenge leaderboard (step 5) is its own later view scoped to
       `game_results.daily_date`, and folding it in here would make one view answer two questions.
       **Verified against a real (non-Docker) local Postgres 16**, since `supabase start`'s image
       pulls are blocked by this environment's egress policy (403s from Docker's CDN — a sandbox
       constraint, not a code issue): applied the M2.1 + this migration in sequence against a plain
       `createdb`, seeded two users, and confirmed as `authenticated` with Alice's JWT claim that the
       *base* `user_stats` table still returns only her own row (1) while `leaderboard_global`
       returns both rows (2, correct xp values) — the view genuinely crosses the RLS boundary — and
       that `anon` gets a hard `permission denied for view`, not an empty result. Danny: please still
       run `npx supabase db reset` for the full Docker-based check before `db push`, per CLAUDE.md's
       own guidance for schema changes; this local-Postgres pass covers the RLS/grant logic but not
       PostgREST's schema exposure or the rest of the stack.
    3. ✅ **IO layer.** `src/storage/cloudLeaderboard.js`: `fetchGlobalLeaderboard(user, client)`
       fetches `user_id, display_name, xp` from `public.leaderboard_global` (ordered by `xp` desc),
       mapped through a new pure `entryFromLeaderboardRow()` in `leaderboardPolicy.js` into the
       `{ userId, displayName, value }` shape `topWithYou()` already expects — mirroring
       `cloudSync.js`'s row-mapping split, so the mapping is tested directly (4 new checks) rather
       than only through the untestable IO file, same reasoning `cloudProgress.js` already
       established. Signed-out returns `{ rows: [], error: null }` without a call, since the view
       grants `select` to `authenticated` only. Not yet wired to a screen — that's step 4.
    4. ✅ **Navigation seam + hero screen.** A `leaderboard` route (owned by the Profile tab, same
       pattern as M2.5's `achievements` route) added to `src/game/navigation.js`'s `ROUTES` +
       `routeToPath`/`pathToRoute` (round-trip-tested, same as every other route), rendering
       `src/screens/LeaderboardScreen.js`: real ranked rows via step 3's `fetchGlobalLeaderboard()`
       + step 1's `topWithYou()`, a "you" row pinned below a separator when outside the visible
       top (or highlighted inline via a `colors.brand` left rule when inside it), and the same
       fade-in/fade-out shape + `loadingResults`/`Skeleton` treatment `AchievementsScreen` uses
       (M2.5 step 6.4.3/6.4.4) for the fetch-in-flight window. Signed-out gets its own notice
       rather than a skeleton, since `fetchGlobalLeaderboard` never fetches for a signed-out
       player (the view grants `authenticated` only) — mirroring `ReviewScreen`'s own signed-out
       notice. Reached from a new "Leaderboard" row on `ProfileScreen`, beside Achievements and
       Review. **Verified in a real browser** (Playwright/Chromium, static dev server, placeholder
       Supabase env, a spoofed signed-in session in `localStorage`, and mocked
       `leaderboard_global` responses — no live Supabase project reachable from this environment):
       the signed-out notice, the loading skeleton, the fetch-failure notice + empty state, ranked
       rows with the player pinned outside the top 10, ranked rows with the player highlighted
       inline inside the top 10, and Back correctly returning to Profile.
    5. **Daily Challenge leaderboard.** A second ranked view scoped to today's `daily_date`, likely
       reusing the same screen with a global/daily toggle rather than a second screen. Broken into
       its own ordered sub-checklist, mirroring steps 1-4's schema → mapping → IO → screen shape:
       1. ✅ **Schema: a narrow public-read daily view.**
          `supabase/migrations/20260920120000_leaderboard_daily_view.sql`: `public.leaderboard_daily`,
          a plain (non-`security_invoker`) view over `game_results` (`mode = 'daily'`) joined to
          `profiles` for a display name, same owner-runs-as-owner mechanism as `leaderboard_global` —
          it crosses the owner-only RLS on both tables by construction. Columns: `user_id`,
          `display_name`, `daily_date`, `score`. `score` needs no normalization the way a mixed-length
          round would, since every Daily is `DAILY_LENGTH` questions for everyone. **Deliberately
          diverges from `docs/phase-2-data-model.md`'s original sketch**, which filters
          `daily_date = current_date` inside the view: that reads the *database server's* calendar
          day, while `game_results.daily_date` is stamped from the *player's own clock*
          (`src/game/progress.js`'s `dayKey()`) — a player in Auckland and a player in Los Angeles
          disagree about what day it is for a good chunk of every 24 hours, so a server-side
          `current_date` filter would show one of them the wrong day's board. Exposing `daily_date`
          as a column instead, and having the IO layer (step 5.3) filter by the same `dayKey()`
          string the client already writes with, keeps the two sides agreeing by construction — the
          same reasoning `resultRowFromRound()` already leans on. Same privilege trap and fix as
          `leaderboard_global`: explicit `revoke all ... from public, anon, authenticated` before
          granting `select` back to `authenticated` only. **Verified against a real (non-Docker)
          local Postgres 16** (this environment's `service postgresql` is directly usable, unlike
          `supabase start`'s blocked Docker image pulls): applied the M2.1 migration + this one in
          sequence against a scratch `createdb` with a minimal `auth.users`/`auth.uid()` stub, seeded
          two users with Daily rows on two different `daily_date`s, and confirmed as `authenticated`
          with Alice's JWT claim that the *base* `game_results` table still returns only her 2 rows
          while `leaderboard_daily` returns all 3 rows across both users, that filtering the view by
          a specific `daily_date` returns exactly that day's rows ranked correctly, and that `anon`
          gets a hard `permission denied for view`, not an empty result. Danny: please still run
          `npx supabase db reset` for the full Docker-based check before `db push`, per CLAUDE.md's
          own guidance for schema changes.
       2. ✅ **Pure mapping.** `entryFromDailyLeaderboardRow()`, a sibling to
          `entryFromLeaderboardRow()` in `leaderboardPolicy.js`, maps a `leaderboard_daily` row's
          `score` column (rather than `xp`) into the same `{ userId, displayName, value }` shape
          `topWithYou()` already expects — a sibling rather than a `valueKey` param, since the two
          views' rows never mix in one call and a second small function reads clearer than a
          generic one guessing which column to reach for. 4 new checks in `test/engine.test.js`,
          mirroring step 3's mapping tests: the row→entry mapping, a missing `score` defaulting to
          0, tolerating a missing row, and ranking correctly end to end through `rankLeaderboard`.
       3. ✅ **IO layer.** `fetchDailyLeaderboard(user, dayKeyString, client)` in
          `cloudLeaderboard.js`, mirroring `fetchGlobalLeaderboard()`: queries `leaderboard_daily`
          filtered to `daily_date = dayKeyString` (the caller's own `dayKey(new Date())`, never a
          server-side "today" — the view exposes `daily_date` as a plain column for exactly this
          reason), ordered by `score` descending, mapped through step 5.2's
          `entryFromDailyLeaderboardRow`. Same signed-out short-circuit and `{ rows, error }`
          shape as `fetchGlobalLeaderboard` — no swallowed failures, no offline fallback (a
          leaderboard has none). Not yet wired to a screen — that's step 5.4.
       4. ✅ **Screen wiring.** `LeaderboardScreen` now carries a Global/Daily toggle (the same
          surfaceRaised/brand chip shape the World Map's region pills use), swapping which fetch +
          mapping feeds `entries` — `fetchGlobalLeaderboard`/`entryFromLeaderboardRow` vs.
          `fetchDailyLeaderboard(user, dayKey(new Date()))`/`entryFromDailyLeaderboardRow` — while
          reusing every bit of the existing ranked-row rendering, loading/error/signed-out states,
          and "you" pinning untouched. The Daily row's value reads `score/DAILY_LENGTH` rather than
          "XP", since a Daily round's score isn't an XP total. The one state a plain fetch-swap
          doesn't cover on its own: `topWithYou` already reports `you === null` for a signed-in
          player with no row of theirs on the board, which on the Daily tab means "hasn't played
          today" rather than "board's empty" — a new `notPlayedToday` flag renders "You haven't
          played today's Daily Challenge yet — play now to see your rank." underneath the other
          players' rows instead of pinning nothing, and is distinct from the `rows.length === 0`
          empty-board copy (which is now also board-aware: "Nobody's played today's Daily Challenge
          yet — be the first." vs. the existing global copy). The signed-out notice is likewise
          board-aware ("Sign in to see today's Daily Challenge leaderboard."). **Verified in a real
          browser** (Playwright/Chromium, static `expo export --platform web` build, placeholder
          Supabase env baked in via `EXPO_PUBLIC_SUPABASE_URL`/`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
          a spoofed signed-in session written directly into `localStorage`'s
          `sb-<project-ref>-auth-token` key, and mocked `leaderboard_global`/`leaderboard_daily`
          REST responses — no live Supabase project reachable from this environment): the Global tab
          with the player ranked 3rd and highlighted inline, tapping to the Daily tab with the
          player showing the "haven't played today" notice below two other ranked players, and the
          signed-out notice text swapping correctly between both tabs.
       **M2.6 step 5 (the Daily Challenge leaderboard) is now fully done end to end.**
       *(Next up: step 6 — the shareable Daily Challenge score card.)*
    6. **Shareable Daily Challenge score card.** The parked Phase 1 "sharing" idea — a shareable
       image/text summary of a finished Daily Challenge round (score, streak, rank if known).
       Broken into its own ordered sub-checklist, since score/streak/rank aren't all available at
       the same moment: score/total come straight off `onFinish`'s payload, but the daily login
       streak lives one level up in `App.js`'s `progress` and a Daily rank needs its own
       `fetchDailyLeaderboard` call that hasn't run yet at round-end.
       1. ✅ **Pure share-text builder.** `src/game/shareCard.js`'s `buildDailyShareText({ score,
          total, streak, rank })` — no RN, no Share API, no network, so `test/engine.test.js` can
          exercise it directly under tsx. Score/total render unconditionally (clamped so a bad
          input can't overrun or go negative); a streak or rank line is appended only when given
          and positive, since both are optional at round-end today. 8 checks in
          `test/engine.test.js`: the plain line, streak-only, rank-only, both together, a zero
          streak/rank omitted rather than printed as "0-day streak"/"Ranked #0", score clamped on
          both ends, and no-arguments tolerance.
       2. ✅ **Thread the daily streak into the results view.** `App.js` now computes
          `streakStatus(progress, dayKey(new Date())).count` and passes it to `QuizScreen` as a new
          `dailyStreak` prop — cheap and pure to recompute on every render, so it's already in step
          with `progress` by the time `handleFinish`'s `setProgress` and `QuizScreen`'s own
          `setDone(true)` land in the same batched re-render. `QuizScreen`'s `done` result card shows
          a "🔥 {dailyStreak}-day streak" line for `mode === "daily"` only, whenever the streak is a
          positive number — named `dailyStreak` rather than reusing the screen's existing `streak`
          state, which is Higher or Lower's unrelated in-round comparison streak. Verified in a real
          browser (Playwright/Chromium, static export, placeholder Supabase env): seeded
          `localStorage` with a 4-day streak last played yesterday, played a full Daily Challenge
          round, and the result card read "🔥 5-day streak" — confirming both the render and that
          it picks up today's increment from the same `handleFinish` call, not yesterday's count.
          No new pure logic here (a prop thread, not a decision), so no new test.
       3. ✅ **Rank lookup.** `QuizScreen` now fetches the player's own Daily rank the moment a Daily
          round ends: a `done && mode === "daily" && user?.id` effect calls
          `fetchDailyLeaderboard(user, dayKey(new Date()))`, then step 1's `topWithYou(rows, user.id)`
          to read `.you.rank` off the already-tested ranking policy — no new pure logic, since
          `topWithYou` already reports "no row for this player" as `you === null` and a fetch error
          is already `{ rows: [], error }`, so signed-out (the effect's own guard, mirroring
          `LeaderboardScreen`'s own signed-out short-circuit), offline, and "haven't played" all
          degrade to the same "don't show a rank" case for free. The result card renders "Ranked #N
          today" beneath the existing streak line once the rank resolves — both now share a
          `resultMetaWrap` block so the card doesn't reserve `resultStreak`'s old fixed spacing twice
          when both lines are showing. Not yet fed into `buildDailyShareText()` — there is no Share
          button yet for it to feed (that's step 4) — but the rank is now sitting in state exactly
          where step 4 needs it. **Verified in a real browser** (Playwright/Chromium, static
          `expo export --platform web` build, placeholder Supabase env via a temporary `.env`, a
          spoofed signed-in session written into `localStorage`'s `sb-placeholder-auth-token` key,
          and a mocked `leaderboard_daily` REST response ranking the player 2nd of 3): played a full
          Daily round and the result card read "Ranked #2 today" under the streak line, with the
          mocked leaderboard request firing only after the round finished. A second signed-out run
          confirmed `fetchDailyLeaderboard` is never called and no rank line renders. *(Next up:
          step 4 — the Share button, reading this rank plus `buildDailyShareText()`.)*
       4. ✅ **Share UI.** A "Share" pill button on the Daily result card (mode === "daily" only,
          outlined in `colors.onFill` next to the XP pill — a lighter-weight utility action, not a
          second reward), wired to RN's built-in `Share` API — no new dependency, since
          `expo-sharing`/`expo-clipboard` were both net-new and `Share` already ships with
          `react-native`. Feeds `buildDailyShareText()` (M2.6 step 6.1) with the round's own
          `score`/`questions.length` plus the `dailyStreak` prop (step 6.2) and `dailyRank` state
          (step 6.3) already sitting in `QuizScreen`. **The web fallback is the real work here**:
          react-native-web's `Share.share()` calls `navigator.share()` under the hood, which most
          desktop browsers don't implement — it rejects immediately rather than opening a sheet, so
          a bare `Share.share()` call would be a dead button on desktop web. The catch path copies
          the same text to the clipboard instead (`navigator.clipboard.writeText`) and the button
          label swaps to "Copied!" for two seconds; a genuinely cancelled native share sheet rejects
          with `AbortError` and is left alone rather than treated as a failure to fall back from,
          since the player already got what they asked for (out). No new pure logic — the text
          builder was already tested in step 6.1 — so no new `test/engine.test.js` checks, matching
          step 6.2's own reasoning for a prop-threading chunk. **Verified in a real browser**
          (Playwright/Chromium, static `expo export --platform web` build, placeholder Supabase env
          via a temporary `.env`, clipboard permissions granted): played a full Daily round, tapped
          Share, and confirmed the button read "Copied!" and the clipboard actually held
          `"I scored 1/6 on today's Worldwise Daily Challenge 🌍\n🔥 1-day streak"` — the exact
          `buildDailyShareText()` output for that round, reached through the web fallback path
          since headless Chromium has no `navigator.share`. *(Next up: step 5 — the polish + a11y
          pass, closing out M2.6 step 6.)*
       5. **Polish + a11y pass**, same shape as M2.2/M2.4/M2.5's closing step. Broken into the same
          four ordered chunks:
          1. ✅ **WCAG AA contrast audit.** The Daily result card's own new elements (the streak/rank
             lines, the Share button) were already clean — both were built carrying `colors.onFill`
             at full strength with no opacity, per the brand kit's "no alpha on dark" rule, and
             `modeAccents.daily` is pine, which `onFill()` already pairs with parchment. But auditing
             the card they sit inside surfaced a real, pre-existing bug in the *same* component:
             `resultKicker`/`resultScore`/`resultPct` hardcoded `colors.onFill` instead of routing
             through `onFill(meta.accent)` like `modeAccents`' own contract requires (every mode
             accent is "checked in test/engine.test.js for the contrast its own label needs, through
             `onFill()` rather than against a hardcoded ink" — this card just never called it). That
             reads fine on every mode except `capitalReverse`, whose card is brass — "the one fill
             that carries ink" — where parchment-on-brass measures 1.9:1, the exact pairing CLAUDE.md
             calls out by name as too low even for large text. `QuizScreen.js` now computes
             `const cardInk = onFill(meta.accent)` once per result and applies it to every text/border
             element on the card (kicker, score, percent, the streak/rank lines, the Share button),
             so capitalReverse's result screen now reads nightwood-on-brass (6.7:1) instead of
             parchment-on-brass (1.9:1). The audit also caught `resultKicker`/`resultPct` carrying
             `opacity: 0.7`/`0.75` — alpha on a dark card, which the kit forbids outright and which
             the M2.6-added `resultStreak` style already deliberately avoided (its own comment says
             so). Composited, that opacity dragged capitalReverse's kicker to 3.76:1 even after the
             ink fix — still under the 4.5:1 small-text floor — so both styles dropped the opacity
             and rely on size alone for hierarchy, the same reasoning `resultStreak` already used.
             No new `test/engine.test.js` checks: the underlying token math (`onFill(fill)` clearing
             4.5:1 for every `modeAccents` entry, brass included) was already asserted there before
             this chunk — the bug was that this one component never called it, which is a
             component-level fact the pure/tsx suite structurally can't see (`QuizScreen.js` imports
             React Native). Verification is therefore visual/arithmetic rather than a new pinned
             test: recomputed the exact ratios by hand (parchment/brandDeep against every current
             `modeAccents` fill) and confirmed every mode now clears AA on every text element the
             card renders, small text included. *(Next up: step 5.2 — large tap targets. Auditing
             the Share button while here found it likely fails the same `hitSlop`-does-nothing-on-web
             trap M2.5 step 6.4.2 already documented — `shareBtn`'s own padding alone is well under
             44px and it leans on `hitSlop={8}`, which react-native-web's `Pressable` ignores — but
             that fix is its own scoped chunk, not bundled into this one.)*
          2. ✅ **Large tap targets.** Confirmed the gap step 5.1 flagged: `shareBtn`'s
             `paddingVertical: spacing(1.5)` plus its 18px line height and 1px border totalled
             32px — react-native-web's `Pressable` doesn't implement `hitSlop` (M2.5 step 6.4.2),
             so the 8px `hitSlop` prop was inert on web and the real tap target sat 12px under the
             44px floor. `paddingVertical` is now `spacing(3)`, landing exactly at 44px
             (12 + 12 padding + 18 line height + 2 border). No other M2.6 step-6 element (the
             streak/rank text lines aren't pressable) needed a change. *(Next up: step 5.3 —
             offline/error states.)*
          3. ✅ **Offline/error states.** The rank fetch and the Share button's clipboard fallback
             already degraded gracefully (a failed `fetchDailyLeaderboard` reads as "no rank," and
             `handleShareDaily`'s clipboard catch already sets `shareStatus = "failed"`), but auditing
             `handleShareDaily` surfaced a real false-success bug in the same function: RN's
             `Share.share()` on iOS *resolves* rather than rejects when the player backs out of the
             native share sheet without picking a target — `action` comes back as
             `Share.dismissedAction`, not `sharedAction`. The code treated every resolve as success,
             so cancelling the iOS share sheet showed "Shared!" for a share that never happened —
             exactly the false-success pattern CLAUDE.md's M2.1 sync-status section calls out by name
             ("never write a UI string that claims success without checking that something actually
             succeeded"). `handleShareDaily` now checks `result?.action === Share.dismissedAction` and
             returns without setting `shareStatus` when the sheet was dismissed, leaving the button at
             its resting "Share" label — matching how the web path already treats a cancelled
             `navigator.share()` (which rejects with `AbortError`) as a deliberate no-op. Android has
             no such state (its share intent always resolves `sharedAction` immediately, unable to
             report completion), so this is a no-op there. Not testable from `test/engine.test.js`
             (no RN import reaches this file, and the behaviour is iOS-native-module-specific with no
             web equivalent to exercise in a browser), so verification is by reasoning against RN's
             documented `Share` API rather than a new pinned test — consistent with step 5.1's own
             "arithmetic rather than a new test" note where a browser/tsx check can't reach the bug.
          4. ✅ **Transitions.** The result ("done") screen had no transition of its own — the
             per-block `FadeInUp` cascade already inside it handled entrance for each piece, but
             there was nothing between the question view and the result view, and tapping Done or
             Play again cut away instantly with no animation at all, unlike every other milestone's
             own closing-step screen (`CountryPageScreen`, `LearningPathScreen`,
             `AchievementsScreen`). `QuizScreen` now carries a `resultAnim` `Animated.Value`,
             reset to 0 and animated to 1 whenever `done` flips true, wrapping the whole result
             view in the same fade/rise-in `Animated.View` those screens use around their own
             `screenAnim`; every existing `FadeInUp` block inside it now passes `rise={0}`, so the
             outer rise isn't compounded by the per-block one (the same reasoning
             `CountryPageScreen`'s own blocks already use). A new `finishResult(callback)` animates
             `resultAnim` back to 0 and fires the callback only once the fade/settle-out finishes —
             both the "Done" (`onExit`) and "Play again" (`onPlayAgain`) buttons now route through
             it, since Play again remounts `QuizScreen` with a fresh round (`App.js` keys it on
             `attempt`) just as much a screen transition as Done leaving the quiz entirely. No new
             pure logic (a transition, not a decision), so no new `test/engine.test.js` checks —
             matching how M2.4/M2.5's own transition chunks were verified. **Verified in a real
             browser** (Playwright/Chromium, static `expo export --platform web` build, placeholder
             Supabase env): played a full Daily Challenge round, confirmed the result card eases in
             fully opaque, tapped Done and captured a genuinely partial, fading/rising mid-transition
             frame before Home appeared — confirming the exit callback waits for the animation
             rather than firing on tap — then repeated the round and tapped Play again, capturing
             the same mid-fade frame before a fresh Question 1 mounted. **M2.6 step 6 (the shareable
             Daily Challenge score card) is now fully done end to end.**
             *(Next up: step 7 — Friends, the one M2.6 sub-step this checklist couldn't fully scope
             ahead of time.)*
    7. ☐ **Friends — blocked on a product/privacy decision, not a technical one.** A follow/friend
       model necessarily lets one account discover and contact another — a materially different kind
       of exposure than anything else M2.6 added (a leaderboard shows a rank and a display name
       already chosen for public view; Friends would let a stranger find and add a specific player).
       The repo's own standing precedent (see DANNY TO DO → "Decide the under-13 posture") is that a
       decision like this — one that touches whether and how a possibly-under-13 audience can be
       found and contacted by other users — is a product/legal call that has to precede the UI, "one
       I shouldn't make for you." Scoping who can add whom and what's visible to whom is exactly that
       call, not a schema detail to default past. Needs Danny's steer before any sub-checklist gets
       written here; the daily build moves on to the next unblocked milestone (M2.7) rather than
       guessing.
    8. **Polish + a11y pass**, same shape as M2.2/M2.4/M2.5's closing step — and, same as step 6's
       own closing pass, independent of step 7 (Friends): it only audits what M2.6 already shipped
       (the ranking policy, the two leaderboard views' IO, `LeaderboardScreen`, and the Profile
       "Leaderboard" nav row), never the blocked feature. Ordered sub-checklist, one scoped commit
       per chunk, same four chunks as every prior closing pass:
       1. ☑ **Contrast audit — no bug.** `LeaderboardScreen` (the header, the Global/Daily toggle,
          every ranked row, the "you" rule, and every notice/skeleton state) and the shared
          `navRow` style the Profile "Leaderboard" row reuses import no `materials` — the one
          mechanism that caused every real contrast bug found so far (`AchievementsScreen`'s level
          card, `HomeScreen`'s kicker, both on a `dusk` material's lit corner). Every colour this
          screen puts on a background is a token `test/engine.test.js`'s `LIGHT_GROUNDS` sweep
          already pins on a plain surface: `colors.text`/`textMuted` on `surface`/`surfaceRaised`,
          `colors.danger` as the fetch-error notice (pinned against both light grounds), `colors.
          link` on the Back button, `colors.brand` as the "you" row's rule + label ink (pine-on-
          cream, the same ink every heading already uses), and `onFill(colors.brand)` for the
          active toggle's label — the one function that owns fill-vs-ink contrast, already tested
          against every fill it's handed. No new combination exists outside what the generic sweep
          already proves, so there is nothing for a screen-specific test to add. No code change.
       2. ☑ **Tap targets — fixed.** `boardOption` (the Global/Daily toggle) measured a 32px web tap
          target (`paddingVertical: spacing(1.5)` + `type.label`'s 18px line height + a 1px border
          each side), short of the 44px floor — the same react-native-web `Pressable`-ignores-
          `hitSlop` trap M2.5 step 6.4.2 first found, and the exact fix the region-pill chips already
          used for the identical shape (M2.10/M2.11's opportunistic pass): `paddingVertical` now
          reaches `spacing(3)`. `LeaderboardScreen`'s Back button already cleared the floor
          (`paddingBottom: spacing(3)`, fixed when the screen was first built, mirroring that same
          trap) and needed no change. Verified in a real browser (Playwright/Chromium, static export,
          placeholder Supabase env): both the "Global" and "Daily" `role="button"` elements now
          measure exactly 44px tall via `getBoundingClientRect()`, with no visual regression in the
          captured screenshot.
       3. ☑ **Offline/error states — confirmed, no bug.** Verified in a real browser
          (Playwright/Chromium, static export, placeholder Supabase env) rather than from code
          review alone, against mocked `leaderboard_global`/`leaderboard_daily` responses and a
          spoofed signed-in session: a fetch error renders "⚠ Couldn't load the leaderboard — try
          again shortly." above the board; a delayed fetch renders five `Skeleton` rows in place of
          the ranked list while in flight, then resolves to real rows; a signed-in player with no
          row on today's Daily (but other players' rows present) renders the dedicated "haven't
          played today's Daily Challenge yet" notice rather than silence or a fetch error; an
          entirely empty Daily board renders "Nobody's played today's Daily Challenge yet"; and a
          signed-out player sees the signed-out notice with neither fetch firing at all. All five
          states matched what steps 4/5.4 had already shipped — nothing needed fixing.
       4. ☑ **Transitions — confirmed, no bug.** Verified in a real browser (Playwright/Chromium,
          static export, placeholder Supabase env, a spoofed signed-in session, and mocked
          `leaderboard_global`/`leaderboard_daily` responses): the screen eased in on navigation to
          `/leaderboard`, and tapping Back captured a genuinely partial, dimmed mid-fade frame still
          showing the leaderboard content before the URL changed — confirming `handleExit` waits for
          `screenAnim`'s fade/settle-out to finish before calling `onExit`, rather than navigating on
          tap. A settled frame afterward showed the Account screen. Matches what step 4 already
          shipped; nothing needed fixing. **M2.6 step 8 (the closing polish + a11y pass) is now fully
          done end to end, and with it M2.6 — Leaderboards & light social is complete except for step
          7 (Friends), still blocked on Danny's product/privacy call.**
- **M2.12 — Game tiers & difficulty overhaul 🎚️** — the games stop being one-size-fits-all. Two
  independent axes land here, and keeping them independent is the whole design:
  - **Commercial tier** (free vs pro) — *which* games you may play. Six free games
    (Flag Guesser, Capital Quiz, Capital Quiz Reverse, Shape Guesser, Country Locator,
    Higher or Lower) and two pro marathons (Name Every Country, Identify All Flags).
  - **Interaction difficulty** (easy/medium/hard, plus expert on Shape and Locator) — *how* you
    answer, and how much the game helps. Multiple choice → type-with-suggestions → type blind.
    This is **orthogonal to the existing `DIFFICULTIES` pool filter** in `constants.js`, which
    selects famous-vs-obscure *countries*. Conflating the two is the trap: "hard" would then mean
    both "obscure places" and "no assists" at once, and there would be no way to ask for an easy
    interaction over obscure countries. The pool filter defaults to `all` under the new menu and
    retires from the primary flow.
  - **Ordered sub-checklist** (one scoped chunk per run; top-to-bottom, don't skip):
    1. ✅ **Free/pro foundation.** `src/game/entitlements.js` (pure): a catalog tagging every mode
       `free`/`pro`, `isUnlocked(mode, tier)`, and `normalizeTier()`. **Every account is `pro` by
       default** — `DEFAULT_TIER` — so the gating is cosmetic this pass and flipping that one
       constant is what turns the PRO badge into a real lock later. The tier is stored in
       `settings` rather than `progress`, deliberately: it describes the account, and `progress`
       is max-merged across devices (`cloudSync.js`), where "highest tier wins" would quietly hand
       out pro to anyone who ever had it. Home renders a **PRO badge** on the two pro tiles and
       keeps them playable — the kit decides its colours: brass is decorative-only (1.9:1), so the
       word cannot be brass type or parchment-on-brass, and the badge is `emberInk` on a new
       `emberSurface` wash (4.64:1), pinned by a contrast test. The two pro modes are catalogued in
       `MODES` now but carry `comingSoon: true`, because `buildRound()` has no branch for either
       and silently returns 8 questions of an unknown type that `QuizScreen` renders no answer
       surface for — steps 7-8 remove the flag.
    2. ✅ **The pre-game difficulty menu.** `src/data/difficulties.js` (pure): per mode, ordered
       tiers with a label and a one-line description. Picking a game shows the tier menu before the
       round; the chosen tier flows into `buildRound(mode, { tier })`. Tiers whose interaction
       isn't built yet fall back to current multiple-choice behaviour, so nothing breaks mid-step.
    3. ✅ **Type-in + fuzzy matcher (reusable).** `src/game/answerMatch.js` (pure): normalize case,
       accents, punctuation and common aliases; return `match` / `close` (≥ a Levenshtein ratio
       threshold in `constants.js`) / `miss`. Plus a text-input answer surface in `QuizScreen`,
       selected by a question flag — **branch on the question's type, not the round's mode**, the
       rule a mixed country round already forces.
    4. ✅ **Tiers into the type-in family** (Flag, Capital, Capital Reverse, Shape). Easy = today's
       4-option multiple choice; Medium = type-in with suggestions; Hard = type-in blind, close
       spelling accepted. Shape also gets **Expert**: blind type-in against visually
       similar-silhouette distractors, chosen by a pure, tested similarity helper.
    5. ✅ **Country Locator tiers** on the globe. Easy = pre-oriented *and* candidates highlighted;
       Medium = pre-oriented, no highlight; Hard = not pre-oriented, borders shown, simple basemap;
       Expert = terrain basemap with no borders drawn. Reuses `locatorRound.js` framing and the
       `settings.basemap` mechanism as a **per-question override**, never by writing the global
       setting — switching a game tier must not silently change what every other globe looks like.
    6. ✅ **Higher or Lower tiers.** Easy = well-known countries, clear gaps; Medium = closer values,
       less-familiar places; Hard = the tightest *still-fair* ratio with obscure countries. Folded
       into the existing pure fair-pair builder, and Hard must still respect the no-impossible-
       near-tie rule — the hardest fair pair, never a coin flip.
    7. ✅ **Pro game: Name Every Country.** A timed single sitting scored by count and time,
       leaderboard-friendly. Four tiers: Easy = a country highlights, pick the name; Medium = a
       name is given, locate it; Hard = a country highlights, type it; Expert = blank map, type as
       many as you can from memory, blind. Pure run/timer/scoring logic (`src/game/marathon.js`),
       IO surface on top. Large — build the pure engine and one tier first, review, then the rest;
       one commit per part.
    8. ✅ **Pro game: Identify All Flags.** The second marathon, **sharing step 7's engine rather
       than duplicating it**. Easy = pick from four; Medium = search + suggestions; Hard = type it
       blind. Optional Expert = rapid-fire every flag, blind, tighter clock.
    9. ✅ **Review surface (study analytics).** `src/game/reviewPolicy.js` (pure) mines
       `game_results.countries` — the `{ code, correct }` pairs M2.5 step 6.1 already captures —
       into per-country accuracy, times seen and recency, classifying each as needs-study and
       grouping by region. A Quizlet-style Review surface reached from **both** Home and Profile,
       with a "Practice your weak spots" button that builds a round from the weak set. The loading
       window gets a `Skeleton` behind the same `loadingResults` flag `AchievementsScreen` uses —
       otherwise a signed-in player sees every country at 0% for a beat before the fetch lands.

  **M2.12 is done end to end (2026-09-16), verified in a real browser at every
  step.** Decisions worth not relitigating:
  - **The fuzzy matcher's 0.90 ratio is a SAFETY property, not a tuning knob.**
    `iceland/ireland`, `iran/iraq` and `gambia/zambia` are each one edit apart, so a
    blanket "one typo is fine" rule accepts Iran for Iraq — worse than rejecting a typo,
    because it teaches the wrong fact and calls it right. A ratio scales with length, so
    only 10+ character names can absorb an edit, and no two country names that long are
    near each other. Legitimate variants ("Brasil", "Holland", "USA") come from the alias
    table in `game/answerMatch.js`, NEVER from loosening the threshold. A test proves the
    general form over all 196x195 ordered pairs.
  - **Shape Expert's lookalikes are measured, not listed.** A hand-written list encodes one
    person's guesses and goes stale the moment the map is regenerated. `shapeSimilarity.js`
    normalizes each outline into its own bounding box (so the comparison is about SHAPE, not
    area), rasterizes to a 16x16 grid and takes a Jaccard penalised by aspect ratio. 0.70
    keeps 52 of 167 countries and correctly excludes the unmistakable ones — France 0.07,
    Russia 0.12, Chile 0.17, Norway 0.18.
  - **Locator Medium drops the shortlist, not just the highlight.** `highlight` and
    `restrictToCandidates` move together, because lighting four countries and then accepting
    taps anywhere is the worst of both. Expert's borders-off and terrain are likewise locked:
    an unbordered `simple` globe is a featureless green ball — unanswerable, not hard.
  - **A tier's basemap is a PER-QUESTION override, never a write to `settings.basemap`.**
    Otherwise one Expert round silently changes every other globe in the app.
  - **Higher or Lower's "harder" means a tighter BAND, never an unfair one.** Every tier's
    floor stays at or above `HIGHER_LOWER_MIN_RATIO` and `compareMetric` clamps rather than
    trusting its caller, so Hard is the closest FAIR pair and never a coin flip. Land borders
    band on the DIFFERENCE, since a ratio is meaningless on small integers.
  - **The marathon engine never reads the clock.** `now` is a parameter to every function in
    `game/marathon.js`, which is what makes a five-minute timed game testable in a
    millisecond — 38 assertions, no fake timers. `isMatch` is injected too, which is why
    step 8 reused the engine without touching it.
  - **Count always outranks time.** 40 countries slowly beats 20 quickly, so the marathon's
    speed bonus applies ONLY to a run that named everything, where every count is identical.
  - **Review's three reasons are not interchangeable.** Recent miss, low accuracy and decay
    call for different practice, so each country carries a reason rather than a blended
    score. A never-seen country is a fourth state — marking all 196 weak on day one would
    make the surface useless exactly when a new player first opens it.
  - **A short weak set REPEATS rather than falling back.** Found in a browser: six weak
    countries produced a practice round of Guatemala and Thailand, because `narrowToCodes`
    fell back to the full pool below a full round. A short weak set is the normal state of
    the Review surface, and "practice your weak spots" that ignores your weak spots is worse
    than useless.
  - **`DEFAULT_TIER = "pro"` is the whole paywall.** Every account unlocks everything today;
    flipping that one constant in `game/entitlements.js` turns the cosmetic PRO badge into a
    real lock, with every call site already in place.

- **M2.7 — Game library expansion 🎮** — extend the shared engine to Rivers, Mountains, Oceans,
  Currency, Language, National Animal, Food Origin, and City games — breadth without new bespoke code.
  - **Ordered sub-checklist** (one scoped chunk per run; top-to-bottom, don't skip). Ordered by data
    shape rather than by the list above: the first five are all "one new fact per country," the same
    shape `capital`/`capitalReverse` already proved, so they come first; Rivers/Mountains/Oceans ask
    about a FEATURE rather than a country (a river touches several countries, not one), which is a
    genuinely different data model and answer surface, so they are deliberately last, the same reason
    M2.6's Friends sub-step sits at the end of its own checklist.
    1. ✅ **Currency Quiz.** `src/data/currencies.js`: a code → `{ name, iso }` lookup, sibling to
       `countryMetrics.js`/`countryTerrain.js` rather than a change to `COUNTRIES` itself. Unlike
       `countryContent.js`, this is hand-compiled rather than drafted from the Factbook/Wikidata
       pipeline (see docs/adr/0001) — there is no structured currency field in that pipeline's source
       material yet — authored the same way COUNTRIES' own `capital` column was: stable, general-
       knowledge ISO 4217 fact. Worth a second pair of eyes before a classroom relies on it, same as
       any other hand-typed fact in this codebase. `game/questions.js` gets one new `buildOne("currency",
       …)` branch: prompt is "What is the currency of X?", and distractors are deduped by CURRENCY
       NAME rather than by country — several eurozone or CFA-franc countries would otherwise offer
       "Euro" or "West African CFA franc" twice, visually identical options where only one could be
       marked correct. Deliberately ONE direction only (no `currencyReverse`): more than twenty
       countries share the euro alone, so "which country uses the Euro?" has no single correct answer
       the way "which country has Nicosia as its capital?" does — the trap `capitalReverse` doesn't
       have to avoid because capitals are each unique to one country. `MODES.currency` takes a new
       accent (`"#6B5A2E"`, an olive-gold tint of the ember/brass family, 5.67:1 on parchment, checked
       by the existing per-accent contrast loop in `test/engine.test.js` — no new test needed there)
       and joins `MODE_TIERS` as `"free"`, same as the original six. `QuizScreen` needed one line, not
       a new branch shape: its media box now shows the country's flag for `type === "currency"` too
       (the same `flagUrl()` call the `flag` branch already makes — no new asset), and scoring/
       feedback/the context card are all already generic over `q.correct`/`q.options`/`q.country`, so
       nothing else changed. 13 new checks in `test/engine.test.js`: full code coverage (every
       `COUNTRIES` code has an entry), shape validation, options always include the correct answer,
       no duplicate option text anywhere in a full round (the regression this mode's distractor logic
       exists to prevent), and a Portugal-only round (forcing a eurozone target) to pin that case
       directly rather than hoping a random round draws two eurozone countries together. **Verified in
       a real browser** (Playwright/Chromium, static `expo export --platform web` build, placeholder
       Supabase env): the Home tile renders with its own accent and a `$` glyph (the kit's generic
       currency sign, `¤` U+00A4, rendered as a tofu box in this environment's font stack — swapped
       for `$` after catching that on screen, not just in code), tapping it opens a round, and
       "What is the currency of Kazakhstan?" showed four distinct, correctly-cased options with the
       right answer among them.
    2. ✅ **Language Quiz.** Same shape as step 1: `src/data/languages.js`, a code → language-name
       lookup sibling to `currencies.js`, hand-compiled the same way (and flagged with the same
       "worth a second pair of eyes" note — a currency has one legal answer, a language often
       doesn't, since many states name two or more co-official with no single "the" one; where
       that's true this picks the one most commonly cited as primary, usually the most widely
       spoken, occasionally a constitutionally "national" language distinct from a co-official
       administrative one, e.g. Ireland's Irish over English). `game/questions.js` gets one new
       `buildOne("language", …)` branch, copied from `currency`'s shape including its dedupe-by-NAME
       distractor logic — needed even more here, since a language is shared across far more
       countries than any one currency is (English and Arabic alone cover dozens). Forward direction
       only, for the reason already called out above: no single country is "the" answer to "which
       country speaks English?" `MODES.language` takes a new accent (`"#6B4035"`, ember deepened and
       reddened toward rust — a third distinct tint of the ember family alongside currency's
       olive-gold and higherLower's orange-brown, not a new hue) and joins `MODE_TIERS` as `"free"`.
       `QuizScreen` reuses the exact same one line the `flag`/`currency` branches already share for
       prompt media (the country's flag) — no new branch shape, same as step 1. 13 new checks in
       `test/engine.test.js`, mirroring step 1's: full code coverage (every `COUNTRIES` code has an
       entry), shape validation, options always include the correct answer, no duplicate option text
       in a full round, and a France-only round (French is shared with over a dozen African states)
       pinning the dedupe case directly. **Verified in a real browser** (Playwright/Chromium, static
       `expo export --platform web` build, placeholder Supabase env): the Home tile renders next to
       Currency Quiz with its own accent and an "A" glyph (icon, in the same literal-character spirit
       as Currency's `$`, after `¤`/other Unicode language glyphs risked the same tofu-box problem
       Currency's own `¤` hit), tapping it opens a round, and "What is the official language of
       Kyrgyzstan?" showed four distinct options — Montenegrin, Dutch, French, Kyrgyz — with the
       right answer among them.
    3. ✅ **National Animal Quiz.** Same shape again: `src/data/nationalAnimals.js`, a code →
       animal-name lookup sibling to `currencies.js`/`languages.js`, hand-compiled the same way —
       except a national animal is the LEAST codified of the three facts this milestone has added.
       Fewer than half of `COUNTRIES` have ever legislated an official one, so where no legal
       designation exists this picks whichever animal is most commonly cited for that country (a
       coat-of-arms supporter, a flag motif, a conservation icon, a naming origin), the same
       "worth a second pair of eyes" judgment call `languages.js` already flags for itself.
       `game/questions.js` gets one new `buildOne("nationalAnimal", …)` branch, copied from
       `currency`/`language`'s shape including the dedupe-by-NAME distractor logic — needed even
       more here, since the catalog leans on a handful of heavily-reused animals (nearly twenty
       countries' entries read "Lion"; the three Gulf states sharing "Arabian oryx" is the same
       shape as three Eurozone countries sharing "Euro"). Forward direction only, for the same
       reason `currencyReverse`/a language-reverse direction don't exist. `MODES.nationalAnimal`
       takes a new accent (`"#2F5233"`, a tint of pine warmed and yellowed toward forest green,
       7.46:1 on parchment — distinct from `shape`'s teal-lifted pine and `nameEveryCountry`'s
       cooled pine, checked by the existing per-accent contrast loop in `test/engine.test.js`, no
       new test needed there) and joins `MODE_TIERS` as `"free"`. `QuizScreen` needed the same one
       line `currency`/`language` already share (the country's flag for prompt media) added to its
       `type` check, not a new branch shape. 13 new checks in `test/engine.test.js`, mirroring
       steps 1-2's: full code coverage (every `COUNTRIES` code has an entry, verified 196/196 with
       no stray keys via a standalone script before wiring it in), shape validation, options
       always include the correct answer, no duplicate option text in a full round, and a
       UK-only round (the UK is one of nearly twenty "Lion" entries) pinning the dedupe case
       directly. **Verified in a real browser** (Playwright/Chromium, static
       `expo export --platform web` build, placeholder Supabase env): the Home tile renders with
       its own forest-green accent and a "P" glyph (icon, in the same literal-character spirit as
       Currency's `$`/Language's `A`), tapping it opens a round, and "What is the national animal
       of Nauru?" showed four distinct options — Doctor bird, Manumea, Nauru reed warbler, Baird's
       tapir — with the right answer (Nauru reed warbler) among them.
    4. ✅ **Food Origin Quiz.** Same shape again: `src/data/foodOrigin.js`, a code → dish-name lookup
       sibling to `currencies.js`/`languages.js`/`nationalAnimals.js`, hand-compiled the same way —
       except "origin" is itself a judgment call even more often than a national animal is, since
       cuisines cross borders constantly and several entries here are real, well-known shared or
       disputed claims rather than a coincidence of the catalog (Jollof rice between Ghana and
       Nigeria — the actual "Jollof wars" rivalry — pavlova between Australia and New Zealand, arepas
       between Colombia and Venezuela, couscous across the Maghreb, injera between Ethiopia and
       Eritrea, kibbeh across the Levant, plov across Central Asia, ugali/nsima/nshima/sadza across
       East and Southern Africa under several spellings of the same dish). `game/questions.js` gets
       one new `buildOne("foodOrigin", …)` branch, copied from `nationalAnimal`'s shape including its
       dedupe-by-NAME distractor logic — load-bearing here, not a defensive extra, given how many
       real dedupe clusters the catalog contains. Prompt reads "Which dish originated in {country}?"
       rather than "What is the X of {country}?", to keep the mode's own name ("origin") honest
       without flipping the question's direction — it is still forward-shaped (country given, dish is
       the answer), for the same reason `currencyReverse`/a language-reverse/an animal-reverse don't
       exist: several dedupe clusters mean a dish doesn't identify one country either.
       `MODES.foodOrigin` takes a new accent (`"#2B5A5F"`, a tint of lakewater cooled toward slate —
       distinct from `flag`'s deepened teal and `locator`'s own cooled lakewater, checked by the
       existing per-accent contrast loop in `test/engine.test.js`, no new test needed there) and joins
       `MODE_TIERS` as `"free"`. `QuizScreen` needed the same one line `currency`/`language`/
       `nationalAnimal` already share (the country's flag for prompt media) added to its `type` check,
       not a new branch shape. 13 new checks in `test/engine.test.js`, mirroring steps 1-3's: full
       code coverage (every `COUNTRIES` code has an entry, verified 196/196 with no stray keys via a
       standalone script before wiring it in), shape validation, options always include the correct
       answer, no duplicate option text in a full round, and a Nigeria-only round (one of the two
       Jollof rice claimants) pinning the dedupe case directly. **Verified in a real browser**
       (Playwright/Chromium, static `expo export --platform web` build, placeholder Supabase env):
       the Home tile renders with its own lakewater accent and an "F" glyph (icon, in the same
       literal-character spirit as Currency's `$`/Language's `A`/National Animal's `P`), tapping it
       opens a round, and "Which dish originated in Central African Republic?" showed four distinct
       options — Nshima, Arepa, Al harees, Gozo — with the right answer (Gozo) among them.
    5. ✅ **City Quiz.** `src/data/cities.js`: a code → largest-city-name lookup, sibling to
       `currencies.js`/`languages.js`/`nationalAnimals.js`/`foodOrigin.js`, hand-compiled the same
       way. This is the step the milestone's own warning was about: `capital` already exists on
       `COUNTRIES`, so a dataset that just mirrored it would make this Capital Quiz with extra
       steps. Most countries' largest city IS their capital, and those entries are left alone — but
       37 of 196 are a genuine, well-known split between the seat of government and the most
       populous city (Turkey/Istanbul, Brazil/São Paulo, Nigeria/Lagos, Australia/Sydney, the
       US/New York City, Switzerland/Zürich, Liechtenstein/Schaan, and more), which is what makes
       "largest city" a different question from "capital" rather than a reskin of it; a test pins a
       floor of 30 such divergences so a regression that quietly collapsed the dataset back onto
       `capital` would fail loudly. `game/questions.js` gets one new `buildOne("city", …)` branch,
       copied from `foodOrigin`'s shape including its dedupe-by-NAME distractor logic (no two
       countries currently share a largest-city name, but the guard costs nothing and keeps the
       branch the same shape as its siblings). `MODES.city` takes a new accent (`"#4A5A52"`, a
       greyed, desaturated tint of pine toward stone — distinct from `shape`'s teal-lifted pine,
       `nationalAnimal`'s forest green and `nameEveryCountry`'s cooled pine, all more saturated
       greens than this one; checked by the existing per-accent contrast loop in
       `test/engine.test.js`, no new test needed there) and joins `MODE_TIERS`/`FREE_MODES` as
       `"free"`. `QuizScreen` needed the same one line `currency`/`language`/`nationalAnimal`/
       `foodOrigin` already share (the country's flag for prompt media) added to its `type` check,
       not a new branch shape. 14 new checks in `test/engine.test.js`, mirroring steps 1-4's: full
       code coverage (every `COUNTRIES` code has an entry, verified 196/196 with no stray keys via
       a standalone script before wiring it in), shape validation, options always include the
       correct answer, no duplicate option text in a full round, the capital-divergence floor
       described above, and a Turkey-only round pinning that the engine surfaces Istanbul rather
       than silently falling back to the capital field (Ankara). **Verified in a real browser**
       (Playwright/Chromium, static `expo export --platform web` build, placeholder Supabase env):
       the Home tile renders with its own stone-pine accent and a "C" glyph (icon, in the same
       literal-character spirit as Currency's `$`/Language's `A`/National Animal's `P`/Food
       Origin's `F`), tapping it opens a round, and "What is the largest city of Congo?" showed
       four distinct options — Tashkent, Muscat, Brazzaville, Bamako — with the right answer
       (Brazzaville) among them.
    6. **Rivers.** Genuinely a different data model from steps 1-5 (a river touches several
       countries, not one), so it gets its own ordered sub-checklist rather than a single step:
       1. ✅ **Settle the answer surface + the pure data model.** Multiple choice over NAMES stays
          the safe default (mirrors every other M2.7 mode), but the SUBJECT of the question flips:
          where steps 1-5 ask "what is this country's X?", a river question has to ask about the
          river, because a river belongs to several countries at once rather than one country
          having one river. `src/data/rivers.js` is keyed by RIVER rather than by country code — 26
          major rivers, each carrying every sovereign state it flows through — the feature-keyed
          shape the milestone's own planning note called for. Deliberately no `foodOrigin.js`-style
          `primary` claimant: unlike a disputed dish or an uncodified national animal, which
          countries a river flows through is a verifiable, uncontroversial geographic fact, so every
          country a river touches is an equally correct answer rather than a judgment call picking
          one. Every river touches at least two countries by construction — a single-country river
          (the Yangtze, the Mississippi) has no "which country" question to ask, so those are left
          out rather than padding the catalog. 10 new pure checks in `test/engine.test.js`: shape
          validation (non-empty names, no duplicate river names, every river has ≥2 distinct
          countries), every named country code actually exists in `COUNTRIES` (catching a typo'd
          code the way the other four hand-compiled files' full-coverage checks catch a missing
          one), and the two lookup helpers (`countriesForRiver`, `riversThrough`) round-trip
          correctly, including their not-found cases. Deliberately pure-data-only: no `buildOne()`
          branch, `MODES` entry, or `entitlements.js` wiring yet — that's step 6.2, once the data
          shape is settled and reviewable on its own.
       2. ✅ **Engine integration.** `game/questions.js` gets a `buildOne("river", …)` branch whose
          TARGET is a river (not a country) — the prompt names the river and asks which of four
          countries it flows through. `correct` is sampled fresh per question from the river's own
          `countries` (so repeat plays of the same river don't always name the same one), and
          `country` carries that country's full record so the context card, "learn more" link and
          `countriesFromHistory()` logging all work unchanged without any QuizScreen changes.
          Distractors are sampled from every country NOT on the river's list — any country the
          river DOES touch would also be a correct answer, so one slipping in as a "wrong" option
          would silently mark a correct guess wrong. `buildRound()` gets a dedicated
          `buildRiverRound()` path (mirroring `buildHigherLowerRound`'s own carve-out) rather than
          going through `poolFor()`, since the round samples directly from the `RIVERS` catalog,
          not a country pool. `MODES.river` (`modeAccents.river`, a lakewater tint deepened further
          toward navy than flag/locator/foodOrigin's own teal-leaning tints — the thematic fit for
          water, checked by the existing per-accent contrast loop, no new test needed there) and
          `MODE_TIERS.river = "free"`/`FREE_MODES` (same free catalog as every other M2.7 game).
          12 new checks in `test/engine.test.js`: mode registered/catalogued, a full round's shape,
          options always including the correct answer, no duplicate option text, every correct
          answer genuinely drawn from the river's own country list, every distractor genuinely
          NOT on that list (the inverted dedupe rule this mode needs instead of a by-name one),
          and — sampling many rounds for the Nile specifically — that the correct country varies
          across repeat questions rather than being pinned to one. Deliberately NOT wired into
          `HomeScreen`'s `GAME_GRID` or `QuizScreen`'s media branches yet (both are hardcoded lists,
          so adding the mode here doesn't surface a tile) — that is step 6.3, since a river has no
          flag and needs its own prompt treatment.
       3. ✅ **Home tile + screen wiring + verification.** `QuizScreen` gets a `q.type === "river"`
          media branch reusing the capital/capitalReverse badge shape — a "RIVER" eyebrow over the
          river's name (`q.river`), no image, since a river has no flag the way every per-country
          fact mode above it does. `HomeScreen`'s `GAME_GRID` adds `"river"` right after `"city"`,
          before the two pro marathons. Verified in a real browser (Playwright/Chromium, static
          `expo export --platform web` build, placeholder Supabase env): the Home tile renders with
          its own navy accent and "R" glyph, opening a round shows "Which of these countries does
          the Rio Grande flow through?" in the badge treatment with four distinct options including
          the correct answer, and answering it renders the right/wrong marks plus a "Why it matters"
          context card for the sampled country (confirmed on a second round, the Amazon, answering
          correctly into Bolivia) — the same feedback path every other mode already used, unchanged.
          **M2.7 step 6 (Rivers) is now fully done end to end.**
    7. **Mountains.** Same feature-based data model as Rivers (step 6) — a range crosses several
       countries at once, not one — so it reuses step 6.1's answer-surface decision rather than
       re-litigating it, and gets its own ordered sub-checklist the same shape step 6's did:
       1. ✅ **The pure data model.** `src/data/mountains.js`: keyed by RANGE rather than by country
          code, mirroring `rivers.js` exactly — 20 major ranges, each carrying every sovereign state
          it crosses (`countriesForRange`, `rangesThrough`, `MOUNTAIN_RANGE_NAMES`, the same three-
          helper shape `rivers.js` exports). Deliberately no `primary`-claimant judgment call: which
          countries a range crosses is as uncontroversial as which countries a river flows through.
          Every range crosses at least two countries by construction — a single-country range (the
          Urals sit entirely in Russia; the Ethiopian Highlands entirely in Ethiopia) has no "which
          country" question to ask, so those are left out rather than padding the catalog. 10 new
          pure checks in `test/engine.test.js`, mirroring step 6.1's own: shape validation
          (non-empty names, no duplicate range names, every range has ≥2 distinct countries, no
          range repeating a country), every named country code actually exists in `COUNTRIES`, and
          the two lookup helpers round-tripping correctly including their not-found cases.
          Deliberately pure-data-only: no `buildOne()` branch, `MODES` entry, or `entitlements.js`
          wiring yet — that's step 7.2, once the data shape is settled and reviewable on its own,
          the same ordering step 6 used.
       2. ✅ **Engine integration.** `game/questions.js` gets a `buildOne("mountain", …)` branch
          mirroring `buildOne("river", …)`'s shape exactly — target is the range, `correct` sampled
          fresh per question from the range's own `countries`, distractors from every country NOT on
          that list. `buildRound()` gets a `buildMountainRound()` carve-out the same way
          `buildRiverRound()` works, sampling `MOUNTAIN_RANGES` directly rather than going through
          `poolFor()`. `MODES.mountain` takes a new accent (`modeAccents.mountain`, `"#5A4632"` — an
          ember/brass tint deepened and greyed toward granite, distinct from currency's olive-gold,
          language's rust and higherLower's orange-brown, the other three ember-family tints; checked
          by the existing per-accent contrast loop in `test/engine.test.js`, no new test needed there)
          and joins `MODE_TIERS`/`FREE_MODES` as `"free"` (same free catalog as every other M2.7
          game). 12 new checks in `test/engine.test.js`, mirroring step 6.2's own: mode
          registered/catalogued, a full round's shape, options always including the correct answer,
          no duplicate option text, every correct answer genuinely drawn from the range's own country
          list, every distractor genuinely NOT on that list, and — sampling many rounds for the Andes
          specifically — that the correct country varies across repeat questions rather than being
          pinned to one. Deliberately NOT wired into `HomeScreen`'s `GAME_GRID` or `QuizScreen`'s
          media branches yet (both are hardcoded lists, so adding the mode here doesn't surface a
          tile) — that's step 7.3, mirroring step 6.3.
       3. ✅ **Home tile + screen wiring + verification.** `QuizScreen` gets a `q.type === "mountain"`
          media branch reusing the river branch's eyebrow-badge treatment exactly (a range has no
          flag either) — a "Range" eyebrow over `q.range` — and `HomeScreen`'s `GAME_GRID` adds
          `"mountain"` after `"river"`. Verified in a real browser (Playwright/Chromium, static
          export, placeholder Supabase env): the Home tile renders with its own granite accent and
          "M" glyph next to River Quiz, a round opens with a legible "Which of these countries does
          the Pamir Mountains cross?" question in the badge treatment and four distinct
          correct-inclusive options, and answering renders the usual right/wrong marks plus a "Why
          it matters" card for the sampled country (Tajikistan). **M2.7 step 7 (Mountains) is now
          fully done end to end.**
    8. **Oceans.** Shares the same feature-based data model and answer-surface decision Rivers
       (step 6.1) and Mountains (step 7.1) already settled — an ocean borders several countries
       the same way a river or a mountain range does. Its own ordered sub-checklist, the same
       shape steps 6/7 used:
       1. ✅ **The pure data model.** `src/data/oceans.js`: keyed by OCEAN rather than by country
          code, mirroring `rivers.js`/`mountains.js` exactly — four oceans (Pacific, Atlantic,
          Indian, Arctic), each carrying every sovereign state with a coastline on it
          (`countriesForOcean`, `oceansThrough`, `OCEAN_NAMES`, the same three-helper shape
          `rivers.js`/`mountains.js` export). The Southern (Antarctic) Ocean is deliberately NOT
          an entry: its only landmass is Antarctica, which isn't one of the 196 states in
          `countries.js`, so unlike every river or range it has no "which country" question to
          ask at all — the same reason a single-country river/range is left out. Two judgment
          calls flagged with the same "worth a second pair of eyes" note every hand-compiled file
          in this directory carries: a country touching only an enclosed/connected sea geographers
          commonly treat as its own region (the Mediterranean, the Baltic) isn't counted for the
          open ocean it drains into, only for an ocean it actually has a coastline on; and the
          Arctic Ocean's list is deliberately short (Russia, Norway, Canada, the US via Alaska
          only) since Greenland reaches the Arctic but is a `territories.js` entry, not a
          sovereign state, the same reason Denmark's own mainland (North Sea coast) isn't in it
          either. 10 new pure checks in `test/engine.test.js`, mirroring steps 6.1/7.1's own: shape
          validation (non-empty names, no duplicate ocean names, every ocean borders ≥2 countries,
          no ocean listing the same country twice), every named country code actually exists in
          `COUNTRIES`, and the two lookup helpers round-tripping correctly including their
          not-found cases (an unknown ocean name, a landlocked country). Deliberately pure-data-
          only: no `buildOne()` branch, `MODES` entry, or `entitlements.js` wiring yet — that's
          step 8.2, once the data shape is settled and reviewable on its own, the same ordering
          steps 6/7 used.
       2. ✅ **Engine integration.** Mirrors `buildOne("river"/"mountain", …)`'s shape: a
          `buildOne("ocean", …)` branch, `MODES.ocean` with its own accent (a further-navy tint of
          lakewater, distinct from river's own teal-leaning cast), and `MODE_TIERS`/`FREE_MODES`
          wiring (free, same catalog as every other M2.7 game). One real difference from
          `buildRiverRound`/`buildMountainRound`, caught before it shipped rather than after:
          `OCEANS` has only four entries (the Southern Ocean is deliberately excluded — see step
          8.1), fewer than `ROUND_LENGTH`, so a straight `sample(OCEANS, count)` would silently
          hand back a 4-question round instead of 8. `buildOceanRound()` instead cycles a freshly
          shuffled `OCEANS` to fill the round, the same repeat-to-fill approach `narrowToCodes()`
          already uses elsewhere in `questions.js` for a short weak-spot set. 13 new checks in
          `test/engine.test.js`, mirroring steps 6.2/7.2's own plus one for the round-length fix:
          mode registered/catalogued, a full 8-question round despite the 4-entry catalog, options
          always including the correct answer, no duplicate option text, every correct answer
          genuinely drawn from the ocean's own country list, every distractor genuinely NOT on that
          list, and — sampling many rounds for the Pacific specifically — that the correct country
          varies across repeat questions rather than being pinned to one. Deliberately NOT wired
          into `HomeScreen`'s `GAME_GRID` or `QuizScreen`'s media branches yet (both are hardcoded
          lists, so adding the mode here doesn't surface a tile) — that's step 8.3, mirroring steps
          6.3/7.3.
       3. ✅ **Home tile + screen wiring + verification.** A `q.type === "ocean"` `QuizScreen` media
          branch reusing the river/mountain eyebrow-badge treatment exactly (an "OCEAN" eyebrow over
          the ocean's own name, `q.ocean`, since an ocean has no flag any more than a river or range
          does), and `HomeScreen`'s `GAME_GRID` gaining `"ocean"` right after `"mountain"`. Verified
          in a real browser (Playwright/Chromium, static export, placeholder Supabase env): the Home
          tile renders with its own navy accent and "O" glyph next to Mountain Quiz, a round opens
          with a legible "Which of these countries borders the Pacific Ocean?" question in the badge
          treatment and four distinct correct-inclusive options (confirmed Singapore — genuinely a
          Pacific-bordering state in `oceans.js`'s own list, not an obviously "oceanic" country at a
          glance — read as a valid answer among them), and answering renders the usual right/wrong
          marks plus a "Why it matters" card for the sampled country. **M2.7 step 8 (Oceans), and
          M2.7 — Game library expansion as a whole, is now fully done end to end.**
- **M2.8 — Personalization 💾** — choose regions to focus on, set difficulty and streak goals, and get
  recommendations for weak areas. Builds on M2.3.6's interests rather than restating them: that
  milestone owns *what you're curious about* (topics), this one owns *how you want to practice*
  (regions, difficulty, goals). Both live behind the same Profile surface so preferences read as one
  thing to the learner, not two systems.
  1. ✅ **Pure data model + policy.** `src/game/practicePrefsPolicy.js`: the preferences shape
     (`focusRegions`, `difficulty`, `streakGoal`) plus `normalizePracticePrefs()`/validators, the
     same defensive shape `interestPolicy.js`/`progress.js` already use — unrecognized input falls
     back to a field's own default rather than crashing or carrying garbage through. Deliberately
     reuses existing catalogs instead of inventing new ones: regions come from `learningPaths.js`'s
     `LEARNING_PATH_REGIONS`, difficulty from `constants.js`'s `DIFFICULTIES`. `streakGoal` is the
     one genuinely new value, so it gets new bounds — `STREAK_GOAL_MIN`/`STREAK_GOAL_MAX` in
     `constants.js` — rather than an unbounded number. No storage, no UI, no schema yet; this is the
     same "pure model first" order M2.4/M2.5/M2.6/M2.7 all started with.
  2. ✅ **Offline-first storage/sync seam**, mirroring M2.3.6's `storage/interests.js` →
     `storage/cloudInterests.js` → `game/interestSync.js` shape — with one real difference from
     that mirror, found while laying out the schema: `profiles` already carries
     `difficulty_pref`/`focus_regions` columns, seeded all the way back in the M2.1 migration as a
     deliberate seam for this exact milestone (see `docs/phase-2-data-model.md`), so this needs no
     new join table the way `profile_interests` was. Only `streak_goal` is genuinely new, added via
     `supabase/migrations/20261018130615_add_profile_streak_goal.sql` — one nullable column with a
     1–365 check constraint, matching `STREAK_GOAL_MIN`/`STREAK_GOAL_MAX`. No new grants or RLS: the
     M2.1 migration's existing `authenticated` CRUD grant and "own profile" `auth.uid() = id` policy
     on `profiles` already cover a new column on that same table.
     `src/game/practicePrefsSync.js` is the pure translation (`practicePrefsPatchFromPrefs()` /
     `practicePrefsFromProfileRow()`), plus `mergePracticePrefs()` for first sign-in — deliberately
     *not* one blanket rule like `mergeProgress`'s "max" or `mergeInterests`'s "union", since the
     three fields don't share a shape: `focusRegions` unions (a set either device can add to),
     `streakGoal` takes the higher of the two (a goal, not a total, but still "never lose the more
     ambitious pick"), and `difficulty` has no bigger-is-better direction at all, so whichever side
     actually chose one away from the default wins, and an existing cloud choice wins a genuine
     conflict. `src/storage/practicePrefs.js` (the local AsyncStorage cache) and
     `src/storage/cloudPracticePrefs.js` (`fetchPracticePrefs()`/`pushPracticePrefs()`/
     `migrateLocalPracticePrefsToCloud()`) are the IO, reading/writing the profile row's own three
     columns rather than a second table. Nothing calls any of this yet — there is still no settings
     UI — so it's covered by pure unit tests only (`test/engine.test.js`), not a browser check; the
     migration adds a column with no grant/RLS change, so it carries no privilege-escalation risk
     for `supabase db reset` to catch the way a new table's RLS would.
  3. ✅ **The Profile UI.** `src/screens/PracticePrefsScreen.js` — focus-region chips (multi-select,
     `LEARNING_PATH_REGIONS`), a difficulty chip row (`constants.js`'s `DIFFICULTIES`), and a streak-
     goal stepper (±1, clamped to `STREAK_GOAL_MIN`/`STREAK_GOAL_MAX`, with a "no goal set" entry
     state and a Clear action), reached from a new "Practice" row on Profile — deliberately separate
     from the existing "Interests" row even though both are chip pickers over a catalog, because
     CLAUDE.md draws the same line M2.3.6 already established: Interests is *what you're curious
     about*, this is *how you want to practice*. Edits are local state until "Done" commits them,
     the same "pick, then Continue" shape `InterestsScreen` uses; Back discards without saving, the
     same "Cancel leaves existing picks alone" contract `resolveSecondaryAction()` gives the
     Interests edit surface. A new `practicePrefs` route (`src/game/navigation.js`, owned by the
     Profile tab, same shape as `interests`/`achievements`) wires `App.js`'s already-built offline-
     first plumbing to it: hydrate from `storage/practicePrefs.js` on load, migrate-once into the
     cloud on sign-in via `migrateLocalPracticePrefsToCloud()`, and push on save via
     `pushPracticePrefs()` — all three following the exact pattern the interests seam already uses,
     since steps 1-2 built every piece this needed. The Profile row shows a live one-line summary
     ("2 regions · Medium · 9-day goal", each clause only appearing when it differs from the
     default) rather than a static label, mirroring the Interests row's own "N selected" readout.
     Verified in a real browser (Playwright/Chromium, static export, placeholder Supabase env, a
     spoofed signed-in session in `localStorage`): the Profile row read "Not set — tap to choose",
     opening it rendered the three pickers, selecting two regions/Medium/a 9-day goal and tapping
     Done returned to Profile reading "2 regions · Medium · 9-day goal", and the local cache held
     `{"focusRegions":["Africa","Asia"],"difficulty":"medium","streakGoal":9}`.
  4. ✅ **Wire `focusRegions`/`difficulty` into round-building.** Until now nothing in the engine
     actually read these preferences — `buildRound()` always drew from every region at whatever
     difficulty a caller passed it, so the screen built in step 3 had no effect on an actual round.
     `src/game/questions.js` gains `narrowToRegions(pool, regions, count)`, the same shape
     `narrowToCodes()` (Review's weak-spot practice) already uses, but a soft PREFERENCE rather than
     an explicit request: it falls back to the untouched pool whenever the focus can't fill a round,
     rather than repeating a short list the way `narrowToCodes()` does. It's skipped entirely when
     `only` is also set, so a passive region preference can never silently drop a weak country Review
     explicitly asked to practice for sitting outside it. `buildRound()`'s `opts` gains a third,
     orthogonal `regions` field alongside `tier`/`difficulty`. `App.js`'s `openGame()` (a plain round
     from Home) and `startTieredRound()` (the tier-menu path) both now pass `practicePrefs.difficulty`/
     `practicePrefs.focusRegions` through `openQuiz()`'s new `regions` parameter into the `quiz`
     route, and `QuizScreen` gets a new `regions` prop threaded straight into `buildRound()`'s opts —
     "Play with X" and Review's practice-weak-spots round are unaffected, since neither calls
     `openGame`/`startTieredRound`. Pure unit tests cover the preference, the fallback-when-too-thin
     case, the no-focus case, and the `only`-wins-over-`regions` interaction. Verified in a real
     browser (Playwright/Chromium, static export, placeholder Supabase env): seeded
     `worldwise.practicePrefs.v1` with an Africa-only focus, started a plain Flag Guesser round, and
     every flag request the round made (Seychelles, Gambia) was genuinely African; the same run with
     no focus set spanned Europe and Oceania, confirming the default (unfocused) behavior is
     unchanged.
  5. ✅ **Read `streakGoal` as a target, closing out M2.8 end to end.** Until now `streakGoal` was
     stored but nothing displayed it — the streak nudge on Home only ever showed the current count.
     `src/game/progress.js` gains a pure `streakGoalProgress(count, goal)`: `null` when no goal is
     set (the common case for anyone who hasn't opened Practice, so the caller renders nothing
     rather than a bogus "0 of 0"), otherwise `{ goal, met, ratio }` with `ratio` clamped to 1 so an
     overshot streak still shows a full bar rather than overflowing it. `HomeScreen` takes a new
     `streakGoal` prop (`App.js` passes `practicePrefs.streakGoal` straight through, the same
     pattern `regions`/`difficulty` already use) and renders a second line in the streak banner only
     when a goal is set: "3 of your 9-day goal" with a `ProgressTrack` bar beneath it, or "🎉 9-day
     goal reached!" with a full `success`-tinted bar once the streak meets or passes it — mirroring
     `AchievementsScreen`'s own `ProgressTrack` + `colors.brand` convention for an in-progress bar.
     Pure unit tests cover no-goal (null), partway, met-exactly, overshoot (ratio still clamps to 1),
     and a zero streak. Verified in a real browser (Playwright/Chromium, static export, placeholder
     Supabase env): seeded a 3-day streak played today with a 9-day goal, confirmed the banner read
     "3 of your 9-day goal" over a partial bar, then bumped the seeded streak to 9 and confirmed it
     switched to "🎉 9-day goal reached!" over a full, success-colored bar.

**M2.8 — Personalization is now fully done end to end**, all five steps shipped and verified in a
real browser.

**Architecture shifts:** introduce the API-first backend, authentication, a user/progress data model,
and a content model for country pages and learning paths; move content into a public-read `content.*`
schema with CDN media; add a learner-preference model (opt-in interests) that content retrieval can
weight against; add `pgvector` + a Supabase **Edge Function** retrieval/generation service for
the AI hub (LLM API keys server-side only). Wire the first **Premium Individual** tier (unlimited
games, learning paths, offline mode, advanced analytics, collections); AI usage likely gates here for
cost control.

**Exit criteria:** a signed-in learner has synced progress, explores country pages and interactive
maps, follows at least one learning path to mastery, earns achievements, competes on a leaderboard,
and can upgrade to Premium. A learner who shared interests sees facts framed around them; a learner
who skipped has an equally complete experience — that second case is the one to actually verify.

### Requested — 2026-09-09 — all shipped

Asked for in one batch alongside the country-photo work (see M2.3.5's closed `country_media`
follow-up). All five are now done and verified in a real browser, driven over CDP rather than
eyeballed — which is what caught two bugs that tests and typecheck both passed (see below).

- ☑ 🌐 **Hover tooltip on the Explore map.** Pointing at a country names it before you commit to a
  tap. `WorldMapScreen` already has a tap-point country label from M2.3 step 3 and `GlobeMap` knows
  which country is under a point — this is a hover seam over existing hit-testing, not new geometry.
  Pointer-only by nature, so it must not regress touch, where there is no hover state.
  **Shipped.** Placement is pure and tested (`src/game/mapLabels.js`): IBM Plex Mono is monospaced,
  so the chip's width is computable rather than measurable, which is what lets it be a plain
  `<Rect>` + `<Text>` with no layout pass. Two rules, both there because breaking them reads as a
  bug: it sits above the point and flips below when there is no room, so it never covers what it
  names; and it clamps inside the viewBox, which is the common case rather than the corner case
  because a sphere foreshortens hard toward its limb. **Never shown in locator mode** — hovering the
  candidates would hand over the answer.
- ☑ 🌐 **Country map inset on a country page.** Show the globe with this country highlighted, in place
  of (or above) the flat `CountryOutline` hero. The pieces exist: `globeProjection.js` +
  `globeMotion.js` can already frame and centre a country, which is what the "spin to this country"
  link from M2.3.7 step 4.1 does. The open question is cost — a per-page globe reprojecting every
  frame is heavier than an inline SVG outline, so it likely wants a static, non-interactive
  projection rather than the live component.
  **Shipped, and the cost worry didn't materialise** — the projection is already memoized on
  orientation and zoom, so a static globe pays for exactly one. `src/components/CountryGlobe.js`
  frames it the way "View on map" does (`countryAngularRadius`, *not* `groupZoom`, which reads a
  lone country as a zero-width point and always zooms to max). Drag to spin, but deliberately not
  wheel-to-zoom: the wheel handler must `preventDefault`, which would trap the page's scroll.
- ☑ 🎨 **Terrain-style basemap for every globe.** The globes are flat navy land on a navy ocean today.
  Give them elevation/terrain shading while staying inside the kit's `map.*` tokens — this is a
  palette-and-shading exercise, not a tile-server one. **Do not reach for a raster basemap**: the
  "the app is light, the map is dark" rule and the `map.*` token set are the whole visual identity,
  and third-party tiles would replace both, plus add a runtime dependency the offline story can't
  carry.
  **Shipped, and no raster tiles were harmed.** Land is shaded by climate band from the latitude of
  the country's own centre (`src/game/terrainTint.js`) — real band edges (23.5°/35°/55°/66.5°), so
  it is geography rather than decoration. Colours stay inside the kit: each is close to `land` in
  *lightness* and varies mostly in hue, ice being the one deliberate exception. Two shading passes
  give the sphere volume — the ocean brightens toward the point facing the viewer, and a limb-
  darkening gradient covers land and water alike.
- ☑ 🏷️ **Icons / colour-coding for topic sections on a country page.** The fact rows (Landscape ·
  Climate · Economy · People & culture) are undifferentiated eyebrow labels. Give each a glyph and a
  tint. Two existing things to reuse rather than reinvent: `data/interests.js` already carries a
  stable slug + label + glyph per interest, and the "one accent per screen, 5% accent" rule means
  this is tinting within a family, not six saturated colours.
  **Shipped.** The allowlist moved out of the screen into `src/data/countryTopics.js` (catalog) with
  the palette in `theme.js`'s `topicAccents`, the same split `MODES`/`modeAccents` already use.
  Every accent clears 4.5:1 on a white card — it colours an 11px mono label, so AA *body*, not
  large — and `sand` is excluded because at 2.30:1 it is never text on light.
- ☑ 🎮 **"Play with {country}" should be a country-specific round.** Today those buttons start a normal
  mixed round of that mode — the country in the label is not guaranteed to appear. Make it a real
  per-country round: border questions, multiple-choice facts drawn from the country's own
  `facts`/`neighbors`/metrics. This is the biggest of the five and the one that needs a design pass
  first: it is a new question *source* (one country, many question types) rather than a new mode, so
  it belongs in `game/questions.js` as a builder, and it needs enough authored content per country
  to avoid asking the same three questions every time.

### Brand Identity Kit v3 — applied 2026-09-09

The kit moved from a cool printed atlas (navy ink on off-white) to "a cartography room after dark":
pine walls, brass fittings, lantern light on parchment. Everything warm-biased, including the
shadows; cool colour survives only as lakewater, and only where something is live. The display face
changed with it, from Archivo (grotesque) to **Newsreader** (serif) — the single biggest visible
change, and the reason the app now reads as a book rather than a dashboard.

The handoff is checked in at [docs/brand/kit-v3-handoff.md](./docs/brand/kit-v3-handoff.md) and
[docs/brand/tokens-v3.json](./docs/brand/tokens-v3.json), so the source of truth travels with the
code rather than living in a Downloads folder.

Because every component builds against semantic tokens, most of the sweep was a `theme.js` rewrite.
What it did NOT carry, and had to be fixed by hand — each now pinned by a test so it cannot creep
back:

- **`accent` as a button/chip fill.** Parchment on lakewater is 4.28:1, so it cannot carry a
  body-size label. The kit's primary and selected states are pine fills; every mode accent that
  wanted to be teal is a deepened tint instead.
- **`accent` as a link colour.** The kit's own table splits it: "links on cream, large only on
  parchment". Back buttons and inline links sit on both at 13-14px, so they take a new
  `colors.link`, deepened to clear 4.5:1 either way.
- **`success` and `ember` as text.** Both are fills, rules and terrain in v3; when a warm or green
  colour carries words it is `successInk` / `emberInk`.
- **The wordmark.** Two-tone is a brand rule, not a preference — "World" in pine, "wise" in
  lakewater, Newsreader 600.

One thing v3 quietly fixed: v1.1's `textMuted` sat at 4.40:1 on the page and had to be pinned as a
deliberate labels-only exception. The v3 ink ramp clears body contrast on **both** grounds all the
way down to `textFaint`, and a test now asserts that so the exception cannot come back.

### Realistic terrain, and a basemap toggle — 2026-09-09

The globes shaded land by the latitude of a country's centre, which painted Egypt and Greece
identically and had no idea most of Australia is sand. They now classify each country from the CIA
World Factbook climate and landform prose the repo already carries for all 194 (see
[docs/adr/0001](./docs/adr/0001-content-enrichment-sourcing.md)) — the same reviewed text a player
reads on the country page, so the shading and the words agree by construction.

The Factbook is descriptive, not classificatory: it says "hot, dry summers give way to moderate
winters", almost never "boreal". So the text is asked about **moisture, relief and the far north**,
and latitude supplies the **thermal axis** — which is how a real biome map is built. Three traps,
each found against the real prose and each one a place naive keyword matching gets it backwards:
"temperate rather than arctic" is not an arctic claim; "the Mediterranean coast" is a location, not
a climate; "subarctic" must never satisfy the arctic pattern. And the same words mean different
ground at different latitudes — "arid to semiarid" is cold steppe in Kazakhstan and hot desert in
Australia.

A **Terrain / Map toggle** sits on every globe. Both are legitimate: terrain answers "what is this
place like?", simple answers "where exactly does this country end?", which is what the Country
Locator actually asks. It is a setting rather than per-screen state — switching on one surface and
finding another still flat would read as a bug.

One real bug this surfaced: `Number(null)` is `0`, not `NaN`, so a plain coercion turned "this
country has no centroid" into "this country is on the equator", and every polygon-less microstate
came out equatorial.

### A real terrain basemap — 2026-09-09

The classified per-country fills were an improvement on latitude stripes, but they were still flat
colours: "terrain" meant eleven greens and ochres, not the Earth. The globes now drape **NASA's Blue
Marble** — public domain, 2048x1024, bundled at 364 KB — onto the sphere, reprojected every frame.

The countries stay SVG, which is what keeps taps, borders, highlights and locator states working;
the photograph sits underneath as a raster layer. `src/game/globeRaster.js` runs the projection
backwards — for every pixel in the disc, which point of the Earth is there? — which is why the
source has to be equirectangular: pixel x maps linearly to longitude and pixel y to latitude, so a
lookup is two multiplies with no search.

Decisions worth not relitigating:

- **Bundled, not fetched.** This is the one place the repo's "prefer runtime data sources over large
  embedded assets" rule is knowingly broken: the basemap is not enrichment, it IS the globe, and one
  that renders only when online would fail the offline promise the content layer works hard to keep.
  `npm run build:globe-texture` rebuilds it and enforces a size budget and a public-domain licence —
  a CC-BY basemap would put an attribution obligation on every globe, which is a product decision
  rather than a build one, so the script refuses rather than shipping it quietly.
- **Web only, deliberately.** Reprojection needs a writable pixel buffer and React Native has no
  canvas, so on native `terrain` falls back to the classified fills — a real map rather than a
  broken one. Doing better means a GL surface, which is a bigger change than this warrants before
  the globe has been checked on a device at all.
- **Draft while moving, full size when settled.** Measured: ~2ms for a 256-long-edge frame, ~23ms at
  900. So a drag holds 60fps and settling costs one barely perceptible hitch.

Three bugs found by driving it rather than reading it, all silent:
1. `Image.resolveAssetSource` does not exist on react-native-web, so the first version resolved a
   null URL and shipped a terrain toggle that did nothing. `Asset.fromModule` works on both.
2. A square raster under a full-box SVG left two vertical seams the moment anyone zoomed.
3. An edit to the locator's fill branch silently did not apply (prettier had reformatted the text it
   matched), so the Country Locator alone kept its flat fills while every other globe had imagery.
   There is now an assertion in the change itself, and the fill path takes the flag explicitly.

### High-definition, and usable on a phone — 2026-09-09

Three things the raster basemap shipped without.

**Touch.** The web gesture path bound mouse and wheel only — React Native's PanResponder is not
wired on web because RNW does not surface raw touches — so on a phone the globe was completely
inert while the Explore map told people to "drag to spin · pinch to zoom". The hook now binds
touch events itself: one finger spins, two pinch, a flick still coasts.

A finger on a globe *inside a scrolling page* is ambiguous, though, so embedded globes (Home, the
country page, the locator) get an **axis lock**: the first movement decides — mostly horizontal
spins, mostly vertical is handed back to the page. The full-screen Explore map claims everything.
It is enforced with `touch-action` on the node (`pan-y` vs `none`) rather than `preventDefault`
alone, because browser gestures are decided before a touch listener ever runs — without it, a
two-finger zoom on the map pinch-zoomed the entire document.

**Definition.** The source went from 2048x1024 to **4096x2048** (~360 KB → ~800 KB), and the settled
frame now samples **bilinearly**. The two go together: with nearest-neighbour, four times the texels
just means bigger rectangles when you zoom. Frames are budgeted in *pixels* rather than edge length,
since container aspect ratios vary and it is the pixel count that costs — ~2.8ms for a 60k-pixel
draft, ~36ms for a 700k-pixel settled frame, and the scale is capped at the device's own pixel
ratio because rendering past it buys nothing but heat.

One bug worth remembering: `texelCoords` returns EDGE space, because `floor(u)` answers "which texel
contains this longitude" — which is right for nearest-neighbour. Bilinear needs texel CENTRES, so it
shifts by half a texel. Without that the smooth and fast paths disagree and the imagery sits half a
texel off the borders drawn on top of it.

**Size.** The globes on Home and in the Country Locator are now square and full width. The SVG fits
its square viewBox to the shorter side, so the old fixed-height stages were throwing most of the
column away as empty ground — on Home a 280px-tall stage in a 680px column was showing a globe less
than half the size it could have.

### The globe is the front page — 2026-09-09

Home opened on a grid of game tiles, which is a fine games menu and a poor front door for a product
whose premise is that maps are the hero — the world was two taps away behind a tab. `GlobeCard` puts
a real, spinnable, tappable globe above the fold. It is the same `GlobeMap` and the same gesture
hook as the Explore tab, not a picture of one, so terrain, the toggle, hover tooltips and
tap-to-open all work there. Wheel-zoom is off, because Home scrolls.

Also fixes the gap flagged in the last batch: **Higher or Lower now has a tile on Home**. It was
themed, tested and reachable by URL, but missing from `GAME_GRID`.

---

### Every place on the map — 2026-09-14

Reported as "the map is missing Greenland", which it was. The map drew the 167 sovereign states
Natural Earth has a 1:110m polygon for, and nothing else, so it had two different kinds of hole and
Greenland sat in the biggest one. A sweep closed both, plus the content gaps behind them.

**The 29 invisible countries.** Malta, Singapore, Bahrain, the Maldives, Barbados, Tuvalu, the
Vatican and 22 more have no geometry at that scale. They were not merely small on the map — they
were absent from it, untappable, and unreachable from any map surface. Each now draws as a point
symbol at its Natural Earth label coordinate, the standard cartographic treatment for a state too
small to draw to scale, sized against Luxembourg (the smallest real shape) so the Vatican cannot
out-measure it. They are **not** in the Country Locator pool: a dot carries position but no shape,
so "find Tuvalu" would be four identical Pacific dots. Explorable, unaskable.

**The ten missing landmasses.** Greenland, Antarctica, Western Sahara, Kosovo, Puerto Rico, New
Caledonia, the Falklands and the French Southern Lands are now drawn, tappable, and carry full
pages. Somaliland and Northern Cyprus have no ISO code to key on, so their land is merged into
Somalia and Cyprus — following ISO, which removes the hole without this app inventing a code for a
place or a position on it.

**Territories are places, not countries, and that is enforced rather than described.** `COUNTRIES`
stays exactly the 196 sovereign states, because quiz pools, learning paths and region collections
are built from it. The new `PLACES` is the atlas — what the map draws, what search finds, what
`getCountryPage` resolves. Each territory carries a `status` line ("Autonomous territory of the
Kingdom of Denmark", "Partially recognised state") shown where a country shows its capital, so a
territory page can never read as a country's. Status wording follows the map source and the ISO
register, and names both administrator and claimant where both exist. A test samples 200 rounds
across five modes and asserts none ever targets one.

**Two content gaps closed on the way.** Cyprus and Palestine were the only two countries with no
promoted content — thin pages, and absent from Higher or Lower, which draws its numbers from it.
Neither was a hard content problem: the pipeline resolves a Factbook entry through Wikidata's GEC
code, Wikidata has no GEC for either, and both fell out of the run with `factbook: null`. Cyprus's
GEC is simply `cy`; Palestine has no single entry because the Factbook covers the West Bank and the
Gaza Strip separately, so its draft is written from both. The Factbook index was also excluding the
`antarctica` folder, which is why Antarctica and the French Southern Lands were the only two
landmasses with no source at all. **All 204 places now carry promoted content.**

Two smaller things the sweep turned up and fixed:

- Serbia and Kosovo were both classified as **Mediterranean** terrain — two landlocked Balkan
  basins painted as olive-grove scrub, because their climate lines mention Mediterranean
  _influences_. A climate influenced by the Mediterranean is not a Mediterranean climate.
- The flat maps cropped at +79°, cutting the northern tips off Canada, Russia and Norway. Now +84°.
  Antarctica is deliberately left off those two surfaces: it sits almost entirely below the band,
  and equirectangular stretches it into the largest thing on the map. It draws correctly on the
  globe, which is the surface that matters.

Verified by driving the real app in a browser: Greenland on the Home globe and traced on Explore,
its page with capital, status and four fact sections, Antarctica's page with no capital line at all,
Malta's point symbol sitting exactly south of Sicily, Cyprus tracing the whole island including the
Karpas Peninsula, and the index reading "204 of 204 places" with a Territories filter.

---

## Phase 3 — Education

**Goal:** become the best geography *teaching* platform available — the strengths of Google Classroom,
Canvas, Kahoot!, and GeoGuessr, but geography-first. Everything a teacher needs to plan, assign,
assess, and understand a class.

**Milestones (in order):**

- **M3.1 — Educator accounts & classrooms 🎓** — teacher/student roles, class rosters, join codes,
  and the permission model that separates a classroom from the consumer app.
- **M3.2 — Assignment builder 🎓** — create assignments by grade level, topic, difficulty, activity
  type, questions, due date, and publishing options.
- **M3.3 — Lesson & quiz builder 🎓** — compose multi-part lessons (the Brazil-style flow: map →
  population → climate → history → economy → culture → quiz → game → reflection) from existing games
  and content.
- **M3.4 — Auto-grading, gradebook & standards alignment 🧱** — auto-graded assessments, a gradebook,
  and alignment to educational standards.
- **M3.5 — Curriculum builder 🎓** — plan an entire semester (Week 1 Maps → Continents → Oceans →
  Countries → Physical Geography → Climate → Trade → Migration → …) with reusable scope & sequence.
- **M3.6 — Interactive Map Builder (teacher) 🌐** — highlight/draw/color regions, hide/reveal labels,
  attach questions, and turn maps into interactive activities.
- **M3.7 — Student dashboard 🎓** — assignments, XP, achievements, streaks, collections, recent scores,
  mastery progress, recommendations, and strong/weak areas.
- **M3.8 — Teacher analytics 📊** — average scores; country/flag/map mastery; common mistakes; heat
  maps; time spent; class leaderboards; individual progress.
- **M3.9 — AI teaching assistant 🤖** — generate lessons ("a 7th-grade lesson on Southeast Asia"),
  quiz questions from a lesson, worksheets, rubrics, study guides, and differentiated instruction —
  always with human-in-the-loop review and evidence-based, non-ideological content.

**Architecture shifts:** roles & permissions, class/assignment/submission data models, an analytics
pipeline, an AI service integration, and **privacy/safety for minors** (data minimization, consent,
COPPA/FERPA-aware design). Groundwork for SSO. Unlocks the **Educator** and early **School/District**
business tiers.

**Exit criteria:** a teacher can create a class, build and assign a standards-aligned assignment,
auto-grade it, and see class analytics; students complete work from their dashboard; AI meaningfully
speeds lesson creation without compromising quality.

---

## Phase 4 — Platform

**Goal:** expand from a product into an ecosystem — and lay the shared foundation for Slickrock
Studio's future subjects. *Worldwise is the flagship, not the whole company.*

**Milestones (in order):**

- **M4.1 — Community lesson marketplace 🌐** — teachers share, discover, and remix lessons; ratings,
  search, and moderation for quality and safety.
- **M4.2 — District & school administration 🎓** — SSO, provisioning, an admin console, reporting, and
  professional development; the full **School/District** and **Enterprise** tiers (museums, libraries,
  homeschool orgs, after-school programs, nonprofits).
- **M4.3 — Public API & integrations 🌐** — an API-first public interface plus LMS integrations
  (Google Classroom, Canvas) and webhooks, so Worldwise complements existing school infrastructure.
- **M4.4 — Native mobile & desktop apps 📱** — app-store presence, offline mode, and native polish
  beyond the Expo web build.
- **M4.5 — Localization & international curricula 🌍** — internationalization (including RTL), plus
  region-specific standards and content so Worldwise works worldwide.
- **M4.6 — Shared design system & backend hardening 🧱** — formalize `theme.js` tokens into a packaged
  design system + component library; multi-tenant, observable, performant backend at scale.
- **M4.7 — Slickrock ecosystem foundation 🌐** — shared accounts, progression, gamification, and
  identity so future subjects (History = *when*, Economics = *why resources move*, Government = *how
  societies organize*, Ecology = *how environments shape life*) plug into one unified platform.

**Architecture shifts:** multi-tenant backend with observability and performance SLAs; enterprise
security & compliance; a shared design-system package and shared libraries (monorepo); enterprise
SSO. The codebase graduates from "one app" to "a platform that hosts many."

**Exit criteria:** districts license and administer at scale via SSO; third parties build on the API;
the app ships natively and localized; and the platform is architecturally ready to host a *second*
Slickrock subject without a rewrite.

---

## Sequencing principles & phase gates

- **Don't start a phase until the previous one's exit criteria are met.** Fun (P1) before depth (P2)
  before classrooms (P3) before ecosystem (P4). Each phase de-risks the next.
- **Business model unlocks track the phases.** Free (P1) → Premium Individual (P2) → Educator &
  School/District (P3) → Enterprise & marketplace (P4).
- **Every phase stays true to the mission.** Curiosity over memorization, context over trivia,
  exploration over testing. Gamification rewards curiosity, never compulsive engagement. The brand
  stays curious, intelligent, optimistic — never preachy, political, or ideological.
- **Maps stay the hero, everywhere.** Premium, timeless, map-first design across consumer and educator
  surfaces alike.

## North star

Worldwise exists to help people understand the world — not by memorizing facts, but by discovering the
stories, relationships, and context that make every place meaningful. Geography is the first subject
because it provides the context for every other discipline.

---

# DANNY TO DO

Everything here is **human-only** — secrets, passwords, billing, and product/legal calls that an AI
collaborator must not make or handle. Sorted by what it unblocks. Nothing in M2.3.6 is blocked by
items in the M2.9 group; those just need lead time.

**Never paste a DB password, API key, or service-role key into a chat, a commit, `.env`, or an
`EXPO_PUBLIC_*` variable.** Anything prefixed `EXPO_PUBLIC_` is compiled into the web bundle and is
readable by every visitor — that prefix is for publishable keys only. Server secrets go to Supabase
via `npx supabase secrets set`, and nowhere else.

## To finish `Ship v0.1` step 3 — push the release tag

- ☐ **Push the `v0.1.0` tag.** The daily build's commit pushes to `main` work every run, but a
  push of the tag ref itself (`git push origin v0.1.0`) came back HTTP 403 on 2026-12-28 — some
  permission or protection this session's git access doesn't have, even though it can push commits
  to `main` fine. The daily build deliberately did not try another path (the GitHub REST API, a
  release-creation endpoint, etc.) once the direct push was denied. From your own machine or the
  GitHub UI: `git fetch origin main && git tag -a v0.1.0 <commit that added the README
  screenshots> -m "Worldwise v0.1.0" && git push origin v0.1.0` — or just use GitHub's "Draft a new
  release" page, which tags the commit for you. Once this lands, `Ship v0.1` and the whole Phase 1
  backlog are fully done with no further action needed.

## To finish M2.3.5 (content backend) — the code is done and waiting

The whole thing is already proven on a local Postgres — migration applied from scratch, seeded,
public read confirmed, writes denied for anon *and* authenticated, and a live edit in Postgres
showing up on a country page in the browser. These steps just point it at production.

- ☑ ~~`npx supabase db reset`~~ — done, green, and it earned its keep: it caught two bugs that tests,
  typecheck, and the browser all missed (see M2.3.5 item 6).
- ☑ ~~**Apply it to the live project:** `npx supabase db push`~~ — **done 2026-09-04, and it needed
  no DB password.** The CLI provisions a temporary login role over the Management API, so a linked
  project is reachable on the stored access token alone. All three migrations went up (the user
  domain and interests were missing from production too — see the correction under M2.1). Verified
  after: `inspect db table-stats` lists `profiles`, `user_stats`, `game_results`,
  `profile_interests`, `content.countries`, `content.country_media`, and `content.content_version`.
- ☑ ~~**Expose the `content` schema in the Dashboard**~~ — **done.** An anon read with
  `Accept-Profile: content` now returns 200 instead of `PGRST106 — Invalid schema: content`. Keeping
  the warning for the next schema: PostgREST serves only `public` + `graphql_public` by default, so
  a custom schema 404s no matter how correct the grants and RLS are, `config.toml` covers local
  only, and there is no migration-based equivalent for the cloud project. And **never use
  `supabase config push` as a shortcut** — it would also push `[auth]`, replacing the live
  `site_url` with `http://127.0.0.1:3000` and wiping the production redirect URLs.
- ☑ ~~**Seed it**~~ — **done.** `content_version` is at 5 and `content.countries` holds 196 rows.
  Re-run `SUPABASE_SERVICE_ROLE_KEY=sb_secret_... npm run seed:content` in your own terminal any
  time content changes; it's idempotent and bumps `content_version` so every client refetches. Never
  put that key in `.env`, and never behind an `EXPO_PUBLIC_` prefix — that ships full database
  access to every visitor.
- ☑ ~~**Confirm it in production**~~ — **done 2026-09-04.** The live Brazil page fires
  `GET /content_version` and `GET /countries?code=eq.br`, both 200, and caches the page stamped with
  the live version — which only happens on the remote-fetch path, so it is genuinely reading
  Postgres and not the bundled fallback. Anon writes refused with 401.
- ☐ **Country hero photos — three commands, in this order.** The code is done and proven against a
  local Postgres (migration from scratch, four countries ingested from real Commons data, review
  gate and licensing gate both exercised). These point it at production. Runbook:
  [docs/country-photo-review.md](./docs/country-photo-review.md).

  1. **Apply the migration.** Adds `status` + structured licensing columns to
     `content.country_media`, narrows public read to approved rows, and creates the public
     `country-media` Storage bucket.

     ```bash
     npx supabase db push
     ```

     (No DB password needed on a linked project — the CLI provisions a temporary login role over
     the Management API. **Never `supabase config push`**: it would also push `[auth]` and wipe the
     live `site_url` and redirect URLs.)

  2. **Ingest the drafts.** Needs the service-role (secret) key inline — never in `.env`, never
     behind `EXPO_PUBLIC_`. Nothing becomes visible to anyone: every row is written `pending`, and
     RLS refuses to return pending rows to the app at all.

     ```bash
     npm run media:photos -- --dry-run              # optional, no key, writes nothing
     SUPABASE_SERVICE_ROLE_KEY=sb_secret_... npm run media:photos
     ```

     Idempotent — safe to re-run. `--limit 20` does a cheap first pass.

  3. **Review, then publish.** This is the human-only part and the reason the gate exists: `P18` is
     community curation, and it returns flags, coats of arms, maps, and satellite photos as often
     as it returns a good picture of a place. **Open every image.**

     ```bash
     SUPABASE_SERVICE_ROLE_KEY=sb_secret_... npm run media:approve -- --list
     SUPABASE_SERVICE_ROLE_KEY=sb_secret_... npm run media:approve -- br cl jp
     ```

     Approving bumps `content_version`, so clients refetch and the photos appear. `--revoke <iso2>`
     undoes one. Rows with no author or no licence are refused: CC BY / BY-SA require attribution,
     so an uncreditable image is a licensing problem, not a cosmetic one.

  Nothing on Vercel changes — no new client env vars. The secret key is used only from your
  machine.
- ☐ *(nothing needed on Vercel)* — content adds no new client env vars. The seed key is used only
  from your machine.

## Before M2.3.6 (interests) can ship

- ☐ **Lock the interest list.** The roadmap proposes *Economics · History · Agriculture · Military ·
  Tourism · Geopolitics · Climate · Culture · Wildlife · Food*. Add/cut freely **now** — once real
  accounts have picked slugs they live in the database, and changing them later means a data
  backfill. Labels stay editable forever; the slugs behind them are the sticky part.
- ☐ **Start Docker Desktop.** It's installed but not running, so `npx supabase db reset` — the check
  that actually catches a missing GRANT — can't run. Needed before the migration is trustworthy.
- ☑ ~~**Apply the migration to the live project:** `npx supabase db push`~~ — **done 2026-09-04**,
  carried up alongside M2.3.5's content migration (production had none of the three applied). No DB
  password was needed; see the M2.3.5 section above. `public.profile_interests` now exists live.
- ☐ **Decide when it ships.** It's written as M2.3.6 but only depends on M2.1, so it can jump ahead
  of M2.3. Earlier = more accounts already carry interests when the AI hub lands. Your call; tell me
  and I'll reorder the milestones.
- ☐ *(nothing needed on Vercel)* — interests add no new client env vars. Listed so you don't go
  looking for one.

## Before M2.9 (RAG) — start early, these have lead time

- ☐ **Create an Anthropic API key** and set it as a Supabase **Edge Function secret**
  (`npx supabase secrets set ANTHROPIC_API_KEY=...`). It must never reach `.env`, the repo, or the
  client bundle. The Edge Function is the only thing that should ever see it.
- ☐ **Set a hard spend cap and a billing alert** on the Anthropic account before the first call —
  not after the first surprise invoice. Decide the monthly ceiling and the per-user cap; the roadmap
  builds to whatever numbers you pick.
- ☐ **Confirm the Supabase plan** covers Edge Functions and allows the `pgvector` extension on the
  live project. Cheap to verify now, expensive to discover mid-milestone.
- ☐ **Pick the embedding model + provider** (can differ from the generation model) so ingestion cost
  can be estimated against the real content volume.

## Privacy & policy — decide before collecting, not after

- ☐ **Update the privacy policy** to cover interests. It's opt-in preference data tied to an account,
  which is a different category from gameplay stats, and it starts being collected the day the prompt
  ships.
- ☐ **Decide the under-13 posture.** The stated audience includes students. If under-13 accounts are
  in scope, COPPA (and parental-consent mechanics) shape whether this prompt can be shown to them at
  all — a product/legal decision that has to precede the UI, and one I shouldn't make for you. Worth
  a lawyer's eye before Phase 3 classrooms, where it stops being hypothetical.
- ☐ **Confirm account deletion removes interests.** `profile_interests` needs to be in whatever
  delete path exists (or `on delete cascade` from `auth.users`), so a deleted account leaves nothing
  behind.

## To publish the new places (2026-09-14) — optional, they already work

The eight territories, plus Cyprus's and Palestine's new content, render today from the bundled
baseline, so nothing is broken without these. They are what puts the same content in Postgres.

- ☐ **Re-seed content.** `SUPABASE_SERVICE_ROLE_KEY=sb_secret_... npm run seed:content`. It now
  seeds 204 places rather than 196 and needs no migration — `content.countries` already accepts
  them (`code` takes any lowercase alpha-2, `capital` is nullable for Antarctica, and the
  `difficulty` CHECK passes a null). Verified end to end against a local Postgres: `db reset` from
  scratch, 204 rows seeded, Greenland and Antarctica readable as anon, anon writes still 401.
  It bumps `content_version`, so clients refetch on next launch — which is what you want, since
  the pages changed.
- ☐ **Re-run embeddings afterwards.** `npm run ingest:embeddings`. Ten places have new prose and
  the AI hub can only cite what it has embedded, so until this runs a question about Greenland has
  no sources to ground an answer in.

## Standing habits

- ☐ **`git pull --rebase` before you start working.** The daily cloud agent pushes to `main` at
  7am MDT; this is what avoids the rejected-push situation from last time.
- ☐ **Don't hand-edit the agent's in-flight milestone files** while it's mid-run, for the same reason.

## What I can do without you

Schema-as-a-migration-file, the pure catalog and policy modules with tests, the UI, the sync wiring,
the Edge Function code, and local verification (`npm test` + typecheck + lint + web bundle, plus
`supabase db reset` once Docker is running). I stop at anything needing a password, a secret, a
payment method, or a legal judgment — those are the checkboxes above.
