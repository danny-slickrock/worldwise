// Phase 1 backlog — Onboarding, step 2: AsyncStorage IO for the "completed"
// flag feeding game/onboardingPolicy.js's resolveOnboarding(). Mirrors
// storage/interests.js's INTERESTS_ASKED_KEY shape exactly: a single
// timestamp-or-null, read on hydrate and written the moment onboarding is
// shown (see onboardingPolicy.js for why that's on show, not on finish).
//
// Device-local on purpose, same tradeoff interests.js documents: onboarding
// has to work before anyone has signed in, so there's no account to attach
// this to, and a second device will welcome its player once more.
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ONBOARDING_COMPLETED_KEY = "worldwise.onboarding.completed.v1";

// When onboarding was last shown, or null if it never has. Never throws — an
// unreadable flag reads as "not shown", which risks one extra welcome rather
// than silently suppressing the only one a new player would ever see.
export async function loadOnboardingCompletedAt() {
  try {
    return (await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY)) || null;
  } catch {
    return null;
  }
}

// Record that onboarding has been shown. Call this the moment it opens, not
// once it's finished — resolveOnboarding()'s markComplete fires on show.
export async function markOnboardingCompleted(now = new Date().toISOString()) {
  try {
    await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, now);
  } catch {
    /* storage unavailable (e.g. private mode) — worst case they see it once more */
  }
}
