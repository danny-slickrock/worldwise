// PURE entitlements — which games a given account tier may play.
//
// The product shape: four free games — Flag Guesser, Capital Quiz, Shape
// Guesser, Country Locator — plus Daily and a country round, and everything
// else Pro. What this module is NOT, yet, is a paywall. Every account is
// created `pro`, so `isUnlocked` answers `true` for everything a real player
// will ask it about today; the gating is cosmetic this pass — Home's "Unlock
// Pro" shelf and PRO badges — and the switch that makes it real is DEFAULT_TIER.
//
// Building the seam before the wall is deliberate. A tier check retrofitted
// later has to be threaded through every play entry point at once, which is
// exactly the kind of change that misses one. This way the call sites exist
// and are exercised from day one; flipping the default is the only edit that
// turns the badge into a lock.
//
// Pure by the load-bearing convention (see CLAUDE.md): no React, no storage,
// no network, so test/engine.test.js can drive it in plain Node.

// The two account tiers. Ordered free -> pro, so a future "does tier A cover
// tier B?" question is an index comparison rather than a special case.
export const TIERS = ["free", "pro"];

// Every account is pro until the paywall ships. See the module header.
export const DEFAULT_TIER = "pro";

// Mode -> the tier that unlocks it. This is the catalog: the single place that
// knows a game's commercial status, so no screen has to carry a hardcoded list
// of which games are behind the wall.
//
// `daily` and `country` are deliberately absent-as-free rather than missing:
// Daily is the app's habit loop and a country round is reached from a country
// page, so neither is ever a thing you buy.
export const MODE_TIERS = {
  // The free four. Ordered as Home lists them: the free games render as one
  // full-width card each, in this order.
  flag: "free",
  capital: "free",
  shape: "free",
  locator: "free",
  // The habit loop, and the round reached from a country page. Free, never
  // listed on Home's game stack (each has its own entry point).
  daily: "free",
  country: "free",

  // Pro. Ordered as Home's "Unlock Pro" grid lists them. Every one of these is
  // a built, playable game — the pro shelf is a commercial split, not a
  // roadmap, so none is flagged "coming".
  //
  // Capital Reverse stays its own game rather than folding into Capital Quiz:
  // "which country has this capital?" is a different recall direction, and it
  // is one of the cheapest Pro games to keep.
  capitalReverse: "pro",
  higherLower: "pro",
  nameEveryCountry: "pro",
  identifyAllFlags: "pro",
  // M2.7's breadth games (per-country facts), then its feature-based games
  // (a river/range/ocean touches several countries).
  currency: "pro",
  language: "pro",
  nationalAnimal: "pro",
  foodOrigin: "pro",
  city: "pro",
  river: "pro",
  mountain: "pro",
  ocean: "pro",
  // Phase 1 backlog, Landmark Quiz. A new bonus game, same commercial slot
  // as every mode added since the free four — unlike the six above, its
  // content is real, licensed photography (ADR 0006), never hand-compiled,
  // so it carries no `comingSoon` flag in MODES even while the approved pool
  // stays thin.
  landmark: "pro",
};

// The two lists, derived rather than retyped. A mode added to MODE_TIERS shows
// up here automatically, which is what stops the catalog and the lists drifting.
export const FREE_MODES = Object.keys(MODE_TIERS).filter((m) => MODE_TIERS[m] === "free");
export const PRO_MODES = Object.keys(MODE_TIERS).filter((m) => MODE_TIERS[m] === "pro");

// Is this mode behind the pro wall? One predicate, so a component never has to
// remember whether the catalog stores a tier or a boolean.
//
// An UNKNOWN mode answers false. A mode missing from the catalog is a bug in
// the catalog, and the safe failure for a geography game is to let someone
// play — locking a game nobody meant to lock is the worse outcome, and a
// silently free game shows up in the "every mode is catalogued" test below.
export const isProMode = (mode) => MODE_TIERS[mode] === "pro";

// Coerce anything read back from storage into a valid tier, mirroring
// normalizeSettings' own rule: an unrecognised value falls back rather than
// being trusted. A corrupt tier string must not decide what someone can play.
export const normalizeTier = (raw) => (TIERS.includes(raw) ? raw : DEFAULT_TIER);

// THE question: may an account on `tier` play `mode`?
//
// pro unlocks everything; free unlocks exactly the free catalog. The tier is
// normalized on the way in, so a caller that reads straight from storage and
// forgets to sanitize gets the safe answer rather than `undefined`.
export function isUnlocked(mode, tier = DEFAULT_TIER) {
  return normalizeTier(tier) === "pro" ? true : !isProMode(mode);
}

// Every mode this tier may play, in catalog order. For a surface that renders
// a list rather than asking about one game — a hub, a picker, a marathon menu.
export function unlockedModes(tier = DEFAULT_TIER) {
  return Object.keys(MODE_TIERS).filter((mode) => isUnlocked(mode, tier));
}

// Features, as opposed to games, that a tier unlocks. Same catalog idea as
// MODE_TIERS: the one place that knows a feature's commercial status.
//
//   questionCount — choosing how many questions a round has (2 to unlimited).
//                   The free tier plays the fixed ROUND_LENGTH.
export const FEATURE_TIERS = {
  questionCount: "pro",
};

// May an account on `tier` use `feature`? An UNKNOWN feature answers false —
// the opposite of isProMode's unknown-mode rule, deliberately: an unknown game
// is a catalog bug that should fail open (let them play), but an unknown
// feature is something nobody has decided to give away.
export function hasFeature(feature, tier = DEFAULT_TIER) {
  const needs = FEATURE_TIERS[feature];
  if (!needs) return false;
  return needs === "free" || normalizeTier(tier) === "pro";
}
