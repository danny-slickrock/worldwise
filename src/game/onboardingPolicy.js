// Phase 1 backlog — Onboarding, step 1: pure first-run gate + "how to play"
// content. No RN, no storage, no network — the same reasoning
// interestPrompt.js (M2.3.6) is built on: the anti-nag decision has to be
// testable under plain tsx, since it's the part most likely to get wrong if
// it's inlined into a screen instead of pulled out and pinned by a test.
//
// Onboarding is DEVICE-level, not account-level — unlike the interests
// prompt, which only ever asks a signed-in account (there'd be no account to
// attach a skip to otherwise). A first-run welcome has to work before anyone
// has signed in at all, so this gate carries no `signedIn` check.

// Resolve whether to show onboarding this launch, and whether to record that
// it's been shown. Same two-field shape as resolveInterestPrompt(), and the
// same reason: `markComplete` is true the moment onboarding is SHOWN, not
// only once someone finishes it, so leaving mid-way (Back, or just closing
// the tab) still counts as having seen it. One welcome, ever, no matter how
// it ends.
export function resolveOnboarding({ hydrated = false, completedAt = null } = {}) {
  const quiet = { show: false, markComplete: false };

  // Not hydrated: local storage hasn't answered yet, so we don't know
  // whether this device has already onboarded. Showing it here would flash
  // the welcome screen at a returning player on every cold start.
  if (!hydrated) return quiet;

  // Already onboarded. This is the whole point.
  if (completedAt) return quiet;

  return { show: true, markComplete: true };
}

// --- "How to play" content (pure data) -------------------------------------
// One step per core mechanic, broad-to-specific: what the app is for, how a
// round works, why the context card matters, and that progress carries
// across modes and devices. Kept as data so a later screen is a renderer,
// not a place new copy gets hand-typed into JSX.
export const ONBOARDING_STEPS = [
  {
    key: "welcome",
    title: "Explore the world, one question at a time",
    body:
      "Worldwise turns geography into a game — flags, capitals, shapes, and more. " +
      "Every answer comes with a bit of context, not just a score.",
  },
  {
    key: "play",
    title: "Pick a game, answer, and see why it matters",
    body:
      "Each round asks a handful of questions. After every answer, a short card " +
      "explains why that fact is worth knowing — that's the part that sticks.",
  },
  {
    key: "streak",
    title: "Come back daily to build a streak",
    body:
      "A new Daily Challenge appears every day. Keep your streak alive, and your " +
      "progress follows your account across devices once you sign in.",
  },
];
