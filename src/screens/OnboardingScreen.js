// Phase 1 backlog — Onboarding, step 4 (the full screen content). Step 3 built
// the seam — a focus-mode takeover rendering just ONBOARDING_STEPS[0] and a
// single "Get started" action, so the chunk shipped a real, working screen
// rather than a dead end. This expands that same file and the same
// `onContinue` into the real welcome → how-it-works → streak carousel over
// ALL of ONBOARDING_STEPS, plus one more card: a difficulty pick reusing
// DIFFICULTIES/isValidPracticeDifficulty from constants.js/
// practicePrefsPolicy.js (the exact set PracticePrefsScreen's own chip row
// already uses — no second difficulty concept).
//
// Deliberately NOT wired to practicePrefs yet — that's step 5. This step
// only has to let a first-run player PICK one; `onContinue(difficulty)`
// already hands the choice up, but App.js's current call site
// (`onContinue={() => setOnboardingActive(false)}`) ignores the argument,
// exactly like every other arrow function that doesn't need it. Step 5 is
// the one-line change that starts reading it.
//
// Skip carries equal weight to Continue, the same InterestsScreen rule this
// repo already pins elsewhere: a skipped answer is a valid answer. Skip ends
// the WHOLE carousel immediately rather than just the current card, since
// onboarding is only ever shown once (resolveOnboarding() already marks it
// complete the moment it's shown, not when it's finished) — there is no
// "skip this card, see the next one" state worth having.
//
// Step 6.4 (transitions): the screen had no motion of its own beyond the
// per-step FadeInUp cascades, unlike every other milestone's closing screen
// (CountryPageScreen, LearningPathScreen, AchievementsScreen). It now
// fades/rises in on mount and fades/settles out before handing control back
// to App.js — via a screenAnim value and a finish() that animates out THEN
// calls onContinue(difficulty), the same screenAnim/handleExit shape those
// screens use, just keyed off onContinue (with its argument) instead of
// onExit. The two existing FadeInUp blocks now pass rise={0} so the screen's
// own rise isn't compounded with each one's, the same convention those
// screens' inner cascades already follow.
import React, { useEffect, useRef, useState } from "react";
import { Text, View, StyleSheet, ScrollView, Animated, Easing } from "react-native";
import { colors, spacing, radius, type, elevation, motion, themed, onFill } from "../theme";
import { MaterialSurface } from "../components/Material";
import Container from "../components/Container";
import FadeInUp from "../components/FadeInUp";
import PressableTint from "../components/PressableTint";
import Wordmark from "../components/Wordmark";
import { ONBOARDING_STEPS } from "../game/onboardingPolicy";
import { DIFFICULTIES, DEFAULT_DIFFICULTY } from "../constants";

// One more card than ONBOARDING_STEPS: the difficulty pick. It isn't "how to
// play" copy, so it doesn't belong in onboardingPolicy.js's pure content
// list — it's a UI step over an existing catalog, the same way
// PracticePrefsScreen's difficulty row is UI over that same catalog.
const TOTAL_STEPS = ONBOARDING_STEPS.length + 1;
const DIFFICULTY_STEP = ONBOARDING_STEPS.length;

