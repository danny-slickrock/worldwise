/* global setTimeout, clearTimeout, setInterval, clearInterval */
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  Animated,
  Easing,
  useWindowDimensions,
  Share,
} from "react-native";
import {
  colors,
  spacing,
  radius,
  type,
  elevation,
  constrain,
  motion,
  map,
  onFill,
  accentInk,
  themed,
} from "../theme";
import Container from "./Container";
import FadeInUp, { staggerDelay } from "./FadeInUp";
import FlagImage from "./FlagImage";
import { MODES, buildRound, buildDaily, buildCountryRound, buildLandmarkRound } from "../game/questions";
import { tierFor, effectiveTier } from "../data/difficulties";
import { matchAnswerAccepting, isCorrectAnswer } from "../game/answerMatch";
import TypeAnswer from "./TypeAnswer";
import { isProMode } from "../game/entitlements";
import { bestKey, recordResult, formatElapsed, roundElapsed } from "../game/bestTimePolicy";
import { computeXp } from "../game/scoring";
import { streakBonusXp, metricReadout } from "../game/higherLower";
import { countriesFromHistory } from "../game/cloudSync";
import { flagUrl } from "../data/countries";
import { whyItMatters } from "../data/whyItMatters";
import {
  DIFFICULTIES,
  DEFAULT_DIFFICULTY,
  ROUND_LENGTH,
  TIMED_SECONDS_PER_QUESTION,
} from "../constants";
import { correctHaptic, wrongHaptic } from "../haptics";
import { playCorrectTone, playWrongTone } from "../audio/sound";
import CountryOutline from "./CountryOutline";
import CountryPhoto from "./CountryPhoto";
import Skeleton from "./Skeleton";
import { fetchLandmarkMedia } from "../storage/cloudLandmarks";
import { landmarkCountryPool } from "../game/landmarkPool";
import GlobeMap from "./GlobeMap";
import BasemapToggle from "./BasemapToggle";
import CompassMark from "./CompassMark";
import AnimatedNumber from "./AnimatedNumber";
import { locatorStartView, locatorPresentation } from "../game/locatorTiers";
import useGlobeGestures from "../hooks/useGlobeGestures";
import { COUNTRY_CENTERS } from "../data/worldGeo";
import { useAuth } from "../auth/AuthProvider";
import { fetchDailyLeaderboard } from "../storage/cloudLeaderboard";
import { topWithYou } from "../game/leaderboardPolicy";
import { dayKey } from "../game/progress";
import { buildDailyShareText } from "../game/shareCard";
import GlobeZoomControls from "./GlobeZoomControls";

const TIMEOUT = "__timeout__"; // sentinel "picked" value for an unanswered, expired question

