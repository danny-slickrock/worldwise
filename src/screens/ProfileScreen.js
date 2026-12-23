// The Account tab (was Profile). Signed out it pitches an account; signed in it
// shows who you are, your record, and where you stand. How the app BEHAVES —
// appearance, sound, map style, interests, practice — moved to Settings.
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Image, ScrollView } from "react-native";
import { colors, spacing, radius, type, elevation, themed, onFill } from "../theme";
import Container from "../components/Container";
import FadeInUp from "../components/FadeInUp";
import BrandLoader from "../components/BrandLoader";
import AnimatedNumber from "../components/AnimatedNumber";
import { useAuth } from "../auth/AuthProvider";
import { fetchProgress, fetchRoundResults } from "../storage/cloudProgress";
import { getSyncState, subscribeSyncState } from "../game/syncStore";
import { describeSyncState } from "../game/syncStatus";
import { streakStatus, dayKey } from "../game/progress";
import { computeAchievements } from "../game/achievementPolicy";
import { reviewSummary } from "../game/reviewPolicy";
import SignInScreen from "./SignInScreen";
import { ChromeSpacer } from "../components/AppChrome";

export default function ProfileScreen({
  progress,
  onOpenAchievements,
  onOpenLeaderboard,
  onOpenReview,
}) {
  const { user, loading, signOut } = useAuth();

  // Resolving a session is usually instant off a warm token and slow only when
  // the network is bad — precisely the shape BrandLoader's delay is for. Under a
  // second nobody sees anything; past it, they see the compass rather than a
  // platform spinner borrowed from another product.
  if (loading) return <BrandLoader label="Finding your place" />;

  if (!user) return <SignInScreen />;

  return (
    <SignedIn
      user={user}
      localProgress={progress}
      onSignOut={signOut}
      onOpenAchievements={onOpenAchievements}
      onOpenLeaderboard={onOpenLeaderboard}
      onOpenReview={onOpenReview}
    />
  );
}