export default function OnboardingScreen({ onContinue }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY);

  const isDifficultyStep = stepIndex === DIFFICULTY_STEP;
  const isLastStep = stepIndex === TOTAL_STEPS - 1;
  const step = isDifficultyStep ? null : ONBOARDING_STEPS[stepIndex];

  // Fade/rise-in on open, fade/settle-out on close — same shape as
  // CountryPageScreen/LearningPathScreen/AchievementsScreen (M2.2/M2.4/M2.5
  // step 6.4). onContinue takes an argument here, so the settled callback is
  // a closure rather than onContinue passed straight to .start().
  const screenAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(screenAnim, {
      toValue: 1,
      duration: motion.duration.ui,
      easing: Easing.bezier(...motion.easing),
      useNativeDriver: true,
    }).start();
  }, [screenAnim]);

  function finish() {
    Animated.timing(screenAnim, {
      toValue: 0,
      duration: motion.duration.micro,
      useNativeDriver: true,
    }).start(() => onContinue(difficulty));
  }

  function handleContinue() {
    if (isLastStep) finish();
    else setStepIndex((i) => i + 1);
  }

  const screenStyle = {
    opacity: screenAnim,
    transform: [
      { translateY: screenAnim.interpolate({ inputRange: [0, 1], outputRange: [motion.rise, 0] }) },
    ],
  };

  return (
    <Animated.View style={[styles.wrap, screenStyle]}>
      <MaterialSurface name="paper" style={styles.surface}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Container>
            {stepIndex === 0 && <Wordmark size={40} style={styles.lockup} />}

            {/* The screen itself already rises (screenStyle above); these
                two blocks pass rise={0} so their own entrance only fades,
                the same convention CountryPageScreen/AchievementsScreen's
                inner blocks follow, to avoid stacking transforms into a
                wobble. */}
            <FadeInUp key={stepIndex} rise={0}>
              {isDifficultyStep ? (
                <>
                  <Text style={styles.kicker}>Last thing</Text>
                  <Text style={styles.title}>How hard should it be?</Text>
                  <Text style={styles.tagline}>
                    You can always change this later in Settings — this just picks a starting
                    point.
                  </Text>
                  <View style={styles.grid}>
                    {DIFFICULTIES.map((d) => {
                      const active = difficulty === d.key;
                      return (
                        <PressableTint
                          key={d.key}
                          onPress={() => setDifficulty(d.key)}
                          style={[styles.chip, active && styles.chipActive]}
                          accessibilityRole="button"
                          accessibilityLabel={d.label}
                        >
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>
                            {d.label}
                          </Text>
                        </PressableTint>
                      );
                    })}
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.kicker}>
                    {stepIndex === 0 ? "Welcome" : `Step ${stepIndex + 1} of ${TOTAL_STEPS}`}
                  </Text>
                  <Text style={styles.title}>{step.title}</Text>
                  <Text style={styles.tagline}>{step.body}</Text>
                </>
              )}
            </FadeInUp>

            <View style={styles.dots}>
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <View key={i} style={[styles.dot, i === stepIndex && styles.dotActive]} />
              ))}
            </View>

            <FadeInUp delay={160} rise={0}>
              <View style={styles.actions}>
                <PressableTint
                  onPress={finish}
                  radius={radius.pill}
                  style={styles.skip}
                  accessibilityRole="button"
                  accessibilityLabel="Skip"
                >
                  <Text style={styles.skipText}>Skip</Text>
                </PressableTint>
                <PressableTint
                  onPress={handleContinue}
                  radius={radius.pill}
                  style={styles.cta}
                  accessibilityRole="button"
                  accessibilityLabel={isLastStep ? "Get started" : "Continue"}
                >
                  <Text style={styles.ctaText}>{isLastStep ? "Get started" : "Continue"}</Text>
                </PressableTint>
              </View>
            </FadeInUp>
          </Container>
        </ScrollView>
      </MaterialSurface>
    </Animated.View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    wrap: { flex: 1 },
    surface: { flex: 1 },
    scroll: { flex: 1 },
    content: { flexGrow: 1, justifyContent: "center", padding: spacing(6) },
    lockup: { alignSelf: "center", marginBottom: spacing(6) },
    kicker: { ...type.eyebrow, fontSize: 12, textAlign: "center" },
    title: { ...type.h1, fontSize: 30, textAlign: "center", marginTop: spacing(1), lineHeight: 36 },
    tagline: {
      ...type.caption,
      fontSize: 16,
      textAlign: "center",
      marginTop: spacing(3),
      lineHeight: 24,
    },

    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: spacing(2.5),
      marginTop: spacing(6),
    },
    chip: {
      paddingVertical: spacing(3),
      paddingHorizontal: spacing(4),
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceRaised,
      ...elevation(1),
    },
    chipActive: { backgroundColor: colors.brand, ...elevation(2) },
    chipText: { ...type.body, color: colors.text },
    chipTextActive: { color: onFill(colors.brand) },

    dots: {
      flexDirection: "row",
      justifyContent: "center",
      gap: spacing(2),
      marginTop: spacing(7),
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.borderSolid,
    },
    dotActive: { backgroundColor: colors.brand, width: 20 },

    actions: { flexDirection: "row", gap: spacing(3), marginTop: spacing(6) },
    skip: {
      flex: 1,
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.pill,
      paddingVertical: spacing(3.5),
      alignItems: "center",
      ...elevation(1),
    },
    skipText: { ...type.body, color: colors.brand },
    cta: {
      flex: 1,
      backgroundColor: colors.brand,
      borderRadius: radius.pill,
      paddingVertical: spacing(3.5),
      alignItems: "center",
      ...elevation(2),
    },
    ctaText: { ...type.body, color: onFill(colors.brand) },
  })
);
