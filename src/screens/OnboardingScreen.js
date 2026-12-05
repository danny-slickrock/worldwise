// Phase 1 backlog — Onboarding, step 3 (the navigation seam): the screen App.js
// takes over the whole frame with — no AppChrome, no tab bar, no way out but
// "Get started" — the moment resolveOnboarding() (game/onboardingPolicy.js)
// says this device has never been welcomed. It owns its own page ground
// (MaterialSurface "paper") precisely because AppChrome, which normally
// supplies that, never mounts underneath it.
//
// Deliberately minimal: just the welcome card (ONBOARDING_STEPS[0]) and one
// action. Step 4 expands this into the full welcome → how-it-works → streak
// carousel plus a difficulty pick, reusing this exact seam rather than a new
// one — the carousel's "Continue" on its last card is this same onContinue.
import React from "react";
import { Text, StyleSheet, ScrollView } from "react-native";
import { colors, spacing, radius, type, elevation, themed, onFill } from "../theme";
import { MaterialSurface } from "../components/Material";
import Container from "../components/Container";
import FadeInUp from "../components/FadeInUp";
import PressableTint from "../components/PressableTint";
import Wordmark from "../components/Wordmark";
import { ONBOARDING_STEPS } from "../game/onboardingPolicy";

const welcome = ONBOARDING_STEPS[0];

export default function OnboardingScreen({ onContinue }) {
  return (
    <MaterialSurface name="paper" style={styles.wrap}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Container>
          <FadeInUp>
            <Wordmark size={40} style={styles.lockup} />
            <Text style={styles.kicker}>Welcome</Text>
            <Text style={styles.title}>{welcome.title}</Text>
            <Text style={styles.tagline}>{welcome.body}</Text>
          </FadeInUp>
          <FadeInUp delay={160}>
            <PressableTint
              onPress={onContinue}
              radius={radius.pill}
              style={styles.cta}
              accessibilityRole="button"
              accessibilityLabel="Get started"
            >
              <Text style={styles.ctaText}>Get started</Text>
            </PressableTint>
          </FadeInUp>
        </Container>
      </ScrollView>
    </MaterialSurface>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    wrap: { flex: 1 },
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
    cta: {
      marginTop: spacing(8),
      backgroundColor: colors.brand,
      borderRadius: radius.pill,
      paddingVertical: spacing(3.5),
      alignItems: "center",
      ...elevation(2),
    },
    ctaText: { ...type.body, color: onFill(colors.brand) },
  })
);