function SignedIn({
  user,
  localProgress,
  onSignOut,
  onOpenAchievements,
  onOpenLeaderboard,
  onOpenReview,
}) {
  // Cloud is the source of truth once signed in; local is the offline cache we
  // show until it answers, so the numbers never flash through zero.
  const [stats, setStats] = useState(localProgress);
  const [syncing, setSyncing] = useState(true);
  // Sync health is pushed, not polled: a round finished on another screen
  // updates the store, and this row re-renders when the player lands here.
  const [syncState, setSyncState] = useState(getSyncState);
  const [roundResults, setRoundResults] = useState([]);
  // A failed fetch and "played zero rounds" both resolve `roundResults` to the
  // same empty array — the exact false-empty shape LearningPathScreen's and
  // AchievementsScreen's own closing passes each caught for their own fetch.
  // This screen reads the same history for the Achievements/Review summary
  // rows, so it needs the same distinction.
  const [resultsError, setResultsError] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => subscribeSyncState(setSyncState), []);

  useEffect(() => {
    let active = true;
    setSyncing(true);
    fetchProgress(user).then((cloud) => {
      if (!active) return;
      // fetchProgress returns null when there's no row yet or the read failed —
      // either way, keep showing local rather than wiping the display.
      if (cloud) setStats(cloud);
      setSyncing(false);
    });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;
    setResultsError(false);
    fetchRoundResults(user).then(({ rows, error }) => {
      if (!active) return;
      setRoundResults(rows);
      setResultsError(Boolean(error));
    });
    return () => {
      active = false;
    };
  }, [user]);

  const streak = streakStatus(stats, dayKey(new Date()));
  const badges = computeAchievements(localProgress, roundResults);
  const reviewState = reviewSummary(roundResults);
  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const name = user.user_metadata?.display_name || user.user_metadata?.full_name;
  const avatar = user.user_metadata?.avatar_url;
  const initial = (name || user.email || "?").trim().charAt(0).toUpperCase();

  // A new sign-in can carry a new avatar URL worth trying, even if the last
  // one this session saw had failed (mirrors FlagImage's own reset-on-URL-change).
  useEffect(() => {
    setAvatarFailed(false);
  }, [avatar]);

  return (
    <ScrollView
      style={styles.wrap}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Container>
        <FadeInUp>
          <Text style={styles.kicker}>Your account</Text>

          <View style={styles.identity}>
            <View style={styles.avatarDisc}>
              {avatar && !avatarFailed ? (
                <Image
                  source={{ uri: avatar }}
                  style={styles.avatar}
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <Text style={styles.avatarInitial}>{initial}</Text>
              )}
            </View>
            <View style={styles.identityBody}>
              {!!name && <Text style={styles.name}>{name}</Text>}
              <Text style={[styles.email, !name && styles.emailOnly]} numberOfLines={1}>
                {user.email}
              </Text>
            </View>
          </View>

          <Text style={styles.section}>Your record</Text>
          <View style={styles.stats}>
            {/* These two are the numbers the cloud can move under you — local
                paints first, then the fetched totals land. Rolling to the new
                value shows that something arrived; snapping looks like a
                glitch. Best round stays plain: it's a best, not a running total. */}
            <Stat label="XP" value={stats.xp} animated />
            <Stat label="Day streak" value={streak.count} animated />
            {/* A bare count: rounds are no longer all the same length (10 by
                default, any length on Pro), so "x/8" would be a lie. */}
            <Stat label="Best round" value={stats.bestScore ? `${stats.bestScore} ✓` : "—"} />
          </View>

          <View style={styles.syncRow}>
            {syncing ? (
              // No delay here: the row is already reserved and the mark is
              // replacing a line of text in place, so there is nothing for a
              // late spinner to avoid disturbing.
              <BrandLoader variant="inline" size={18} delay={0} label="Syncing…" />
            ) : (
              <SyncNotice state={syncState} />
            )}
          </View>

          <Text style={styles.section}>Where you stand</Text>
          {resultsError && (
            <Text style={styles.noticeText}>
              ⚠ Couldn't load your progress — showing offline defaults.
            </Text>
          )}
          {onOpenAchievements && (
            <Pressable onPress={onOpenAchievements} style={styles.navRow} hitSlop={4}>
              <View style={styles.navRowBody}>
                <Text style={styles.navRowLabel}>Achievements</Text>
                <Text style={styles.navRowValue}>
                  {unlockedCount} of {badges.length} unlocked
                </Text>
              </View>
              <Text style={styles.navRowChevron}>›</Text>
            </Pressable>
          )}

          {/* Leaderboard (M2.6 step 4). No fetch here — unlike Achievements
              and Review, ranking needs a cross-user read (leaderboard_global,
              M2.6 step 2), which this row doesn't need in order to just open
              the screen that does it. */}
          {onOpenLeaderboard && (
            <Pressable onPress={onOpenLeaderboard} style={styles.navRow} hitSlop={4}>
              <View style={styles.navRowBody}>
                <Text style={styles.navRowLabel}>Leaderboard</Text>
                <Text style={styles.navRowValue}>See where your XP ranks</Text>
              </View>
              <Text style={styles.navRowChevron}>›</Text>
            </Pressable>
          )}

          {/* Review (M2.12 step 9). Sits beside Achievements because both are
              read off the same round history — but they answer different
              questions: that one says how you are doing, this says what to go
              and learn. Reuses roundResults rather than fetching again. */}
          {onOpenReview && (
            <Pressable onPress={onOpenReview} style={styles.navRow} hitSlop={4}>
              <View style={styles.navRowBody}>
                <Text style={styles.navRowLabel}>Review</Text>
                <Text style={styles.navRowValue}>
                  {reviewState.state === "empty"
                    ? "Play a few rounds to build this"
                    : reviewState.state === "clear"
                      ? `All ${reviewState.seen} places solid`
                      : `${reviewState.weak} places to revisit`}
                </Text>
              </View>
              <Text style={styles.navRowChevron}>›</Text>
            </Pressable>
          )}

          <Pressable onPress={onSignOut} style={styles.signOutBtn}>
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>

          <Text style={styles.footer}>
            Signing out keeps this device's progress — it stays saved locally.
          </Text>
        </FadeInUp>
      </Container>
      <ChromeSpacer />
    </ScrollView>
  );
}

