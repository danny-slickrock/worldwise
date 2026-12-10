import React, { useCallback, useEffect, useRef, useState } from "react";
import { SafeAreaView, View, StyleSheet, Platform, StatusBar as RNStatusBar } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Newsreader_500Medium, Newsreader_600SemiBold } from "@expo-google-fonts/newsreader";
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from "@expo-google-fonts/instrument-sans";
import { IBMPlexMono_400Regular, IBMPlexMono_500Medium } from "@expo-google-fonts/ibm-plex-mono";
import { colors, themed } from "./src/theme";
import HomeScreen from "./src/screens/HomeScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import CountryPageScreen from "./src/screens/CountryPageScreen";
import CountryIndexScreen from "./src/screens/CountryIndexScreen";
import WorldMapScreen from "./src/screens/WorldMapScreen";
import GameSetupScreen from "./src/screens/GameSetupScreen";
import MarathonScreen from "./src/screens/MarathonScreen";
import SpeedRoundScreen from "./src/screens/SpeedRoundScreen";
import ReviewScreen from "./src/screens/ReviewScreen";
import InterestsScreen from "./src/screens/InterestsScreen";
import OnboardingScreen from "./src/screens/OnboardingScreen";
import LearningPathScreen from "./src/screens/LearningPathScreen";
import AchievementsScreen from "./src/screens/AchievementsScreen";
import LeaderboardScreen from "./src/screens/LeaderboardScreen";
import QuizScreen from "./src/components/QuizScreen";
import AppChrome from "./src/components/AppChrome";
import BrandLoader from "./src/components/BrandLoader";
import { MaterialSurface } from "./src/components/Material";
import { AuthProvider, useAuth } from "./src/auth/AuthProvider";
import { DEFAULT_PROGRESS, applyRoundResult, dayKey, streakStatus } from "./src/game/progress";
import { roundSinks } from "./src/game/syncPolicy";
import { loadProgress, saveProgress } from "./src/storage/progress";
import {
  saveRoundResult,
  migrateLocalToCloud,
  fetchRoundResults,
} from "./src/storage/cloudProgress";
import {
  loadInterests,
  saveInterests,
  loadInterestsAskedAt,
  markInterestsAsked,
} from "./src/storage/interests";
import {
  resolveInterestPrompt,
  resolveSecondaryAction,
  ORIGIN_PROMPT,
  ORIGIN_EDIT,
} from "./src/game/interestPrompt";
import { pushInterests, migrateLocalInterestsToCloud } from "./src/storage/cloudInterests";
import { resolveOnboarding } from "./src/game/onboardingPolicy";
import { loadOnboardingCompletedAt, markOnboardingCompleted } from "./src/storage/onboarding";
import { DEFAULT_SETTINGS } from "./src/game/settings";
import { loadSettings, saveSettings } from "./src/storage/settings";
import { DEFAULT_COLOR_SCHEME, statusBarStyle } from "./src/game/colorScheme";
import { roundLengthFor } from "./src/game/questionCount";
import { isComingSoon, MARATHON_MODES } from "./src/game/questions";
import { bestKey, recordResult, mergeBests, bestsFromRows } from "./src/game/bestTimePolicy";
import { loadPersonalBests, savePersonalBests } from "./src/storage/personalBests";
import { useAppliedColorScheme, useOsColorScheme } from "./src/lib/appearance";
import { DEFAULT_PRACTICE_PREFS, normalizePracticePrefs } from "./src/game/practicePrefsPolicy";
import { loadPracticePrefs, savePracticePrefs } from "./src/storage/practicePrefs";
import {
  pushPracticePrefs,
  migrateLocalPracticePrefsToCloud,
} from "./src/storage/cloudPracticePrefs";
import PracticePrefsScreen from "./src/screens/PracticePrefsScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import { DEFAULT_DIFFICULTY } from "./src/constants";
import { hasTiers } from "./src/data/difficulties";
import { LEARNING_PATH_REGIONS } from "./src/data/learningPaths";
import {
  TABS,
  navFromPath,
  navToPath,
  currentRoute,
  canGoBack,
  showsChrome,
  navigate,
  replace,
  back,
  switchTab,
  syncToPath,
} from "./src/game/navigation";
import { currentPath, pushPath, replacePath, subscribe } from "./src/lib/history";