// A single reusable quiz surface that powers all game modes.
export default function QuizScreen({
  mode,
  difficulty = DEFAULT_DIFFICULTY,
  // The INTERACTION tier (data/difficulties.js) — how you answer. Separate
  // from `difficulty`, which is the country-pool filter. See the two-axes note
  // at the top of data/difficulties.js.
  tier = null,
  // M2.12 step 9: restrict the round to these country codes ("practice your
  // weak spots"). Null means the ordinary pool.
  only = null,
  // M2.8 step 4: the player's own focus-region preference
  // (practicePrefsPolicy.js), threaded through to buildRound()'s
  // narrowToRegions(). Null/empty means every region, today's behavior.
  regions = null,
  timed = false,
  soundEnabled = true,
  onToggleSound,
  onExit,
  onPlayAgain,
  onFinish,
  onOpenCountry,
  countryCode = null,
  basemap,
  onChangeBasemap,
  // M2.6 step 6.2: the player's current daily-login streak (progress.js's
  // streakStatus().count), threaded down from App.js so the Daily Challenge
  // result card — and, later, its share text — has a real streak to show.
  // Irrelevant to every other mode, so it's fine to leave unset there.
  dailyStreak = null,
  // Questions in a single-mode round: ROUND_LENGTH, or a Pro player's own
  // choice (Infinity = unlimited — buildRound resolves it to the whole pool).
  // Daily and a country round keep their own lengths.
  roundLength = ROUND_LENGTH,
  // The player's personal-bests map (game/bestTimePolicy.js). Pro modes run a
  // STOPWATCH and compare the finished round against it.
  personalBests = null,
}) {
  const meta = MODES[mode];

  // Landmark step 4: the one mode whose pool comes from a live fetch rather
  // than bundled data (see landmarkPool.js/cloudLandmarks.js). `null` means
  // "still loading" — distinct from an empty array, which means the fetch
  // resolved and found nothing approved yet — so the render below can tell
  // the two apart and show a skeleton rather than a premature empty state.
  const [landmarkPool, setLandmarkPool] = useState(null);
  const [landmarkError, setLandmarkError] = useState(null);
  useEffect(() => {
    if (mode !== "landmark") return undefined;
    let alive = true;
    fetchLandmarkMedia().then(({ rows, error }) => {
      if (!alive) return;
      setLandmarkPool(landmarkCountryPool(rows));
      setLandmarkError(error);
    });
    return () => {
      alive = false;
    };
  }, [mode]);

  const questions = useMemo(() => {
    if (mode === "daily") return buildDaily();
    // A country round is the one mode whose questions depend on something other
    // than the mode itself, so it takes the subject rather than the difficulty
    // tier — "hard mode Brazil" isn't a thing; Brazil is the whole pool.
    if (mode === "country") return countryCode ? buildCountryRound(countryCode) : [];
    // Landmark: buildRound()/buildOne() stay synchronous for every mode, so
    // this takes the pool the effect above already fetched and shaped rather
    // than reaching for the network itself. Still loading (null) reads the
    // same as nothing approved (empty array) here — both return no
    // questions — because the render below is what tells a spinner-shaped
    // wait apart from a genuine "nothing to play yet".
    if (mode === "landmark") {
      return landmarkPool ? buildLandmarkRound(landmarkPool, roundLength, tier) : [];
    }
    return buildRound(mode, difficulty, roundLength, { tier, only, regions });
  }, [mode, difficulty, countryCode, tier, only, regions, roundLength, landmarkPool]);
  const difficultyLabel = DIFFICULTIES.find((d) => d.key === difficulty)?.label;
  // What the player PICKED, not what the round fell back to — a tier whose
  // interaction isn't built yet still reads as the tier they chose, because
  // silently relabelling their choice would be the more confusing of the two.
  const tierLabel = tierFor(mode, tier)?.label ?? null;
  // Pro games never count DOWN: every Pro round runs a stopwatch that counts
  // up instead, raced against your own best. So the per-question countdown
  // ("timed mode") applies to free games only — and Daily stays untimed.
  const stopwatch = isProMode(mode);
  const timedActive = timed && mode !== "daily" && !stopwatch;
  const startedAt = useRef(Date.now()).current;
  const [endedAt, setEndedAt] = useState(null);
  const [clockNow, setClockNow] = useState(startedAt);
  const [bestOutcome, setBestOutcome] = useState(null); // { newBest, previous, best, elapsedMs }
  // The stopwatch's one real interval. Tenths are shown, so 100ms; it stops
  // the moment the round ends (endedAt freezes the display).
  useEffect(() => {
    if (!stopwatch || endedAt !== null) return undefined;
    const id = setInterval(() => setClockNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [stopwatch, endedAt]);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  // The best run reached this round, not the current one. Higher or Lower
  // scores the chain, and the current streak is zero by the time the round ends
  // if the last answer was wrong — which would silently pay nothing for a run
  // of seven.
  const [bestStreak, setBestStreak] = useState(0);

  // One expression for the round's XP, used by both the value reported to
  // onFinish and the one the results screen prints. They were separate
  // computeXp() calls; adding a mode-specific bonus to one and not the other
  // would have shown the player a different number than the one saved.
  const roundXp = (finalScore, best) =>
    computeXp(finalScore) + (mode === "higherLower" ? streakBonusXp(best) : 0);
  const [picked, setPicked] = useState(null); // selected option
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMED_SECONDS_PER_QUESTION);
  const [history, setHistory] = useState([]); // per-question record, for the results review

  // M2.6 step 6.5.4: the result card used to appear with no transition of its
  // own — the per-block FadeInUp cascade below handled entrance, but tapping
  // Done or Play again cut straight to the next screen with nothing in
  // between. Same fade/rise-in, fade/settle-out shape CountryPageScreen
  // (M2.2 step 6.4), LearningPathScreen (M2.4 step 6.4) and AchievementsScreen
  // (M2.5 step 6.4.4) already use — the exit callback fires once the
  // animation finishes, not on tap.
  const resultAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!done) return;
    resultAnim.setValue(0);
    Animated.timing(resultAnim, {
      toValue: 1,
      duration: motion.duration.ui,
      easing: Easing.bezier(...motion.easing),
      useNativeDriver: true,
    }).start();
  }, [done, resultAnim]);
  function finishResult(callback) {
    Animated.timing(resultAnim, {
      toValue: 0,
      duration: motion.duration.micro,
      easing: Easing.bezier(...motion.easing),
      useNativeDriver: true,
    }).start(callback);
  }

  // M2.6 step 6.3: the player's own rank on today's Daily Challenge board,
  // fetched once the round is over. Null covers every "don't show a rank"
  // case at once — signed out, offline, a fetch error, or a genuine board
  // with no row for this player yet — since fetchDailyLeaderboard() and
  // topWithYou() already report each of those as "no row," not a value.
  const { user } = useAuth();
  const [dailyRank, setDailyRank] = useState(null);
  useEffect(() => {
    if (!done || mode !== "daily" || !user?.id) return;
    let active = true;
    fetchDailyLeaderboard(user, dayKey(new Date())).then(({ rows, error }) => {
      if (!active || error) return;
      const { you } = topWithYou(rows, user.id);
      if (you) setDailyRank(you.rank);
    });
    return () => {
      active = false;
    };
  }, [done, mode, user]);

  // M2.6 step 6.4: the Share button on the Daily result card. RN's Share API
  // covers native for free; on web, most desktop browsers have no
  // `navigator.share` and Share.share() rejects immediately rather than
  // opening a sheet, so that rejection falls back to the clipboard instead of
  // a dead button. A cancelled web share sheet rejects (AbortError), a
  // deliberate no-op rather than a failure to fall back from; a cancelled
  // iOS share sheet instead RESOLVES with `action: dismissedAction` (M2.6
  // step 6.5.3), which handleShareDaily checks for explicitly so backing out
  // of the sheet never claims "Shared!" for a share that never happened.
  const [shareStatus, setShareStatus] = useState(null); // null | "shared" | "copied" | "failed"
  const shareResetRef = useRef(null);
  useEffect(() => () => clearTimeout(shareResetRef.current), []);

  async function handleShareDaily() {
    const text = buildDailyShareText({
      score,
      total: questions.length,
      streak: dailyStreak,
      rank: dailyRank,
    });
    try {
      const result = await Share.share({ message: text });
      // iOS resolves (never rejects) when the player backs out of the native
      // share sheet without picking a target — `action` comes back as
      // dismissedAction rather than sharedAction. Treating every resolve as
      // success would show "Shared!" for a share that never happened, the
      // exact false-success pattern CLAUDE.md's sync-status section warns
      // against. Android has no such state (its intent always resolves
      // sharedAction immediately), and web's cancel path already rejects
      // with AbortError below, so this check is a no-op there.
      if (result?.action === Share.dismissedAction) return;
      setShareStatus("shared");
    } catch (err) {
      if (err?.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(text);
        setShareStatus("copied");
      } catch {
        setShareStatus("failed");
      }
    }
    clearTimeout(shareResetRef.current);
    shareResetRef.current = setTimeout(() => setShareStatus(null), 2000);
  }

  const q = questions[idx];
  const answered = picked !== null;

  // Where the globe STARTS for a locator question. Recomputed per question, not
  // per render: the framing is a property of the round, and recomputing it on
  // every tap would snap the globe back and undo any spinning the player did
  // while thinking.
  // Where the globe starts is now a TIER decision (M2.12 step 5): Easy and
  // Medium open framed on the neighbourhood, Hard and Expert open on the plain
  // world view and make you spin for it. locatorTiers.js owns the choice; the
  // start view must never be derived from the answer on an unoriented tier, or
  // the framing leaks what the question is asking.
  const locatorFraming = useMemo(
    () =>
      q?.type === "locator"
        ? locatorStartView(
            q.locatorTier,
            q.choices.map((c) => c.code),
            COUNTRY_CENTERS
          )
        : { spin: { lng: 0, lat: 0 }, zoom: 1 },
    [q]
  );

  // The locator's presentation for this question's tier. A PER-QUESTION
  // override — reading it here rather than writing settings.basemap is what
  // stops one Expert round from silently changing every other globe in the app.
  const locatorLook = q?.type === "locator" ? locatorPresentation(q.locatorTier) : null;

  // The player may still toggle the basemap, but only on a tier where both
  // options are actually playable. With borders off (Expert), `simple` is a
  // featureless green ball and the question becomes unanswerable rather than
  // hard, so that tier keeps its terrain and loses the toggle.
  const [locatorBasemapOverride, setLocatorBasemapOverride] = useState(null);
  useEffect(() => {
    setLocatorBasemapOverride(null);
  }, [idx]);
  const locatorMapName = locatorLook
    ? locatorLook.showBorders
      ? (locatorBasemapOverride ?? locatorLook.basemap)
      : locatorLook.basemap
    : basemap;

  // The locator's globe is a real globe: drag to spin, pinch/scroll to zoom,
  // flick to coast — the same gesture layer the Explore map uses, which is the
  // whole reason it was extracted into a hook. Until then this screen passed
  // two constants and the "globe" was a still photograph you could tap.
  //
  // The hook is created unconditionally because hooks cannot be conditional;
  // on a non-locator question it simply holds a view nothing renders.
  const globe = useGlobeGestures({
    initialSpin: locatorFraming.spin,
    initialZoom: locatorFraming.zoom,
    // Horizontal spins, vertical scrolls to the rest of the question. The
    // answer surface fills the screen on a phone, so claiming every vertical
    // swipe would trap the page.
    axisLock: true,
    // The quiz body scrolls: a plain wheel is the page's.
    wheelZoomEnabled: "modifier",
    onManualChange: () => setGlobeMoved(true),
  });

  // Leave room for the prompt above and the review card below rather than
  // letting a square stage push them off a short screen.
  const { height: windowHeight } = useWindowDimensions();
  const locatorStageHeight = Math.min(560, windowHeight * 0.56);
  const [globeMoved, setGlobeMoved] = useState(false);

  // A new question means new candidates, so the globe snaps to their framing.
  // snapTo, not animateTo: the question has already changed on screen, and a
  // globe still gliding toward the new framing while the prompt reads the new
  // country invites answering against the old view.
  const { snapTo: snapGlobe } = globe;
  useEffect(() => {
    if (q?.type !== "locator") return;
    snapGlobe(locatorFraming.zoom, locatorFraming.spin);
    setGlobeMoved(false);
  }, [q, locatorFraming, snapGlobe]);

  // Animated progress-bar fill, a gentle fade/rise-in per question, and a
  // small pulse on the option the player just tapped.
  const progressAnim = useRef(new Animated.Value(0)).current;
  const bodyAnim = useRef(new Animated.Value(0)).current;
  const pickAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: questions.length ? idx / questions.length : 0,
      duration: motion.duration.sheet,
      easing: Easing.bezier(...motion.easing),
      useNativeDriver: false, // animating layout `width`, not a transform
    }).start();
  }, [idx, questions.length, progressAnim]);

  useEffect(() => {
    bodyAnim.setValue(0);
    Animated.timing(bodyAnim, {
      toValue: 1,
      duration: motion.duration.ui,
      easing: Easing.bezier(...motion.easing),
      useNativeDriver: true,
    }).start();
  }, [idx, bodyAnim]);

  // Reset the countdown at the start of each question.
  useEffect(() => {
    if (timedActive) setTimeLeft(TIMED_SECONDS_PER_QUESTION);
  }, [idx, timedActive]);

  // Tick the countdown; once it hits zero, auto-mark the question wrong.
  useEffect(() => {
    if (!timedActive || answered) return;
    if (timeLeft <= 0) {
      setPicked(TIMEOUT);
      setStreak(0);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timedActive, answered, timeLeft]);

  // Prefetch the next question's flag image so it appears instantly.
  useEffect(() => {
    const nxt = questions[idx + 1];
    if (
      nxt &&
      (nxt.type === "flag" ||
        nxt.type === "currency" ||
        nxt.type === "language" ||
        nxt.type === "nationalAnimal" ||
        nxt.type === "foodOrigin" ||
        nxt.type === "city")
    ) {
      Image.prefetch(flagUrl(nxt.country.code));
    }
  }, [idx, questions]);

  // The ONE place that decides whether an answer is right.
  //
  // A typed answer goes through the fuzzy matcher (a near-miss spelling
  // counts); everything else is an exact comparison against the option the
  // player tapped. Both choose() and next() call this, because they used to
  // each carry their own `opt === q.correct` and a typed round would otherwise
  // score one way on screen and another way in the results.
  //
  // Branches on the QUESTION's own shape, never the round's mode.
  function resultFor(question, value) {
    if (value === TIMEOUT) return "miss";
    if (question.answer === "type") {
      return matchAnswerAccepting(
        value,
        question.correct,
        question.answerPool ?? [],
        question.accept ?? []
      );
    }
    return value === question.correct ? "match" : "miss";
  }

  const isRightFor = (question, value) => isCorrectAnswer(resultFor(question, value));

  function choose(opt) {
    if (answered) return;
    setPicked(opt);
    const isRight = isRightFor(q, opt);
    if (isRight) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }

    if (isRight) {
      correctHaptic();
      if (soundEnabled) playCorrectTone();
    } else {
      wrongHaptic();
      if (soundEnabled) playWrongTone();
    }

    pickAnim.setValue(1);
    Animated.sequence([
      Animated.timing(pickAnim, { toValue: 1.06, duration: 90, useNativeDriver: true }),
      Animated.spring(pickAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  }

  // Resolve what to show for a picked value — for locator, `picked` is a
  // country code, so it needs mapping back to the name the player saw.
  function answerLabel(question, value) {
    if (value === TIMEOUT) return "No answer";
    if (question.type === "locator") {
      return question.choices.find((c) => c.code === value)?.name ?? value;
    }
    return value;
  }

  function next() {
    const entry = { question: q, picked, isRight: isRightFor(q, picked) };
    const nextHistory = [...history, entry];
    if (idx + 1 >= questions.length) {
      // Higher or Lower alone pays for the chain. Folding this into computeXp()
      // would change XP for every other mode, which none of them earned.
      const xp = roundXp(score, bestStreak);
      setHistory(nextHistory);
      setDone(true);
      const effective = effectiveTier(mode, tier);
      let stopwatchResult = null;
      if (stopwatch) {
        const end = Date.now();
        setEndedAt(end);
        const elapsedMs = roundElapsed(startedAt, end, end);
        const outcome = recordResult(
          personalBests,
          bestKey({ mode, tier: effective, total: questions.length }),
          { score, total: questions.length, elapsedMs }
        );
        stopwatchResult = { elapsedMs };
        setBestOutcome({ ...outcome, elapsedMs });
      }
      // Report what the round actually was, not what was requested: the Daily
      // ignores both difficulty and the timer, and game_results should record
      // the round that happened.
      onFinish &&
        onFinish({
          mode,
          difficulty: mode === "daily" ? DEFAULT_DIFFICULTY : difficulty,
          timed: timedActive,
          score,
          total: questions.length,
          xp,
          countries: countriesFromHistory(nextHistory),
          // Pro: the stopwatch time and the tier it was raced at, which is
          // what a personal best is keyed and compared on.
          ...(stopwatchResult ? { elapsedMs: stopwatchResult.elapsedMs, tier: effective } : null),
        });
    } else {
      setHistory(nextHistory);
      setIdx((i) => i + 1);
      setPicked(null);
    }
  }

  // Landmark step 4: the one mode that can still have NOTHING to show once
  // its fetch resolves — the approved pool stays thin for a long while (ADR
  // 0006's pilot covers five countries), and production ingest/review hasn't
  // run at all yet. Neither case is a crash: a loading skeleton while the
  // fetch is in flight, and a graceful "coming soon" card once it resolves
  // empty, with the same exit affordance every other quiz has.
  if (mode === "landmark" && questions.length === 0) {
    const landmarkLoading = landmarkPool === null;
    return (
      <View style={styles.wrap}>
        <View style={styles.topBar}>
          <Pressable
            onPress={onExit}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Exit quiz"
          >
            <Text style={styles.exit}>✕</Text>
          </Pressable>
        </View>
        {/* Landmark step 5.4: this early-return branch had no entrance of its
          own — a hard cut straight to the skeleton, then another hard cut
          from the skeleton to the "warming up" card, unlike every other piece
          of content in the app (the per-question bodyAnim fade below, every
          other screen's FadeInUp). `key` re-triggers the fade when the
          loading state resolves, so the empty card gets its own entrance
          rather than inheriting the skeleton's already-settled animated
          values. No fade-out on exit: like the in-progress round's own ✕
          (just below, same onExit), this is an escape hatch, not a finished
          state to settle out of — the same distinction the result screen's
          resultAnim/finishResult draws against it. */}
        <FadeInUp key={landmarkLoading ? "loading" : "empty"} style={styles.landmarkStateWrap}>
          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Container>
              {landmarkLoading ? (
                <View style={styles.landmarkLoadingWrap}>
                  <Skeleton width="100%" height={240} radius={radius.sheet} />
                  <Skeleton width="70%" height={18} style={styles.landmarkLoadingLine} />
                </View>
              ) : (
                <View style={styles.landmarkEmptyWrap}>
                  <View style={styles.landmarkEmptyGlyph}>
                    <Text style={styles.landmarkEmptyGlyphText}>{meta.icon}</Text>
                  </View>
                  <Text style={styles.landmarkEmptyTitle}>Landmark Quiz is still warming up</Text>
                  <Text style={styles.landmarkEmptyText}>
                    {landmarkError
                      ? "Couldn't reach the photo library just now — try again in a bit."
                      : "No approved landmark photos yet. Check back once a few more have been reviewed."}
                  </Text>
                  <Pressable
                    onPress={onExit}
                    style={[styles.landmarkEmptyButton, { backgroundColor: meta.accent }]}
                    accessibilityRole="button"
                  >
                    <Text style={styles.landmarkEmptyButtonText}>Back to Play</Text>
                  </Pressable>
                </View>
              )}
            </Container>
          </ScrollView>
        </FadeInUp>
      </View>
    );
  }

  if (done) {
    const xp = roundXp(score, bestStreak);
    const pct = Math.round((score / questions.length) * 100);
    // M2.6 step 6.5.1 contrast audit: the result card's ink has to follow the
    // card's own fill, not assume parchment. Every mode accent clears 4.5:1
    // with onFill()'s pick already (modeAccents.js's own contract), but
    // capitalReverse's card is brass — "the one fill that carries ink" — and
    // parchment on brass measures 1.9:1. This card used to hardcode
    // colors.onFill, which read fine on every accent except that one.
    const cardInk = onFill(meta.accent);
    const resultStyle = {
      opacity: resultAnim,
      transform: [
        {
          translateY: resultAnim.interpolate({ inputRange: [0, 1], outputRange: [motion.rise, 0] }),
        },
      ],
    };
    return (
      <Animated.View style={[styles.resultWrap, resultStyle]}>
        <ScrollView
          contentContainerStyle={styles.resultContent}
          showsVerticalScrollIndicator={false}
        >
          <Container>
            {/* Every block below uses rise={0}: the result screen as a whole
              already rises via resultAnim, so these contribute the stagger
              and nothing else — stacking transforms would overshoot the
              8-16px band (the same reasoning CountryPageScreen's own blocks
              use against its screenAnim). */}
            <FadeInUp rise={0}>
              <View style={[styles.resultCard, { backgroundColor: meta.accent }]}>
                {/* The instrument, oversized and bleeding off the corner — the
                  same brand-in-use treatment as Home's Daily card and the level
                  card on Achievements, so a "you finished something" surface is
                  recognisable across the app. Brass on the mode's own accent,
                  which stays the card's colour: one warm accent per screen. */}
                <CompassMark size={150} tone="brass" style={styles.resultMark} />
                <Text style={[styles.resultKicker, { color: cardInk }]}>{meta.title}</Text>
                <Text style={[styles.resultScore, { color: cardInk }]}>
                  {score}/{questions.length}
                </Text>
                <Text style={[styles.resultPct, { color: cardInk }]}>{pct}% correct</Text>
                {/* The stopwatch result: your time, and either the celebration
                    or the best you are chasing. */}
                {bestOutcome && (
                  <View style={styles.resultMetaWrap}>
                    <Text style={[styles.resultTime, { color: cardInk }]}>
                      ⏱ {formatElapsed(bestOutcome.elapsedMs)}
                    </Text>
                    {bestOutcome.newBest ? (
                      <View style={[styles.newBestPill, { backgroundColor: cardInk }]}>
                        <Text style={[styles.newBestText, { color: meta.accent }]}>
                          ★ New best
                          {bestOutcome.previous
                            ? formatElapsed(bestOutcome.previous.elapsedMs) ===
                              formatElapsed(bestOutcome.elapsedMs)
                              ? " — by a hair" // faster by under a tenth
                              : ` — was ${bestOutcome.previous.score}/${bestOutcome.previous.total} in ${formatElapsed(bestOutcome.previous.elapsedMs)}`
                            : ""}
                        </Text>
                      </View>
                    ) : bestOutcome.best ? (
                      <Text style={[styles.resultStreak, { color: cardInk }]}>
                        Best {bestOutcome.best.score}/{bestOutcome.best.total} in{" "}
                        {formatElapsed(bestOutcome.best.elapsedMs)}
                      </Text>
                    ) : null}
                  </View>
                )}
                {mode === "daily" &&
                  ((Number.isFinite(dailyStreak) && dailyStreak > 0) || dailyRank) && (
                    <View style={styles.resultMetaWrap}>
                      {Number.isFinite(dailyStreak) && dailyStreak > 0 && (
                        <Text style={[styles.resultStreak, { color: cardInk }]}>
                          🔥 {dailyStreak}-day streak
                        </Text>
                      )}
                      {dailyRank != null && (
                        <Text style={[styles.resultStreak, { color: cardInk }]}>
                          Ranked #{dailyRank} today
                        </Text>
                      )}
                    </View>
                  )}
                <View style={styles.xpPill}>
                  {/* The one place a number counts up from zero. Everywhere else
                    AnimatedNumber refuses to animate its first value, because a
                    total that merely happens to be on screen shouldn't roll —
                    but arriving at this number is the reward the round is for. */}
                  <AnimatedNumber
                    from={0}
                    value={xp}
                    format={(n) => `+${n} XP`}
                    style={styles.xpPillText}
                  />
                </View>
                {mode === "daily" && (
                  <Pressable
                    style={[styles.shareBtn, { borderColor: cardInk }]}
                    onPress={handleShareDaily}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Share your Daily Challenge result"
                  >
                    <Text style={[styles.shareBtnText, { color: cardInk }]}>
                      {shareStatus === "shared" && "Shared!"}
                      {shareStatus === "copied" && "Copied!"}
                      {shareStatus === "failed" && "Couldn't share"}
                      {!shareStatus && "Share"}
                    </Text>
                  </Pressable>
                )}
              </View>
            </FadeInUp>

            <FadeInUp rise={0} index={1}>
              <Text style={styles.reviewHeading}>Round review</Text>
            </FadeInUp>
            <View style={styles.reviewList}>
              {history.map((entry, i) => (
                <FadeInUp rise={0} key={i} delay={motion.stagger * 2 + staggerDelay(i)}>
                  <View style={styles.reviewCard}>
                    <View style={styles.reviewRow}>
                      <Text
                        style={[
                          styles.reviewMark,
                          entry.isRight ? styles.reviewMarkRight : styles.reviewMarkWrong,
                        ]}
                      >
                        {entry.isRight ? "✓" : "✕"}
                      </Text>
                      <Text style={styles.reviewPrompt}>{entry.question.prompt}</Text>
                    </View>
                    {!entry.isRight && (
                      <Text style={styles.reviewAnswer}>
                        You said {answerLabel(entry.question, entry.picked)} — the answer was{" "}
                        {entry.question.correct}
                      </Text>
                    )}
                    <Text style={styles.reviewFact}>{whyItMatters(entry.question.country)}</Text>
                  </View>
                </FadeInUp>
              ))}
            </View>

            {/* A finished round used to end on one button back to Home — a dead
              end at the exact moment momentum is highest. Play again is the
              primary action now, and Done returns to wherever the round was
              started from (a learning path, a country page, Home), which the
              nav stack knows and this screen no longer has to guess. */}
            <FadeInUp rise={0} delay={motion.stagger * 3}>
              {onPlayAgain && (
                <Pressable
                  style={[styles.primaryBtn, { backgroundColor: meta.accent }]}
                  onPress={() => finishResult(onPlayAgain)}
                >
                  <Text style={[styles.primaryBtnText, { color: cardInk }]}>Play again</Text>
                </Pressable>
              )}
              <Pressable style={styles.secondaryBtn} onPress={() => finishResult(onExit)}>
                <Text style={styles.secondaryBtnText}>Done</Text>
              </Pressable>
            </FadeInUp>
          </Container>
        </ScrollView>
      </Animated.View>
    );
  }

  return (
    <View style={styles.wrap}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={onExit}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Exit quiz"
        >
          <Text style={styles.exit}>✕</Text>
        </Pressable>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0%", "100%"],
                }),
                backgroundColor: meta.accent,
              },
            ]}
          />
        </View>
        {stopwatch && (
          <View style={styles.timerPill} accessibilityLabel="Time elapsed">
            <Text style={styles.timerText}>
              ⏱ {formatElapsed(roundElapsed(startedAt, endedAt, clockNow))}
            </Text>
          </View>
        )}
        {timedActive && (
          <View style={[styles.timerPill, timeLeft <= 3 && styles.timerPillLow]}>
            <Text style={[styles.timerText, timeLeft <= 3 && styles.timerTextLow]}>
              ⏱ {timeLeft}s
            </Text>
          </View>
        )}
        <Pressable onPress={onToggleSound} hitSlop={12} style={styles.soundPill}>
          <Text style={styles.soundText}>{soundEnabled ? "🔊" : "🔇"}</Text>
        </Pressable>
        <View style={styles.streakPill}>
          <Text style={styles.streakText}>🔥 {streak}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Container>
          <Animated.View
            style={{
              opacity: bodyAnim,
              transform: [
                { translateY: bodyAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
              ],
            }}
          >
            <Text style={styles.counter}>
              Question {idx + 1} of {questions.length}
              {mode !== "daily" && difficulty !== DEFAULT_DIFFICULTY ? ` · ${difficultyLabel}` : ""}
              {tierLabel ? ` · ${tierLabel}` : ""}
            </Text>
            <Text style={styles.prompt}>{q.prompt}</Text>
            {/* Keyed off the QUESTION's type, never the round's mode. A
                country round ("Play with Brazil") mixes a locator question in
                among fact questions, and a locator question rendered as plain
                text options is not merely plainer — its `correct` is an ISO
                code while its options are names, so every answer would be
                marked wrong. */}
            {q.type === "locator" && (
              <Text style={styles.mapHint}>Drag to spin · pinch or scroll to zoom</Text>
            )}

            {/* Country Locator: the globe is both prompt media and answer
                surface (M2.3.7 step 2). It opens framed on this question's
                candidates so every choice is on the near face — which does not
                give the answer away, since all of them are visible — and the
                player can still spin freely from there. */}
            {q.type === "locator" ? (
              <View
                style={[styles.mapBox, { maxHeight: locatorStageHeight }]}
                {...globe.surfaceProps}
              >
                <GlobeMap
                  spin={globe.spin}
                  zoom={globe.zoom}
                  onSelect={choose}
                  basemap={locatorMapName}
                  showBorders={locatorLook.showBorders}
                  locator={{
                    choices: q.choices,
                    correctCode: q.correct,
                    pickedCode: picked,
                    answered,
                    highlight: locatorLook.highlight,
                    restrictToCandidates: locatorLook.restrictToCandidates,
                  }}
                />
                <GlobeZoomControls globe={globe} />
                {locatorLook.showBorders && (
                  <BasemapToggle
                    value={locatorMapName}
                    onChange={setLocatorBasemapOverride}
                    style={styles.basemapToggle}
                  />
                )}
                {/* Spinning far enough can carry every candidate onto the back
                    face, which would leave the question unanswerable with no
                    way back. Only shown once the player has actually moved the
                    globe, so it isn't a control sitting there doing nothing. */}
                {globeMoved && (
                  <Pressable
                    onPress={() => globe.animateTo(locatorFraming.zoom, locatorFraming.spin)}
                    hitSlop={8}
                    style={styles.recenterPill}
                  >
                    <Text style={styles.recenterText}>Recenter</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <>
                {/* Prompt media */}
                <View style={styles.media}>
                  {(q.type === "flag" ||
                    q.type === "currency" ||
                    q.type === "language" ||
                    q.type === "nationalAnimal" ||
                    q.type === "foodOrigin" ||
                    q.type === "city") && (
                    <FlagImage code={q.country.code} style={styles.flag} />
                  )}
                  {q.type === "shape" && (
                    <View style={styles.shapeBox}>
                      <CountryOutline code={q.country.code} />
                    </View>
                  )}
                  {q.type === "capital" && (
                    <View
                      style={[
                        styles.capitalBadge,
                        { borderColor: meta.accent, borderBottomColor: colors.brandDeep },
                      ]}
                    >
                      <Text style={[styles.capitalGlyph, { color: accentInk(meta.accent) }]}>
                        {q.country.region}
                      </Text>
                      <Text style={styles.capitalName}>{q.country.name}</Text>
                    </View>
                  )}
                  {q.type === "capitalReverse" && (
                    <View
                      style={[
                        styles.capitalBadge,
                        { borderColor: meta.accent, borderBottomColor: colors.brandDeep },
                      ]}
                    >
                      <Text style={[styles.capitalGlyph, { color: accentInk(meta.accent) }]}>
                        Capital
                      </Text>
                      <Text style={styles.capitalName}>{q.country.capital}</Text>
                    </View>
                  )}
                  {/* A river has no flag, unlike every per-country fact mode
                      above — the question's subject is the river itself
                      (`q.river`), so it gets the same text-badge treatment
                      capital/capitalReverse already use rather than an image. */}
                  {q.type === "river" && (
                    <View
                      style={[
                        styles.capitalBadge,
                        { borderColor: meta.accent, borderBottomColor: colors.brandDeep },
                      ]}
                    >
                      <Text style={[styles.capitalGlyph, { color: accentInk(meta.accent) }]}>
                        River
                      </Text>
                      <Text style={styles.capitalName}>{q.river}</Text>
                    </View>
                  )}
                  {/* A mountain range has no flag either, mirroring river's
                      own text-badge treatment exactly — the question's
                      subject is the range itself (`q.range`). */}
                  {q.type === "mountain" && (
                    <View
                      style={[
                        styles.capitalBadge,
                        { borderColor: meta.accent, borderBottomColor: colors.brandDeep },
                      ]}
                    >
                      <Text style={[styles.capitalGlyph, { color: accentInk(meta.accent) }]}>
                        Range
                      </Text>
                      <Text style={styles.capitalName}>{q.range}</Text>
                    </View>
                  )}
                  {/* An ocean has no flag either, mirroring river/mountain's
                      own text-badge treatment exactly — the question's
                      subject is the ocean itself (`q.ocean`). */}
                  {q.type === "ocean" && (
                    <View
                      style={[
                        styles.capitalBadge,
                        { borderColor: meta.accent, borderBottomColor: colors.brandDeep },
                      ]}
                    >
                      <Text style={[styles.capitalGlyph, { color: accentInk(meta.accent) }]}>
                        Ocean
                      </Text>
                      <Text style={styles.capitalName}>{q.ocean}</Text>
                    </View>
                  )}
                  {/* Landmark Quiz step 4: the one mode whose prompt media is a
                      real photograph rather than a flag or a text badge.
                      CountryPhoto already owns every guarantee a licensed
                      photo needs (reserved aspect ratio, a theme-toned
                      placeholder, the transform-URL fallback, and the
                      credit line CC BY/BY-SA require) — reusing it here is
                      the same discipline as reusing TypeAnswer below rather
                      than growing a second answer surface. `title` is
                      deliberately omitted: the landmark's own name would
                      hand the answer to anyone who recognises it by name
                      rather than by sight. */}
                  {q.type === "landmark" && (
                    <CountryPhoto
                      hero={q.country.photo}
                      name="this landmark"
                      aspect={4 / 3}
                      style={styles.landmarkPhoto}
                    />
                  )}
                </View>

                {/* The answer surface. Branches on the QUESTION's own shape —
                    `q.answer === "type"` — rather than on the round's mode,
                    the same rule a mixed country round already forces. A
                    typed question carries its own pool, so this block needs to
                    know nothing about which mode produced it. */}
                {q.answer === "type" ? (
                  <TypeAnswer
                    // Remounts per question, so the field is empty for the
                    // next one rather than holding the last answer.
                    key={`type-${idx}`}
                    suggest={Boolean(q.suggest)}
                    pool={q.answerPool ?? []}
                    answered={answered}
                    result={answered ? resultFor(q, picked) : null}
                    correct={q.correct}
                    submitted={picked === TIMEOUT ? "" : (picked ?? "")}
                    onSubmit={choose}
                  />
                ) : (
                  <View style={styles.options}>
                    {q.options.map((opt, i) => {
                      const isCorrect = answered && opt === q.correct;
                      const isWrong = answered && opt === picked && opt !== q.correct;
                      const isPicked = answered && opt === picked;
                      return (
                        // rise={0}: the body wrapper above already provides the upward
                        // travel for this whole group. Nesting a second one would stack
                        // the transforms and overshoot the 8-16px band, so the options
                        // contribute only the staggered fade.
                        // Keyed by question index so the cascade replays per question
                        // rather than only on the first.
                        <FadeInUp key={`${idx}-${opt}`} rise={0} delay={staggerDelay(i)}>
                          <Animated.View
                            style={isPicked ? { transform: [{ scale: pickAnim }] } : null}
                          >
                            <Pressable
                              onPress={() => choose(opt)}
                              style={[
                                styles.option,
                                isCorrect && styles.optionCorrect,
                                isWrong && styles.optionWrong,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.optionText,
                                  // Resolved options fill with a bright success/error — dark
                                  // ink on top, not white, or the label washes out.
                                  (isCorrect || isWrong) && {
                                    color: onFill(isCorrect ? colors.success : colors.danger),
                                  },
                                ]}
                              >
                                {opt}
                              </Text>
                              {isCorrect && <Text style={styles.optionMark}>✓</Text>}
                              {isWrong && <Text style={styles.optionMark}>✕</Text>}
                            </Pressable>
                          </Animated.View>
                        </FadeInUp>
                      );
                    })}
                  </View>
                )}
              </>
            )}
          </Animated.View>

          {answered && (
            <View style={styles.feedback}>
              <Text style={styles.feedbackText}>
                {picked === TIMEOUT
                  ? "Time's up!"
                  : q.type === "higherLower"
                    ? // Both values, right or wrong. Without them the mode is a
                      // coin flip with no payoff; with them, a miss still
                      // teaches the comparison.
                      `${picked === q.correct ? "Nice — " : `It's ${q.correct}. `}${metricReadout(q)}`
                    : // Typed answers route through the matcher too: a "close"
                      // spelling earned the point, so the feedback must not
                      // call it wrong. TypeAnswer's own read-back is what
                      // shows the correct spelling underneath.
                      isRightFor(q, picked)
                      ? "Nice."
                      : q.type === "locator"
                        ? `That's ${q.choices.find((c) => c.code === picked)?.name ?? "elsewhere"} — ${q.country.name} is in green.`
                        : `Answer: ${q.correct}`}
              </Text>

              {/* The point of the whole thing: the answer is the hook, this is the
                  payoff. Right or wrong, you leave every question knowing
                  something about the place — not just whether you guessed it. */}
              <View style={styles.contextCard}>
                <Text style={styles.contextKicker}>WHY IT MATTERS</Text>
                <Text style={styles.contextCountry}>{q.country.name}</Text>
                <Text style={styles.contextFact}>{whyItMatters(q.country)}</Text>
                {onOpenCountry && (
                  <Pressable onPress={() => onOpenCountry(q.country.code)} hitSlop={8}>
                    <Text style={styles.contextLink}>Learn more about {q.country.name} →</Text>
                  </Pressable>
                )}
              </View>

              <Pressable style={[styles.nextBtn, { backgroundColor: meta.accent }]} onPress={next}>
                <Text style={styles.nextBtnText}>
                  {idx + 1 >= questions.length ? "Finish" : "Next"}
                </Text>
              </Pressable>
            </View>
          )}
        </Container>
      </ScrollView>
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    // Transparent: AppChrome owns the page ground (the kit's paper fibre), and
    // it is drawn in focus mode too.
    wrap: { flex: 1, backgroundColor: "transparent" },
    // Constrained like the question body, so the progress bar tracks the column
    // instead of stretching the full width of a desktop window above it.
    topBar: {
      ...constrain.content,
      flexDirection: "row",
      alignItems: "center",
      gap: spacing(2.5),
      paddingHorizontal: spacing(4),
      paddingTop: spacing(2),
      paddingBottom: spacing(3),
    },
    // react-native-web's Pressable never implements `hitSlop` (M2.5 step
    // 6.4.2's finding) — exit had no padding at all, so its real web tap
    // target was the bare glyph box (~22x28). width/height/lineHeight make
    // the Text itself the full 44px square, centered on the ✕.
    exit: {
      fontSize: 22,
      color: colors.textMuted,
      width: 44,
      height: 44,
      lineHeight: 44,
      textAlign: "center",
    },
    progressTrack: {
      flex: 1,
      height: 8,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
      overflow: "hidden",
    },
    progressFill: { height: "100%", borderRadius: radius.pill },
    streakPill: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.pill,
      paddingHorizontal: spacing(3),
      paddingVertical: spacing(1.5),
      ...elevation(1),
    },
    streakText: { color: colors.brand, fontSize: 13 },
    // 34px real tap target (hitSlop is a no-op on web) — under the 44px
    // floor, same shortfall as every other hit in the app-wide inventory.
    soundPill: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.pill,
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
      ...elevation(1),
    },
    soundText: { fontSize: 14 },
    timerPill: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.pill,
      paddingHorizontal: spacing(3),
      paddingVertical: spacing(1.5),
      ...elevation(1),
    },
    timerPillLow: { backgroundColor: colors.dangerSurface },
    timerText: { color: colors.brand, fontSize: 13 },
    timerTextLow: { color: colors.danger },

    body: { padding: spacing(5), paddingBottom: spacing(12) },
    counter: { ...type.eyebrow, fontSize: 11, marginBottom: spacing(1.5) },
    prompt: { ...type.h2, fontSize: 24, lineHeight: 30, marginBottom: spacing(5) },

    media: { alignItems: "center", justifyContent: "center", marginBottom: spacing(6) },
    // CountryPhoto's own `wrap` adds its own marginBottom — zeroed here since
    // `.media` above already provides the gap before the answer surface, and
    // capped narrower than the full column so a landscape photo reads as a
    // framed subject rather than stretching edge to edge.
    landmarkPhoto: { width: "100%", maxWidth: 420, marginBottom: 0 },
    flag: {
      width: 260,
      height: 164,
      borderRadius: radius.sheet,
      backgroundColor: colors.surfaceRaised,
      ...elevation(2),
    },
    // The map stage is deep navy on every media type, so outlines and the world
    // map read as the lit subject rather than as chrome.
    shapeBox: {
      width: 260,
      height: 210,
      backgroundColor: map.stage,
      borderRadius: radius.sheet,
      padding: spacing(4),
      ...elevation(2),
    },
    // Square: the globe's SVG fits its square viewBox to the shorter side, so a
    // 300px-tall box on a 680px column was throwing away most of the width. The
    // globe IS the question here — it is the answer surface, not an illustration.
    mapBox: {
      width: "100%",
      aspectRatio: 1,
      backgroundColor: map.stage,
      borderRadius: radius.sheet,
      overflow: "hidden",
      marginBottom: spacing(4),
      ...elevation(2),
    },
    mapHint: { ...type.caption, fontSize: 12, marginBottom: spacing(3) },
    // Sits on the dark globe stage, so it takes the map's own on-dark tokens
    // rather than the page's ink.
    basemapToggle: { position: "absolute", left: spacing(3), top: spacing(3) },
    // paddingVertical spacing(2) (8px) + the 18px label line height = 34px —
    // the same shortfall WorldMapScreen's resetPill/browseBtn were fixed
    // from. spacing(3.5) (14px) reaches 46px, matching that fix exactly.
    recenterPill: {
      position: "absolute",
      right: spacing(3),
      bottom: spacing(3),
      backgroundColor: "rgba(22,41,63,0.82)",
      borderRadius: radius.pill,
      paddingVertical: spacing(3.5),
      paddingHorizontal: spacing(3.5),
    },
    recenterText: { ...type.label, fontSize: 12, color: map.onMap },
    // The accent border is applied per-mode at the call site, which restates
    // borderBottomColor alongside it: the `borderColor` shorthand would otherwise
    // flatten this depth edge back to the accent.
    capitalBadge: {
      borderWidth: 2,
      borderRadius: radius.sheet,
      paddingVertical: spacing(6),
      paddingHorizontal: spacing(8),
      backgroundColor: colors.surfaceRaised,
      alignItems: "center",
      ...elevation(2),
    },
    capitalGlyph: {
      fontSize: 11,
      letterSpacing: 1.4,
      textTransform: "uppercase",
      marginBottom: 6,
    },
    capitalName: { fontSize: 30, color: colors.brand },

    options: { gap: spacing(3) },
    // Capped and centered: a full-column answer row on desktop puts the label far
    // from where the eye lands and makes four options read as a wall.
    option: {
      ...constrain.action,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sheet,
      paddingVertical: spacing(4),
      paddingHorizontal: spacing(4),
      ...elevation(1),
    },
    optionCorrect: { backgroundColor: colors.success, borderBottomColor: colors.brandDeep },
    optionWrong: { backgroundColor: colors.danger, borderBottomColor: colors.brandDeep },
    optionText: { ...type.body, fontSize: 17, flexShrink: 1 },
    optionMark: { color: onFill(colors.success), fontSize: 18, marginLeft: spacing(2) },

    feedback: { marginTop: spacing(5), gap: spacing(3) },
    feedbackText: { ...type.h3, color: colors.textMuted },
    // The context card leads with the earth accent rather than the mode's colour:
    // the fact is about the place, and reads the same in every game.
    contextCard: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sheet,
      borderLeftWidth: 4,
      borderLeftColor: colors.ember,
      padding: spacing(4),
      ...elevation(1),
    },
    contextKicker: { ...type.eyebrow },
    contextCountry: { ...type.h3, marginTop: spacing(1), marginBottom: spacing(1.5) },
    contextFact: { ...type.body, fontSize: 14, color: colors.textMuted, lineHeight: 21 },
    // No padding at all previously — just marginTop, which sits outside the
    // tap box. The 18px label line height alone was the whole real target.
    // paddingVertical spacing(3.5) (14px) reaches 46px, matching every other
    // fix in this inventory. The Pressable wrapping it has no style of its
    // own, so it grows to contain the Text's padding.
    contextLink: {
      ...type.label,
      fontSize: 13,
      color: colors.link,
      marginTop: spacing(2.5),
      paddingVertical: spacing(3.5),
    },
    nextBtn: {
      ...constrain.action,
      borderRadius: radius.sheet,
      paddingVertical: spacing(4),
      alignItems: "center",
      ...elevation(2),
    },
    nextBtnText: { color: colors.onFill, fontSize: 17, letterSpacing: 0.4 },

    // Landmark step 4: the loading skeleton and the "coming soon" empty
    // state, shown in place of the ordinary question body when the fetched
    // pool is still null or resolves with nothing approved.
    landmarkStateWrap: { flex: 1 },
    landmarkLoadingWrap: { marginTop: spacing(6) },
    landmarkLoadingLine: { marginTop: spacing(4) },
    landmarkEmptyWrap: { alignItems: "center", paddingTop: spacing(10), paddingBottom: spacing(6) },
    landmarkEmptyGlyph: {
      width: 64,
      height: 64,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceSunken,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing(4),
    },
    landmarkEmptyGlyphText: { fontSize: 24, color: colors.textMuted },
    landmarkEmptyTitle: { ...type.h3, textAlign: "center", marginBottom: spacing(2) },
    landmarkEmptyText: {
      ...type.body,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 22,
      marginBottom: spacing(6),
    },
    landmarkEmptyButton: {
      ...constrain.action,
      borderRadius: radius.sheet,
      paddingVertical: spacing(4),
      alignItems: "center",
      ...elevation(2),
    },
    landmarkEmptyButtonText: { color: colors.onFill, fontSize: 17, letterSpacing: 0.4 },

    resultWrap: { flex: 1, backgroundColor: "transparent" },
    resultContent: { alignItems: "center", padding: spacing(5), paddingBottom: spacing(12) },
    // The score sits on the mode's accent as one solid slab — the payoff moment
    // gets the loudest surface in the app.
    resultCard: {
      width: "100%",
      alignItems: "center",
      borderRadius: radius.sheet,
      paddingVertical: spacing(7),
      marginBottom: spacing(7),
      // Clips the oversized mark to the card.
      overflow: "hidden",
      ...elevation(2),
    },
    // M2.6 step 6.5.1 contrast audit: both of these used to carry opacity —
    // fine on the daily card's parchment-on-pine, but stacked on top of the
    // capitalReverse card's brass (nightwood ink, already the thinner-margin
    // pairing) it dropped the kicker to 3.76:1, under the 4.5:1 small-text
    // floor. No alpha on dark, per the brand kit's rule — full-strength ink,
    // hierarchy from size alone, same reasoning resultStreak below already used.
    resultKicker: {
      ...type.label,
      fontSize: 11,
      textTransform: "uppercase",
      letterSpacing: 1.6,
      color: colors.onFill,
    },
    resultScore: { fontSize: 68, color: colors.onFill, marginTop: spacing(1) },
    resultPct: { ...type.h3, color: colors.onFill, marginBottom: spacing(4) },
    // No alpha on dark, per the brand kit's rule — onFill at full strength,
    // distinguished from resultPct by size alone. The wrapper (not this style)
    // owns the spacing, since it may hold the streak line, the rank line, or
    // both stacked together.
    resultMetaWrap: {
      alignItems: "center",
      gap: spacing(1),
      marginTop: -spacing(3),
      marginBottom: spacing(4),
    },
    resultStreak: { ...type.label, color: colors.onFill },
    resultTime: { ...type.h3, fontSize: 20, color: colors.onFill },
    // The "new best" moment: the card's own ink as the pill and its accent as
    // the type — inverted, so it pops on every mode's card (brass included),
    // at exactly the contrast the card's label already guarantees.
    newBestPill: {
      borderRadius: radius.pill,
      paddingHorizontal: spacing(4),
      paddingVertical: spacing(1.5),
    },
    newBestText: { ...type.label, fontSize: 13 },
    resultMark: { position: "absolute", top: -38, right: -44, opacity: 0.18 },
    xpPill: {
      backgroundColor: colors.brandDeep,
      borderRadius: radius.pill,
      paddingHorizontal: spacing(5),
      paddingVertical: spacing(2),
    },
    // Parchment on nightwood, via onFill — pine on nightwood was ~1.3:1.
    xpPillText: { color: onFill(colors.brandDeep), fontSize: 16 },
    // Outlined rather than filled, same reasoning as secondaryBtn below the
    // card: the XP pill is the one loud fill this card gets, so Share reads as
    // a lighter-weight utility action next to it, not a second reward.
    // paddingVertical is spacing(3), not spacing(1.5): react-native-web's
    // Pressable never implements `hitSlop` (M2.5 step 6.4.2's finding), so on
    // web the real tap target is exactly this box. spacing(1.5) left it at
    // 32px (12 padding + 18 line height + 2 border), well under the 44px floor.
    shareBtn: {
      marginTop: spacing(3),
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.onFill,
      paddingVertical: spacing(3),
      paddingHorizontal: spacing(5),
    },
    shareBtnText: { ...type.label, color: colors.onFill, fontSize: 14 },

    reviewHeading: { ...type.eyebrow, alignSelf: "flex-start", marginBottom: spacing(3) },
    reviewList: { width: "100%", gap: spacing(3), marginBottom: spacing(6) },
    reviewCard: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sheet,
      padding: spacing(4),
      gap: spacing(2),
      ...elevation(1),
    },
    reviewRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing(2) },
    reviewMark: { fontSize: 16, width: 20 },
    reviewMarkRight: { color: colors.successInk },
    reviewMarkWrong: { color: colors.danger },
    reviewPrompt: { ...type.body, flex: 1, color: colors.brand },
    reviewAnswer: { ...type.caption, fontSize: 13 },
    reviewFact: {
      ...type.body,
      fontSize: 14,
      color: colors.textMuted,
      fontStyle: "italic",
      lineHeight: 20,
    },

    primaryBtn: {
      ...constrain.action,
      alignItems: "center",
      borderRadius: radius.pill,
      paddingVertical: spacing(4),
      paddingHorizontal: spacing(10),
      ...elevation(2),
    },
    primaryBtnText: { color: colors.onFill, fontSize: 17, letterSpacing: 0.4 },
    // Outline rather than a second fill: two slabs of equal weight would make
    // the player choose between them instead of reading one as the obvious next
    // move and the other as the way out.
    secondaryBtn: {
      ...constrain.action,
      alignItems: "center",
      borderRadius: radius.pill,
      paddingVertical: spacing(3.5),
      paddingHorizontal: spacing(10),
      marginTop: spacing(3),
      borderWidth: 1,
      borderColor: colors.border,
    },
    secondaryBtnText: { color: colors.textMuted, fontSize: 16, letterSpacing: 0.4 },
  })
);