// The quiet sync indicator. Never blocks anything and never interrupts play —
// it is a line of text under the stats, and the worst it does is tell the truth.
//
// Tone → token mapping lives here rather than in syncStatus.js so that module
// stays pure and importable by the test suite. Each tone carries a glyph as
// well as a colour: the kit's rule is that status colour is never the only
// signal.
const SYNC_TONES = themed(() => ({
  ok: { color: colors.successInk, glyph: "\u2713" },
  warning: { color: colors.emberInk, glyph: "\u21BB" },
  error: { color: colors.danger, glyph: "\u26A0" },
}));

function SyncNotice({ state }) {
  const notice = describeSyncState(state, { signedIn: true });
  if (!notice.visible) return null;

  const tone = SYNC_TONES[notice.tone] ?? SYNC_TONES.ok;
  return (
    <View>
      <Text style={[styles.syncText, { color: tone.color }]}>
        {tone.glyph} {notice.message}
      </Text>
      {!!notice.detail && notice.tone !== "ok" && (
        <Text style={styles.syncDetail}>{notice.detail}</Text>
      )}
    </View>
  );
}

// A one-line readout of the three practice fields, each only shown when it
// differs from "unset" — an empty focus list, the default difficulty, and no
// streak goal all collapse to the same "tap to choose" invitation the
// Interests row already uses for its own empty state.
function Stat({ label, value, animated = false }) {
  return (
    <View style={styles.stat}>
      {animated ? (
        <AnimatedNumber value={value} style={styles.statValue} />
      ) : (
        <Text style={styles.statValue}>{value}</Text>
      )}
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    // Transparent: AppChrome owns the page ground (the kit's paper fibre).
    wrap: { flex: 1, backgroundColor: "transparent" },
    content: { padding: spacing(5), paddingTop: spacing(10), paddingBottom: spacing(12) },
    kicker: { ...type.eyebrow, fontSize: 12, marginBottom: spacing(4) },

    identity: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing(4),
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sheet,
      padding: spacing(4),
      marginBottom: spacing(7),
      ...elevation(1),
    },
    // Avatar sits on a warm disc, the way the reference profile does — a
    // photo-less account still gets a piece of colour rather than a grey circle.
    avatarDisc: {
      width: 64,
      height: 64,
      borderRadius: radius.pill,
      backgroundColor: colors.brass,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    avatar: { width: "100%", height: "100%" },
    avatarInitial: { fontSize: 26, color: onFill(colors.brass) },
    identityBody: { flex: 1 },
    name: { ...type.h3, fontSize: 20, marginBottom: 2 },
    email: { ...type.caption, fontSize: 13 },
    emailOnly: { ...type.h3, fontSize: 16 },

    section: { ...type.eyebrow, marginBottom: spacing(3) },
    stats: { flexDirection: "row", gap: spacing(2.5), marginBottom: spacing(3) },
    stat: {
      flex: 1,
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sheet,
      paddingVertical: spacing(4.5),
      alignItems: "center",
      ...elevation(1),
    },
    statValue: { fontSize: 26, color: colors.brand },
    statLabel: { ...type.eyebrow, fontSize: 10, marginTop: spacing(1) },

    syncRow: { minHeight: 22, justifyContent: "center", marginBottom: spacing(7) },
    // Colour is applied per tone by SyncNotice — the base style stays neutral.
    syncText: { ...type.caption, fontSize: 13 },
    syncDetail: { ...type.caption, fontSize: 12, color: colors.textMuted, marginTop: spacing(1) },
    // Same token pair AchievementsScreen's/LearningPathScreen's own
    // fetch-failure notice already uses.
    noticeText: {
      ...type.caption,
      fontSize: 13,
      color: colors.danger,
      marginBottom: spacing(3),
    },

    navRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sheet,
      padding: spacing(4),
      marginBottom: spacing(7),
      ...elevation(1),
    },
    navRowBody: { flex: 1 },
    navRowLabel: { ...type.body, color: colors.brand },
    navRowValue: { ...type.caption, fontSize: 13, marginTop: 2 },
    navRowChevron: { fontSize: 20, color: colors.link, marginLeft: spacing(2) },

    signOutBtn: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.pill,
      paddingVertical: spacing(3.5),
      alignItems: "center",
      ...elevation(1),
    },
    signOutText: {
      ...type.label,
      fontSize: 14,
      color: colors.danger,
      letterSpacing: 1,
      textTransform: "uppercase",
    },

    footer: { ...type.caption, textAlign: "center", marginTop: spacing(4), fontSize: 12 },
  })
);