// The two marathons run on their own screen and their own engine. This used to
// be derived as "every Pro mode", which was true only while the marathons
// were the only Pro games — once Currency, Language, Capital Reverse and
// Higher or Lower became Pro, picking a tier for them launched the MARATHON
// screen. Being a marathon is a property of the game, not of its price.
const isMarathonMode = (mode) => MARATHON_MODES.includes(mode);

// The safe-area inset takes `surface` — the page the world is printed on — so
// the notch area reads as more page rather than as a band of chrome.

// The three typefaces the brand kit specifies. Registered by the exact family
// names theme.js references; weight is part of the name, not a `fontWeight`
// (see the note on `fonts` there).
const FONTS = {
  Newsreader_500Medium,
  Newsreader_600SemiBold,
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
};

export default function App() {
  const [fontsLoaded] = useFonts(FONTS);
  // The splash follows the OS — settings have not loaded yet. Once the shell
  // mounts it owns the scheme (and the saved override), so this stands down.
  const osScheme = useOsColorScheme();
  const splashScheme = useAppliedColorScheme(DEFAULT_COLOR_SCHEME, osScheme, !fontsLoaded);

  // The launch state. It used to be one flat parchment frame — correct, and
  // completely mute. Now it is the mark, hunting, on the paper ground: the same
  // instrument the app uses for every other wait, so the first thing anyone
  // sees is the brand doing the one thing the brand is about.
  //
  // `delay={0}` deliberately overrides the "no spinners under 1s" rule that
  // BrandLoader normally enforces. That rule is about not flashing an
  // indicator into a screen that already has content; here there IS no content
  // — a blank frame is the alternative, and a blank frame is worse.
  //
  // No label: the fonts are precisely what has not loaded yet, so any text
  // would render in a system fallback and then reflow. The mark carries it.
  if (!fontsLoaded) {
    return (
      <MaterialSurface name="paper" style={styles.splash}>
        <StatusBar style={statusBarStyle(splashScheme)} />
        <BrandLoader delay={0} size={72} />
      </MaterialSurface>
    );
  }

  return (
    <AuthProvider>
      <AppShell osScheme={osScheme} />
    </AuthProvider>
  );
}

function AppShell({ osScheme }) {
  const { user } = useAuth();
  // One nav object replaces the old `tab` + `screen` pair. They used to be two
  // independent states that had to be kept consistent by hand — which is how
  // `returnTo`/`returnPathId` grew — and now the tab is just a field on the
  // stack that owns it. See src/game/navigation.js for the model.
  const [nav, setNav] = useState(() => navFromPath(currentPath()));
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [personalBests, setPersonalBests] = useState({});
  // Resolved against the OS and applied to the tokens before anything below
  // renders. Every token is a live view and every module-level style is
  // themed(), so a scheme change is an ordinary re-render — no remount, and a
  // round in progress survives the OS flipping to dark at sunset.
  const scheme = useAppliedColorScheme(settings.colorScheme, osScheme);
  const [interests, setInterests] = useState([]);
  const [practicePrefs, setPracticePrefs] = useState(DEFAULT_PRACTICE_PREFS);
  // M2.3.6 prompt gate. `askedAt` is the persisted "we've asked once" flag;
  // `interestsSettled` says the cloud merge below has finished, so the gate
  // judges a real selection rather than the empty array it starts as.
  const [askedAt, setAskedAt] = useState(null);
  const [interestsSettled, setInterestsSettled] = useState(false);
  const interestPromptRef = useRef(false);
  // Which context opened InterestsScreen. Defaults to the non-destructive one,
  // so a reload straight onto /interests can only ever offer Cancel — the
  // origin is UI state, not something the URL carries.
  const [interestsOrigin, setInterestsOrigin] = useState(ORIGIN_EDIT);
  // Onboarding (Phase 1 backlog, step 3). `onboardingCompletedAt` is the
  // persisted "shown once" flag, read alongside everything else below.
  // `onboardingActive` is the UI's own "currently taking over the screen"
  // state — a decision made ONCE per launch (interestPromptRef's own
  // reasoning: the write is async, so a ref guards against double-firing
  // between the write landing and the next render).
  const [onboardingCompletedAt, setOnboardingCompletedAt] = useState(null);
  const [onboardingActive, setOnboardingActive] = useState(false);
  // True once the effect below has actually run resolveOnboarding() and
  // settled `onboardingActive` one way or the other. Hydration and that
  // decision land in two separate commits (the effect fires after the
  // `hydrated` state that triggers it has already painted), so gating the
  // splash on `hydrated` alone still let one frame of the real tab shell
  // through between the two. See the render-time check below.
  const [onboardingDecided, setOnboardingDecided] = useState(false);
  const onboardingMarkedRef = useRef(false);
  // Gate saving until the stored value has loaded, so we never overwrite real
  // progress with defaults during the initial async read.
  const [hydrated, setHydrated] = useState(false);

  const route = currentRoute(nav);
  const path = navToPath(nav);

  const go = useCallback((next) => setNav((n) => navigate(n, next)), []);
  const swap = useCallback((next) => setNav((n) => replace(n, next)), []);
  const goBack = useCallback(() => setNav((n) => back(n)), []);
  const selectTab = useCallback((tab) => setNav((n) => switchTab(n, tab)), []);

  // Screens that are now tab roots must not draw a Back button — there is
  // nothing under them to go back to. Passing null rather than a no-op lets
  // each screen omit the affordance entirely instead of rendering a dead one.
  const backHandler = canGoBack(nav) ? goBack : null;

  // --- Web history -------------------------------------------------------
  // The URL is derived from the stack, never the other way round: the stack
  // changes, then this mirrors it. The first pass replaces rather than pushes,
  // because on load we are *adopting* the URL we were given — pushing would
  // put a duplicate entry behind us and make the first browser Back a no-op.
  const adoptedInitialPath = useRef(false);
  useEffect(() => {
    if (!adoptedInitialPath.current) {
      adoptedInitialPath.current = true;
      replacePath(path);
      return;
    }
    pushPath(path);
  }, [path]);

  // ...and the return leg: Back/Forward hand us a path, syncToPath folds it
  // into the stack we already have (see its comment for why it isn't a rebuild).
  useEffect(() => subscribe((nextPath) => setNav((n) => syncToPath(n, nextPath))), []);

  useEffect(() => {
    let active = true;
    Promise.all([
      loadProgress(),
      loadSettings(),
      loadInterests(),
      loadInterestsAskedAt(),
      loadPracticePrefs(),
      loadPersonalBests(),
      loadOnboardingCompletedAt(),
    ]).then(
      ([
        savedProgress,
        savedSettings,
        savedInterests,
        savedAskedAt,
        savedPracticePrefs,
        savedBests,
        savedOnboardingCompletedAt,
      ]) => {
        if (active) {
          setPersonalBests(savedBests);
          setProgress(savedProgress);
          setSettings(savedSettings);
          setInterests(savedInterests);
          setAskedAt(savedAskedAt);
          setPracticePrefs(savedPracticePrefs);
          setOnboardingCompletedAt(savedOnboardingCompletedAt);
          setHydrated(true);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Personal bests: local is the cache (signed in or out); a signed-in player
  // also gets the bests re-derived from their game_results history, merged
  // best-of-both, so a new device catches up.
  useEffect(() => {
    if (hydrated) savePersonalBests(personalBests);
  }, [hydrated, personalBests]);
  useEffect(() => {
    if (!hydrated || !user) return undefined;
    let live = true;
    fetchRoundResults(user).then(({ rows }) => {
      if (live && rows?.length) setPersonalBests((b) => mergeBests(b, bestsFromRows(rows)));
    });
    return () => {
      live = false;
    };
  }, [hydrated, user]);

  // Local is written on every progress change — offline cache when signed in,
  // the only record when signed out. This is roundSinks().local in practice.
  useEffect(() => {
    if (hydrated) saveProgress(progress);
  }, [hydrated, progress]);

  useEffect(() => {
    if (hydrated) saveSettings(settings);
  }, [hydrated, settings]);

  // Same offline-first rule as progress: local is the cache, signed in or
  // out, so a pick made before sign-up survives it.
  useEffect(() => {
    if (hydrated) saveInterests(interests);
  }, [hydrated, interests]);

  // Same offline-first rule again: local is the cache signed in or out.
  useEffect(() => {
    if (hydrated) savePracticePrefs(practicePrefs);
  }, [hydrated, practicePrefs]);

  // On sign-in, fold this device's progress into the cloud once (max-merge, so
  // a returning player can't lose their higher totals), then adopt what comes
  // back — from here cloud is the source of truth. Waits for hydration, or the
  // merge would read defaults instead of real local progress and under-count.
  useEffect(() => {
    if (!user || !hydrated) return undefined;
    let active = true;
    migrateLocalToCloud(user).then((result) => {
      if (active && result?.progress) setProgress(result.progress);
    });
    return () => {
      active = false;
    };
  }, [user, hydrated]);

  // Same merge-once-on-sign-in seam for interests, via its own migrated flag
  // (cloudInterests.js's INTERESTS_MIGRATED_KEY) so it runs independently of
  // the progress migration — a player can sign in long before ever touching
  // the interests screen.
  useEffect(() => {
    if (!user || !hydrated) return undefined;
    let active = true;
    migrateLocalInterestsToCloud(user).then((result) => {
      if (!active) return;
      if (result?.interests) setInterests(result.interests);
      // Whether or not it returned anything, the selection is now as complete
      // as it's going to get — the prompt gate below can safely judge it.
      setInterestsSettled(true);
    });
    return () => {
      active = false;
    };
  }, [user, hydrated]);

  // Same merge-once-on-sign-in seam for practice preferences (M2.8 step 2's
  // own migrated flag), independent of the interests/progress migrations —
  // a player can set practice preferences long before touching either.
  useEffect(() => {
    if (!user || !hydrated) return undefined;
    let active = true;
    migrateLocalPracticePrefsToCloud(user).then((result) => {
      if (active && result?.prefs) setPracticePrefs(result.prefs);
    });
    return () => {
      active = false;
    };
  }, [user, hydrated]);

  // M2.3.6 — the one prompt, at sign-up. Everything else in this milestone
  // built the screen and its plumbing; this is what actually asks.
  //
  // Waits on `interestsSettled` so a player who picked on another device is
  // never asked again here, and guards with a ref because `markInterestsAsked`
  // is async: without it, a re-render between the call and the state landing
  // could push the route twice.
  useEffect(() => {
    if (!hydrated || !user || !interestsSettled) return;
    if (interestPromptRef.current) return;

    const { prompt, markAsked } = resolveInterestPrompt({
      signedIn: true,
      hydrated: true,
      askedAt,
      selected: interests,
    });
    if (!markAsked) return;

    interestPromptRef.current = true;
    const now = new Date().toISOString();
    markInterestsAsked(now);
    setAskedAt(now);
    // Marked either way; only actually shown when there's nothing on file.
    if (prompt) {
      setInterestsOrigin(ORIGIN_PROMPT);
      go({ name: "interests" });
    }
  }, [hydrated, user, interestsSettled, askedAt, interests, go]);

  // Onboarding (Phase 1 backlog, step 3) — device-level, not account-level
  // (see onboardingPolicy.js), so unlike the interests prompt above this
  // needs no `user` at all: a first-run welcome has to work before anyone
  // has signed in. Same ref-guard reasoning as interestPromptRef: the write
  // is async, so without the guard a re-render between the call landing and
  // the state update could fire this twice.
  useEffect(() => {
    if (!hydrated) return;
    if (onboardingMarkedRef.current) return;
    onboardingMarkedRef.current = true;

    const { show, markComplete } = resolveOnboarding({
      hydrated: true,
      completedAt: onboardingCompletedAt,
    });
    if (markComplete) {
      const now = new Date().toISOString();
      markOnboardingCompleted(now);
      setOnboardingCompletedAt(now);
    }
    if (show) setOnboardingActive(true);
    setOnboardingDecided(true);
  }, [hydrated, onboardingCompletedAt]);

  // The globe basemap is a SETTING, not per-screen state: switching to terrain
  // on the Explore map and finding the country page still flat would read as a
  // bug. Every globe in the app reads the same value.
  const setBasemap = (basemap) => setSettings((s) => ({ ...s, basemap }));
  const setColorScheme = (colorScheme) => setSettings((s) => ({ ...s, colorScheme }));

  function toggleSound() {
    setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }));
  }

  // Same sink rule as a finished round (roundSinks): local always gets the
  // write, cloud only when there's a signed-in owner for the row.
  function handleInterestsContinue(slugs) {
    setInterests(slugs);
    if (roundSinks(user).cloud) pushInterests(user, slugs);
    goBack();
  }
  // "Skip" on the sign-up prompt commits an empty answer; "Cancel" on the edit
  // surface leaves existing picks alone. resolveSecondaryAction() owns that
  // call — and refuses to clear whenever there are picks, so a mis-threaded
  // origin degrades to a harmless Cancel rather than wiping someone's choices.
  function handleInterestsSecondary() {
    const { clears } = resolveSecondaryAction({
      origin: interestsOrigin,
      initialSelected: interests,
    });
    if (clears) {
      setInterests([]);
      if (roundSinks(user).cloud) pushInterests(user, []);
    }
    goBack();
  }

  // Same sink rule as interests: local always gets the write, cloud only
  // when there's a signed-in owner for the row.
  function handlePracticePrefsSave(next) {
    setPracticePrefs(next);
    if (roundSinks(user).cloud) pushPracticePrefs(user, next);
    goBack();
  }

  // Onboarding step 5: the difficulty picked on the carousel's last card is
  // just an early write to this same practicePrefs seam, not a parallel
  // setting — same sink rule as handlePracticePrefsSave, minus the goBack()
  // since onboarding exits via setOnboardingActive(false), not the nav stack.
  function handleOnboardingContinue(difficulty) {
    const next = normalizePracticePrefs({ ...practicePrefs, difficulty });
    setPracticePrefs(next);
    if (roundSinks(user).cloud) pushPracticePrefs(user, next);
    setOnboardingActive(false);
  }

  function handleFinish(round) {
    const next = applyRoundResult(
      progress,
      { score: round.score, xp: round.xp },
      dayKey(new Date())
    );
    setProgress(next);

    // Computed out here rather than inside the setProgress updater: React can
    // invoke an updater more than once, which would double-write the round.
    if (roundSinks(user).cloud) saveRoundResult(user, round, next);
    recordBest(round);
  }

  useEffect(() => {
    if ((route.name === "quiz" || route.name === "gameSetup") && isComingSoon(route.mode)) {
      swap({ name: "play" });
    }
  }, [route, swap]);

  // A Pro round or sitting carries a stopwatch time; fold it into the bests.
  // (recordResult is pure and never lowers a best, so this is safe to call
  // for every round — a free round has no elapsedMs and is ignored.)
  function recordBest(round) {
    if (!Number.isFinite(round?.elapsedMs)) return;
    const key = bestKey({ mode: round.mode, tier: round.tier, total: round.total });
    setPersonalBests((b) => recordResult(b, key, round).bests);
  }

  const openCountry = (code) => go({ name: "country", code });
  // M2.8 step 4: `regions` threads the player's own focus-region preference
  // (practicePrefsPolicy.js) through to QuizScreen → buildRound()'s
  // narrowToRegions(). Defaults to null (every region) for the one caller
  // that intentionally bypasses it — "Play with X" always asks about the
  // subject country regardless of focus.
  const openQuiz = (mode, difficulty, timed, countryCode = null, tier = null, regions = null) =>
    go({ name: "quiz", mode, difficulty, timed, countryCode, tier, regions, attempt: 0 });

  // M2.12 step 2: picking a game from Home now opens its difficulty menu
  // rather than starting a round. A mode with no menu (Daily, a country
  // round) still goes straight to the quiz — hasTiers() is the one place that
  // decides, so neither caller carries a list of exceptions.
  //
  // M2.8 step 4: the pool difficulty and focus regions a plain round draws
  // from are now the player's own practice preferences rather than always
  // "all regions, all difficulties" — HomeScreen still passes its own
  // `difficulty` argument (always DEFAULT_DIFFICULTY today, since it has no
  // per-mode difficulty UI of its own), but practicePrefs.difficulty is the
  // one that actually reaches the round.
  const openGame = (mode, _difficulty, timed) =>
    hasTiers(mode)
      ? go({ name: "gameSetup", mode })
      : openQuiz(mode, practicePrefs.difficulty, timed, null, null, practicePrefs.focusRegions);

  // Chosen from the tier menu. `replace`, not push: the menu is a step on the
  // way into the round, so Back from the round should return to Home rather
  // than to the menu you already answered.
  const startTieredRound = (mode, tier) =>
    setNav((n) =>
      navigate(
        replace(n, { name: "play" }),
        // A marathon is its own route and its own screen: a timed sitting is
        // not an 8-question round with a bigger number, and QuizScreen has no
        // concept of a clock that ends the whole game.
        isMarathonMode(mode)
          ? { name: "marathon", mode, tier }
          : {
              name: "quiz",
              mode,
              // M2.8 step 4: same practice-preferences wiring as openGame
              // above — the tier menu picks the INTERACTION tier only, never
              // the pool difficulty/focus.
              difficulty: practicePrefs.difficulty,
              regions: practicePrefs.focusRegions,
              timed: false,
              countryCode: null,
              tier,
              attempt: 0,
            }
      )
    );

  // "Play again" replaces the quiz route instead of stacking a second one, so
  // three rounds in a row still leave a single Back between you and where you
  // started. `attempt` is what makes it a *different* route object — it feeds
  // QuizScreen's key below, remounting it with a fresh round.
  const playAgain = () => swap({ ...route, attempt: (route.attempt ?? 0) + 1 });

  function renderScreen() {
    // A "coming" game (game/questions.js COMING_SOON_MODES) is never playable,
    // including from a typed or old shared URL: its content is not sourced
    // yet. Render the hub instead; the effect below corrects the URL.
    if ((route.name === "quiz" || route.name === "gameSetup") && isComingSoon(route.mode)) {
      return (
        <HomeScreen progress={progress} onPlay={openGame} streakGoal={practicePrefs.streakGoal} />
      );
    }
    switch (route.name) {
      case "quiz":
        return (
          <QuizScreen
            key={`${route.mode}-${route.countryCode ?? ""}-${route.difficulty}-${route.tier ?? ""}-${route.timed}-${route.attempt ?? 0}`}
            mode={route.mode}
            countryCode={route.countryCode ?? null}
            difficulty={route.difficulty}
            tier={route.tier ?? null}
            only={route.only ?? null}
            regions={route.regions ?? null}
            timed={route.timed}
            soundEnabled={settings.soundEnabled}
            onToggleSound={toggleSound}
            basemap={settings.basemap}
            onChangeBasemap={setBasemap}
            onExit={goBack}
            onPlayAgain={playAgain}
            onFinish={handleFinish}
            onOpenCountry={openCountry}
            // M2.6 step 6.2: only the Daily result card reads this, but it
            // costs nothing to compute for every mode — streakStatus is pure
            // and cheap, and re-deriving it here (rather than threading a
            // memoized value) keeps it in step with `progress` the instant
            // handleFinish's setProgress lands, same tick as this re-render.
            dailyStreak={streakStatus(progress, dayKey(new Date())).count}
            roundLength={roundLengthFor(settings.questionCount, settings.tier)}
            personalBests={personalBests}
          />
        );

      case "gameSetup":
        return (
          <GameSetupScreen mode={route.mode} onExit={backHandler} onStart={startTieredRound} />
        );

      case "review":
        return (
          <ReviewScreen
            onExit={backHandler}
            onOpenCountry={openCountry}
            // The weak set flows straight into buildRound's `only` filter, so
            // practice is a real round of the exact countries the list named —
            // not a new game mode that would need its own engine.
            onPractice={(codes) =>
              go({
                name: "quiz",
                mode: "flag",
                difficulty: DEFAULT_DIFFICULTY,
                timed: false,
                countryCode: null,
                tier: "easy",
                only: codes,
                attempt: 0,
              })
            }
          />
        );

      case "marathon":
        return (
          <MarathonScreen
            key={`${route.mode}-${route.tier ?? ""}`}
            mode={route.mode}
            tier={route.tier ?? "easy"}
            onExit={backHandler}
            onFinish={backHandler}
            // A finished sitting is persisted like any round — same
            // game_results row, same countries capture — so Review and the
            // collections see what was named and missed. Cloud only (the same
            // sink rule as a round), and it does NOT touch local progress: a
            // marathon awards its own score, not round XP or a "best round".
            personalBests={personalBests}
            onComplete={(round) => {
              if (roundSinks(user).cloud) saveRoundResult(user, round, progress);
              recordBest(round);
            }}
            // Replace, not push: Back from Review should not remount a finished
            // marathon (which would start a fresh run).
            onOpenReview={() => swap({ name: "review" })}
          />
        );

      case "speed":
        return (
          <SpeedRoundScreen
            onExit={backHandler}
            onFinish={backHandler}
            soundEnabled={settings.soundEnabled}
            // A finished sprint is persisted like a marathon sitting — same
            // game_results row, same countries capture — but awards its own
            // combo score, not round XP or local progress (see
            // speedRoundResult's own xp: 0).
            onComplete={(round) => {
              if (roundSinks(user).cloud) saveRoundResult(user, round, progress);
            }}
          />
        );

      case "country":
        return (
          <CountryPageScreen
            // Keyed so country → neighbour → country remounts rather than
            // swapping a prop under a screen that fetches on mount.
            key={route.code}
            code={route.code}
            onExit={goBack}
            // "Play with Brazil" means a round ABOUT Brazil — not a generic
            // round of one mode that may never mention it.
            onPlay={() => openQuiz("country", DEFAULT_DIFFICULTY, false, route.code)}
            basemap={settings.basemap}
            onChangeBasemap={setBasemap}
            // Aims the Explore tab at this country. Because "explore" is a tab
            // root, `go` routes it through switchTab, so this lands on the
            // globe already spun to the country rather than stacking a second
            // map on top of the page you're reading.
            onViewMap={() => go({ name: "explore", focusCountry: route.code })}
          />
        );

      case "countryIndex":
        return <CountryIndexScreen onExit={backHandler} onOpenCountry={openCountry} />;

      case "explore":
        return (
          <WorldMapScreen
            // WorldMapScreen resolves `focusCountry` once on mount (its spin
            // target is a one-shot, not a reactive effect), so a new focus has
            // to be a new mount. Keying on it preserves that contract instead
            // of quietly breaking it now that the screen is reconciled in place
            // rather than swapped out wholesale.
            key={`explore-${route.focusCountry ?? "world"}`}
            onExit={backHandler}
            // Leaves a breadcrumb before opening the page: the explore route
            // beneath is re-aimed at the country you tapped, so Back returns to
            // the globe looking at where you were rather than snapping home to
            // the default orientation.
            onOpenCountry={(code) =>
              setNav((n) =>
                navigate(replace(n, { name: "explore", focusCountry: code }), {
                  name: "country",
                  code,
                })
              )
            }
            onOpenLearningPath={(pathId) => go({ name: "learn", pathId })}
            onBrowseIndex={() => go({ name: "countryIndex" })}
            focusCountry={route.focusCountry}
            basemap={settings.basemap}
            onChangeBasemap={setBasemap}
          />
        );

      case "learn":
        return (
          <LearningPathScreen
            // `/learn` with no region is a legitimate route; navigation.js
            // deliberately leaves the default to the surface that owns the data.
            pathId={route.pathId || LEARNING_PATH_REGIONS[0].toLowerCase()}
            onExit={backHandler}
            onOpenCountry={openCountry}
            // Switching region re-aims this screen rather than opening a new
            // one, so Back still means "leave the path", not "undo a pill tap".
            onSwitchPath={(pathId) => swap({ name: "learn", pathId })}
            // "Play Africa": a Flag Guesser round drawn from this region —
            // the same soft regions focus practice preferences use.
            onPlayRegion={(region) =>
              openQuiz("flag", DEFAULT_DIFFICULTY, false, null, null, [region])
            }
          />
        );

      // M2.3.6 — opened from the "Interests" row on Profile (step 5), seeded
      // with whatever's already selected so it doubles as the edit surface for
      // a returning player, not just a first-visit prompt. Both Skip and
      // Continue persist (step 4): locally always, cloud when signed in.
      case "interests":
        return (
          <InterestsScreen
            initialSelected={interests}
            secondaryLabel={
              resolveSecondaryAction({ origin: interestsOrigin, initialSelected: interests }).label
            }
            onSecondary={handleInterestsSecondary}
            onContinue={handleInterestsContinue}
          />
        );

      // M2.8 step 3 — the practice-preferences editor, reached from a
      // "Practice" row on Profile, seeded with whatever's already set so it
      // doubles as the edit surface for a returning player.
      case "practicePrefs":
        return (
          <PracticePrefsScreen
            prefs={practicePrefs}
            onExit={goBack}
            onSave={handlePracticePrefsSave}
          />
        );

      // M2.5 step 3 — the hero screen: locked/unlocked state + progress bars
      // via achievementPolicy.js, fed by local progress (streak) and cloud
      // round history (rounds/perfect/modes), same as ProfileScreen/HomeScreen.
      case "achievements":
        return <AchievementsScreen onExit={backHandler} progress={progress} />;

      // M2.6 step 4 — real ranked rows via topWithYou()/fetchGlobalLeaderboard,
      // owned by the Profile tab like Achievements.
      case "leaderboard":
        return <LeaderboardScreen onExit={backHandler} />;

      case "account":
        return (
          <ProfileScreen
            progress={progress}
            onOpenAchievements={() => go({ name: "achievements" })}
            onOpenLeaderboard={() => go({ name: "leaderboard" })}
            onOpenReview={() => go({ name: "review" })}
          />
        );

      case "settings":
        return (
          <SettingsScreen
            settings={settings}
            onChangeColorScheme={setColorScheme}
            onChangeSound={(soundEnabled) => setSettings((s) => ({ ...s, soundEnabled }))}
            onChangeBasemap={setBasemap}
            onChangeQuestionCount={(questionCount) => setSettings((s) => ({ ...s, questionCount }))}
            interests={interests}
            practicePrefs={practicePrefs}
            onOpenInterests={() => {
              setInterestsOrigin(ORIGIN_EDIT);
              go({ name: "interests" });
            }}
            onOpenPracticePrefs={() => go({ name: "practicePrefs" })}
          />
        );

      default:
        return (
          <HomeScreen
            progress={progress}
            onPlay={openGame}
            onOpenReview={() => go({ name: "review" })}
            onOpenLearningPaths={() => go({ name: "learn", pathId: null })}
            onPlaySpeedRound={() => go({ name: "speed" })}
            streakGoal={practicePrefs.streakGoal}
          />
        );
    }
  }

  // Onboarding step 6.3: before `loadOnboardingCompletedAt()` (and the rest
  // of the hydration Promise.all) resolves, AND for the one render between
  // `hydrated` landing and the effect above actually deciding whether to
  // show onboarding, rendering the tab shell showed a first-time player
  // their own live Home screen for a beat before the welcome screen took
  // over — exactly the "app flashes the wrong screen" bug class M2.5/M2.4
  // both found and fixed elsewhere. Mirrors the `!fontsLoaded` splash above:
  // same instrument, same "a blank frame is worse" reasoning, `delay={0}`
  // for the same reason.
  if (!hydrated || !onboardingDecided) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style={statusBarStyle(scheme)} />
        <MaterialSurface name="paper" style={styles.splash}>
          <BrandLoader delay={0} size={72} />
        </MaterialSurface>
      </SafeAreaView>
    );
  }

  // Onboarding takes over the whole frame, before AppChrome and the tab
  // shell ever mount — not a route on any tab's stack, the same reasoning
  // SignInScreen replaces ProfileScreen's content rather than being one.
  // There is deliberately no Back here: the only way through is Continue.
  if (onboardingActive) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style={statusBarStyle(scheme)} />
        <OnboardingScreen onContinue={handleOnboardingContinue} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Glyphs contrast with the page: dark on parchment, light on bark. */}
      <StatusBar style={statusBarStyle(scheme)} />
      <AppChrome tabs={TABS} active={nav.tab} onSelect={selectTab} chrome={showsChrome(nav)}>
        <View style={styles.body}>{renderScreen()}</View>
      </AppChrome>
    </SafeAreaView>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colors.surface,
      paddingTop: Platform.OS === "android" ? RNStatusBar.currentHeight : 0,
    },
    splash: { flex: 1 },
    body: { flex: 1 },
  })
);
