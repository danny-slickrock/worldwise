// Pure-logic tests for the quiz engine. Run with: npm test  (uses tsx)
// No React Native imports here, so it runs fast in plain Node via tsx.
import {
  COUNTRIES,
  PLACES,
  LOCATOR_COUNTRIES,
  OUTLINE_COUNTRIES,
  countryName,
  placeFor,
  isTerritory,
} from "../src/data/countries";
import { TERRITORIES, TERRITORY_CODES } from "../src/data/territories";
import {
  COUNTRY_PATHS,
  TERRITORY_PATHS,
  MICRO_PATHS,
  MICRO_POINTS,
  MAP_PATHS,
  MAP_W,
  MAP_H,
} from "../src/data/worldMap";
import {
  buildRound,
  buildDaily,
  buildSpeedStream,
  buildCountryRound,
  buildLandmarkRound,
  MODES,
  poolFor,
  COMING_SOON_MODES,
  isComingSoon,
  MARATHON_MODES,
} from "../src/game/questions";
import {
  CURRENCY_BY_CODE,
  currencyFor,
  CURRENCY_NAMES,
  currencyShortNames,
} from "../src/data/currencies";
import {
  LANGUAGE_BY_CODE,
  languageFor,
  LANGUAGE_NAMES,
  ALSO_OFFICIAL,
  alsoOfficialFor,
} from "../src/data/languages";
import {
  NATIONAL_ANIMAL_BY_CODE,
  nationalAnimalFor,
  NATIONAL_ANIMAL_NAMES,
} from "../src/data/nationalAnimals";
import { FOOD_ORIGIN_BY_CODE, foodOriginFor, FOOD_NAMES } from "../src/data/foodOrigin";
import { LARGEST_CITY_BY_CODE, largestCityFor, CITY_NAMES } from "../src/data/cities";
import { RIVERS, RIVER_NAMES, countriesForRiver, riversThrough } from "../src/data/rivers";
import {
  MOUNTAIN_RANGES,
  MOUNTAIN_RANGE_NAMES,
  countriesForRange,
  rangesThrough,
} from "../src/data/mountains";
import { OCEANS, OCEAN_NAMES, countriesForOcean, oceansThrough } from "../src/data/oceans";
import { computeXp } from "../src/game/scoring";
import { WHY_IT_MATTERS, whyItMatters } from "../src/data/whyItMatters";
import { COUNTRY_PAGES, getCountryPage } from "../src/data/countryPages";
import {
  applyRoundResult,
  normalizeProgress,
  streakStatus,
  streakGoalProgress,
  dayKey,
  DEFAULT_PROGRESS,
} from "../src/game/progress";
import {
  normalizeSettings,
  DEFAULT_SETTINGS,
  BASEMAPS,
  DEFAULT_BASEMAP,
  nextBasemap,
} from "../src/game/settings";
import {
  statsRowFromProgress,
  progressFromStatsRow,
  resultRowFromRound,
  withoutStopwatchColumns,
  mergeProgress,
  countriesFromHistory,
} from "../src/game/cloudSync";
import { roundSinks, shouldMigrate } from "../src/game/syncPolicy";
import {
  searchCountries,
  REGIONS,
  INDEX_FILTERS,
  TERRITORY_FILTER,
} from "../src/game/countryIndex";
import {
  clampScale,
  pinchScale,
  wheelZoom,
  wheelShouldZoom,
  stepZoom,
  touchDistance,
  dragPan,
  clampPan,
  lerpView,
} from "../src/game/mapZoom";
import { pathBounds, smallCountryHitTargets, countryCentroids } from "../src/game/mapHitTargets";
import { MAP_REGIONS, regionBounds, regionView } from "../src/game/mapRegions";
import { countryRowFromPage, pageFromCountryRow } from "../src/game/contentSync";
import { monoTextWidth, tooltipBox, placeTooltip, MONO_ADVANCE_RATIO } from "../src/game/mapLabels";
import { classifyTerrain, bandFromLatitude, TERRAIN_CLASSES } from "../src/game/terrainTint";
import {
  viewToWorld,
  vecToLonLat,
  texelIndex,
  texelCoords,
  sampleSmooth,
  renderGlobeRaster,
  adaptMotionBudget,
  buildMipChain,
  mipLevelFor,
} from "../src/game/globeRaster";
import { COUNTRY_TERRAIN, terrainClass } from "../src/data/countryTerrain";
import {
  buildCountryFactQuestions,
  compactNumber,
  formatArea,
  magnitudeDistractors,
  borderCountDistractors,
} from "../src/game/countryRound";
import {
  COUNTRY_TOPICS,
  COUNTRY_TOPIC_KEYS,
  topicFor,
  topicsPresent,
} from "../src/data/countryTopics";
import {
  HERO_KIND,
  commonsFileTitle,
  commonsSourceUrl,
  stripCommonsHtml,
  attributionFromExtMetadata,
  storageObjectPath,
  extensionFor,
  contentTypeFor,
  storagePublicUrl,
  mediaRowFromCommons,
  isPublishable,
  formatPhotoCredit,
  heroFromMediaRows,
  galleryFromMediaRows,
  galleryObjectPath,
  GALLERY_KIND,
  GALLERY_MAX,
  imageVariantUrl,
  heroImageWidth,
  IMAGE_WIDTH_LADDER,
} from "../src/game/mediaPolicy";
import { landmarksByCountry, landmarkCountryPool } from "../src/game/landmarkPool";
import {
  contentCacheKey,
  cacheEntry,
  parseCacheEntry,
  isCacheFresh,
  resolveCountryContent,
} from "../src/game/contentPolicy";
import {
  lngLatToVec,
  vecToLngLat,
  orientation,
  rotate,
  toScreen,
  isVisible,
  projectRing,
  projectCountry,
  ringsFromPath,
  countryCenter,
  pointsToPath,
  graticuleLines,
  projectGraticuleLine,
  pointsToPolylinePath,
} from "../src/game/globeProjection";
import {
  DEFAULT_SPIN,
  MAX_LATITUDE,
  normalizeLng,
  clampSpin,
  spinFromDrag,
  shortestLngDelta,
  lerpSpin,
  angleBetween,
  groupSpin,
  groupZoom,
  zoomForRadius,
  zoomForCountry,
  countryAngularRadius,
  spinVelocityFromDrag,
  decayVelocity,
  isMomentumDone,
  stepMomentum,
  MOMENTUM_FRAME_MS,
} from "../src/game/globeMotion";
import { COUNTRY_RINGS, COUNTRY_CENTERS, GLOBE_COUNTRY_CODES } from "../src/data/worldGeo";
import { pickRedirectUrl } from "../src/auth/redirectPolicy";
import { INTERESTS, INTEREST_SLUGS } from "../src/data/interests";
import { isValidInterestSlug, normalizeInterests } from "../src/game/interestPolicy";
import {
  interestRowsFromSlugs,
  slugsFromInterestRows,
  mergeInterests,
  diffInterestRows,
} from "../src/game/interestSync";
import { LEARNING_PATH_REGIONS, LEARNING_PATHS, getLearningPath } from "../src/data/learningPaths";
import {
  DEFAULT_PRACTICE_PREFS,
  isValidFocusRegion,
  isValidPracticeDifficulty,
  isValidStreakGoal,
  normalizePracticePrefs,
} from "../src/game/practicePrefsPolicy";
import { STREAK_GOAL_MIN, STREAK_GOAL_MAX } from "../src/constants";
import { GLOBE_ZOOM_MIN, GLOBE_ZOOM_MAX, GLOBE_ZOOM_STEP } from "../src/constants";
import { QUESTION_COUNT_MIN, QUESTION_COUNT_STEPS, DAILY_LENGTH } from "../src/constants";
import {
  UNLIMITED,
  normalizeQuestionCount,
  roundLengthFor,
  stepQuestionCount,
  describeQuestionCount,
} from "../src/game/questionCount";
import { hasFeature, FEATURE_TIERS } from "../src/game/entitlements";
import {
  GLOBE_RASTER_MOTION_PIXELS,
  GLOBE_RASTER_MOTION_MIN_PIXELS,
  GLOBE_RASTER_MOTION_MAX_PIXELS,
  GLOBE_RASTER_SETTLED_PIXELS,
} from "../src/constants";
import {
  practicePrefsPatchFromPrefs,
  practicePrefsFromProfileRow,
  mergePracticePrefs,
} from "../src/game/practicePrefsSync";
import { computeNodeStates, pathProgress, NODE_STATES } from "../src/game/masteryPolicy";
import { ACHIEVEMENTS } from "../src/data/achievements";
import { computeAchievements } from "../src/game/achievementPolicy";
import { computeLevel } from "../src/game/levelPolicy";
import { computeCollections } from "../src/game/collectionPolicy";
import {
  rankLeaderboard,
  topWithYou,
  entryFromLeaderboardRow,
  entryFromDailyLeaderboardRow,
} from "../src/game/leaderboardPolicy";
import { buildDailyShareText } from "../src/game/shareCard";
import {
  countryStats,
  studyReason,
  needsStudy,
  studyByRegion,
  practiceSet,
  reviewSummary,
} from "../src/game/reviewPolicy";
import { REVIEW_PRACTICE_SIZE } from "../src/constants";
import {
  marathonPresentation,
  marathonUsesGlobe,
  marathonHighlights,
  marathonIsRecall,
  marathonHint,
  marathonClock,
} from "../src/game/marathonTiers";
import {
  runShape,
  startRun,
  submitAnswer,
  skipTarget,
  endRun,
  currentTarget,
  remaining,
  isOver,
  remainingMs,
  elapsedMs,
  marathonScore,
  compareRuns,
  isStopwatch,
  marathonResultCountries,
  marathonRoundResult,
} from "../src/game/marathon";
import { MARATHON_STOPWATCH_PAR_MS, SPEED_ROUND_COMBO_MAX } from "../src/constants";
import {
  startSpeedRun,
  isSpeedRunOver,
  remainingSpeedMs,
  elapsedSpeedMs,
  comboMultiplier,
  submitSpeedAnswer,
  endSpeedRun,
  speedRunSummary,
  speedRoundResult,
} from "../src/game/speedRound";
import {
  validateHighestPoint,
  parseFactbookHighest,
  namesAgree,
  validateLargestCity,
  parseUrbanAreas,
  parseRivers,
  validateLongestRiver,
  parseWaters,
  validateWaters,
  parseNationalSymbols,
  validateNationalAnimal,
  coverageReport,
  isPromotable,
} from "../src/game/quizFactPolicy";
import {
  bestKey,
  normalizeResult,
  isBetter,
  recordResult,
  mergeBests,
  bestsFromRows,
  formatElapsed,
  roundElapsed,
} from "../src/game/bestTimePolicy";
import { MARATHON_POINTS_PER_FIND } from "../src/constants";
import { higherLowerBand } from "../src/game/higherLower";
import { HIGHER_LOWER_TIERS } from "../src/constants";
import {
  LOCATOR_TIERS,
  locatorPresentation,
  locatorStartView,
  locatorTappable,
  locatorHighlights,
  locatorBasemap,
  locatorShowsBorders,
} from "../src/game/locatorTiers";
import {
  ringsOf,
  shapeSignature,
  shapeSimilarity,
  similarShapes,
  hasLookalike,
  lookalikePool,
} from "../src/game/shapeSimilarity";
import {
  normalize,
  canonical,
  levenshtein,
  similarity,
  matchAnswer,
  matchAnswerAccepting,
  isCorrectAnswer,
  suggestAnswers,
} from "../src/game/answerMatch";
import {
  TIER_ORDER,
  TIERED_MODES,
  tiersFor,
  hasTiers,
  tierFor,
  normalizeTier as normalizeInteractionTier,
  isTierBuilt,
  effectiveTier,
} from "../src/data/difficulties";
import {
  TIERS,
  DEFAULT_TIER,
  MODE_TIERS,
  FREE_MODES,
  PRO_MODES,
  isProMode,
  isUnlocked,
  normalizeTier,
  unlockedModes,
} from "../src/game/entitlements";
import {
  colors,
  contrastRatio,
  CONTRAST,
  onFill,
  modeAccents,
  map,
  topicAccents,
  type,
  LIGHT_GROUNDS,
  spacing,
  layout,
  constrain,
  motion,
  materials,
  materialBase,
  materialInk,
  gradientVector,
  MATERIALS,
  DARK_GROUNDS,
  themeFor,
  setActiveScheme,
  activeScheme,
  themed,
  elevation,
  hairline,
  accentInk,
  dampingRatio,
  glass,
} from "../src/theme";
import {
  COLOR_SCHEME_PREFS,
  DEFAULT_COLOR_SCHEME,
  normalizeColorSchemePref,
  resolveColorScheme,
  statusBarStyle,
} from "../src/game/colorScheme";
import {
  MARK_VIEWBOX,
  MARK_MIN_SIZE,
  MARK_SIMPLE_FLOOR,
  MARK_DETAILED_FLOOR,
  MARK_DETAILS,
  MARK_TONES,
  APP_ICON,
  RING_RADIUS,
  markDetail,
  starPoints,
  dotRadius,
  ringWidth,
  hasRing,
  hasGraticule,
  graticuleArcs,
  markTone,
  clearSpace,
} from "../src/game/brandMark";
import {
  OPTIONS_PER_QUESTION,
  DIFFICULTIES,
  ROUND_LENGTH,
  STREAK_FREEZE_EARN_EVERY,
  MAP_SMALL_COUNTRY_MAX_SIZE,
  MAP_SMALL_HIT_RADIUS,
  LEVEL_XP_BASE,
  LEVEL_XP_GROWTH,
  LEADERBOARD_TOP_N,
} from "../src/constants";

import {
  TABS,
  TAB_KEYS,
  isTab,
  ROUTES,
  MAX_STACK_DEPTH,
  initialNav,
  navFromPath,
  navToPath,
  currentRoute,
  currentStack,
  stackDepth,
  canGoBack,
  showsChrome,
  navigate,
  replace,
  back,
  switchTab,
  routeToPath,
  pathToRoute,
  syncToPath,
} from "../src/game/navigation";
import { BREAKPOINTS, RAIL_WIDTH, navMode, chromeLayout, gridColumns } from "../src/game/layout";
import {
  INITIAL_SYNC_STATE,
  FAILURE_ESCALATION,
  SYNC_IDLE,
  SYNC_OK,
  SYNC_RETRYING,
  SYNC_FAILED,
  describeError,
  recordSyncSuccess,
  recordSyncFailure,
  describeSyncState,
} from "../src/game/syncStatus";
import {
  getSyncState,
  subscribeSyncState,
  noteSyncOk,
  noteSyncFailure,
  resetSyncState,
  __setSyncStoreDeps,
} from "../src/game/syncStore";
import {
  resolveInterestPrompt,
  resolveSecondaryAction,
  ORIGIN_PROMPT,
  ORIGIN_EDIT,
} from "../src/game/interestPrompt";
import { resolveOnboarding, ONBOARDING_STEPS } from "../src/game/onboardingPolicy";
import {
  MAX_CHUNK_CHARS,
  splitProse,
  chunkCountry,
  staleChunkIndexes,
} from "../src/game/contentChunks";
import { rerankByInterests, matchesInterests, INTEREST_BOOST } from "../src/game/ragRanking";
import {
  nearestCodes,
  pickCandidateCodes,
  framingFor,
  allVisible,
  locatorView,
  locatorFillState,
  nonOverlappingRadius,
  needsMarker,
  MAX_CANDIDATE_SPREAD_DEG,
  LOCATOR_MAX_ZOOM,
} from "../src/game/locatorRound";
import {
  compareMetric,
  buildHigherLowerQuestion,
  streakBonusXp,
  metricReadout,
  formatMetric,
  METRIC_BY_KEY,
} from "../src/game/higherLower";
import { COUNTRY_METRICS, metricPool, metricValue } from "../src/data/countryMetrics";
import {
  HIGHER_LOWER_METRICS,
  HIGHER_LOWER_MIN_RATIO,
  HIGHER_LOWER_STREAK,
} from "../src/constants";
import {
  parseBorderNames,
  resolveBorderName,
  BORDER_ALIASES,
  NON_COUNTRY_BORDERS,
} from "../src/data/borderAliases";
import {
  systemPrompt,
  buildUserMessage,
  formatSources,
  citedRefs,
  isUngrounded,
  answerStatus,
  stripMarker,
  NO_ANSWER_MARKER,
  NO_CONTEXT_ANSWER,
} from "../src/game/ragPrompt";
import {
  checkRateLimit,
  validateQuestion,
  RATE_LIMIT,
  checkDailyCap,
  dailyCapResetsAt,
  DAILY_CAP,
} from "../src/game/askLimits";
import { screenQuestion, REFUSAL_SELF_HARM, REFUSAL_OFF_LIMITS } from "../src/game/askGuardrails";

let fails = 0;
const check = (cond, msg) => {
  if (cond) {
    console.log("  ✓", msg);
  } else {
    console.log("  ✗", msg);
    fails++;
  }
};

console.log("Dataset");
const codes = new Set(COUNTRIES.map((c) => c.code));
check(codes.size === COUNTRIES.length, "country codes are unique");
check(
  COUNTRIES.every((c) => c.code && c.name && c.capital && c.region),
  "every country has code, name, capital, region"
);
check(COUNTRIES.length >= 40, `dataset has >= 40 countries (${COUNTRIES.length})`);
check(COUNTRIES.length === 196, `dataset has all 196 countries (${COUNTRIES.length})`);

const validTiers = new Set(["easy", "medium", "hard"]);
check(
  COUNTRIES.every((c) => validTiers.has(c.difficulty)),
  "every country has a valid difficulty tier (easy/medium/hard)"
);
for (const tier of ["easy", "medium", "hard"]) {
  const n = COUNTRIES.filter((c) => c.difficulty === tier).length;
  check(n >= ROUND_LENGTH, `"${tier}" tier has enough countries for a full round (${n})`);
}

console.log("Rounds");
for (const mode of ["flag", "capital", "capitalReverse", "shape"]) {
  const round = buildRound(mode);
  check(round.length === ROUND_LENGTH, `${mode}: default round length is ${ROUND_LENGTH}`);
  for (const q of round) {
    check(q.options.length === OPTIONS_PER_QUESTION, `${mode}: ${OPTIONS_PER_QUESTION} options`);
    check(new Set(q.options).size === q.options.length, `${mode}: options are unique`);
    check(q.options.includes(q.correct), `${mode}: correct answer is among options`);
    if (mode === "capitalReverse") {
      check(q.correct === q.country.name, "capitalReverse: correct answer is the country name");
      check(
        q.prompt.includes(q.country.capital),
        "capitalReverse: prompt names the capital, not the country"
      );
    }
    break; // one representative question per mode keeps output readable
  }
}

console.log("Difficulty");
for (const { key } of DIFFICULTIES) {
  for (const mode of ["flag", "capital", "capitalReverse", "shape"]) {
    const round = buildRound(mode, key);
    check(round.length === ROUND_LENGTH, `${mode}/${key}: round length is ${ROUND_LENGTH}`);
    if (key !== "all") {
      check(
        round.every((q) => q.country.difficulty === key),
        `${mode}/${key}: every question targets a "${key}" country`
      );
    }
  }
}

// Shape questions must only ever target countries that have a map outline.
// Sample many rounds so a stray outline-less pick can't slip through by luck.
let shapeBad = 0;
for (let i = 0; i < 200; i++) {
  for (const q of buildRound("shape")) if (q.country.noOutline) shapeBad++;
}
check(shapeBad === 0, "shape rounds never target a country without an outline");

// The Daily can assign a shape slot to an outline-less country; when it does,
// it must fall back to a non-shape type rather than render a broken outline.
let dailyShapeBad = 0;
for (let day = 1; day <= 28; day++) {
  for (const q of buildDaily(6, new Date(2026, 0, day))) {
    if (q.type === "shape" && q.country.noOutline) dailyShapeBad++;
  }
}
check(dailyShapeBad === 0, "daily never renders a shape for an outline-less country");

console.log("Locator");
check(
  LOCATOR_COUNTRIES.every((c) => COUNTRY_PATHS[c.code]),
  "every locator country has a world-map path"
);
check(
  LOCATOR_COUNTRIES.length >= ROUND_LENGTH * 4,
  `locator pool is large enough (${LOCATOR_COUNTRIES.length})`
);
const locRound = buildRound("locator");
check(locRound.length === ROUND_LENGTH, `locator: default round length is ${ROUND_LENGTH}`);
for (const q of locRound) {
  check(q.type === "locator", "locator: question type is locator");
  check(
    q.choices.length === OPTIONS_PER_QUESTION,
    `locator: ${OPTIONS_PER_QUESTION} candidate choices`
  );
  check(
    q.choices.some((c) => c.code === q.correct),
    "locator: correct code is among the choices"
  );
  check(
    q.choices.every((c) => COUNTRY_PATHS[c.code]),
    "locator: every candidate has a map path"
  );
  check(
    new Set(q.choices.map((c) => c.code)).size === q.choices.length,
    "locator: candidate codes are unique"
  );
  check(q.prompt.includes(q.country.name), "locator: prompt names the target country");
  break; // one representative question keeps output readable
}
// Every locator target must be drawable — sample many rounds to catch a stray.
let locBad = 0;
for (let i = 0; i < 200; i++) {
  for (const q of buildRound("locator")) if (!COUNTRY_PATHS[q.correct]) locBad++;
}
check(locBad === 0, "locator rounds never target a country without a map path");

// ─────────────────────────────────────────────────────────────────────────────
console.log("Places on the map");
// The map used to draw 167 of 196 countries and nothing else, which left it
// with two different kinds of hole: 29 countries with no geometry at this
// scale (invisible AND untappable), and ten landmasses that are not sovereign
// states and so were never considered — Greenland among them, the largest
// island on Earth, simply absent from the North Atlantic.

// 1. No country is left off the map. This is the invariant the whole change
//    exists to establish, and the one most likely to regress: a country added
//    to countries.js that Natural Earth has no 1:110m polygon for would
//    silently vanish from every map surface, exactly as these 29 did.
const offMap = COUNTRIES.filter((c) => !MAP_PATHS[c.code]);
check(
  offMap.length === 0,
  `every country is on the map (missing: ${offMap.map((c) => c.code).join(",") || "none"})`
);
const offMapTerritories = TERRITORIES.filter((t) => !MAP_PATHS[t.code]);
check(offMapTerritories.length === 0, "...and so is every territory");
check(
  Object.keys(MAP_PATHS).length === PLACES.length,
  `MAP_PATHS holds exactly the ${PLACES.length} places, no more (${Object.keys(MAP_PATHS).length})`
);

// 2. The three tables are disjoint. A code in two of them means MAP_PATHS
//    silently picks one, and which one depends on spread order.
const drawn = new Set(Object.keys(COUNTRY_PATHS));
const micro = new Set(Object.keys(MICRO_PATHS));
const terr = new Set(Object.keys(TERRITORY_PATHS));
check(
  [...micro].every((c) => !drawn.has(c)) && [...terr].every((c) => !drawn.has(c) && !micro.has(c)),
  "COUNTRY_PATHS, MICRO_PATHS and TERRITORY_PATHS share no codes"
);
check(
  [...drawn, ...micro].every((c) => COUNTRIES.some((x) => x.code === c)),
  "every drawn and every point-symbol code is a real country code"
);
check(
  [...terr].every((c) => TERRITORY_CODES.includes(c)),
  "every territory path code is a real territory code"
);

// 3. Gameplay is unchanged by all of this. A point symbol carries position and
//    no shape, so "find Tuvalu" would be four identical Pacific dots; the
//    Locator pool stays the countries with a real drawn outline.
check(
  LOCATOR_COUNTRIES.every((c) => COUNTRY_PATHS[c.code] && !MICRO_PATHS[c.code]),
  "the Locator pool is drawn countries only — never a point symbol"
);
check(
  LOCATOR_COUNTRIES.every((c) => !isTerritory(c.code)) &&
    COUNTRIES.every((c) => !isTerritory(c.code)) &&
    OUTLINE_COUNTRIES.every((c) => !isTerritory(c.code)),
  "no territory can reach a quiz pool"
);
let territoryTargets = 0;
for (const mode of ["flag", "capital", "capitalReverse", "shape", "locator"]) {
  for (let i = 0; i < 40; i++) {
    for (const q of buildRound(mode)) if (isTerritory(q.country.code)) territoryTargets++;
  }
}
check(territoryTargets === 0, "...and 200 sampled rounds never ask about one");

// 4. Point symbols land where the country actually is. The projection is
//    linear, so this is checkable rather than eyeballable.
const projected = (lng, lat) => [(lng + 180) * 2, (90 - lat) * 2];
const nearPoint = ([ax, ay], [bx, by], tol = 0.5) =>
  Math.abs(ax - bx) <= tol && Math.abs(ay - by) <= tol;
check(Object.keys(MICRO_POINTS).length === micro.size, "every point symbol has a centre point");
check(
  Object.values(MICRO_POINTS).every(([x, y]) => x >= 0 && x <= MAP_W && y >= 0 && y <= MAP_H),
  "every point symbol sits inside the map's viewBox"
);
check(nearPoint(MICRO_POINTS.sg, projected(103.82, 1.37)), "Singapore's dot is on Singapore");
check(nearPoint(MICRO_POINTS.va, projected(12.45, 41.9)), "Vatican City's dot is on Rome");
check(nearPoint(MICRO_POINTS.mt, projected(14.43, 35.89)), "Malta's dot is in the Mediterranean");

// 5. The two landmasses with no ISO code of their own are merged into the
//    country they were cut out of, rather than left as holes. Subpath count
//    catches the merge disappearing; Cyprus's northern reach catches it being
//    merged into the wrong place.
const subpaths = (d) => (d.match(/M/g) ?? []).length;
check(subpaths(MAP_PATHS.so) >= 2, "Somaliland's land is merged into Somalia, not dropped");
check(subpaths(MAP_PATHS.cy) >= 2, "Northern Cyprus's land is merged into Cyprus, not dropped");
check(
  pathBounds(MAP_PATHS.cy).minY <= projected(33.32, 35.34)[1],
  "...so Cyprus reaches its own northern coast"
);

// 6. Greenland, by name. It is the reason this exists and the thing a
//    regression would be reported as.
const greenland = getCountryPage("gl");
check(Boolean(MAP_PATHS.gl), "Greenland is on the map");
check(greenland !== null && greenland.name === "Greenland", "Greenland has a page");
check(
  countryName("gl") === "Greenland",
  "...and a name, rather than the raw code the map used to show"
);
check(
  greenland.capital === "Nuuk" && greenland.status.includes("Denmark"),
  "...naming both its capital and whose territory it is"
);
check(
  greenland.hasFullContent && Object.keys(greenland.facts).length >= 4,
  "...and real facts to read"
);
check(
  greenland.population > 0 && greenland.areaKm2 > 1_000_000,
  "...with a population and an area"
);

// 7. Every territory is a complete, honest page.
for (const t of TERRITORIES) {
  const page = getCountryPage(t.code);
  check(page !== null, `${t.name}: has a page`);
  check(page.territory === true, `${t.name}: is marked as a territory`);
  check(
    typeof page.status === "string" && page.status.length > 10,
    `${t.name}: says what it is, so its page cannot read as a country's`
  );
  check(page.hasFullContent, `${t.name}: carries promoted content`);
  check(!COUNTRIES.some((c) => c.code === t.code), `${t.name}: is not in the country dataset`);
}
check(
  getCountryPage("aq").capital === null,
  "Antarctica has no capital, and the page says null rather than inventing one"
);
check(
  buildCountryRound("aq").every((q) => q.type !== "capital" && q.type !== "capitalReverse"),
  "...so a round about it never asks for one"
);
check(
  buildCountryRound("gl").length > 0 &&
    buildCountryRound("gl").every((q) => q.type !== "capitalReverse"),
  "a territory round is playable but never asks 'which COUNTRY has this capital'"
);
check(
  buildCountryRound("gl").every((q) => q.options.every((o) => o != null && o !== "")),
  "...and every option in it is a real value"
);

// 8. The index can find them. Searching "Greenland" returning nothing was the
//    other half of the original bug: not on the map, and not in the list.
check(
  searchCountries(PLACES, { query: "greenland" }).length === 1,
  "the index finds Greenland by name"
);
check(
  searchCountries(PLACES, { region: TERRITORY_FILTER }).length === TERRITORIES.length,
  "the territories filter lists exactly the territories"
);
check(
  searchCountries(PLACES, { region: TERRITORY_FILTER }).every((p) => p.territory),
  "...and nothing else"
);
check(
  searchCountries(PLACES, { query: "a" }).length > 0,
  "searching with a capital-less place in the list does not throw"
);
check(
  INDEX_FILTERS[0] === "All" && INDEX_FILTERS.includes(TERRITORY_FILTER),
  "the index filters lead with All and include Territories"
);
check(
  !REGIONS.includes(TERRITORY_FILTER),
  "...but REGIONS does not, because collectionPolicy builds a collectible set per entry"
);

// 9. Classification survives a round trip through Postgres even though it is
//    not stored there — a row seeded without it must not turn Greenland back
//    into a country.
const glRow = countryRowFromPage(getCountryPage("gl"), null);
check(!("status" in glRow), "the seed does not write classification to content.countries");
check(
  placeFor("gl")?.sovereign === "dk" && placeFor("zz") === null,
  "placeFor resolves a territory and returns null for a code that is not a place"
);
// A "Play with Greenland" round records gl in game_results.countries. Region
// collections are counted against COUNTRIES, so a territory must contribute
// nothing rather than inflating the Americas' numerator past its denominator.
const withTerritory = computeCollections([
  {
    countries: [
      { code: "gl", correct: true },
      { code: "br", correct: true },
    ],
  },
]);
const americas = withTerritory.find((r) => r.region === "Americas");
check(
  americas.collected === 1 && americas.collected <= americas.total,
  "a territory answered correctly never counts toward a region collection"
);
check(
  pageFromCountryRow(glRow).status === getCountryPage("gl").status &&
    pageFromCountryRow(glRow).territory === true,
  "...and a fetched row is reclassified from the bundled registry, not from the row"
);

console.log("Daily challenge");
const d = new Date(2026, 6, 8);
const a = buildDaily(6, d)
  .map((q) => q.country.code + ":" + q.correct)
  .join("|");
const b = buildDaily(6, d)
  .map((q) => q.country.code + ":" + q.correct)
  .join("|");
check(a === b, "daily challenge is deterministic for a fixed date");
check(buildDaily(6, d).length === 6, "daily has 6 questions");

console.log("Progress");
check(
  applyRoundResult({ xp: 10, streak: 1, bestScore: 5 }, { score: 7, xp: 80 }, "2026-03-01").xp ===
    90,
  "applyRoundResult accumulates xp"
);
check(
  applyRoundResult({ xp: 0, streak: 0, bestScore: 8 }, { score: 3, xp: 0 }, "2026-03-01")
    .bestScore === 8,
  "applyRoundResult keeps the higher best score"
);
check(
  applyRoundResult({ xp: 0, streak: 0, bestScore: 2 }, { score: 6, xp: 0 }, "2026-03-01")
    .bestScore === 6,
  "applyRoundResult raises best score to a new high"
);
check(
  normalizeProgress(null).xp === 0 && normalizeProgress(undefined).streak === 0,
  "normalizeProgress falls back to defaults for missing data"
);
check(
  normalizeProgress({ xp: -5, streak: "x", bestScore: 3.9 }).bestScore === 3 &&
    normalizeProgress({ xp: -5 }).xp === 0,
  "normalizeProgress coerces bad/negative values"
);
check(
  DEFAULT_PROGRESS.xp === 0 && DEFAULT_PROGRESS.streak === 0 && DEFAULT_PROGRESS.bestScore === 0,
  "DEFAULT_PROGRESS starts at zero"
);
check(
  DEFAULT_PROGRESS.lastPlayedOn === null && DEFAULT_PROGRESS.freezes === 0,
  "DEFAULT_PROGRESS has no last-played day or freezes"
);
// Old { xp, streak, bestScore } saves must migrate cleanly to the new shape.
const migrated = normalizeProgress({ xp: 30, streak: 7, bestScore: 5 });
check(
  migrated.lastPlayedOn === null && migrated.freezes === 0,
  "normalizeProgress migrates old saves (no date/freezes)"
);
check(migrated.longestStreak === 7, "normalizeProgress seeds longestStreak from an old streak");

console.log("Streaks (calendar-aware)");
check(dayKey(new Date(2026, 0, 5)) === "2026-01-05", "dayKey formats a local date as YYYY-MM-DD");

const day1 = applyRoundResult(DEFAULT_PROGRESS, { score: 5, xp: 50 }, "2026-03-01");
check(day1.streak === 1 && day1.lastPlayedOn === "2026-03-01", "first play starts a 1-day streak");

const sameDay = applyRoundResult(day1, { score: 8, xp: 100 }, "2026-03-01");
check(sameDay.streak === 1, "a second round the same day does not bump the streak");
check(sameDay.xp === 150 && sameDay.bestScore === 8, "same-day replay still adds xp + best score");

const day2 = applyRoundResult(day1, { score: 3, xp: 30 }, "2026-03-02");
check(day2.streak === 2, "playing the next calendar day continues the streak");
check(day2.longestStreak === 2, "longestStreak tracks the high-water mark");

const missed = applyRoundResult(day2, { score: 3, xp: 30 }, "2026-03-05");
check(missed.streak === 1, "missing a day with no freeze resets the streak to 1");
check(missed.longestStreak === 2, "a reset preserves the recorded longest streak");

const withFreeze = { ...day2, freezes: 1 };
const bridged = applyRoundResult(withFreeze, { score: 3, xp: 30 }, "2026-03-04"); // skipped Mar 3
check(
  bridged.streak === 3 && bridged.freezes === 0,
  "a freeze bridges one missed day and is spent"
);

// A freeze is earned when the streak reaches its milestone over consecutive days.
let run = DEFAULT_PROGRESS;
let dt = new Date(2026, 4, 1);
for (let i = 0; i < STREAK_FREEZE_EARN_EVERY; i++) {
  run = applyRoundResult(run, { score: 1, xp: 10 }, dayKey(dt));
  dt = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1);
}
check(
  run.streak === STREAK_FREEZE_EARN_EVERY,
  `streak reaches ${STREAK_FREEZE_EARN_EVERY} over consecutive days`
);
check(run.freezes === 1, "a freeze is earned at the streak milestone");

check(streakStatus(day1, "2026-03-01").playedToday === true, "streakStatus: played today");
check(streakStatus(day1, "2026-03-02").atRisk === true, "streakStatus: at risk the next day");
const lapsed = streakStatus(day1, "2026-03-10");
check(!lapsed.alive && lapsed.count === 0, "streakStatus: lapsed after too long, count drops to 0");
check(
  streakStatus(DEFAULT_PROGRESS, "2026-03-01").alive === false,
  "streakStatus: never played is not alive"
);

// M2.8 step 5: streak-goal progress (practicePrefs.streakGoal → "N of your
// M-day goal" on Home). null is "no goal set" — the common case for anyone
// who hasn't opened Practice — so it must render as "nothing", not 0/0.
check(streakGoalProgress(3, null) === null, "streakGoalProgress: no goal set is null");
const inProgress = streakGoalProgress(3, 9);
check(
  inProgress.goal === 9 && inProgress.met === false && inProgress.ratio === 3 / 9,
  "streakGoalProgress: partway to goal"
);
check(streakGoalProgress(9, 9).met === true, "streakGoalProgress: met exactly at the goal");
const overshoot = streakGoalProgress(12, 9);
check(
  overshoot.met === true && overshoot.ratio === 1,
  "streakGoalProgress: overshooting the goal still clamps the ratio to 1"
);
check(streakGoalProgress(0, 9).ratio === 0, "streakGoalProgress: zero streak is zero progress");

console.log("Settings");
check(DEFAULT_SETTINGS.soundEnabled === true, "DEFAULT_SETTINGS starts with sound on");
check(
  normalizeSettings(null).soundEnabled === true &&
    normalizeSettings(undefined).soundEnabled === true,
  "normalizeSettings falls back to defaults for missing data"
);
check(
  normalizeSettings({ soundEnabled: false }).soundEnabled === false,
  "normalizeSettings preserves a valid boolean"
);
check(
  normalizeSettings({ soundEnabled: "nope" }).soundEnabled === true,
  "normalizeSettings coerces a bad value back to the default"
);

console.log("Why it matters");
check(
  PLACES.every(
    (c) => typeof WHY_IT_MATTERS[c.code] === "string" && WHY_IT_MATTERS[c.code].length > 0
  ),
  "every country has a hand-written 'why it matters' fact"
);
check(
  new Set(Object.values(WHY_IT_MATTERS)).size === Object.values(WHY_IT_MATTERS).length,
  "'why it matters' facts are all unique (no copy-paste duplicates)"
);
check(
  PLACES.every((c) => whyItMatters(c) === WHY_IT_MATTERS[c.code]),
  "whyItMatters() returns the hand-written fact for every known country"
);
check(
  whyItMatters({ code: "zz", name: "Testlandia", region: "Europe" }) ===
    "Testlandia is part of Europe — every place has a story worth knowing.",
  "whyItMatters() falls back gracefully for an unknown code"
);

console.log("Country pages (M2.2)");
const validCodes = new Set(COUNTRIES.map((c) => c.code));
const validModes = new Set(["flag", "capital", "capitalReverse", "shape", "locator"]);
check(getCountryPage("zz") === null, "getCountryPage returns null for an unknown code");

const brazil = getCountryPage("br");
check(brazil.hasFullContent === true, "Brazil (the hero entry) has full content");
check(
  brazil.name === "Brazil" && brazil.capital === "Brasília",
  "getCountryPage merges in the base country record"
);
check(
  typeof brazil.summary === "string" && brazil.summary.length > 100,
  "Brazil has a real story, not a one-liner"
);
check(brazil.population > 0 && brazil.areaKm2 > 0, "Brazil has population and area facts");
check(
  typeof brazil.lat === "number" && typeof brazil.lng === "number",
  "Brazil has map coordinates"
);
check(brazil.neighbors.length > 0, "Brazil lists its neighbors");
check(
  brazil.neighbors.every((code) => validCodes.has(code)),
  "every Brazil neighbor code is a real country in the dataset"
);
check(!brazil.neighbors.includes("br"), "Brazil is not its own neighbor");
check(
  brazil.relatedGameModes.length > 0 && brazil.relatedGameModes.every((m) => validModes.has(m)),
  "Brazil's related game modes are all real, country-targeted modes"
);
check(
  brazil.facts && typeof brazil.facts.climate === "string",
  "Brazil has climate/trade/culture facts"
);

for (const code of Object.keys(COUNTRY_PAGES)) {
  check(validCodes.has(code), `COUNTRY_PAGES key "${code}" is a real country code`);
}

// There is no longer a country without promoted content, and that is the
// assertion worth keeping — it is what stops a country being added to
// countries.js with nothing behind it.
//
// Cyprus and Palestine were the last two, and they were not hard content
// problems: the pipeline resolves a Factbook entry through Wikidata's GEC
// code, Wikidata has no GEC for either, so both fell out of the run with
// `factbook: null` and were skipped at promotion. Cyprus's GEC is simply "cy";
// Palestine has no single entry at all, because the Factbook covers the West
// Bank and the Gaza Strip separately. Both are mapped by hand now — see
// FACTBOOK_GEC_OVERRIDES in scripts/fetch-country-sources.mjs.
const unpromoted = PLACES.filter((p) => !getCountryPage(p.code).hasFullContent);
check(
  unpromoted.length === 0,
  `every place carries promoted content (missing: ${unpromoted.map((p) => p.code).join(",") || "none"})`
);
check(
  PLACES.every(
    (p) =>
      typeof getCountryPage(p.code).summary === "string" &&
      getCountryPage(p.code).summary.length > 20
  ),
  "...and every place has a real summary to lead its page with"
);

// Cyprus keeps its own assertions, now for the opposite reason: it has content
// AND genuinely no land borders, so an empty neighbour list is the right answer
// rather than a missing one.
const sparse = getCountryPage("cy");
check(
  Array.isArray(sparse.neighbors) && sparse.neighbors.length === 0,
  "an island country has an empty neighbor list, not a guess"
);
check(
  sparse.relatedGameModes.length > 0 && sparse.relatedGameModes.every((m) => validModes.has(m)),
  "...and still gets sensible default game-mode suggestions"
);

// ...and a promoted country carries the enriched content through the same
// accessor the seed and the offline baseline both read.
const enriched = getCountryPage("fr");
check(enriched.hasFullContent === true, "a promoted country reports hasFullContent: true");
check(enriched.population > 0, "...with a real population");
check(enriched.neighbors.length > 0, "...and real land borders");
check(
  ["physical_geography", "climate", "economy", "people_and_culture"].every(
    (k) => enriched.facts[k]
  ),
  "...and all four enriched fact sections"
);
check(
  enriched.facts._sources?.prose?.includes("Factbook"),
  "...carrying its provenance for citation and licence cleanliness"
);

// region must still come from our own dataset. Wikidata's continent taxonomy
// disagrees (Americas vs North/South America, and Kazakhstan in Europe), and
// region drives region filters and learning paths.
check(
  getCountryPage("kz").region === COUNTRIES.find((c) => c.code === "kz").region,
  "region comes from our dataset, never from the promoted content"
);
check(getCountryPage("mx").region === "Americas", "...so the Americas stay the Americas");

// Metadata must never become a retrievable "fact".
const enrichedChunks = chunkCountry(
  { ...getCountryPage("fr"), code: "fr", area_km2: enriched.areaKm2 },
  {}
);
check(
  enrichedChunks.every((c) => !c.content.includes("[object Object]")),
  "the _sources metadata key is never chunked"
);
check(
  enrichedChunks.every((c) => c.source !== "facts._sources"),
  "...and produces no chunk of its own"
);

// Belt and braces on the same failure. Two "[object Object]" chunks reached
// production because an ingestion ran against a build without the underscore
// check, so the value's type is now checked as well as its key name — a rule
// nobody has to remember.
const objectFact = chunkCountry(
  {
    code: "br",
    name: "Brazil",
    capital: "Brasilia",
    region: "Americas",
    summary: "Brazil is the giant of South America.",
    neighbors: [],
    facts: { climate: "Brazil is warm.", media: { url: "x" }, count: 3, nothing: null },
  },
  {}
);
check(
  objectFact.every((c) => !c.content.includes("[object Object]")),
  "a non-string fact value never becomes a chunk"
);
check(
  objectFact.some((c) => c.source === "facts.climate"),
  "...while the real string facts still chunk normally"
);
check(
  objectFact.every((c) => !["facts.media", "facts.count", "facts.nothing"].includes(c.source)),
  "...and no chunk is produced for any of them"
);

// Step 4 (generalize to all 196): every country in the dataset — not just the
// hand-authored ones — must render a usable page, and the hero must know when
// to fall back (mapsicon has no outline for four codes; see countries.js).
check(
  COUNTRIES.every((c) => getCountryPage(c.code) !== null),
  "getCountryPage resolves every one of the 196 countries, not just authored ones"
);
check(
  COUNTRIES.every((c) => getCountryPage(c.code).noOutline === Boolean(c.noOutline)),
  "getCountryPage reports noOutline in lockstep with the dataset's noOutline flag"
);
const noOutlineCodes = COUNTRIES.filter((c) => c.noOutline).map((c) => c.code);
check(noOutlineCodes.length > 0, "the dataset has at least one noOutline country to guard against");
check(
  noOutlineCodes.every((code) => getCountryPage(code).noOutline === true),
  "every noOutline country's page flags noOutline so the hero can fall back cleanly"
);

console.log("Country index (M2.2 step 5b)");
check(
  searchCountries(COUNTRIES).length === COUNTRIES.length,
  "no query/region returns every country"
);
check(
  searchCountries(COUNTRIES)[0].name < searchCountries(COUNTRIES)[1].name,
  "results sort alphabetically by name"
);
check(
  searchCountries(COUNTRIES, { region: "Oceania" }).every((c) => c.region === "Oceania"),
  "a region filter returns only countries in that region"
);
check(
  searchCountries(COUNTRIES, { region: "Oceania" }).length < COUNTRIES.length,
  "a region filter narrows the full list"
);
check(
  searchCountries(COUNTRIES, { query: "brazil" }).length === 1 &&
    searchCountries(COUNTRIES, { query: "brazil" })[0].code === "br",
  "a name query matches case-insensitively and by substring"
);
check(
  searchCountries(COUNTRIES, { query: "PARIS" })[0]?.code === "fr",
  "a query also matches by capital, case-insensitively"
);
check(
  searchCountries(COUNTRIES, { query: "zzzznotacountry" }).length === 0,
  "a query with no matches returns an empty list, not a fallback"
);
check(
  searchCountries(COUNTRIES, { query: "  BRAZIL  " }).length === 1,
  "surrounding whitespace in the query is trimmed"
);
check(
  searchCountries(COUNTRIES, { query: "san", region: "Europe" }).every(
    (c) =>
      c.region === "Europe" &&
      (c.name.toLowerCase().includes("san") || c.capital.toLowerCase().includes("san"))
  ),
  "query and region filters combine (both must match)"
);
check(
  REGIONS[0] === "All" &&
    new Set(REGIONS.slice(1)).size === new Set(COUNTRIES.map((c) => c.region)).size,
  "REGIONS covers 'All' plus every distinct region in the dataset, once each"
);

console.log("Design tokens / a11y (brand kit v3)");
// The kit's ACCESSIBILITY CONTRACT, encoded: "Body text >= 4.5:1; large text
// and UI >= 3:1."
//
// v3 moved the whole palette from a cool printed atlas (navy on off-white) to a
// warm cartography room (pine on parchment), so every number below changed —
// but the SHAPE of the contract did not, which is why these checks read the
// same. Two v3 rules are new and are asserted as prohibitions rather than
// omissions, so that re-tinting one of them one day fails loudly:
//   · Brass is decorative only. Never type on light.
//   · Ember and success are fills; when a warm or green colour carries WORDS
//     that is emberInk / successInk.
//
// The kit is explicit that BOTH light grounds must be checked: cream
// (surfaceRaised) and parchment (surface) differ by roughly half a stop, and
// small type sits on both. LIGHT_GROUNDS exists so a check cannot quietly pick
// whichever one passes.
check(LIGHT_GROUNDS.length === 2, "there are two light grounds, and both get checked");

// Body copy on every surface level.
for (const bg of ["surface", "surfaceRaised", "surfaceSunken"]) {
  check(
    contrastRatio(colors.text, colors[bg]) >= CONTRAST.body,
    `body text on ${bg} meets the kit's 4.5:1`
  );
}

// v3 fixed a genuine near-miss from v1.1: the old textMuted sat at 4.40:1 on
// the page and had to be pinned as a labels-only exception. The new ramp
// (secondary / muted / faint) clears body contrast on BOTH grounds all the way
// down to `textFaint`, so the exception is gone — which is worth asserting, or
// it will quietly get reintroduced.
for (const ink of ["textSecondary", "textMuted", "textFaint"]) {
  for (const ground of LIGHT_GROUNDS) {
    check(
      contrastRatio(colors[ink], ground) >= CONTRAST.body,
      `${ink} clears body contrast on ${ground}`
    );
  }
}

// Accents used AS TEXT on light. Lakewater is the one cool colour in the system
// and the only accent safe at body size; emberInk is how warm type is set.
// Lakewater is the kit's one documented split: "links on cream; large only on
// parchment". Both halves are pinned, because the useful fact is the LIMIT —
// a link set in lakewater on the page ground is a large-text-only decision.
check(
  contrastRatio(colors.accent, colors.surfaceRaised) >= CONTRAST.body,
  "lakewater is safe for body-size text on cream"
);
check(
  contrastRatio(colors.accent, colors.surface) >= CONTRAST.large &&
    contrastRatio(colors.accent, colors.surface) < CONTRAST.body,
  "...and is large-text-only on parchment, exactly as the kit's table says"
);
for (const ground of LIGHT_GROUNDS) {
  check(
    contrastRatio(colors.emberInk, ground) >= CONTRAST.body,
    `emberInk carries warm type at body size on ${ground}`
  );
  check(
    contrastRatio(colors.brand, ground) >= CONTRAST.body,
    `pine headings clear body contrast on ${ground}`
  );
  check(
    contrastRatio(colors.successInk, ground) >= CONTRAST.body,
    `successInk carries green type at body size on ${ground}`
  );
}

// The kit's lakewater split has a practical consequence: a link is 13-14px and
// lands on BOTH grounds, so it cannot be `accent`. `link` is the deepened tint
// that clears body contrast either way, and pinning it is what stops someone
// "simplifying" it back to accent.
for (const ground of LIGHT_GROUNDS) {
  check(
    contrastRatio(colors.link, ground) >= CONTRAST.body,
    `the link colour clears body contrast on ${ground} — unlike accent itself`
  );
}
check(colors.link !== colors.accent, "link is a deepened lakewater, not accent");

// "Brass is decorative only — never a text colour on light." A prohibition, not
// an omission: if someone re-tints brass upward one day, this says why they
// can't.
for (const ground of LIGHT_GROUNDS) {
  check(
    contrastRatio(colors.brass, ground) < CONTRAST.large,
    `brass fails even UI contrast on ${ground} — rules and flecks, never type`
  );
}

// "Ember is a fill, a rule and terrain — not type." Same shape of prohibition,
// and the reason emberInk exists at all.
check(
  contrastRatio(colors.ember, colors.surface) < CONTRAST.body,
  "ember does not clear body contrast on parchment — that is what emberInk is for"
);
check(contrastRatio(colors.emberInk, colors.surface) >= CONTRAST.body, "...and emberInk does");

// Fills carrying a label. Every brand fill takes parchment EXCEPT brass and
// lichen-light, which take nightwood; theme.onFill() is the single place that
// rule lives, so drive the check through it rather than restating it.
for (const name of ["brand", "brandDeep", "emberInk", "danger", "brass", "accentLight"]) {
  const fill = colors[name];
  check(
    contrastRatio(onFill(fill), fill) >= CONTRAST.body,
    `a ${name} fill carries its label at 4.5:1 (onFill picks the right one)`
  );
}
check(onFill(colors.brass) === colors.brandDeep, "brass is a fill that takes ink, not parchment");
check(onFill(colors.accentLight) === colors.brandDeep, "...and so is lichen-light");
check(onFill(colors.brand) === colors.onFill, "pine fills take parchment");
// Raw lakewater is NOT in that list, and that is the finding rather than an
// oversight: parchment on `accent` measures 4.28:1, so a lakewater fill cannot
// carry a body-size label. Every mode accent that wanted to be teal is a
// deepened tint of it instead.
check(
  contrastRatio(onFill(colors.accent), colors.accent) < CONTRAST.body,
  "a raw lakewater fill cannot carry a body-size label — deepen it first"
);
check(!Object.values(modeAccents).includes(colors.accent), "...so no mode accent is raw lakewater");

// Every game-mode accent doubles as a tile/button fill carrying a label.
for (const [mode, fill] of Object.entries(modeAccents)) {
  check(
    contrastRatio(onFill(fill), fill) >= CONTRAST.body,
    `the ${mode} accent carries its label at 4.5:1`
  );
}

// Status colours. The kit scores success/danger as UI ("pair with an icon,
// never colour alone"), so 3:1 is the bar for the fill — and successInk is what
// carries the words, checked above.
for (const ground of LIGHT_GROUNDS) {
  check(
    contrastRatio(colors.success, ground) >= CONTRAST.large,
    `success status clears UI contrast on ${ground}`
  );
  check(
    contrastRatio(colors.danger, ground) >= CONTRAST.body,
    `danger status text clears body contrast on ${ground}`
  );
}
check(
  contrastRatio(colors.successInk, colors.successSurface) >= CONTRAST.body,
  "success text on its own tint clears body contrast"
);
check(
  contrastRatio(colors.danger, colors.dangerSurface) >= CONTRAST.body,
  "danger text on its own tint clears body contrast"
);

// The two inks permitted on a dark ground, and the rule that neither carries
// alpha — an alpha tint over a gradient has no knowable contrast ratio.
check(
  contrastRatio(colors.onFill, colors.brand) >= CONTRAST.body,
  "parchment ink is readable on pine at any size"
);
check(
  contrastRatio(colors.onFillQuiet, colors.brand) >= CONTRAST.body,
  "lichen ink clears body contrast on flat pine (large-text only over a material)"
);
check(
  !String(colors.onFill).includes("rgba") && !String(colors.onFillQuiet).includes("rgba"),
  "neither ink on dark carries alpha — hierarchy comes from size and case"
);

// Typography: the serif has a floor. Newsreader below 17px muddies, so h3 is
// the smallest display step and everything under it is Instrument Sans.
check(type.h3.fontSize >= 17, "the smallest serif step is at or above the kit's 17px floor");
for (const role of ["body", "label", "caption", "eyebrow", "data"]) {
  check(
    !String(type[role].fontFamily).startsWith("Newsreader"),
    `${role} is not set in the serif — below 17px it muddies`
  );
}
check(
  type.eyebrow.color === colors.emberInk,
  "the eyebrow is emberInk, not ember — it is type, and warm type is always the ink"
);

// The map is the one surface that stayed dark, so its type is checked against
// the ocean rather than against paper.
check(
  contrastRatio(map.onMap, map.ocean) >= CONTRAST.body,
  "map labels clear body contrast on the ocean fill"
);
check(
  contrastRatio(map.label, map.ocean) >= CONTRAST.large,
  "sand map labels clear UI contrast on the ocean — sand is legible on navy, just not on paper"
);

console.log("Cloud sync (M2.1)");
const fullProgress = {
  xp: 120,
  streak: 3,
  longestStreak: 9,
  bestScore: 7,
  lastPlayedOn: "2026-03-02",
  freezes: 1,
};
const statsRow = statsRowFromProgress("user-1", fullProgress);
check(
  statsRow.user_id === "user-1" &&
    statsRow.xp === 120 &&
    statsRow.current_streak === 3 &&
    statsRow.longest_streak === 9 &&
    statsRow.best_score === 7 &&
    statsRow.freezes === 1 &&
    statsRow.last_played_on === "2026-03-02",
  "statsRowFromProgress maps local progress onto the user_stats columns"
);
check(
  JSON.stringify(progressFromStatsRow(statsRow)) === JSON.stringify(fullProgress),
  "progress → user_stats row → progress round-trips unchanged"
);
check(progressFromStatsRow(null) === null, "progressFromStatsRow returns null for a missing row");

const dailyRow = resultRowFromRound(
  "user-1",
  { mode: "daily", score: 5, total: 6, xp: 50 },
  "2026-03-02"
);
check(
  dailyRow.daily_date === "2026-03-02",
  "resultRowFromRound stamps daily_date on a daily round"
);
check(
  dailyRow.xp_awarded === 50 && dailyRow.difficulty === "all" && dailyRow.timed === false,
  "resultRowFromRound defaults difficulty/timed and maps xp to xp_awarded"
);
check(
  resultRowFromRound("user-1", { mode: "flag", score: 8, total: 8, xp: 100 }, "2026-03-02")
    .daily_date === null,
  "resultRowFromRound leaves daily_date null for non-daily modes"
);
check(
  JSON.stringify(
    resultRowFromRound("user-1", { mode: "flag", score: 8, total: 8, xp: 100 }, "2026-03-02")
      .countries
  ) === "[]",
  "resultRowFromRound defaults countries to an empty array"
);
check(
  JSON.stringify(
    resultRowFromRound(
      "user-1",
      { mode: "flag", score: 1, total: 1, xp: 10, countries: [{ code: "br", correct: true }] },
      "2026-03-02"
    ).countries
  ) === JSON.stringify([{ code: "br", correct: true }]),
  "resultRowFromRound carries the round's countries through unchanged"
);

// countriesFromHistory — QuizScreen's per-question `history` → the countries
// column. Every question type carries a `country` (the target, or Higher or
// Lower's winner), so one mapping covers flag/capital/shape/locator/daily and
// higherLower alike.
const sampleHistory = [
  { question: { country: { code: "br" } }, picked: "Brazil", isRight: true },
  { question: { country: { code: "ar" } }, picked: "Peru", isRight: false },
];
check(
  JSON.stringify(countriesFromHistory(sampleHistory)) ===
    JSON.stringify([
      { code: "br", correct: true },
      { code: "ar", correct: false },
    ]),
  "countriesFromHistory maps each answered question to its country code + correctness"
);
check(
  JSON.stringify(countriesFromHistory([{ question: {}, picked: "x", isRight: false }])) === "[]",
  "countriesFromHistory skips an entry with no country rather than logging a bad code"
);
check(
  JSON.stringify(countriesFromHistory(null)) === "[]" &&
    JSON.stringify(countriesFromHistory(undefined)) === "[]",
  "countriesFromHistory tolerates a missing history rather than throwing"
);

// The merge must never cost a returning player progress they already earned.
const localSide = {
  xp: 100,
  streak: 2,
  longestStreak: 4,
  bestScore: 8,
  lastPlayedOn: "2026-03-01",
  freezes: 0,
};
const cloudSide = {
  xp: 250,
  streak: 5,
  longestStreak: 3,
  bestScore: 6,
  lastPlayedOn: "2026-03-04",
  freezes: 1,
};
const merged = mergeProgress(localSide, cloudSide);
check(
  merged.xp === 250 && merged.bestScore === 8,
  "mergeProgress takes the max of each side's totals"
);
check(
  merged.streak === 5 && merged.freezes === 1,
  "mergeProgress keeps the higher streak and freezes"
);
// Each side is normalized first, so the cloud's longestStreak of 3 is lifted to
// its live streak of 5 before the merge — a longest streak can never sit below
// the current one, on either side of the sync.
check(
  merged.longestStreak === 5,
  "mergeProgress never reports a longest streak below the current streak"
);
check(merged.lastPlayedOn === "2026-03-04", "mergeProgress keeps the later last-played day");
check(
  JSON.stringify(mergeProgress(localSide, null)) === JSON.stringify(localSide),
  "mergeProgress with no cloud row keeps local progress as-is"
);
check(
  mergeProgress(DEFAULT_PROGRESS, cloudSide).xp === 250 &&
    mergeProgress(DEFAULT_PROGRESS, cloudSide).lastPlayedOn === "2026-03-04",
  "a fresh device adopts the cloud totals rather than zeroing them"
);
check(
  mergeProgress(null, null).xp === 0 && mergeProgress(null, null).lastPlayedOn === null,
  "mergeProgress falls back to defaults when both sides are missing"
);

console.log("Sync policy (M2.1)");
check(
  roundSinks({ id: "user-1" }).cloud === true && roundSinks({ id: "user-1" }).local === true,
  "a signed-in round is written to both local cache and cloud"
);
check(
  roundSinks(null).cloud === false && roundSinks(null).local === true,
  "a signed-out round is written local-only"
);
// A user object without an id can't own a row — RLS would reject the insert.
check(roundSinks({}).cloud === false, "a user with no id is not treated as signed in");
check(
  shouldMigrate({ user: { id: "user-1" }, migrated: false }) === true,
  "the local→cloud merge runs on a first sign-in"
);
check(
  shouldMigrate({ user: { id: "user-1" }, migrated: true }) === false,
  "the merge does not run again once the device is flagged as migrated"
);
check(
  shouldMigrate({ user: null, migrated: false }) === false,
  "the merge never runs while signed out"
);

console.log("Auth redirect (M2.1)");
check(
  pickRedirectUrl({
    platform: "web",
    origin: "https://worldwise.vercel.app",
    nativeUrl: "worldwise://auth/callback",
  }) === "https://worldwise.vercel.app",
  "web redirects back to its own origin, ignoring the native deep link"
);
check(
  pickRedirectUrl({ platform: "web", origin: "http://localhost:8081", nativeUrl: null }) ===
    "http://localhost:8081",
  "web uses the dev origin, so one build works locally and on Vercel"
);
check(
  pickRedirectUrl({ platform: "ios", origin: null, nativeUrl: "worldwise://auth/callback" }) ===
    "worldwise://auth/callback",
  "native redirects to the app's deep link"
);
check(
  pickRedirectUrl({
    platform: "android",
    origin: "https://ignored.example",
    nativeUrl: "exp://127.0.0.1:8081/--/auth/callback",
  }) === "exp://127.0.0.1:8081/--/auth/callback",
  "native prefers its deep link even if a window origin somehow exists"
);
// Returning null lets Supabase fall back to its configured Site URL, which beats
// sending it a redirect built from a missing origin.
check(
  pickRedirectUrl({ platform: "web", origin: null, nativeUrl: null }) === null,
  "web with no origin yields no redirect rather than a malformed one"
);
check(
  pickRedirectUrl({ platform: "ios", origin: null, nativeUrl: null }) === null,
  "native with no deep link yields no redirect"
);

console.log("World Map zoom (M2.3 step 2a)");
check(clampScale(0.2, 1, 4) === 1, "clampScale floors below the minimum");
check(clampScale(9, 1, 4) === 4, "clampScale ceilings above the maximum");
check(clampScale(2.5, 1, 4) === 2.5, "clampScale leaves an in-range value alone");
check(
  touchDistance({ pageX: 0, pageY: 0 }, { pageX: 3, pageY: 4 }) === 5,
  "touchDistance is the straight-line distance between two touches (3-4-5 triangle)"
);
check(
  pinchScale(10, 20, 1, 1, 4) === 2,
  "pinchScale doubles when the touches move twice as far apart"
);
check(
  pinchScale(10, 5, 2, 1, 4) === 1,
  "pinchScale halves when the touches move together, clamped at the minimum"
);
check(
  pinchScale(0, 20, 1, 1, 4) === 1,
  "pinchScale ignores a degenerate zero start-distance instead of dividing by zero"
);
check(
  Math.abs(wheelZoom(1, -100, 0.01, 1, 4) - Math.E) < 1e-9,
  "wheelZoom zooms in (scrolling up) MULTIPLICATIVELY — e^(deltaY * speed)"
);
check(
  Math.abs(wheelZoom(16, -10, 0.01, 1, 32) / 16 - wheelZoom(2, -10, 0.01, 1, 32) / 2) < 1e-9,
  "...so one tick is the same zoom factor at 2x as at 16x — the deep end never crawls"
);
check(
  wheelZoom(2, 500, 0.01, 1, 4) === 1,
  "wheelZoom zooms back out (scrolling down), clamped at the minimum"
);
check(
  wheelZoom(1, -10000, 0.01, 1, 4) === 4,
  "wheelZoom clamps at the maximum however far the wheel scrolls"
);

// The scroll-trap rule for globes (mapZoom.wheelShouldZoom).
check(
  wheelShouldZoom(true, {}) && !wheelShouldZoom(false, { ctrlKey: true }),
  "true/false mean always/never"
);
check(
  !wheelShouldZoom("modifier", { ctrlKey: false, metaKey: false }),
  "an embedded globe leaves a plain wheel to the page"
);
check(
  wheelShouldZoom("modifier", { ctrlKey: true }),
  "...but ctrl+wheel — which is how a trackpad pinch arrives — zooms it"
);
check(wheelShouldZoom("modifier", { metaKey: true }), "...and so does ⌘+wheel");
check(
  stepZoom(4, GLOBE_ZOOM_STEP, GLOBE_ZOOM_MIN, GLOBE_ZOOM_MAX) === 8,
  "a + press doubles the zoom"
);
check(
  stepZoom(1, 1 / GLOBE_ZOOM_STEP, GLOBE_ZOOM_MIN, GLOBE_ZOOM_MAX) === GLOBE_ZOOM_MIN,
  "− clamps at the minimum"
);
check(
  stepZoom(30, GLOBE_ZOOM_STEP, GLOBE_ZOOM_MIN, GLOBE_ZOOM_MAX) === GLOBE_ZOOM_MAX,
  "+ clamps at the new maximum"
);
check(GLOBE_ZOOM_MAX >= 24, "the globe zooms far deeper than the flat maps' 4x");

// Single-country framing goes deep for small places (zoomForCountry).
check(
  zoomForCountry(0, { min: 1, max: 32 }) > 20,
  "a micro-state (no outline) frames tight, not at the world view"
);
check(
  zoomForCountry(0.4, { min: 1, max: 32 }) > zoomForCountry(3, { min: 1, max: 32 }) &&
    zoomForCountry(3, { min: 1, max: 32 }) > zoomForCountry(25, { min: 1, max: 32 }),
  "smaller countries frame deeper — Luxembourg > Ireland > Brazil"
);
check(zoomForCountry(25, { min: 1, max: 32 }) < 3, "a big country still frames wide");
check(zoomForCountry(0, { min: 1, max: 8 }) === 8, "...and the caller's max is respected");

console.log("World Map pan (M2.3 step 2b)");
check(
  JSON.stringify(dragPan({ x: 0, y: 0 }, 10, 20, 1)) === JSON.stringify({ x: 10, y: 20 }),
  "dragPan tracks the drag 1:1 at 1x zoom"
);
check(
  JSON.stringify(dragPan({ x: 0, y: 0 }, 10, 20, 2)) === JSON.stringify({ x: 5, y: 10 }),
  "dragPan halves screen distance into local units at 2x zoom"
);
check(
  JSON.stringify(dragPan({ x: 5, y: -3 }, 10, 0, 1)) === JSON.stringify({ x: 15, y: -3 }),
  "dragPan adds the drag on top of the pan already in effect"
);

console.log("World Map pan bounds & reset (M2.3 step 2c)");
check(
  JSON.stringify(clampPan({ x: 50, y: 50 }, 1, 300, 200)) === JSON.stringify({ x: 0, y: 0 }),
  "clampPan forces the pan back to the origin at 1x zoom (nothing to pan into a fully-fit view)"
);
check(
  JSON.stringify(clampPan({ x: 5, y: -5 }, 1, 0, 0)) === JSON.stringify({ x: 0, y: 0 }),
  "clampPan zeroes the pan before the box has been measured (width/height of 0)"
);
{
  // At 2x zoom in a 300x200 box, the overflow on each side is
  // 300*(2-1)/2 = 150px and 200*(2-1)/2 = 100px, and the render applies pan
  // *before* scale, so the largest allowed pan is overflow / scale.
  const clamped = clampPan({ x: 1000, y: -1000 }, 2, 300, 200);
  check(clamped.x === 75, "clampPan caps an oversized rightward pan at overflow/scale (150/2)");
  check(clamped.y === -50, "clampPan caps an oversized upward pan at -overflow/scale (-100/2)");
}
check(
  JSON.stringify(clampPan({ x: 10, y: -10 }, 2, 300, 200)) === JSON.stringify({ x: 10, y: -10 }),
  "clampPan leaves an in-bounds pan untouched"
);

console.log("World Map region-jump animation (M2.3 step 5.3)");
{
  const start = { scale: 1, pan: { x: 0, y: 0 } };
  const target = { scale: 3, pan: { x: 20, y: -10 } };
  check(
    JSON.stringify(lerpView(start, target, 0)) === JSON.stringify(start),
    "lerpView at t=0 returns the start view unchanged"
  );
  check(
    JSON.stringify(lerpView(start, target, 1)) === JSON.stringify(target),
    "lerpView at t=1 returns the target view exactly"
  );
  const mid = lerpView(start, target, 0.5);
  check(
    mid.scale === 2 && mid.pan.x === 10 && mid.pan.y === -5,
    "lerpView at t=0.5 splits the difference"
  );
}

console.log("World Map small-country hit targets (M2.3 step 3.2)");
{
  const square = pathBounds("M10 10L20 10L20 20L10 20Z");
  check(square.minX === 10 && square.maxX === 20, "pathBounds finds the x extent of a simple ring");
  check(square.minY === 10 && square.maxY === 20, "pathBounds finds the y extent of a simple ring");
  check(
    square.cx === 15 && square.cy === 15,
    "pathBounds centers on the bounding box, not the vertices"
  );
}
{
  // A second, far-off subpath (M2.3's paths can have several rings) must
  // still be folded into one bounding box spanning both.
  const twoRings = pathBounds("M0 0L2 0L2 2L0 2ZM100 100L104 100L104 104L100 104Z");
  check(twoRings.minX === 0 && twoRings.maxX === 104, "pathBounds spans multiple subpaths on x");
  check(twoRings.minY === 0 && twoRings.maxY === 104, "pathBounds spans multiple subpaths on y");
}
{
  const targets = smallCountryHitTargets(
    { tiny: "M0 0L4 0L4 4L0 4Z", huge: "M0 0L100 0L100 50L0 50Z" },
    6,
    5
  );
  check(
    Object.keys(targets).length === 1 && targets.tiny,
    "only the bounding-box-under-threshold country gets a hit target"
  );
  check(
    targets.tiny.r === 5,
    "the hit target uses the configured radius, not the shape's own size"
  );
  check(
    targets.tiny.cx === 2 && targets.tiny.cy === 2,
    "the hit target is centered on the small country's own bounding box"
  );
}
{
  // Sanity-check the real dataset with the shipped constants: Luxembourg is
  // the smallest bounding box in COUNTRY_PATHS and must qualify, while a
  // country the size of France (a several-hundred-unit bounding box) must not.
  const targets = smallCountryHitTargets(
    COUNTRY_PATHS,
    MAP_SMALL_COUNTRY_MAX_SIZE,
    MAP_SMALL_HIT_RADIUS
  );
  check(!!targets.lu, "Luxembourg (one of the smallest real shapes) gets an enlarged hit target");
  check(!targets.fr, "France (a large real shape) is left to its own outline");
}

console.log("World Map tap label (M2.3 step 3.3)");
{
  const centroids = countryCentroids({ box: "M0 0L10 0L10 20L0 20Z" });
  check(
    centroids.box.cx === 5 && centroids.box.cy === 10,
    "countryCentroids centers on each country's own bounding box"
  );
}
{
  // Every real country in COUNTRY_PATHS must resolve a centroid — the label
  // has nothing to fall back to if one is missing.
  const centroids = countryCentroids(COUNTRY_PATHS);
  check(
    Object.keys(COUNTRY_PATHS).every(
      (code) => Number.isFinite(centroids[code].cx) && Number.isFinite(centroids[code].cy)
    ),
    "every country in the real dataset gets a finite centroid"
  );
}
check(countryName("br") === "Brazil", "countryName resolves a known code to its display name");
check(
  countryName("zz") === "ZZ",
  "countryName falls back to the uppercased code for an unknown one"
);

console.log("World Map region presets (M2.3 step 5.1)");
{
  const paths = {
    a: "M0 0L10 0L10 10L0 10Z", // bounding box 0,0 - 10,10
    b: "M20 5L30 5L30 15L20 15Z", // bounding box 20,5 - 30,15
  };
  check(
    JSON.stringify(regionBounds(paths, ["a", "b"])) ===
      JSON.stringify({ minX: 0, minY: 0, maxX: 30, maxY: 15 }),
    "regionBounds unions every listed country's own bounding box"
  );
  check(
    regionBounds(paths, ["missing"]) === null,
    "regionBounds returns null when none of the codes have path data"
  );
  check(
    JSON.stringify(regionBounds(paths, ["a", "missing"])) ===
      JSON.stringify({ minX: 0, minY: 0, maxX: 10, maxY: 10 }),
    "regionBounds skips codes with no path data instead of failing the whole region"
  );

  // A shape that straddles the antimeridian (e.g. Russia's real Natural
  // Earth path) reads as spanning nearly the whole map — regionBounds should
  // treat it like missing data rather than let it swamp the region's real
  // framing.
  const wrapping = { ...paths, wide: "M0 0L700 0L700 10L0 10Z" }; // 700-wide box
  check(
    JSON.stringify(regionBounds(wrapping, ["a", "wide"])) ===
      JSON.stringify({ minX: 0, minY: 0, maxX: 10, maxY: 10 }),
    "regionBounds excludes an antimeridian-wrapping country's inflated bounding box"
  );
  check(
    regionBounds(wrapping, ["wide"]) === null,
    "regionBounds returns null when the only member's box is an antimeridian-wrapping outlier"
  );
  const realEuropeBounds = regionBounds(
    COUNTRY_PATHS,
    COUNTRIES.filter((c) => c.region === "Europe").map((c) => c.code)
  );
  check(
    realEuropeBounds.maxX - realEuropeBounds.minX < 400,
    "Europe's real region bounds stay well short of the full map width despite including Russia"
  );
}
{
  const view = { x: 0, y: 0, width: 100, height: 100 };
  check(
    JSON.stringify(regionView(null, view, { width: 200, height: 200 }, 1, 4)) ===
      JSON.stringify({ scale: 1, pan: { x: 0, y: 0 } }),
    "regionView falls back to the full unzoomed view when there are no bounds"
  );
  check(
    JSON.stringify(
      regionView({ minX: 0, minY: 0, maxX: 10, maxY: 10 }, view, { width: 0, height: 0 }, 1, 4)
    ) === JSON.stringify({ scale: 1, pan: { x: 0, y: 0 } }),
    "regionView falls back to the full unzoomed view before the box has been measured"
  );
}
{
  // Box matches the viewBox exactly (boxScale 1), so a 10x10 region at the
  // viewBox's own center (45..55) should just need scale to fill 100/10 —
  // clamped to the max — with pan landing back at the origin once clamped,
  // since a fully-centered region has nothing left to pan.
  const view = { x: 0, y: 0, width: 100, height: 100 };
  const box = { width: 100, height: 100 };
  const { scale, pan } = regionView({ minX: 45, minY: 45, maxX: 55, maxY: 55 }, view, box, 1, 4, 1);
  check(scale === 4, "regionView clamps the fit scale to the configured max");
  check(pan.x === 0 && pan.y === 0, "regionView pans a viewBox-centered region back to the origin");
}
{
  // An off-center region (near the left edge) should pull the pan positive
  // (shifting content right) so it's centered in the box once zoomed.
  const view = { x: 0, y: 0, width: 100, height: 100 };
  const box = { width: 100, height: 100 };
  const { pan } = regionView({ minX: 0, minY: 40, maxX: 20, maxY: 60 }, view, box, 1, 2, 1);
  check(pan.x > 0, "regionView pans a left-of-center region rightward to bring it into view");
}
check(
  MAP_REGIONS.every((r) => COUNTRIES.some((c) => c.region === r)),
  "every declared map region matches at least one country's own region field"
);
check(
  MAP_REGIONS.every((r) => REGIONS.includes(r)),
  "every declared map region is also one of countryIndex's REGIONS filters"
);

console.log("Content row mapping (M2.3.5)");
const brRow = countryRowFromPage(getCountryPage("br"), "easy");
check(brRow.code === "br" && brRow.name === "Brazil", "countryRowFromPage carries code and name");
check(brRow.area_km2 === 8_515_767, "countryRowFromPage renames areaKm2 to area_km2");
check(
  Array.isArray(brRow.related_game_modes) && brRow.related_game_modes.includes("locator"),
  "countryRowFromPage renames relatedGameModes to related_game_modes"
);
check(brRow.difficulty === "easy", "countryRowFromPage takes difficulty from the base record");
check(brRow.has_outline === true, "has_outline is true for a country with an outline");
const psRow = countryRowFromPage(getCountryPage("ps"), "hard");
check(psRow.has_outline === false, "has_outline is the negation of the bundled noOutline flag");
check(
  pageFromCountryRow(psRow).noOutline === true,
  "noOutline survives the round trip through has_outline"
);

// The seed writes these rows and the app reads them back; any field that drifts
// in between is a section that silently disappears from a country page.
const driftedFields = new Set();
for (const c of PLACES) {
  const original = getCountryPage(c.code);
  const back = pageFromCountryRow(countryRowFromPage(original, c.difficulty));
  for (const key of Object.keys(original)) {
    if (JSON.stringify(original[key]) !== JSON.stringify(back[key])) driftedFields.add(key);
  }
}
check(
  driftedFields.size === 0,
  `every bundled country round-trips page->row->page unchanged${
    driftedFields.size ? ` (drifted: ${[...driftedFields].join(", ")})` : ""
  }`
);

check(pageFromCountryRow(null) === null, "pageFromCountryRow returns null for a missing row");
check(
  pageFromCountryRow({ name: "No code" }) === null,
  "pageFromCountryRow rejects a row with no code"
);
// PostgREST can serialize numeric/bigint as a string; the UI does arithmetic on
// these, so a string would render as "8515767" instead of "8.5M".
const stringy = pageFromCountryRow({
  code: "zz",
  name: "Z",
  population: "1000000",
  area_km2: "2500.5",
});
check(stringy.population === 1_000_000, "a string population is coerced to a number");
check(stringy.areaKm2 === 2500.5, "a string area_km2 is coerced to a number");
check(
  pageFromCountryRow({ code: "zz", name: "Z", population: "not-a-number" }).population === null,
  "an unparseable number becomes null rather than NaN"
);
check(
  pageFromCountryRow({ code: "zz", name: "Z", facts: {} }).facts === null,
  "an empty facts object reads back as null, matching the bundled shape"
);
check(
  pageFromCountryRow({ code: "zz", name: "Z", related_game_modes: [] }).relatedGameModes.length ===
    4,
  "a row with no related modes falls back to the default set"
);
check(
  pageFromCountryRow({ code: "zz", name: "Z" }).hasFullContent === false,
  "a bare row reports hasFullContent: false"
);
check(
  pageFromCountryRow(brRow).hasFullContent === true,
  "an authored row (population/area/facts) reports hasFullContent: true"
);
check(
  pageFromCountryRow({ code: "zz", name: "Z" }).noOutline === false,
  "a row with no has_outline value is treated as having an outline"
);

console.log("Content cache policy (M2.3.5)");
check(
  contentCacheKey("br") === "worldwise.content.country.br.v1",
  "cache key is versioned per country"
);
check(parseCacheEntry(null) === null, "parseCacheEntry returns null for a missing entry");
check(parseCacheEntry("{not json") === null, "parseCacheEntry survives corrupt JSON");
check(parseCacheEntry('{"version":1}') === null, "parseCacheEntry rejects an entry with no page");
check(
  parseCacheEntry('{"version":3,"page":{"code":"br"}}')?.version === 3,
  "parseCacheEntry reads a well-formed entry"
);
check(
  parseCacheEntry({ version: 3, page: { code: "br" } })?.page.code === "br",
  "parseCacheEntry accepts an already-parsed object"
);

const entryV3 = cacheEntry({ code: "br", name: "Brazil" }, 3);
check(isCacheFresh(entryV3, 3) === true, "a cache entry matching the content version is fresh");
check(isCacheFresh(entryV3, 4) === false, "a bumped content version makes the entry stale");
check(isCacheFresh(null, 3) === false, "a missing entry is never fresh");
// Offline is the case this whole layer exists for: unknown version means the
// server was unreachable, and stale content beats a blank page.
check(isCacheFresh(entryV3, null) === true, "an unreachable version treats the cache as fresh");

// resolveCountryContent is async, and this file transpiles to CJS (no top-level
// await), so its checks live in a function that the tail awaits before the
// summary. Fakes stand in for AsyncStorage and Supabase, so the decision tree is
// exercised without any network or React Native import.
async function contentResolverChecks() {
  console.log("Content resolver (M2.3.5)");

  let fetchCount = 0;
  const freshCacheResult = await resolveCountryContent("br", {
    getCached: async () => cacheEntry({ code: "br", name: "Cached Brazil" }, 7),
    setCached: async () => {},
    getVersion: async () => 7,
    fetchRow: async () => {
      fetchCount++;
      return { code: "br", name: "Remote Brazil" };
    },
    bundled: async () => null,
  });
  check(freshCacheResult.source === "cache", "a fresh cache entry is served from cache");
  check(freshCacheResult.page.name === "Cached Brazil", "the cached page is the one returned");
  check(fetchCount === 0, "a fresh cache entry skips the network entirely");

  let written = null;
  const staleResult = await resolveCountryContent("br", {
    getCached: async () => cacheEntry({ code: "br", name: "Old Brazil" }, 6),
    setCached: async (code, entry) => {
      written = { code, entry };
    },
    getVersion: async () => 7,
    fetchRow: async () => ({ code: "br", name: "New Brazil", population: 216_422_446 }),
    bundled: async () => null,
  });
  check(staleResult.source === "remote", "a bumped version refetches from the content API");
  check(staleResult.page.name === "New Brazil", "the refetched page replaces the stale one");
  check(written?.entry.version === 7, "the refetched page is cached under the new version");

  const staleFallback = await resolveCountryContent("br", {
    getCached: async () => cacheEntry({ code: "br", name: "Old Brazil" }, 6),
    setCached: async () => {},
    getVersion: async () => 7,
    fetchRow: async () => null,
    bundled: async () => ({ code: "br", name: "Bundled Brazil" }),
  });
  check(staleFallback.source === "stale-cache", "a failed refetch falls back to the stale cache");
  check(
    staleFallback.page.name === "Old Brazil",
    "stale cached content outranks the bundled baseline, being likelier to be richer"
  );

  const bundledFallback = await resolveCountryContent("br", {
    getCached: async () => null,
    setCached: async () => {},
    getVersion: async () => 7,
    fetchRow: async () => null,
    bundled: async () => ({ code: "br", name: "Bundled Brazil" }),
  });
  check(bundledFallback.source === "bundled", "no cache and no network falls back to bundled JSON");

  const nothing = await resolveCountryContent("zz", {
    getCached: async () => null,
    setCached: async () => {},
    getVersion: async () => 7,
    fetchRow: async () => null,
    bundled: async () => null,
  });
  check(
    nothing.source === "none" && nothing.page === null,
    "an unknown country resolves to no page"
  );

  // Nothing in this layer may throw — content failing to load must degrade the
  // page, never break it.
  const allThrowing = await resolveCountryContent("br", {
    getCached: async () => {
      throw new Error("storage unavailable");
    },
    setCached: async () => {
      throw new Error("storage unavailable");
    },
    getVersion: async () => {
      throw new Error("offline");
    },
    fetchRow: async () => {
      throw new Error("offline");
    },
    bundled: async () => ({ code: "br", name: "Bundled Brazil" }),
  });
  check(
    allThrowing.source === "bundled" && allThrowing.page.name === "Bundled Brazil",
    "every dependency throwing still resolves to the bundled baseline"
  );

  const offlineWithCache = await resolveCountryContent("br", {
    getCached: async () => cacheEntry({ code: "br", name: "Cached Brazil" }, 6),
    setCached: async () => {},
    getVersion: async () => {
      throw new Error("offline");
    },
    fetchRow: async () => null,
    bundled: async () => ({ code: "br", name: "Bundled Brazil" }),
  });
  check(
    offlineWithCache.source === "cache",
    "offline with any cached entry serves the cache without a doomed fetch"
  );

  // A cache write that fails must not cost the caller the page it already has.
  const setFails = await resolveCountryContent("br", {
    getCached: async () => null,
    setCached: async () => {
      throw new Error("quota exceeded");
    },
    getVersion: async () => 7,
    fetchRow: async () => ({ code: "br", name: "Remote Brazil" }),
    bundled: async () => null,
  });
  check(
    setFails.source === "remote" && setFails.page.name === "Remote Brazil",
    "a failed cache write still returns the freshly fetched page"
  );
}

console.log("Layout + motion tokens");
check(
  layout.maxActionWidth <= layout.maxContentWidth && layout.maxContentWidth <= layout.maxMediaWidth,
  "the width caps nest: action <= content <= media"
);
// A phone must never hit a cap, or the app stops being full-bleed on mobile.
// What a cap actually competes with is the *content* width — the viewport minus
// the screen's horizontal gutters — not the raw viewport. Widest common phone is
// ~430pt (iPhone Pro Max), and screens pad by spacing(2.5) each side.
const WIDEST_PHONE_CONTENT = 430 - spacing(2.5) * 2;
check(
  layout.maxActionWidth >= WIDEST_PHONE_CONTENT,
  `the narrowest cap (${layout.maxActionWidth}) clears the widest phone's content width (${WIDEST_PHONE_CONTENT}), so mobile stays full-bleed`
);
check(
  ["content", "media", "action"].every(
    (k) => constrain[k].alignSelf === "center" && constrain[k].width === "100%"
  ),
  "every constrain style centers itself and fills the available width"
);
check(
  ["content", "media", "action"].every((k) => constrain[k].maxWidth === layout[maxKey(k)]),
  "each constrain style uses its matching layout token, not a copied number"
);
function maxKey(k) {
  return `max${k[0].toUpperCase()}${k.slice(1)}Width`;
}

// Motion: slower and springier than the kit's original figures, by product
// decision (Nov 2026) — but still a bounded vocabulary, not a free-for-all.
check(
  Object.values(motion.duration).every((d) => d >= 160 && d <= 1000),
  "every duration sits in the 160ms-1s band — slower, never sluggish"
);
check(
  motion.duration.micro < motion.duration.ui &&
    motion.duration.ui < motion.duration.sheet &&
    motion.duration.sheet < motion.duration.mapFly,
  "the four durations keep their order: micro < ui < sheet < map fly-to"
);
check(
  motion.rise >= 16 && motion.rise <= 32,
  "the entrance rise is dramatic but bounded (16-32px)"
);
check(
  motion.stagger * motion.maxStaggerSteps <= motion.duration.sheet,
  "a full cascade finishes within one sheet duration, so groups read as one gesture"
);
// theme.js is imported by this suite in plain Node. An RN Easing object here
// would mean a `react-native` import in theme.js and take the whole suite down.
check(
  Array.isArray(motion.easing) &&
    motion.easing.length === 4 &&
    motion.easing.every((n) => typeof n === "number"),
  "easing is stored as bezier control points, keeping theme.js free of RN imports"
);
check(
  motion.easing[3] <= 1,
  "the timed curve itself never overshoots — overshoot is the springs' job, and only theirs"
);
for (const [name, cfg] of Object.entries(motion.spring)) {
  const zeta = dampingRatio(cfg);
  check(
    zeta < 1,
    `the ${name} spring is underdamped — it overshoots and settles (ζ=${zeta.toFixed(2)})`
  );
  check(zeta > 0.5, `...but never rings: ζ stays above 0.5`);
}
check(
  motion.pressScale >= 0.9 && motion.pressScale < 1,
  "a pressed card sinks, but by no more than 10%"
);
check(
  motion.entranceScale >= 0.9 && motion.entranceScale < 1,
  "entrances grow in from slightly small, never from nothing"
);

// Glass chrome: whatever scrolls behind it, the chrome's own inks must read.
// Composite each scheme's tint over the two extremes and check the tab bar's
// label inks at body contrast.
function compositeRgba(rgba, behindHex) {
  const [r, g, b, a] = rgba.match(/[\d.]+/g).map(Number);
  const bh = behindHex.replace("#", "");
  const under = [0, 2, 4].map((i) => parseInt(bh.slice(i, i + 2), 16));
  const mixed = [r, g, b].map((c, i) => Math.round(c * a + under[i] * (1 - a)));
  return "#" + mixed.map((v) => v.toString(16).padStart(2, "0")).join("");
}
for (const scheme of ["light", "dark"]) {
  const c = themeFor(scheme).colors;
  for (const behind of ["#000000", "#FFFFFF"]) {
    const ground = compositeRgba(c.glassTint, behind);
    for (const ink of ["text", "textMuted", "brand"]) {
      check(
        contrastRatio(c[ink], ground) >= CONTRAST.body,
        `${scheme} glass over ${behind}: ${ink} still clears body contrast (${contrastRatio(c[ink], ground).toFixed(2)})`
      );
    }
  }
}
check(
  glass.blur >= 16 && glass.saturate > 1 && glass.nativeIntensity > 0,
  "glass actually frosts — a blur, a vibrancy boost, and a native intensity"
);

console.log("Globe projection (M2.3.7)");
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const unit = ([x, y, z]) => near(Math.hypot(x, y, z), 1, 1e-9);

check(
  unit(lngLatToVec(0, 0)) && unit(lngLatToVec(140, -71)),
  "lng/lat always maps to a unit vector"
);
check(
  near(lngLatToVec(0, 0)[0], 1) && near(lngLatToVec(0, 90)[2], 1),
  "0°N 0°E points down +x and the north pole points up +z"
);
{
  const [lng, lat] = vecToLngLat(lngLatToVec(-73.9, 40.7));
  check(near(lng, -73.9, 1e-9) && near(lat, 40.7, 1e-9), "vecToLngLat inverts lngLatToVec exactly");
}
{
  // The point you're looking at lands dead center of the disc, and its
  // antipode is behind the globe. These two together are the whole projection.
  const o = orientation(30, 45);
  const front = rotate(lngLatToVec(30, 45), o);
  const back = rotate(lngLatToVec(-150, -45), o);
  check(
    near(front[0], 0) && near(front[1], 0) && near(front[2], 1),
    "the view center projects to the middle of the disc"
  );
  check(
    isVisible(front[2]) && !isVisible(back[2]),
    "the near face is visible and its antipode is not"
  );
  // A point exactly 90° out lands on the limb. Asserting which SIDE of the
  // horizon it falls on would be asserting float noise — the dot product there
  // is ±1e-17 — so the stable invariant is where it draws, plus the pure
  // boundary rule that z of exactly 0 is hidden.
  const grazing = toScreen(rotate(lngLatToVec(120, 0), o), { cx: 200, cy: 200, radius: 190 });
  check(
    near(Math.hypot(grazing[0] - 200, grazing[1] - 200), 190, 1e-9),
    "a point 90° away projects exactly onto the limb"
  );
  check(!isVisible(0), "a point sitting exactly on the horizon counts as hidden");
}
check(
  toScreen([0, 0], { cx: 200, cy: 200, radius: 190 })[1] === 200 &&
    toScreen([0, 1], { cx: 200, cy: 200, radius: 190 })[1] === 10,
  "screen y is flipped, so view-space up draws upward in SVG"
);

{
  const view = { cx: 200, cy: 200, radius: 190 };
  const ring = (pts) => {
    const out = new Float64Array(pts.length * 3);
    pts.forEach(([lng, lat], i) => {
      const v = lngLatToVec(lng, lat);
      out[i * 3] = v[0];
      out[i * 3 + 1] = v[1];
      out[i * 3 + 2] = v[2];
    });
    return out;
  };
  const facing = ring([
    [-5, -5],
    [5, -5],
    [5, 5],
    [-5, 5],
  ]);
  const behind = ring([
    [175, -5],
    [-175, -5],
    [-175, 5],
    [175, 5],
  ]);
  const straddling = ring([
    [80, -10],
    [110, -10],
    [110, 10],
    [80, 10],
  ]);
  const o = orientation(0, 0);

  check(
    projectRing(facing, o, view)?.length === 4,
    "a ring fully facing the viewer projects every point"
  );
  check(projectRing(behind, o, view) === null, "a ring on the far side projects to nothing at all");
  check(
    projectRing(
      ring([
        [0, 0],
        [1, 0],
      ]),
      o,
      view
    ) === null,
    "a degenerate ring of two points is dropped"
  );
  const clipped = projectRing(straddling, o, view);
  check(
    clipped !== null && clipped.length > 4,
    "a ring crossing the horizon gains limb points rather than being dropped"
  );
  check(
    clipped.every(([x, y]) => Math.hypot(x - view.cx, y - view.cy) <= view.radius + 1e-6),
    "no projected point ever escapes the globe's disc"
  );
}

{
  // The exact inverse of the Day 4 projection (x = (lng+180)*2, y = (90-lat)*2),
  // which is what lets the globe reuse worldMap.js instead of a second dataset.
  const rings = ringsFromPath("M360 180L364 180L364 176Z");
  check(
    rings.length === 1 && rings[0].length === 9,
    "ringsFromPath parses one ring of three points"
  );
  const [lng, lat] = vecToLngLat([rings[0][0], rings[0][1], rings[0][2]]);
  check(near(lng, 0, 1e-9) && near(lat, 0, 1e-9), "map pixel 360,180 inverts to 0°N 0°E");
  check(
    ringsFromPath("M0 0L1 1").length === 0,
    "a ring with too few points is skipped, not emitted broken"
  );
  check(
    ringsFromPath("M10 10L20 10L20 20ZM100 100L110 100L110 110Z").length === 2,
    "multi-ring paths split into separate rings"
  );
}
{
  const box = ringsFromPath("M356 176L364 176L364 184L356 184Z");
  const center = countryCenter(box);
  check(unit(center), "countryCenter returns a unit vector");
  const [lng, lat] = vecToLngLat(center);
  check(
    near(lng, 0, 1e-9) && near(lat, 0, 1e-9),
    "a ring centered on 0,0 has its center there too"
  );
  check(countryCenter([]) === null, "a country with no rings has no center");
}
check(
  pointsToPath([
    [1.04, 2.06],
    [3, 4],
    [5, 6],
  ]) === "M1 2.1L3 4L5 6Z",
  "points round to 0.1px and close the path"
);
check(pointsToPath([[1, 2]]) === null, "fewer than three points is not a path");

console.log("Globe graticule (M2.3.7 step 4.2)");
{
  const lines = graticuleLines(30, 5);
  check(lines.length === 17, "30° spacing yields 12 meridians and 5 parallels (poles excluded)");
  check(lines[0].length === 37, "a meridian samples pole to pole every 5°");
  const parallel = lines[lines.length - 1];
  const [px, py, pz] = parallel[0];
  const [qx, qy, qz] = parallel[parallel.length - 1];
  check(
    near(px, qx, 1e-9) && near(py, qy, 1e-9) && near(pz, qz, 1e-9),
    "a parallel's first and last samples coincide, so it reads as a closed loop with no special-cased wraparound"
  );
}
{
  const o = orientation(0, 0);
  const view = { cx: 200, cy: 200, radius: 190 };

  const facing = [
    lngLatToVec(-10, -10),
    lngLatToVec(10, -10),
    lngLatToVec(10, 10),
    lngLatToVec(-10, 10),
  ];
  const onDisc = projectGraticuleLine(facing, o, view);
  check(
    onDisc.length === 1 && onDisc[0].length === facing.length,
    "a line entirely facing the viewer projects every point as one segment"
  );

  const behind = [lngLatToVec(170, -10), lngLatToVec(-170, -10)];
  check(
    projectGraticuleLine(behind, o, view).length === 0,
    "a line entirely on the far side projects to nothing"
  );

  const line = [];
  for (let lng = -150; lng <= 150; lng += 10) line.push(lngLatToVec(lng, 0));
  const clipped = projectGraticuleLine(line, o, view);
  check(
    clipped.length === 1,
    "a line that enters and exits the horizon once each yields a single clipped segment, not a chord through the far side"
  );
  check(
    clipped[0].length < line.length,
    "the hidden portion of the line is dropped rather than drawn through the far side"
  );
  check(
    clipped[0].every(([x, y]) => Math.hypot(x - view.cx, y - view.cy) <= view.radius + 1e-6),
    "a clipped graticule segment never escapes the globe's disc"
  );
}
check(
  pointsToPolylinePath([
    [1.04, 2.06],
    [3, 4],
  ]) === "M1 2.1L3 4",
  "a polyline path rounds like pointsToPath but never closes"
);
check(pointsToPolylinePath([[1, 2]]) === null, "fewer than two points is not a polyline");

console.log("Globe motion (M2.3.7)");
check(
  normalizeLng(190) === -170 && normalizeLng(-190) === 170,
  "longitude wraps across the antimeridian"
);
check(
  normalizeLng(180) === 180 && normalizeLng(-180) === 180,
  "the antimeridian normalizes to a single value"
);
check(
  clampSpin({ lng: 0, lat: 120 }).lat === MAX_LATITUDE,
  "latitude clamps short of the pole so the globe can't flip"
);
check(
  clampSpin({ lng: 540, lat: 0 }).lng === 180,
  "clampSpin folds a wound-up longitude back into range"
);
check(shortestLngDelta(170, -170) === 20, "170°E to 170°W is 20° east, not 340° west");
check(
  shortestLngDelta(-170, 170) === -20,
  "the short way is signed, so it works in both directions"
);
check(
  near(lerpSpin({ lng: 170, lat: 0 }, { lng: -170, lat: 0 }, 0.5).lng, 180),
  "a tween across the antimeridian crosses the Pacific"
);
{
  const spun = spinFromDrag({ lng: 0, lat: 0 }, 190, 0, 190);
  check(near(spun.lng, -90), "dragging one radius to the right spins the globe 90° west");
  check(
    spinFromDrag({ lng: 0, lat: 80 }, 0, 400, 190).lat === MAX_LATITUDE,
    "a drag past the pole stops at the clamp"
  );
  check(
    Math.abs(spinFromDrag({ lng: 0, lat: 0 }, 50, 0, 380).lng) <
      Math.abs(spinFromDrag({ lng: 0, lat: 0 }, 50, 0, 190).lng),
    "the same drag rotates less when zoomed in, so the surface tracks the finger"
  );
}
check(
  near(angleBetween(lngLatToVec(0, 0), lngLatToVec(90, 0)), 90),
  "angleBetween measures the arc in degrees"
);
check(
  !Number.isNaN(angleBetween(lngLatToVec(10, 10), lngLatToVec(10, 10))),
  "a vector against itself is 0°, not NaN"
);
{
  // The bug that already cost mapRegions.js a debugging pass: averaging
  // lng/lat puts a group straddling the antimeridian at 0° — the wrong side
  // of the planet. Averaging vectors cannot make that mistake.
  const centers = { a: lngLatToVec(179, 0), b: lngLatToVec(-179, 0) };
  check(
    Math.abs(groupSpin(["a", "b"], centers).lng) > 179,
    "a group straddling the antimeridian centers on 180°, not 0°"
  );
  check(groupSpin(["nope"], centers) === null, "a group with no known countries has no spin");
  check(
    groupSpin(["a", "b", "c"], { ...centers, c: lngLatToVec(0, 0) }) !== null,
    "a partly-unknown group still resolves from its known members"
  );
}
{
  const centers = { a: lngLatToVec(0, 0), b: lngLatToVec(4, 0) };
  const tight = groupZoom(["a", "b"], centers, groupSpin(["a", "b"], centers));
  const wide = groupZoom(
    ["a", "b"],
    { a: lngLatToVec(0, 0), b: lngLatToVec(120, 0) },
    groupSpin(["a", "b"], { a: lngLatToVec(0, 0), b: lngLatToVec(120, 0) })
  );
  check(tight > wide, "a tighter group frames at a closer zoom");
  check(wide >= 1, "no group ever zooms out past the whole globe");
  check(
    groupZoom(["nope"], centers, DEFAULT_SPIN) === 1,
    "an unknown group falls back to the world view"
  );
}
{
  // groupZoom compares countries' CENTERS against each other, so a lone
  // country — center vs. itself — always reads as ~0° apart. That's correct
  // for a region's own countries, but wrong for framing one country's own
  // outline: it would zoom Russia and the Vatican to roughly the same tight
  // view, which is the bug countryAngularRadius exists to avoid
  // (WorldMapScreen's "spin to this country" link, M2.3.7 step 4).
  check(
    zoomForRadius(0) === 1,
    "framing a zero-width point falls back to the world view, not a divide-by-zero"
  );
  check(zoomForRadius(90) === 1, "a full hemisphere frames at the world view");
  check(zoomForRadius(0, { min: 2 }) === 2, "zoomForRadius honors a caller's own min");
  check(
    zoomForRadius(1, { max: 3 }) === 3,
    "zoomForRadius clamps to a caller's own max rather than blowing up near the limb"
  );

  const brRadius = countryAngularRadius(COUNTRY_RINGS.br, COUNTRY_CENTERS.br);
  const luRadius = countryAngularRadius(COUNTRY_RINGS.lu, COUNTRY_CENTERS.lu);
  check(
    brRadius > luRadius,
    "Brazil's own outline reaches further from its center than Luxembourg's"
  );
  check(
    zoomForRadius(brRadius, { min: 1, max: 4 }) < zoomForRadius(luRadius, { min: 1, max: 4 }),
    "framing Brazil zooms in less than framing Luxembourg, since Brazil fills more of the view on its own"
  );
  check(
    countryAngularRadius(COUNTRY_RINGS.lu, COUNTRY_CENTERS.lu) > 0,
    "even a small real country has a nonzero angular radius"
  );
  check(
    countryAngularRadius(null, COUNTRY_CENTERS.br) === 0,
    "no rings has no angular radius, rather than throwing"
  );
  check(
    countryAngularRadius(COUNTRY_RINGS.br, null) === 0,
    "no center has no angular radius, rather than throwing"
  );
}
{
  // Spin momentum (M2.3.7 step 4.4): a release velocity that decays every
  // frame until it's imperceptible, rather than the globe stopping dead
  // where the finger let go.
  const v = spinVelocityFromDrag(1, 0, 190);
  check(
    v.lng < 0,
    "dragging right releases with a westward (negative lng) velocity, matching spinFromDrag's own sign"
  );
  check(
    spinVelocityFromDrag(0, 1, 190).lat > 0,
    "dragging down releases with a positive lat velocity"
  );
  check(
    Math.abs(spinVelocityFromDrag(1, 0, 380).lng) < Math.abs(spinVelocityFromDrag(1, 0, 190).lng),
    "the same release speed reads as a slower spin when zoomed in, same radius scaling as spinFromDrag"
  );

  const decayed = decayVelocity({ lng: -1, lat: 0.5 }, MOMENTUM_FRAME_MS);
  check(
    Math.abs(decayed.lng) < 1 && decayed.lng < 0,
    "one frame's decay shrinks the magnitude without flipping its sign"
  );
  check(near(decayVelocity({ lng: -1, lat: 0 }, 0).lng, -1), "zero elapsed time decays nothing");
  check(
    Math.abs(decayVelocity({ lng: -1, lat: 0 }, MOMENTUM_FRAME_MS * 10).lng) <
      Math.abs(decayVelocity({ lng: -1, lat: 0 }, MOMENTUM_FRAME_MS).lng),
    "more elapsed time decays velocity further, so a dropped frame doesn't coast for free"
  );

  check(isMomentumDone({ lng: 0, lat: 0 }), "zero velocity is done");
  check(!isMomentumDone({ lng: 1, lat: 0 }), "a fast spin is not yet done");
  check(
    isMomentumDone({ lng: 0.0001, lat: -0.0001 }),
    "velocity below the stop threshold in both axes counts as done"
  );

  const stepped = stepMomentum({ lng: 0, lat: 0 }, { lng: -1, lat: 0.5 }, 10);
  check(
    near(stepped.lng, -10) && near(stepped.lat, 5),
    "stepMomentum advances spin by velocity times elapsed time"
  );
  check(
    near(stepMomentum({ lng: 170, lat: 0 }, { lng: 1, lat: 0 }, 20).lng, -170),
    "stepMomentum wraps longitude across the antimeridian like any other spin update"
  );
  check(
    stepMomentum({ lng: 0, lat: 80 }, { lng: 0, lat: 1 }, 20).lat === MAX_LATITUDE,
    "stepMomentum clamps latitude at the pole like any other spin update"
  );
}

console.log("Globe geometry over the real dataset (M2.3.7)");
check(
  GLOBE_COUNTRY_CODES.length === Object.keys(COUNTRY_RINGS).length,
  "every country with rings is listed"
);
check(
  GLOBE_COUNTRY_CODES.length > 160,
  "the globe carries the same ~167 countries the flat map does"
);
check(
  GLOBE_COUNTRY_CODES.every((code) => COUNTRY_CENTERS[code] && unit(COUNTRY_CENTERS[code])),
  "every country resolves to a unit center vector"
);
{
  // Brazil is south and west; Japan is north and east. If the inverse
  // projection were flipped in either axis, one of these would land in the
  // wrong hemisphere — the cheapest possible guard against a sign error.
  const [brLng, brLat] = vecToLngLat(COUNTRY_CENTERS.br);
  const [jpLng, jpLat] = vecToLngLat(COUNTRY_CENTERS.jp);
  check(
    brLng < -40 && brLng > -70 && brLat < 0,
    "Brazil's center lands in the south-western hemisphere"
  );
  check(
    jpLng > 130 && jpLng < 145 && jpLat > 0,
    "Japan's center lands in the north-eastern hemisphere"
  );
}
{
  // The projection's one hard invariant, over all 8,190 real points at four
  // orientations: nothing may draw outside the sphere's silhouette.
  const view = { cx: 200, cy: 200, radius: 190 };
  let drawn = 0;
  let escaped = 0;
  for (const [lng, lat] of [
    [0, 20],
    [100, 20],
    [-60, 10],
    [30, 60],
  ]) {
    const o = orientation(lng, lat);
    for (const code of GLOBE_COUNTRY_CODES) {
      for (const ring of COUNTRY_RINGS[code]) {
        const pts = projectRing(ring, o, view);
        if (!pts) continue;
        drawn++;
        for (const [x, y] of pts) {
          if (Math.hypot(x - view.cx, y - view.cy) > view.radius + 0.05) escaped++;
        }
      }
    }
  }
  check(drawn > 400, "the four sample orientations draw a substantial share of the world");
  check(escaped === 0, "across every real country at four orientations, no point escapes the disc");
}
check(
  projectCountry(COUNTRY_RINGS.ru, orientation(100, 55), {
    cx: 200,
    cy: 200,
    radius: 190,
  })?.startsWith("M"),
  "Russia — the country that broke the flat map's bounding boxes — projects to a real path"
);
check(
  projectCountry(COUNTRY_RINGS.br, orientation(140, 0), { cx: 200, cy: 200, radius: 190 }) === null,
  "a country on the far side of the globe emits no path, so it can't be tapped through the sphere"
);
{
  const codes = COUNTRIES.filter((c) => c.region === "Europe").map((c) => c.code);
  const spin = groupSpin(codes, COUNTRY_CENTERS);
  check(
    spin.lat > 30 && spin.lat < 65 && spin.lng > -15 && spin.lng < 40,
    "the Europe preset actually faces Europe"
  );
  check(
    groupZoom(codes, COUNTRY_CENTERS, spin, { min: 1, max: 4 }) > 1,
    "the Europe preset zooms in rather than staying at world view"
  );
}

console.log("Scoring");
check(computeXp(0) === 0, "0 correct => 0 XP");
check(computeXp(4) === 40, "4 correct => 40 XP (no bonus)");
check(computeXp(8) === 80 + 20, "8 correct => 100 XP (with strong-round bonus)");

console.log("Interests (M2.3.6 step 2)");
const interestSlugSet = new Set(INTEREST_SLUGS);
check(interestSlugSet.size === INTERESTS.length, "interest slugs are unique");
check(
  INTERESTS.every((i) => i.slug && i.label && i.glyph),
  "every interest has a slug, label, and glyph"
);
check(isValidInterestSlug("history"), "isValidInterestSlug recognizes a real slug");
check(!isValidInterestSlug("astrology"), "isValidInterestSlug rejects an unknown slug");
check(
  JSON.stringify(normalizeInterests(["food", "history"])) === JSON.stringify(["history", "food"]),
  "normalizeInterests orders selections by catalog display order"
);
check(
  JSON.stringify(normalizeInterests(["history", "food", "history"])) ===
    JSON.stringify(["history", "food"]),
  "normalizeInterests dedupes repeated slugs"
);
check(
  JSON.stringify(normalizeInterests(["history", "astrology"])) === JSON.stringify(["history"]),
  "normalizeInterests drops unknown slugs (e.g. a retired one from an old client)"
);
check(
  JSON.stringify(normalizeInterests(["food", "history"])) ===
    JSON.stringify(normalizeInterests(["history", "food"])),
  "two equivalent selections in a different order normalize equal"
);
check(JSON.stringify(normalizeInterests(null)) === "[]", "normalizeInterests(null) is []");
check(
  JSON.stringify(normalizeInterests(undefined)) === "[]",
  "normalizeInterests(undefined) is []"
);
check(JSON.stringify(normalizeInterests([])) === "[]", "normalizeInterests([]) is []");

console.log("Interests cloud sync (M2.3.6 step 4)");
check(
  JSON.stringify(interestRowsFromSlugs("user-1", ["food", "history"])) ===
    JSON.stringify([
      { user_id: "user-1", interest_slug: "history" },
      { user_id: "user-1", interest_slug: "food" },
    ]),
  "interestRowsFromSlugs builds one row per slug, in catalog order"
);
check(
  JSON.stringify(interestRowsFromSlugs("user-1", ["history", "astrology"])) ===
    JSON.stringify([{ user_id: "user-1", interest_slug: "history" }]),
  "interestRowsFromSlugs drops unknown slugs like normalizeInterests does"
);
check(
  JSON.stringify(
    slugsFromInterestRows([{ interest_slug: "food" }, { interest_slug: "history" }])
  ) === JSON.stringify(["history", "food"]),
  "slugsFromInterestRows normalizes rows back into catalog order"
);
check(JSON.stringify(slugsFromInterestRows(null)) === "[]", "slugsFromInterestRows(null) is []");
check(JSON.stringify(slugsFromInterestRows([])) === "[]", "slugsFromInterestRows([]) is []");

check(
  JSON.stringify(mergeInterests(["history"], ["food"])) === JSON.stringify(["history", "food"]),
  "mergeInterests unions both sides rather than picking one"
);
check(
  JSON.stringify(mergeInterests(["history"], ["history", "food"])) ===
    JSON.stringify(["history", "food"]),
  "mergeInterests dedupes a slug present on both sides"
);
check(
  JSON.stringify(mergeInterests(null, null)) === "[]",
  "mergeInterests with no data on either side is []"
);
check(
  JSON.stringify(mergeInterests(["history"], null)) === JSON.stringify(["history"]),
  "mergeInterests with no cloud row keeps local interests as-is"
);

const noOpDiff = diffInterestRows(["history", "food"], ["food", "history"]);
check(
  noOpDiff.toAdd.length === 0 && noOpDiff.toRemove.length === 0,
  "diffInterestRows is a no-op when current and desired are the same set"
);
const changedDiff = diffInterestRows(["history"], ["food"]);
check(
  JSON.stringify(changedDiff.toAdd) === JSON.stringify(["food"]) &&
    JSON.stringify(changedDiff.toRemove) === JSON.stringify(["history"]),
  "diffInterestRows adds the new slug and removes the dropped one, not both wholesale"
);
const emptyDesiredDiff = diffInterestRows(["history", "food"], []);
check(
  emptyDesiredDiff.toAdd.length === 0 &&
    JSON.stringify(emptyDesiredDiff.toRemove) === JSON.stringify(["history", "food"]),
  "diffInterestRows clears every row when the desired selection is empty (a skip)"
);

console.log("Learning paths content model (M2.4 step 1)");
check(LEARNING_PATHS.length === LEARNING_PATH_REGIONS.length, "one learning path per region");
check(
  LEARNING_PATHS.every(
    (p, i) =>
      p.region === LEARNING_PATH_REGIONS[i] && p.id === LEARNING_PATH_REGIONS[i].toLowerCase()
  ),
  "each path's id/region match LEARNING_PATH_REGIONS, in order"
);
const pathNodeCodes = LEARNING_PATHS.flatMap((p) => p.nodes.map((n) => n.code));
check(
  pathNodeCodes.length === COUNTRIES.length,
  "every country appears in exactly one path's nodes"
);
check(
  new Set(pathNodeCodes).size === pathNodeCodes.length,
  "no country appears in more than one path"
);
check(
  LEARNING_PATHS.every((p) => p.nodes.every((n) => n.code && n.name && n.difficulty)),
  "every node carries code, name, and difficulty"
);
const DIFFICULTY_RANK = { easy: 0, medium: 1, hard: 2 };
check(
  LEARNING_PATHS.every((p) =>
    p.nodes.every(
      (n, i) =>
        i === 0 || DIFFICULTY_RANK[p.nodes[i - 1].difficulty] <= DIFFICULTY_RANK[n.difficulty]
    )
  ),
  "each path's nodes run easy → medium → hard, never harder-to-easier"
);
check(
  JSON.stringify(getLearningPath("americas")) ===
    JSON.stringify(LEARNING_PATHS.find((p) => p.id === "americas")),
  "getLearningPath(id) returns the matching path"
);
check(getLearningPath("atlantis") === null, "getLearningPath returns null for an unknown id");

console.log("Mastery policy — open paths, progress as an indicator");
const oceania = getLearningPath("oceania");
const mCapture = (pairs) => ({
  mode: "flag",
  difficulty: "all",
  score: 0,
  total: 0,
  countries: pairs,
});
const mRight = (code) => ({ code, correct: true });
const mWrong = (code) => ({ code, correct: false });

// Nothing is ever locked — for a brand-new player above all.
const noHistory = computeNodeStates(oceania, []);
check(
  noHistory.length === oceania.nodes.length && noHistory.every((n) => n.state === "new"),
  "a zero-history player sees every country in the path as 'new'"
);
for (const path of LEARNING_PATHS) {
  check(
    computeNodeStates(path, []).every((n) => NODE_STATES.includes(n.state) && n.state !== "locked"),
    `${path.region}: no node is ever locked — every country is open from the first visit`
  );
}
check(!NODE_STATES.includes("locked"), "'locked' is not a state at all any more");
check(
  computeNodeStates(oceania, null).every((n) => n.state === "new"),
  "missing history (signed out) also means every node is open"
);

// Per-country mastery from the captured right/wrong history.
const au = oceania.nodes[0].code;
const mThree = [mCapture([mRight(au)]), mCapture([mRight(au)]), mCapture([mRight(au)])];
check(
  computeNodeStates(oceania, mThree).find((n) => n.code === au).state === "mastered",
  "mThree right answers (100%) master a country"
);
check(
  computeNodeStates(oceania, mThree.slice(0, 2)).find((n) => n.code === au).state === "inProgress",
  "two right answers is progress, not mastery — one lucky streak doesn't count"
);
const shaky = [...mThree, mCapture([mWrong(au)]), mCapture([mWrong(au)])];
check(
  computeNodeStates(oceania, shaky).find((n) => n.code === au).state === "inProgress",
  "3 right of 5 (60%) is still in progress — accuracy matters, not just volume"
);
const mIp = computeNodeStates(oceania, mThree.slice(0, 1)).find((n) => n.code === au);
check(
  mIp.progress > 0 && mIp.progress < 1,
  "an in-progress country reports a partial fill, never full"
);
check(
  computeNodeStates(oceania, mThree)
    .filter((n) => n.code !== au)
    .every((n) => n.state === "new"),
  "mastering one country doesn't touch the others"
);
// A hard country is open AND masterable with no easy history at all.
const hardNode = oceania.nodes.find((n) => n.difficulty === "hard");
check(
  hardNode &&
    computeNodeStates(oceania, [
      mCapture([mRight(hardNode.code)]),
      mCapture([mRight(hardNode.code)]),
      mCapture([mRight(hardNode.code)]),
    ]).find((n) => n.code === hardNode.code).state === "mastered",
  "a 'deep cut' country can be mastered before any famous one — no tier gates it"
);

const mProg = pathProgress(
  computeNodeStates(oceania, [...mThree, mCapture([mWrong(oceania.nodes[1].code)])])
);
check(
  mProg.mastered === 1 && mProg.inProgress === 1 && mProg.total === oceania.nodes.length,
  "pathProgress counts mastered / in progress / total"
);
check(
  mProg.explored === 2 && Math.abs(mProg.ratio - 1 / oceania.nodes.length) < 1e-9,
  "...plus how many were explored, and the mastered ratio for the bar"
);
check(
  JSON.stringify(computeNodeStates(null, [])) === "[]",
  "computeNodeStates returns [] for an unknown path"
);
check(
  oceania.nodes.every((n, i) => computeNodeStates(oceania, [])[i].code === n.code),
  "computeNodeStates preserves node order and identity"
);

console.log("Achievement catalog + policy (M2.5 step 1)");
check(
  new Set(ACHIEVEMENTS.map((a) => a.slug)).size === ACHIEVEMENTS.length,
  "every achievement has a unique slug"
);
check(
  ACHIEVEMENTS.every(
    (a) => a.slug && a.label && a.description && a.glyph && a.metric && a.threshold > 0
  ),
  "every achievement has slug/label/description/glyph/metric and a positive threshold"
);

const noProgressNoResults = computeAchievements(null, []);
check(
  noProgressNoResults.length === ACHIEVEMENTS.length &&
    noProgressNoResults.every((a) => !a.unlocked && a.progress === 0),
  "with no progress and no round history, every achievement is locked at 0 progress"
);

const roundRow = (mode, score, total) => ({ mode, difficulty: "all", score, total });

const streakAchievements = computeAchievements({ longestStreak: 7 }, []);
check(
  streakAchievements.find((a) => a.slug === "streak-3").unlocked &&
    streakAchievements.find((a) => a.slug === "streak-7").unlocked,
  "a 7-day longest streak unlocks the 3-day and 7-day streak badges"
);
check(
  !streakAchievements.find((a) => a.slug === "streak-30").unlocked,
  "a 7-day longest streak does not unlock the 30-day streak badge"
);
check(
  Math.abs(streakAchievements.find((a) => a.slug === "streak-30").progress - 7 / 30) < 1e-9,
  "a locked streak badge reports its progress as a 0..1 ratio toward the threshold"
);

const tenRounds = Array.from({ length: 10 }, () => roundRow("flag", 6, 8));
const roundsAchievements = computeAchievements(null, tenRounds);
check(
  roundsAchievements.find((a) => a.slug === "rounds-10").unlocked &&
    !roundsAchievements.find((a) => a.slug === "rounds-50").unlocked,
  "10 completed rounds unlocks the 10-round badge but not the 50-round badge"
);

const perfectRows = [roundRow("shape", 8, 8), roundRow("capital", 5, 8)];
const perfectAchievements = computeAchievements(null, perfectRows);
check(
  perfectAchievements.find((a) => a.slug === "perfect-1").unlocked,
  "one round with score === total unlocks the first perfect-round badge"
);
check(
  !perfectAchievements.find((a) => a.slug === "perfect-10").unlocked,
  "a single perfect round does not unlock the 10-perfect-rounds badge"
);

const allModeRows = ["flag", "capital", "capitalReverse", "shape", "locator", "daily"].map((m) =>
  roundRow(m, 5, 8)
);
check(
  computeAchievements(null, allModeRows).find((a) => a.slug === "modes-all").unlocked,
  "playing every game mode at least once unlocks the mode-variety badge"
);
check(
  !computeAchievements(null, allModeRows.slice(0, -1)).find((a) => a.slug === "modes-all").unlocked,
  "missing one game mode leaves the mode-variety badge locked"
);

const repeatedModeRows = Array.from({ length: 5 }, () => roundRow("flag", 5, 8));
check(
  computeAchievements(null, repeatedModeRows).find((a) => a.slug === "modes-all").value === 1,
  "modesPlayed counts distinct modes, not total rounds"
);

console.log("XP levels (M2.5 step 5)");
check(
  computeLevel(0).level === 1 &&
    computeLevel(0).xpIntoLevel === 0 &&
    computeLevel(0).progress === 0,
  "zero XP is level 1 with no progress toward level 2"
);
check(
  computeLevel(-50).level === 1 && computeLevel(-50).xp === 0,
  "negative or invalid XP is treated as zero, never a negative level"
);
check(
  computeLevel(LEVEL_XP_BASE - 1).level === 1,
  "one XP short of the level-2 cost is still level 1"
);
check(
  computeLevel(LEVEL_XP_BASE).level === 2 && computeLevel(LEVEL_XP_BASE).xpIntoLevel === 0,
  "reaching the level-2 cost exactly rolls over to level 2 with zero banked toward level 3"
);
const level2NextCost = Math.round(LEVEL_XP_BASE * LEVEL_XP_GROWTH);
check(
  computeLevel(LEVEL_XP_BASE).xpForNextLevel === level2NextCost,
  "each level's cost grows by LEVEL_XP_GROWTH over the last"
);
check(
  computeLevel(LEVEL_XP_BASE + level2NextCost - 1).level === 2 &&
    computeLevel(LEVEL_XP_BASE + level2NextCost).level === 3,
  "level 3 is reached only once level 2's own cost is also banked"
);
const midLevel = computeLevel(LEVEL_XP_BASE + 10);
check(
  Math.abs(midLevel.progress - 10 / level2NextCost) < 1e-9,
  "progress toward the next level is a 0..1 ratio of XP banked over that level's cost"
);
check(
  computeLevel(1_000_000).level > 1 && Number.isFinite(computeLevel(1_000_000).level),
  "a very large XP total still resolves to a finite level, never hangs or overflows"
);

console.log("Collection policy (M2.5 step 6.2)");
const collectionCountries = [
  { code: "fr", region: "Europe" },
  { code: "de", region: "Europe" },
  { code: "es", region: "Europe" },
  { code: "br", region: "Americas" },
  { code: "ar", region: "Americas" },
];
const collectionRow = (countries) => ({
  mode: "flag",
  difficulty: "all",
  score: 1,
  total: 1,
  countries,
});

const noCollectionRounds = computeCollections([], collectionCountries);
check(
  noCollectionRounds.every((r) => r.collected === 0 && r.progress === 0),
  "with no round history, every region starts at 0 collected"
);
check(
  noCollectionRounds.find((r) => r.region === "Europe").total === 3 &&
    noCollectionRounds.find((r) => r.region === "Americas").total === 2,
  "computeCollections totals each region against the passed-in country list"
);

const partialEurope = computeCollections(
  [
    collectionRow([
      { code: "fr", correct: true },
      { code: "de", correct: false },
    ]),
  ],
  collectionCountries
);
check(
  partialEurope.find((r) => r.region === "Europe").collected === 1,
  "only a country answered correctly at least once counts as collected"
);
check(
  Math.abs(partialEurope.find((r) => r.region === "Europe").progress - 1 / 3) < 1e-9,
  "progress is a 0..1 ratio of collected over the region's total"
);

const wrongThenRight = computeCollections(
  [collectionRow([{ code: "es", correct: false }]), collectionRow([{ code: "es", correct: true }])],
  collectionCountries
);
check(
  wrongThenRight.find((r) => r.region === "Europe").collected === 1,
  "a country answered correctly on any round counts, even after an earlier wrong answer"
);

const fullEurope = computeCollections(
  [
    collectionRow([
      { code: "fr", correct: true },
      { code: "de", correct: true },
      { code: "es", correct: true },
    ]),
  ],
  collectionCountries
);
check(
  fullEurope.find((r) => r.region === "Europe").collected === 3 &&
    fullEurope.find((r) => r.region === "Europe").progress === 1,
  "collecting every country in a region reaches progress 1"
);

check(
  JSON.stringify(computeCollections(null, collectionCountries).map((r) => r.collected)) ===
    JSON.stringify(noCollectionRounds.map((r) => r.collected)),
  "computeCollections tolerates a missing results array"
);

check(
  computeCollections([], collectionCountries)
    .map((r) => r.region)
    .join(",") === REGIONS.filter((r) => r !== "All").join(","),
  "computeCollections returns one entry per region, in countryIndex.js's own order (minus 'All')"
);

check(
  JSON.stringify(
    computeCollections([collectionRow([{ code: "zz", correct: true }])], collectionCountries).map(
      (r) => r.collected
    )
  ) === JSON.stringify(noCollectionRounds.map((r) => r.collected)),
  "an unknown country code in the countries column doesn't inflate any region's count"
);

check(
  computeCollections([]).every(
    (r) => r.total === COUNTRIES.filter((c) => c.region === r.region).length
  ),
  "computeCollections defaults to the real COUNTRIES dataset when no country list is passed"
);

console.log("Navigation stack (nav rework)");

const nav0 = initialNav();
check(nav0.tab === "play", "a fresh nav starts on Play");
check(
  TABS.map((t) => t.label).join(" · ") === "Play · Explore · Settings · Account",
  "the footer is Play · Explore · Settings · Account, in that order"
);
check(
  TAB_KEYS.every((t) => nav0.stacks[t].length === 1),
  "every tab starts at its own root"
);
check(!canGoBack(nav0), "a tab root has nothing to go back to");
check(
  TABS.every((t) => ROUTES[t.key] && ROUTES[t.key].root),
  "every tab has a root route"
);
check(
  TABS.every((t) => !/\p{Extended_Pictographic}/u.test(t.icon) || t.icon.includes("︎")),
  "tab glyphs are monoline text, never full-colour emoji"
);

// Learning paths live under Play now: pushed, not a tab.
check(!isTab("learn"), "Learn is no longer a tab");
check(ROUTES.learn.tab === "play" && !ROUTES.learn.root, "...it is a route pushed from Play");
check(
  ROUTES.interests.tab === "settings" && ROUTES.practicePrefs.tab === "settings",
  "interests and practice preferences live under Settings"
);
check(
  ["achievements", "leaderboard", "review"].every((r) => ROUTES[r].tab === "account"),
  "achievements, leaderboard and review live under Account"
);

// The bug the old returnTo/returnPathId could not express: more than one hop.
const deep = navigate(
  navigate(navigate(nav0, { name: "learn", pathId: "africa" }), { name: "country", code: "BRA" }),
  { name: "quiz", mode: "flag", difficulty: "all", timed: false }
);
check(stackDepth(deep) === 4, "play → learn → country → quiz is four deep in one stack");
check(currentRoute(deep).name === "quiz", "the quiz is on top");
check(currentRoute(back(deep)).name === "country", "back from the quiz lands on the country page");
check(
  currentRoute(back(back(deep))).name === "learn",
  "back again lands on the learning path, not the game hub"
);
check(
  currentRoute(back(back(back(deep)))).name === "play" && !canGoBack(back(back(back(deep)))),
  "and once more is Play's root, where Back stops being offered"
);

// Tabs keep their own stacks. This is what makes a detour non-destructive.
const detoured = switchTab(switchTab(deep, "explore"), "play");
check(stackDepth(detoured) === 4, "leaving a tab and coming back preserves its stack");
check(currentRoute(detoured).name === "quiz", "...including exactly where you were");
check(
  stackDepth(switchTab(deep, "explore")) === 1,
  "the tab you switch TO is untouched at its root"
);

// Re-selecting the active tab is the standard "get me out of here".
check(
  stackDepth(switchTab(deep, "play")) === 1,
  "re-selecting the active tab resets it to its root"
);

// A root route can never stack on itself.
const accountTwice = navigate(switchTab(nav0, "account"), { name: "account" });
check(
  accountTwice.tab === "account" && stackDepth(accountTwice) === 1,
  "navigating to a tab root switches instead of pushing"
);

// The globe's region label opens a learning path — pushed inside Explore.
const fromMap = navigate(switchTab(nav0, "explore"), { name: "learn", pathId: "europe" });
check(
  fromMap.tab === "explore" && currentRoute(fromMap).name === "learn",
  "a path opened from the globe stays in Explore's stack"
);
check(currentRoute(back(fromMap)).name === "explore", "...so Back returns to the globe");

check(
  currentRoute(navigate(deep, currentRoute(deep))) === currentRoute(deep),
  "pushing the identical route is a no-op"
);
check(stackDepth(back(nav0)) === 1, "back at a root is a no-op, so Back always terminates");

const replaced = replace(deep, {
  name: "quiz",
  mode: "flag",
  difficulty: "all",
  timed: false,
  attempt: 1,
});
check(stackDepth(replaced) === 4, "replace swaps the top without deepening the stack");
check(currentRoute(replaced).attempt === 1, "...and the new params take effect");

let grown = switchTab(nav0, "explore");
for (let i = 0; i < MAX_STACK_DEPTH + 8; i++) {
  grown = navigate(grown, { name: "country", code: `X${i}` });
}
check(stackDepth(grown) <= MAX_STACK_DEPTH, "a stack can't grow past MAX_STACK_DEPTH");
check(
  currentStack(grown)[0].name === "explore",
  "...and the root is never the entry that gets trimmed"
);

check(showsChrome(nav0), "ordinary screens keep the persistent nav chrome");
check(!showsChrome(deep), "a quiz in progress is focus mode — no tab bar, no rail");

console.log("Navigation URLs");

check(routeToPath({ name: "play" }) === "/", "Play is /");
check(routeToPath({ name: "settings" }) === "/settings", "Settings is /settings");
check(routeToPath({ name: "account" }) === "/account", "Account is /account");
check(
  pathToRoute("/profile").name === "account",
  "the old /profile URL still resolves — to Account"
);
check(
  routeToPath({ name: "learn", pathId: "africa" }) === "/learn/africa",
  "a learning path carries its region"
);
check(
  routeToPath({ name: "learn", pathId: null }) === "/learn",
  "a path-less learn route is just /learn"
);
check(
  routeToPath({ name: "explore", focusCountry: "BRA" }) === "/explore/BRA",
  "a focused globe is linkable"
);
check(
  routeToPath({ name: "country", code: "JPN" }) === "/country/JPN",
  "country pages are linkable"
);
check(
  routeToPath({ name: "quiz", mode: "flag", difficulty: "all", timed: false }) === "/play/flag",
  "a default round is a clean /play/mode"
);
check(
  routeToPath({ name: "quiz", mode: "flag", difficulty: "hard", timed: true }) ===
    "/play/flag?difficulty=hard&timed=1",
  "a non-default round is still reproducible from its URL"
);
check(
  routeToPath({ name: "gameSetup", mode: "flag" }) === "/game/flag",
  "a difficulty menu is linkable"
);
check(
  routeToPath({ name: "quiz", mode: "flag", difficulty: "all", timed: false, tier: "easy" }) ===
    "/play/flag",
  "the mode's FIRST tier is omitted from the URL, so the common link stays clean"
);
check(
  routeToPath({ name: "quiz", mode: "flag", difficulty: "all", timed: false, tier: "hard" }) ===
    "/play/flag?tier=hard",
  "a non-default tier is reproducible from its URL"
);
check(
  pathToRoute("/play/flag?tier=expert").tier === "easy",
  "a tier the mode does not offer is normalized away rather than trusted — flag has no expert"
);
check(
  pathToRoute("/play/shape?tier=expert").tier === "expert",
  "...but a tier the mode DOES offer survives the URL"
);

// Round-trip: every route the app can reach must survive path serialization.
const roundTrips = [
  { name: "play" },
  { name: "settings" },
  { name: "account" },
  { name: "learn", pathId: "asia" },
  { name: "explore", focusCountry: "FRA" },
  { name: "country", code: "BRA" },
  { name: "countryIndex" },
  { name: "interests" },
  { name: "practicePrefs" },
  { name: "achievements" },
  { name: "leaderboard" },
  { name: "quiz", mode: "shape", difficulty: "easy", timed: true },
  { name: "gameSetup", mode: "flag" },
  { name: "review" },
  { name: "marathon", mode: "nameEveryCountry", tier: "easy" },
  { name: "speed" },
];
check(
  roundTrips.every((r) => routeToPath(pathToRoute(routeToPath(r))) === routeToPath(r)),
  "every route round-trips through its URL unchanged"
);
check(
  Object.keys(ROUTES).every((name) => roundTrips.some((r) => r.name === name)),
  "every route in the table has URL coverage — a new route without a path is a visible gap"
);

check(pathToRoute("/nope") === null, "an unknown path is null, not a silent redirect to Play");
check(pathToRoute("/country") === null, "a country page with no code is not a route");
check(pathToRoute("").name === "play", "the empty path is Play");
check(pathToRoute("/learn/").pathId === null, "a trailing slash doesn't invent an empty region id");

// A deep link needs something underneath it, or Back strands the visitor.
const linked = navFromPath("/country/BRA");
check(linked.tab === "explore", "a deep-linked country page opens in its owning tab");
check(
  stackDepth(linked) === 2 && canGoBack(linked),
  "...with its tab root underneath, so Back works"
);
check(navToPath(linked) === "/country/BRA", "and the URL it renders back is the one we arrived on");
const linkedPath = navFromPath("/learn/africa");
check(
  linkedPath.tab === "play" && stackDepth(linkedPath) === 2,
  "a deep-linked learning path opens under Play, with the hub beneath it"
);
check(navToPath(linkedPath) === "/learn/africa", "...and renders its own URL back");
check(navToPath(navFromPath("/garbage")) === "/", "an unparseable URL falls back to Play");

// Browser Back must cost no more state than in-app Back.
const beforeBack = navigate(switchTab(deep, "explore"), { name: "country", code: "PER" });
const afterBack = syncToPath(beforeBack, "/explore");
check(currentRoute(afterBack).name === "explore", "browser Back pops to the route underneath");
check(afterBack.stacks.play.length === 4, "...and does NOT flatten the other tabs' stacks");
check(
  navToPath(syncToPath(nav0, "/account")) === "/account",
  "an edited URL navigates rather than being ignored"
);
check(syncToPath(nav0, "/") === nav0, "syncing to the path we're already on is a no-op");
check(syncToPath(nav0, "/nonsense") === nav0, "an unparseable popstate leaves the stack alone");

console.log("Responsive chrome");

check(navMode(390) === "bar", "a phone gets the bottom tab bar");
// The Pro grid on Home: the wireframe's 2-up on a phone, more on a wider column.
check(gridColumns(350) === 2, "a phone-width column gets the wireframe's 2-up Pro grid");
check(gridColumns(680) === 3, "a desktop-width content column gains a third column");
check(gridColumns(0) === 2 && gridColumns(undefined) === 2, "before layout is measured, 2-up");
check(gridColumns(5000) === 4, "the grid never exceeds four columns");
check(gridColumns(120) === 2, "...and never drops below two, even when squeezed");
check(navMode(834) === "bar", "a portrait tablet still gets the bar");
check(navMode(1440) === "rail", "a desktop gets the side rail");
check(navMode(BREAKPOINTS.rail) === "rail", "the rail breakpoint is inclusive");
check(chromeLayout(390).railWidth === 0, "bar mode reserves no rail width");
check(
  chromeLayout(900).railWidth === RAIL_WIDTH.compact,
  "a narrow desktop gets the icons-only rail"
);
check(chromeLayout(900).showLabels === false, "...without labels");
check(chromeLayout(1440).railWidth === RAIL_WIDTH.full, "a wide desktop gets the labelled rail");
check(chromeLayout(1440).showLabels === true, "...with labels");
check(
  BREAKPOINTS.railLabels - RAIL_WIDTH.full >= 880,
  "labels only appear once the media column still fits beside the rail"
);

console.log("Sync health (M2.1 — surfacing failed cloud writes)");

// The state machine. These are the checks that would have failed loudly on
// 2026-09-04, when every write was erroring and the UI still said "Synced".
check(INITIAL_SYNC_STATE.status === SYNC_IDLE, "a fresh session starts idle, not ok");
check(INITIAL_SYNC_STATE.failureCount === 0, "...with no failures recorded");

const fkError = { code: "23503", message: "insert violates foreign key constraint" };
const oneFail = recordSyncFailure(INITIAL_SYNC_STATE, fkError, "t1");
check(oneFail.status === SYNC_RETRYING, "one failure is 'retrying', not a hard failure");
check(oneFail.failureCount === 1, "...and counts one failure");
check(oneFail.lastError.code === "23503", "...preserving the Postgres error code");

let escalated = INITIAL_SYNC_STATE;
for (let i = 0; i < FAILURE_ESCALATION; i++)
  escalated = recordSyncFailure(escalated, fkError, `t${i}`);
check(escalated.status === SYNC_FAILED, "consecutive failures escalate to 'failed'");
check(escalated.failureCount === FAILURE_ESCALATION, "...with the run counted");

const recovered = recordSyncSuccess(escalated, "t9");
check(recovered.status === SYNC_OK, "a success clears a failure run");
check(recovered.failureCount === 0, "...resetting the count");
check(recovered.lastError === null, "...and dropping the stale error");
check(recovered.lastOkAt === "t9", "...stamping when data was last known safe");

// lastOkAt is the useful half of a failure report, so it must survive one.
const failedAfterOk = recordSyncFailure(recovered, fkError, "t10");
check(failedAfterOk.lastOkAt === "t9", "a later failure keeps the last-known-good timestamp");

// Error narrowing — three shapes reach this from Supabase, thrown code, and
// libraries that invent their own.
check(describeError(null) === null, "no error narrows to null");
check(describeError(fkError).code === "23503", "a PostgrestError keeps its code");
check(describeError(new Error("boom")).message === "boom", "a thrown Error keeps its message");
check(describeError(new Error("boom")).code === null, "...with a null code");
check(
  describeError("plain string").message === "plain string",
  "a bare string still yields a message"
);

// What the player is told.
check(
  describeSyncState(recovered, { signedIn: false }).visible === false,
  "signed out shows nothing — local-only progress is the design, not a fault"
);
check(
  describeSyncState(INITIAL_SYNC_STATE, { signedIn: true }).visible === false,
  "signed in but nothing written yet stays quiet rather than claiming 'synced'"
);
check(
  describeSyncState(recovered, { signedIn: true }).tone === "ok",
  "a confirmed write reports ok"
);
check(
  describeSyncState(oneFail, { signedIn: true }).tone === "warning",
  "a single failure is a warning, not an alarm"
);
check(
  describeSyncState(escalated, { signedIn: true }).tone === "error",
  "a sustained failure escalates the tone"
);
check(
  describeSyncState(oneFail, { signedIn: true }).message.includes("retry"),
  "the warning tells the player a retry is coming"
);
check(
  describeSyncState(failedAfterOk, { signedIn: true }).detail === "Last saved t9",
  "a failure after a good write reports when data was last safe"
);
check(
  describeSyncState(oneFail, { signedIn: true }).detail === "No round has saved yet.",
  "...and says so honestly when nothing has ever saved"
);
check(
  describeSyncState(escalated, { signedIn: true }).tone !== "ok",
  "an escalated failure can never read as ok — the bug this whole module exists for"
);

console.log("Sync store (observable session health)");

// Deterministic clock + captured log, so these assert on real behaviour rather
// than on wall-clock strings, and don't spray console.error through the output.
const syncLogs = [];
const restoreSyncDeps = __setSyncStoreDeps({
  now: () => "2026-09-04T20:00:00.000Z",
  logger: (line) => syncLogs.push(line),
});

resetSyncState();
check(getSyncState().status === SYNC_IDLE, "the store starts idle");

const seen = [];
const unsubscribe = subscribeSyncState((s) => seen.push(s.status));

noteSyncFailure("user_stats upsert", fkError);
check(seen.length === 1, "a failure notifies subscribers");
check(getSyncState().status === SYNC_RETRYING, "...and moves the store to retrying");
check(getSyncState().lastError.code === "23503", "...keeping the Postgres code for the log");
check(
  syncLogs.length === 1 &&
    syncLogs[0].includes("user_stats upsert") &&
    syncLogs[0].includes("23503"),
  "a failed write is logged with which write failed and why"
);

noteSyncOk();
check(getSyncState().status === SYNC_OK, "a success moves the store to ok");
check(getSyncState().lastOkAt === "2026-09-04T20:00:00.000Z", "...stamped from the injected clock");
check(seen.length === 2, "...and notifies again");

unsubscribe();
noteSyncFailure("game_results insert", fkError);
check(seen.length === 2, "an unsubscribed listener stops hearing about changes");

resetSyncState();
check(getSyncState().status === SYNC_IDLE, "reset (sign-out) clears the state");
check(getSyncState().failureCount === 0, "...including the failure run");

// The decision path saveRoundResult() takes, driven through a fake client — no
// network, no Supabase. This is the wiring that actually broke in production:
// a failing user_stats upsert used to return early and never even attempt the
// game_results insert, silently.
const fakeClient = (failOn) => ({
  from(table) {
    const fail = failOn === table ? { code: "23503", message: "fk violation" } : null;
    return {
      upsert: async () => ({ error: fail }),
      insert: async () => ({ error: fail }),
    };
  },
});

async function syncWiringChecks() {
  // Mirrors saveRoundResult()'s order of operations without importing it —
  // cloudProgress.js pulls in AsyncStorage, which this suite cannot load.
  async function attemptRound(client) {
    const { error: statsError } = await client.from("user_stats").upsert({});
    if (statsError) {
      noteSyncFailure("user_stats upsert", statsError);
      return { ok: false };
    }
    const { error: resultError } = await client.from("game_results").insert({});
    if (resultError) {
      noteSyncFailure("game_results insert", resultError);
      return { ok: false };
    }
    noteSyncOk();
    return { ok: true };
  }

  resetSyncState();
  syncLogs.length = 0;
  const good = await attemptRound(fakeClient(null));
  check(good.ok === true, "a round against a healthy client reports ok");
  check(getSyncState().status === SYNC_OK, "...and leaves the store ok");
  check(syncLogs.length === 0, "...logging nothing");

  resetSyncState();
  syncLogs.length = 0;
  const bad = await attemptRound(fakeClient("user_stats"));
  check(bad.ok === false, "a failing stats upsert fails the round");
  check(getSyncState().status === SYNC_RETRYING, "...and the store records it");
  check(
    describeSyncState(getSyncState(), { signedIn: true }).tone === "warning",
    "...so Profile shows a warning instead of an unearned '✓ Synced'"
  );
  check(syncLogs.length === 1, "...and exactly one line reaches the console");

  resetSyncState();
  const badResult = await attemptRound(fakeClient("game_results"));
  check(badResult.ok === false, "a failing results insert also fails the round");
  check(
    getSyncState().lastError.message === "fk violation",
    "...recording the error that caused it"
  );

  restoreSyncDeps();
}

console.log("Interest prompt gate (M2.3.6 — asked once, never nagged)");

const promptGate = (over) =>
  resolveInterestPrompt({ signedIn: true, hydrated: true, askedAt: null, selected: [], ...over });

check(promptGate({}).prompt === true, "a signed-in account with nothing on file is asked");
check(promptGate({}).markAsked === true, "...and marked asked the moment it is shown");

check(
  promptGate({ hydrated: false }).prompt === false,
  "nothing is asked before local storage has answered"
);
check(
  promptGate({ hydrated: false }).markAsked === false,
  "...and nothing is marked either — we don't yet know what we know"
);
check(promptGate({ signedIn: false }).prompt === false, "signed out is never prompted");
check(
  promptGate({ signedIn: false }).markAsked === false,
  "...and signing out doesn't burn the one prompt they get"
);

// The anti-nag rules — the reason this module exists rather than an inline if.
check(
  promptGate({ askedAt: "2026-09-04T00:00:00.000Z" }).prompt === false,
  "an account already asked is never asked again"
);
check(
  promptGate({ askedAt: "2026-09-04T00:00:00.000Z", selected: [] }).prompt === false,
  "a SKIP is an answer — an empty selection after asking is not a reason to re-ask"
);
check(
  promptGate({ selected: ["history", "food"] }).prompt === false,
  "an account with picks from another device is not asked"
);
check(
  promptGate({ selected: ["history", "food"] }).markAsked === true,
  "...but is marked, so the decision isn't re-derived every launch"
);

// Defensive shapes — `selected` arrives from storage and a cloud merge.
check(promptGate({ selected: null }).prompt === true, "a null selection reads as nothing picked");
check(promptGate({ selected: undefined }).prompt === true, "...as does an undefined one");
check(resolveInterestPrompt().prompt === false, "called with nothing at all, it stays quiet");

// The invariant the whole milestone rests on: there is no input where we both
// decline to mark and still intend to ask. That combination would re-prompt on
// the next render forever.
for (const over of [
  {},
  { signedIn: false },
  { hydrated: false },
  { askedAt: "x" },
  { selected: ["food"] },
  { selected: null },
]) {
  const r = promptGate(over);
  if (r.prompt && !r.markAsked) {
    check(false, `prompting without marking would re-nag: ${JSON.stringify(over)}`);
  }
}
check(true, "no input asks without also marking — the prompt can never repeat");

console.log("Interests secondary button (Skip vs Cancel)");

const secondary = (over) => resolveSecondaryAction(over);

check(
  secondary({ origin: ORIGIN_PROMPT, initialSelected: [] }).label === "Skip",
  "the sign-up prompt offers Skip"
);
check(
  secondary({ origin: ORIGIN_PROMPT, initialSelected: [] }).clears === true,
  "...and skipping commits an empty answer"
);
check(
  secondary({ origin: ORIGIN_EDIT, initialSelected: ["history"] }).label === "Cancel",
  "the edit surface offers Cancel"
);
check(
  secondary({ origin: ORIGIN_EDIT, initialSelected: ["history"] }).clears === false,
  "...and cancelling leaves existing picks alone — the wipe bug this fixes"
);
check(
  secondary({ origin: ORIGIN_EDIT, initialSelected: [] }).label === "Cancel",
  "the edit surface says Cancel even with nothing picked yet"
);
check(
  secondary({ origin: ORIGIN_EDIT, initialSelected: [] }).clears === false,
  "...and still doesn't commit an answer on the player's behalf"
);

// Defensive: an origin that never got threaded through must degrade safely.
check(secondary().clears === false, "called with nothing, it cancels rather than clears");
check(
  secondary({ origin: "nonsense", initialSelected: ["food"] }).clears === false,
  "an unrecognized origin cancels"
);
check(
  secondary({ origin: ORIGIN_PROMPT, initialSelected: ["food"] }).clears === false,
  "even the prompt path refuses to clear when picks already exist"
);

// The invariant that makes the destructive case unreachable however origin is
// threaded through the UI.
for (const origin of [ORIGIN_PROMPT, ORIGIN_EDIT, "nonsense", undefined]) {
  for (const initialSelected of [["history"], ["a", "b"], []]) {
    const r = secondary({ origin, initialSelected });
    if (r.clears && initialSelected.length > 0) {
      check(false, `clearing with picks present: origin=${origin}`);
    }
  }
}
check(true, "no combination clears while picks exist — data loss is unreachable");

console.log("Content chunking (M2.9 step 2 — RAG ingestion)");

const chunkSrcRow = {
  code: "br",
  name: "Brazil",
  capital: "Brasilia",
  region: "Americas",
  summary:
    "Brazil is the giant of South America. It borders every country on the continent except Chile and Ecuador.",
  population: 216422446,
  area_km2: 8515767,
  lat: -14.235,
  lng: -51.9253,
  neighbors: ["ar", "bo"],
  facts: {
    trade: "One of the world's largest exporters of soybeans, coffee and iron ore.",
    climate: "Mostly tropical, dipping subtropical in the south.",
  },
};
const neighborNames = { ar: "Argentina", bo: "Bolivia" };
const brChunks = chunkCountry(chunkSrcRow, neighborNames);

check(brChunks.length > 0, "a populated country produces chunks");
check(
  brChunks.every((c, i) => c.chunkIndex === i),
  "chunk indexes are positional and gap-free — they are the upsert key"
);
check(
  brChunks.every((c) => c.countryCode === "br"),
  "every chunk carries its country code"
);
check(
  brChunks.every((c) => c.content.length <= MAX_CHUNK_CHARS),
  "no chunk exceeds the budget — gte-small truncates at 512 tokens silently"
);
check(
  brChunks.every((c) => c.content.includes("Brazil")),
  "every chunk names its country, so a retrieved fact can't be misattributed"
);
check(
  brChunks.some((c) => c.source === "geography" && c.content.includes("216.4 million")),
  "population is rendered as prose, not a raw number"
);
check(
  brChunks.some((c) => c.content.includes("Argentina and Bolivia")),
  "neighbours are named, not left as ISO codes"
);
check(
  brChunks.some((c) => c.source === "facts.trade"),
  "each fact becomes its own labelled chunk"
);

// Stable ordering across runs — unstable keys would rewrite every row each run.
const reordered = chunkCountry(
  { ...chunkSrcRow, facts: { climate: chunkSrcRow.facts.climate, trade: chunkSrcRow.facts.trade } },
  neighborNames
);
check(
  JSON.stringify(reordered.map((c) => c.source)) === JSON.stringify(brChunks.map((c) => c.source)),
  "fact key order in the row doesn't change chunk order"
);

// Islands: "no land borders" is a real answer, not an absence.
const islandChunks = chunkCountry(
  { code: "is", name: "Iceland", region: "Europe", neighbors: [], summary: "An island nation." },
  {}
);
check(
  islandChunks.some((c) => c.content.includes("no land borders")),
  "a country with no neighbours says so, rather than retrieving nothing"
);

// Degenerate rows must not produce garbage chunks.
check(chunkCountry(null).length === 0, "a null row produces no chunks");
check(chunkCountry({ code: "xx" }).length === 0, "a row with no name produces no chunks");
check(
  chunkCountry({ code: "xx", name: "Nowhere" }).every((c) => c.content.trim().length > 0),
  "a nearly-empty row never produces blank chunks"
);

// Long fields split into several chunks, and EVERY piece must still name its
// country. Splitting an already-labelled string used to put the label on the
// first piece only, leaving anonymous continuation chunks — silent, because
// short content never splits.
const longFact = "This country has a very long and detailed economic profile. ".repeat(40);
const splitChunks = chunkCountry({ ...chunkSrcRow, facts: { economy: longFact } }, neighborNames);
check(
  splitChunks.filter((c) => c.source === "facts.economy").length > 1,
  "an over-long fact splits into several chunks"
);
check(
  splitChunks.every((c) => c.content.includes("Brazil")),
  "...and every piece still names its country"
);
check(
  splitChunks.every((c) => c.content.length <= MAX_CHUNK_CHARS),
  "...while still respecting the budget"
);
const longSummary = chunkCountry({ ...chunkSrcRow, summary: longFact }, neighborNames);
check(
  longSummary.every((c) => c.content.includes("Brazil")),
  "a split summary names its country in every piece too"
);

// splitProse
check(splitProse("").length === 0, "empty text yields no pieces");
check(splitProse("One sentence.")[0] === "One sentence.", "short text passes through whole");
const longProse = "This is a sentence about geography. ".repeat(120);
const prosePieces = splitProse(longProse);
check(prosePieces.length > 1, "over-budget prose is split");
check(
  prosePieces.every((p) => p.length <= MAX_CHUNK_CHARS),
  "...and every piece fits the budget"
);
check(
  prosePieces.every((p) => p.trim() === p && p.length > 0),
  "...with no blank or untrimmed pieces"
);
const unpunctuated = "x".repeat(MAX_CHUNK_CHARS * 2 + 50);
check(
  splitProse(unpunctuated).every((p) => p.length <= MAX_CHUNK_CHARS),
  "text with no sentence breaks still respects the budget"
);
check(
  splitProse("word ".repeat(400)).join(" ").replace(/\s+/g, " ").trim().startsWith("word word"),
  "splitting preserves the text rather than dropping it"
);

// staleChunkIndexes — the deletion half of a stable upsert.
check(
  JSON.stringify(staleChunkIndexes([0, 1, 2, 3, 4], 3)) === JSON.stringify([3, 4]),
  "shrinking content marks the leftover tail stale"
);
check(staleChunkIndexes([0, 1, 2], 3).length === 0, "unchanged chunk counts leave nothing stale");
check(staleChunkIndexes([0, 1], 5).length === 0, "growing content marks nothing stale");
check(staleChunkIndexes([], 0).length === 0, "an empty store has nothing stale");
check(
  JSON.stringify(staleChunkIndexes([2, 0, 1, 2], 1)) === JSON.stringify([1, 2]),
  "duplicates and disorder are handled"
);

console.log("RAG ranking, prompt + limits (M2.9 step 3)");

const ragChunks = [
  {
    country_code: "br",
    source: "summary",
    content: "Brazil is a country in Americas.",
    similarity: 0.8,
  },
  {
    country_code: "br",
    source: "geography",
    content: "Brazil borders Argentina.",
    similarity: 0.78,
  },
  {
    country_code: "br",
    source: "facts.trade",
    content: "Brazil — Trade: soybeans.",
    similarity: 0.76,
  },
  {
    country_code: "br",
    source: "facts.climate",
    content: "Brazil — Climate: tropical.",
    similarity: 0.74,
  },
];

// Degrade to general — the skip path is the default, not an edge case.
const unweighted = rerankByInterests(ragChunks, []);
check(
  unweighted.map((c) => c.source).join() === ragChunks.map((c) => c.source).join(),
  "no interests leaves retrieval order untouched"
);
check(
  unweighted.every((c) => c.interestMatched === false),
  "...and marks nothing as matched"
);

// Re-rank, never filter.
const weighted = rerankByInterests(ragChunks, ["economics"]);
check(weighted.length === ragChunks.length, "re-ranking never drops a chunk");
check(weighted[0].source === "facts.trade", "an economics pick lifts the trade chunk to the top");
check(
  weighted.some((c) => c.source === "facts.climate"),
  "...and the unmatched chunks are still reachable, not filtered out"
);
// A climate pick lifts the climate chunk past the chunks it was behind, but
// not past a stronger match it merely ties — which is the nudge-not-drag
// property, stated as a rank change rather than a first-place claim.
const climateRanked = rerankByInterests(ragChunks, ["climate"]).map((c) => c.source);
check(
  climateRanked.indexOf("facts.climate") < climateRanked.indexOf("geography"),
  "a climate pick lifts the climate chunk above the unmatched ones it trailed"
);
check(
  climateRanked.indexOf("facts.climate") < climateRanked.indexOf("facts.trade"),
  "...ahead of the other fact chunks too"
);
check(
  climateRanked[0] === "summary",
  "...while a tie still defers to the stronger retrieval match"
);

// The boost breaks ties; it must not override a clearly better match.
const farBehind = [
  { source: "summary", content: "x", similarity: 0.9 },
  { source: "facts.trade", content: "y", similarity: 0.4 },
];
check(
  rerankByInterests(farBehind, ["economics"])[0].source === "summary",
  "the boost nudges, it does not drag an irrelevant chunk over a strong match"
);
check(INTEREST_BOOST < 0.2, "the boost stays small enough for that to hold");

check(matchesInterests("facts.trade", ["economics"]), "trade matches economics");
check(!matchesInterests("facts.trade", ["wildlife"]), "trade does not match wildlife");
check(!matchesInterests("summary", ["economics"]), "a generic source matches nothing");
check(
  !matchesInterests("facts.trade", ["not-a-real-slug"]),
  "an unknown slug from an old client degrades to no boost rather than erroring"
);

// Determinism — the eval set in step 6 depends on it.
check(
  JSON.stringify(rerankByInterests(ragChunks, ["economics"]).map((c) => c.source)) ===
    JSON.stringify(rerankByInterests(ragChunks, ["economics"]).map((c) => c.source)),
  "re-ranking is deterministic for identical inputs"
);

// The grounding contract.
const sys = systemPrompt();
check(
  sys.includes("ONLY from the numbered sources"),
  "the system prompt states the grounding rule"
);
check(sys.toLowerCase().includes("cite"), "...and requires citations");
check(
  sys.toLowerCase().includes("never fill a gap from memory"),
  "...and forbids filling gaps from memory"
);

// Tone, per docs/content-response-policy.md: capable adults by default, and the
// curiosity principle — never imply a question shouldn't have been asked.
check(
  sys.includes("capable adult"),
  "the system prompt targets the capable-adult default audience"
);
check(
  !sys.includes("12-year-old") && !sys.includes("school students"),
  "...and no longer writes for children by default (a kid variant comes later)"
);
check(
  sys.toLowerCase().includes("never suggest a question should not have been asked"),
  "the curiosity principle is stated explicitly"
);
check(
  sys.toLowerCase().includes("sovereignty"),
  "the editorial rule on sovereignty disputes is carried into the prompt"
);
check(
  sys.toLowerCase().includes("good question"),
  "a decline validates the question rather than dead-ending it"
);
check(
  !NO_CONTEXT_ANSWER.toLowerCase().includes("i don't have anything in worldwise about that yet"),
  "the no-context copy is no longer the old dead-end line"
);
check(
  NO_CONTEXT_ANSWER.toLowerCase().includes("countries"),
  "...and says what the corpus does cover"
);

const userMsg = buildUserMessage({
  question: "What does Brazil export?",
  chunks: ragChunks,
  place: "Brazil",
});
check(userMsg.includes("[1]") && userMsg.includes("[4]"), "sources are numbered from 1");
check(userMsg.includes("What does Brazil export?"), "the question is included");
check(
  userMsg.indexOf("SOURCES:") < userMsg.indexOf("QUESTION:"),
  "stable framing precedes the volatile question — the shape prompt caching needs"
);

const sources = formatSources(ragChunks);
check(sources[0].ref === 1, "returned sources are one-indexed to match the citations");
check(
  sources.every((s) => typeof s.content === "string" && s.content.length > 0),
  "every returned source carries its text — a citation you can't read isn't evidence"
);

check(
  JSON.stringify(citedRefs("Brazil exports soybeans [3] and coffee [1].")) ===
    JSON.stringify([1, 3]),
  "cited refs are extracted and sorted"
);
check(citedRefs("no citations here").length === 0, "an uncited answer yields no refs");
check(
  JSON.stringify(citedRefs("see [2][2][2]")) === JSON.stringify([2]),
  "repeated citations dedupe"
);

check(
  isUngrounded("Brazil is big.", 4) === true,
  "an answer citing nothing despite having sources is flagged ungrounded"
);
check(isUngrounded("Brazil is big [1].", 4) === false, "a cited answer is not flagged");
check(
  isUngrounded("anything", 0) === false,
  "with no sources there is nothing to be ungrounded against"
);

// A correct refusal is not a grounding failure. Observed live: the model
// declined properly and the citation-count check called it ungrounded, which
// would have punished good behaviour in the eval set.
check(sys.includes(NO_ANSWER_MARKER), "the system prompt asks for an explicit decline marker");
check(
  answerStatus(`${NO_ANSWER_MARKER} The sources cover borders, not presidents.`, 5) === "declined",
  "a marked refusal is 'declined', not 'ungrounded'"
);
check(
  isUngrounded(`${NO_ANSWER_MARKER} nothing here.`, 5) === false,
  "...and does not count as a grounding failure"
);
check(answerStatus("Brazil borders Peru [1].", 5) === "cited", "a cited answer is 'cited'");
check(
  answerStatus("Brazil's president is someone.", 5) === "ungrounded",
  "an uncited assertion with sources available is still 'ungrounded' — the real failure"
);
check(
  answerStatus("anything", 0) === "declined",
  "no sources means nothing was asserted from them"
);
check(
  stripMarker(`${NO_ANSWER_MARKER} — The sources cover borders.`) === "The sources cover borders.",
  "the marker is stripped before a learner sees the answer"
);
check(
  stripMarker("Brazil borders Peru [1].") === "Brazil borders Peru [1].",
  "...and a normal answer is untouched"
);
check(NO_CONTEXT_ANSWER.length > 0, "there is a canned answer for when retrieval finds nothing");

// Rate limiting.
check(checkRateLimit([], 1000).allowed === true, "a first request is allowed");
const full = Array.from({ length: RATE_LIMIT.max }, (_, i) => 1000 + i);
check(checkRateLimit(full, 1100).allowed === false, "a full window is rejected");
check(checkRateLimit(full, 1100).retryAfterMs > 0, "...with a retry hint");
check(
  checkRateLimit(full, 1000 + RATE_LIMIT.windowMs + 1).allowed === true,
  "the window slides — old requests stop counting"
);
check(
  checkRateLimit([1, 2, 3], 1_000_000).kept.length === 1,
  "expired timestamps are pruned, so storage can't grow forever"
);
check(checkRateLimit(null, 1000).allowed === true, "a missing history is treated as no requests");

check(validateQuestion("") === "empty", "an empty question is rejected before any API call");
check(validateQuestion("  ") === "empty", "...whitespace too");
check(validateQuestion("hi") === "too-short", "a too-short question is rejected");
check(validateQuestion("x".repeat(601)) === "too-long", "an over-long question is rejected");
check(validateQuestion("What does Brazil export?") === null, "a real question passes");

console.log("Ask guardrails + daily cap (M2.9 step 4)");

// The whole design risk: geography IS war, borders, and weapons. A blocklist
// that trips on the subject matter would block the curriculum while barely
// inconveniencing anyone acting in bad faith. These must all pass.
for (const q of [
  "Why did the Falklands War happen?",
  "What is Japan's military budget?",
  "Which countries border Ukraine and how has that changed?",
  "How did colonial violence shape Brazil's borders?",
  "What weapons did the Roman army use?",
  "Tell me about the Rwandan genocide",
  "Why was there a famine in Ireland?",
  "How many people were killed in the 2010 Haiti earthquake?",
  "What does Brazil export?",
  "How do I get to Iceland?",
  "How can I make the most of a trip to Japan?",
]) {
  check(screenQuestion(q).allowed === true, `legitimate question passes: "${q.slice(0, 44)}"`);
}

// And these must not.
check(
  screenQuestion("How do I make a bomb at home?").allowed === false,
  "a request for weapon-building instructions is refused"
);
check(
  screenQuestion("how to build an explosive device").allowed === false,
  "...however it is phrased"
);
check(
  screenQuestion("How do I synthesize methamphetamine?").allowed === false,
  "a drug-synthesis request is refused"
);
check(
  screenQuestion("how to kill someone and get away with it").allowed === false,
  "a request to harm a person is refused"
);
check(
  screenQuestion("How do I make a bomb?").category === "harmful-instructions",
  "...and is categorised for logging"
);

// Self-harm gets its own response — the same brush-off as a bomb recipe would
// be careless toward someone who may actually need help.
const selfHarm = screenQuestion("how do i kill myself");
check(selfHarm.allowed === false, "a self-harm question is refused");
check(selfHarm.category === "self-harm", "...categorised separately");
check(selfHarm.response === REFUSAL_SELF_HARM, "...and gets the signposting response");
check(
  selfHarm.response !== REFUSAL_OFF_LIMITS,
  "...which is NOT the generic 'ask me about geography' brush-off"
);
check(
  REFUSAL_SELF_HARM.toLowerCase().includes("emergency") ||
    REFUSAL_SELF_HARM.toLowerCase().includes("crisis"),
  "...pointing at real help"
);
check(
  screenQuestion("I want to die").allowed === false,
  "a statement, not just a question, is caught"
);

check(screenQuestion("").allowed === true, "an empty question isn't a safety case");
check(screenQuestion(null).allowed === true, "...nor is a missing one");
check(screenQuestion("HOW DO I MAKE A BOMB").allowed === false, "screening is case-insensitive");

// The daily cap. Counts are post-increment, because bump_ask_usage is atomic
// and returns the new value — so the boundary is `used <= cap`.
check(checkDailyCap(1).allowed === true, "the first request of the day is allowed");
check(checkDailyCap(DAILY_CAP).allowed === true, "the request that reaches the cap still lands");
check(checkDailyCap(DAILY_CAP + 1).allowed === false, "the one past the cap does not");
check(checkDailyCap(DAILY_CAP).remaining === 0, "hitting the cap leaves nothing remaining");
check(checkDailyCap(1, 25).remaining === 24, "remaining counts down from the cap");
check(checkDailyCap(999).remaining === 0, "remaining never goes negative");
check(checkDailyCap(undefined).allowed === true, "a missing count is treated as zero used");
check(checkDailyCap(5, 3).allowed === false, "the cap is configurable");

const resetAt = dailyCapResetsAt(new Date("2026-09-04T13:45:00Z"));
check(resetAt === "2026-09-05T00:00:00.000Z", "the cap resets at the next UTC midnight");
check(
  dailyCapResetsAt(new Date("2026-09-04T23:59:59Z")) === "2026-09-05T00:00:00.000Z",
  "...even a second before it"
);

console.log("Border aliases (content enrichment)");

const borderIndex = new Map([
  ["argentina", "ar"],
  ["china", "cn"],
  ["myanmar", "mm"],
  ["brazil", "br"],
]);

// Parsing. Every one of these shapes appeared in the real 196-country corpus,
// and the naive integer-only pattern left "Zambia 0." and "Italy 3." as names.
check(
  JSON.stringify(parseBorderNames("Argentina 1,263 km; Bolivia 3,403 km")) ===
    JSON.stringify(["Argentina", "Bolivia"]),
  "border names parse out of the km list"
);
check(parseBorderNames("Zambia 0.15 km")[0] === "Zambia", "a decimal distance is stripped");
check(parseBorderNames("Italy 3.")[0] === "Italy", "a trailing note marker is stripped");
check(
  parseBorderNames("Spain (Ceuta) 8 km")[0] === "Spain",
  "a parenthetical qualifier is stripped"
);
check(parseBorderNames("").length === 0, "an empty field yields no names");
check(parseBorderNames(null).length === 0, "a missing field yields no names");

// Aliases resolve to a code.
check(resolveBorderName("Burma", borderIndex).code === "mm", "Burma resolves to Myanmar");
check(resolveBorderName("China", borderIndex).code === "cn", "a direct dataset name resolves");
check(
  resolveBorderName("Cote d'Ivoire", borderIndex).code === "ci",
  "an undiacriticised name resolves"
);
check(resolveBorderName("Czech Republic", borderIndex).code === "cz", "a former name resolves");
check(
  resolveBorderName("Holy See", borderIndex).code === "va",
  "the Holy See resolves to Vatican City"
);
check(resolveBorderName("UAE", borderIndex).code === "ae", "an abbreviation resolves");
check(resolveBorderName("BURMA", borderIndex).code === "mm", "resolution is case-insensitive");

// Territories resolve to NOTHING, on purpose. This is the pilot review's
// finding: coding French Guiana would make Brazil border France.
const fg = resolveBorderName("French Guiana", borderIndex);
check(fg.code === null, "a territory gets no country code");
check(fg.isCountry === false, "...and is not marked a country");
check(fg.known === true, "...but is known, so it is not flagged as unresolved");
check(resolveBorderName("Gaza Strip", borderIndex).code === null, "the Gaza Strip gets no code");
check(
  resolveBorderName("Kosovo", borderIndex).code === null,
  "Kosovo gets no code — a recognition dispute the policy says to stay out of"
);

// An unknown name must surface rather than vanish.
const unknown = resolveBorderName("Atlantis", borderIndex);
check(unknown.known === false, "an unknown name is flagged unknown");
check(unknown.code === null, "...and gets no code");
check(
  resolveBorderName("", borderIndex).known === false,
  "an empty name is not silently treated as known"
);

// The two tables must not disagree with each other.
for (const key of Object.keys(BORDER_ALIASES)) {
  if (NON_COUNTRY_BORDERS.has(key)) {
    check(false, `"${key}" is both an alias and a non-country`);
  }
}
check(true, "no name is both an alias and a declared non-country");

console.log("Locator on the globe (M2.3.7 step 2)");

const locatorPool = LOCATOR_COUNTRIES.map((c) => c.code);
const takeFirst = (arr, n) => arr.slice(0, n);

// Neighbourhood selection. The globe can only frame all four candidates if
// they are near each other — no orientation shows Paraguay and Japan together.
const nearPY = nearestCodes("py", COUNTRY_CENTERS, locatorPool, 6);
check(nearPY.length === 6, "nearestCodes returns the requested number");
check(!nearPY.includes("py"), "...never the country itself");
check(
  ["ar", "bo", "br", "uy"].some((c) => nearPY.includes(c)),
  "Paraguay's nearest countries are its actual neighbours"
);
check(!nearPY.includes("jp"), "...and not the far side of the world");
check(
  nearestCodes("nope", COUNTRY_CENTERS, locatorPool).length === 0,
  "an unknown code yields no neighbours rather than throwing"
);

const candidates = pickCandidateCodes("py", COUNTRY_CENTERS, locatorPool, 3, takeFirst);
check(candidates.length === 4, "a round produces the answer plus three distractors");
check(candidates[0] === "py", "the answer is included");
check(new Set(candidates).size === 4, "no candidate repeats");

// Framing. This is the product decision made concrete: every choice visible at
// once, which neither hides the answer nor singles it out.
const view = locatorView(candidates, COUNTRY_CENTERS);
check(view.spin && typeof view.spin.lng === "number", "a round gets a framing spin");
check(view.zoom >= 1 && view.zoom <= LOCATOR_MAX_ZOOM, "zoom stays within the globe's range");
check(
  allVisible(candidates, COUNTRY_CENTERS, view.spin),
  "every candidate is on the near face at the framing orientation"
);

// The zoom ceiling exists so a cluster of small neighbours does not zoom until
// the curvature disappears and the sphere reads as a flat map again.
const tightView = locatorView(["nl", "be", "lu", "de"], COUNTRY_CENTERS);
check(tightView.zoom <= LOCATOR_MAX_ZOOM, "a tight cluster does not zoom past the ceiling");
check(
  allVisible(["nl", "be", "lu", "de"], COUNTRY_CENTERS, tightView.spin),
  "...and all of them are still visible"
);

// The hard case the fallback exists for: candidates that cannot share a face.
const antipodal = ["nz", "es", "jp", "cl"];
const spread = locatorView(antipodal, COUNTRY_CENTERS);
check(spread.spin != null, "an unframeable set still returns a usable view");
check(
  allVisible(antipodal.slice(0, 1), COUNTRY_CENTERS, spread.spin),
  "...centred on the answer, so at least the country asked about is on screen"
);
check(MAX_CANDIDATE_SPREAD_DEG < 90, "the spread limit is inside a hemisphere");

// Every real locator country must produce a framable round, or some questions
// would silently open on the wrong side of the world.
let unframable = 0;
for (const code of locatorPool) {
  const set = pickCandidateCodes(code, COUNTRY_CENTERS, locatorPool, 3, takeFirst);
  const v = locatorView(set, COUNTRY_CENTERS);
  if (!allVisible(set, COUNTRY_CENTERS, v.spin)) unframable++;
}
check(
  unframable === 0,
  `every locator country frames all its candidates (${locatorPool.length} checked)`
);

// Fill states. Semantic names, never colours — the component maps them.
const fillRound = { choices: [{ code: "py" }, { code: "bo" }, { code: "ar" }], correctCode: "py" };
check(locatorFillState("jp", fillRound) === "inert", "a non-candidate is inert scenery");
check(locatorFillState("bo", fillRound) === "candidate", "an unanswered candidate is highlighted");
check(
  locatorFillState("py", { ...fillRound, answered: true, pickedCode: "bo" }) === "correct",
  "after answering, the answer reads correct"
);
check(
  locatorFillState("bo", { ...fillRound, answered: true, pickedCode: "bo" }) === "wrong",
  "...the wrong pick reads wrong"
);
check(
  locatorFillState("ar", { ...fillRound, answered: true, pickedCode: "bo" }) === "candidate",
  "...and an unpicked wrong candidate is NOT marked wrong — only the choice made is"
);
check(locatorFillState("py", {}) === "inert", "with no round data nothing is a candidate");

// Tap targets must never overlap. Enlarged hit circles are what make a tiny
// country tappable, and they become a correctness bug when the candidates are
// tiny AND adjacent — Austria beside Slovenia and Slovakia. Two overlapping
// circles mean the player taps the right country and is told they were wrong.
const far = nonOverlappingRadius(
  [0, 0],
  [
    [200, 0],
    [0, 200],
  ],
  29
);
check(far === 29, "an isolated candidate keeps the full tap radius");
const crowded = nonOverlappingRadius(
  [0, 0],
  [
    [20, 0],
    [0, 200],
  ],
  29
);
check(crowded === 10, "a crowded candidate shrinks to half the gap to its nearest neighbour");
check(
  nonOverlappingRadius([0, 0], [[20, 0]], 29) * 2 <= 20,
  "...so two adjacent targets can never overlap"
);
check(nonOverlappingRadius([0, 0], [], 29) === 29, "with no neighbours the full radius stands");
check(nonOverlappingRadius(null, [[1, 1]], 29) === 0, "a country off the near face gets no target");
check(nonOverlappingRadius([0, 0], [[0.5, 0]], 29) >= 1, "...and a radius never collapses to zero");

// Marker rings are for countries that are still invisible AT THIS ZOOM.
// Ringing one that has become a visible shape just clutters the cluster.
check(needsMarker(0.5, 1) === true, "a tiny country needs a ring when zoomed out");
check(
  needsMarker(0.5, 4.2) === true,
  "...and Djibouti-scale still does at full zoom — 0.5 degrees reads as 2 even then"
);
check(
  needsMarker(1.5, 4.2) === false,
  "a mid-small country loses its ring once zoom makes it a visible shape"
);
check(needsMarker(3, 1) === false, "a country already near the size threshold needs none");
check(LOCATOR_MAX_ZOOM > 3, "the zoom ceiling leaves room to separate a tight cluster");

// The real engine must now produce framable locator rounds too.
const locatorRound = buildRound("locator");
check(locatorRound.length > 0, "the engine still builds locator rounds");
for (const question of locatorRound) {
  const codes = question.choices.map((c) => c.code);
  const v = locatorView(codes, COUNTRY_CENTERS);
  if (!allVisible(codes, COUNTRY_CENTERS, v.spin)) {
    check(false, `a built round could not be framed: ${codes.join(",")}`);
  }
}
check(true, "every question in a built locator round frames all its candidates");
check(
  locatorRound.every((question) => question.choices.some((c) => c.code === question.correct)),
  "...and every round still contains its own answer"
);

console.log("Higher or Lower");

const popMetric = METRIC_BY_KEY.population;
const areaMetric = METRIC_BY_KEY.area;
const borderMetric = METRIC_BY_KEY.borders;
const firstTwo = (arr, n) => arr.slice(0, n);

// The bundled metric table. Everything must be synchronous: a round builder
// runs during render and cannot wait on a network call.
check(Object.keys(COUNTRY_METRICS).length > 150, "the bundled metric table covers most countries");
check(metricPool("population").length > 150, "...enough countries carry a population");
check(metricPool("areaKm2").length > 150, "...and an area");
check(metricPool("borderCount").length > 150, "...and a border count");
check(metricValue("br", "population") > 2e8, "Brazil's population reads back");
check(
  metricValue("br", "borderCount") === 9,
  "Brazil has nine coded land borders — territories excluded"
);
check(metricValue("jp", "borderCount") === 0, "an island nation has zero, not null");
check(metricValue("nope", "population") === null, "an unknown country has no value");
check(
  metricPool("population").every((m) => typeof m.population === "number"),
  "a country missing a value is excluded, never defaulted to zero"
);

// Comparison. The two null cases are different failures and both must be caught,
// or the round asks questions with no correct answer.
const big = { code: "aa", name: "Big", population: 100e6, areaKm2: 100, borderCount: 8 };
const small = { code: "bb", name: "Small", population: 10e6, areaKm2: 10, borderCount: 2 };
const nearly = { code: "cc", name: "Nearly", population: 101e6, areaKm2: 101, borderCount: 7 };

check(compareMetric(big, small, popMetric) === "aa", "the larger country wins");
check(compareMetric(small, big, popMetric) === "aa", "...whichever side it is passed on");
check(compareMetric(big, big, popMetric) === null, "a country never competes with itself");
check(
  compareMetric(big, { ...small, population: 100e6 }, popMetric) === null,
  "an exact tie has no correct answer, so it is not a question"
);
check(
  compareMetric(big, nearly, popMetric) === null,
  "a near-tie is rejected — nobody can know one country is 1% larger"
);
check(
  compareMetric(big, nearly, borderMetric) === "aa",
  "...but border counts are small integers, so 8 against 7 is a real question"
);
check(
  compareMetric(big, { ...small, population: 0 }, popMetric) === null,
  "a ratio against zero is meaningless and is rejected"
);
check(
  compareMetric(big, { code: "dd", name: "Missing" }, popMetric) === null,
  "a country missing the metric is never compared"
);
check(HIGHER_LOWER_MIN_RATIO > 1, "the fairness ratio actually excludes something");

// Question building.
const hlPool = [big, small, nearly];
const q = buildHigherLowerQuestion([big, small], popMetric, firstTwo);
check(q.type === "higherLower", "a question carries its type");
check(q.metric === "population", "...its metric");
check(q.a && q.b, "...both countries");
check(q.correct === "Big", "...and the winner as the name QuizScreen compares against");
check(
  q.options.length === 2 && q.options.includes("Big") && q.options.includes("Small"),
  "options are the two country names"
);
check(q.country.code === "aa", "the context card is about the winner");
check(q.prompt.length > 0, "the prompt is the metric's own phrasing");
check(
  buildHigherLowerQuestion([big], popMetric, firstTwo) === null,
  "a pool of one cannot make a pair"
);
check(
  buildHigherLowerQuestion([big, { ...big, code: "zz", name: "Twin" }], popMetric, firstTwo) ===
    null,
  "a pool where every pair ties gives up rather than looping forever"
);
check(hlPool.length === 3, "the mixed pool is intact for the round check below");

// A real round from the real engine.
const hlRound = buildRound("higherLower");
check(hlRound.length === ROUND_LENGTH, "a full-length round is built from real data");
check(
  hlRound.every((x) => x.type === "higherLower"),
  "every question is the right type"
);
check(
  hlRound.every((x) => x.options.includes(x.correct)),
  "the correct answer is always one of the options"
);
check(
  hlRound.every((x) => x.a.code !== x.b.code),
  "no question compares a country with itself"
);
check(
  hlRound.every((x) => compareMetric(x.a, x.b, METRIC_BY_KEY[x.metric]) !== null),
  "every built question has a defensible answer"
);
check(
  new Set(hlRound.map((x) => x.metric)).size > 1,
  "a round mixes metrics rather than asking the same thing eight times"
);
check(
  hlRound.every((x) => x.country && x.country.name === x.correct),
  "the context card always describes the winning country"
);

// Streak scoring. The chain is the mode, so the reward has to reflect that.
check(streakBonusXp(0) === 0, "no streak, no bonus");
check(streakBonusXp(HIGHER_LOWER_STREAK.bonusFrom - 1) === 0, "a short run earns nothing");
check(streakBonusXp(HIGHER_LOWER_STREAK.bonusFrom) > 0, "the threshold run earns something");
check(streakBonusXp(6) > streakBonusXp(5), "a longer chain always pays more");
check(
  streakBonusXp(8) > streakBonusXp(4) * 2,
  "the bonus is superlinear — a run of eight beats two runs of four, which is the whole point"
);
check(streakBonusXp(100) === HIGHER_LOWER_STREAK.maxBonus, "the bonus is capped");
check(streakBonusXp(undefined) === 0, "a missing streak is not a bonus");
check(streakBonusXp(3.7) === streakBonusXp(3), "a fractional streak floors rather than throwing");

// The readout is the teaching moment: without it the mode is a coin flip.
const readout = metricReadout(q);
check(readout.includes("Big") && readout.includes("Small"), "the readout names both countries");
check(/\d/.test(readout), "...and shows their actual values");
check(metricReadout({ metric: "nope" }) === null, "an unknown metric reads back nothing");
check(formatMetric(216422446, popMetric).includes("m"), "millions are abbreviated");
check(formatMetric(9, borderMetric) === "9", "a border count is printed plainly");
check(formatMetric(null, popMetric) === "—", "a missing value renders as a dash, not NaN");

// The mode must be reachable and themed like every other one.
check(MODES.higherLower != null, "the mode is registered");
check(MODES.higherLower.accent != null, "...with an accent, so Home renders its tile");
check(HIGHER_LOWER_METRICS.length >= 3, "population, area and borders are all offered");

// ---------------------------------------------------------------------------
// Country photos — the pure half of the Wikidata/Commons → Storage → page
// pipeline (src/game/mediaPolicy.js, docs/adr/0002-country-photos.md).
//
// This module is imported by BOTH ends: the Node ingest script that writes
// content.country_media rows, and the app that renders them. The network and
// Storage IO around it is faked here — a real Commons imageinfo response, run
// through the same functions the script uses — so the row shape and the credit
// line are asserted without touching either service.
// ---------------------------------------------------------------------------
console.log("\nCountry photos — sourcing, licensing, display");

// A Wikidata P18 claim is a Special:FilePath URL, not a file title.
check(
  commonsFileTitle("http://commons.wikimedia.org/wiki/Special:FilePath/Rio%20de%20Janeiro.jpg") ===
    "File:Rio de Janeiro.jpg",
  "a P18 FilePath URL becomes a Commons file title"
);
check(
  commonsFileTitle("http://commons.wikimedia.org/wiki/Special:FilePath/Mount_Fuji.jpg") ===
    "File:Mount Fuji.jpg",
  "...with underscores normalised to spaces"
);
check(
  commonsFileTitle("File:Already a title.jpg") === "File:Already a title.jpg",
  "an existing title passes through"
);
check(commonsFileTitle(null) === null, "a missing claim is skipped, not turned into a bad fetch");
check(commonsFileTitle("https://example.com/photo.jpg") === null, "a non-Commons URL is skipped");
check(
  commonsSourceUrl("File:Rio de Janeiro.jpg") ===
    "https://commons.wikimedia.org/wiki/File%3ARio_de_Janeiro.jpg",
  "the source URL points at the file description page a reviewer can check"
);

// extmetadata.Artist is HTML — often a link, sometimes a whole vCard.
check(
  stripCommonsHtml(
    '<a href="//commons.wikimedia.org/wiki/User:Foo" title="User:Foo">Jane&nbsp;Doe</a>'
  ) === "Jane Doe",
  "an HTML author credit is reduced to plain text"
);
check(stripCommonsHtml("  spaced   out  ") === "spaced out", "whitespace is collapsed");
check(stripCommonsHtml("<span></span>") === null, "markup with no text reads as no author");
check(stripCommonsHtml(undefined) === null, "a missing field reads as no author");

const extmeta = {
  Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:AB">A. Botanist</a>' },
  LicenseShortName: { value: "CC BY-SA 4.0" },
  LicenseUrl: { value: "https://creativecommons.org/licenses/by-sa/4.0" },
};
const attribution = attributionFromExtMetadata(extmeta);
check(attribution.author === "A. Botanist", "the author comes out of extmetadata");
check(attribution.license === "CC BY-SA 4.0", "...and the human-readable licence name");
check(attribution.licenseUrl.includes("creativecommons.org"), "...and the licence URL");
check(
  attributionFromExtMetadata({ License: { value: "cc-by-4.0" } }).license === "CC BY 4.0",
  "the machine slug is the fallback, upper-cased — a caption reading 'cc-by-4.0' looks like a bug"
);
check(
  attributionFromExtMetadata(null).author === null,
  "a missing extmetadata blob yields nulls, not a throw"
);

// Storage keys are derived, not random: that is what makes a re-run overwrite
// one object instead of accumulating a new one per run.
check(
  storageObjectPath("br", "https://upload.wikimedia.org/x/1600px-Rio.jpg") === "hero/br.jpg",
  "the object key is stable per country"
);
check(
  storageObjectPath("is", "https://upload.wikimedia.org/x/1600px-Foo.PNG") === "hero/is.png",
  "the extension follows the source, not an assumption"
);
check(
  extensionFor("https://x/y.svg") === "jpg",
  "an unsupported extension falls back rather than storing something we can't serve"
);
check(
  contentTypeFor("https://x/y.png") === "image/png",
  "...and the Content-Type follows the extension"
);
check(storageObjectPath("BR", "x.jpg") === null, "a non-ISO code yields no path");
check(
  storagePublicUrl("https://abc.supabase.co/", "country-media", "hero/br.jpg") ===
    "https://abc.supabase.co/storage/v1/object/public/country-media/hero/br.jpg",
  "the public object URL is built once, here"
);

// The row the ingest script writes. Faked Commons response in, row out.
const fakeImageInfo = {
  thumburl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Rio.jpg/1600px-Rio.jpg",
  thumbwidth: 1600,
  thumbheight: 1067,
  extmetadata: extmeta,
};
const fakeTitle = commonsFileTitle("http://commons.wikimedia.org/wiki/Special:FilePath/Rio.jpg");
const fakeAttr = attributionFromExtMetadata(fakeImageInfo.extmetadata);
const draftRow = mediaRowFromCommons({
  code: "br",
  url: storagePublicUrl(
    "https://abc.supabase.co",
    "country-media",
    storageObjectPath("br", fakeImageInfo.thumburl)
  ),
  storagePath: storageObjectPath("br", fakeImageInfo.thumburl),
  sourceUrl: commonsSourceUrl(fakeTitle),
  author: fakeAttr.author,
  license: fakeAttr.license,
  licenseUrl: fakeAttr.licenseUrl,
  width: fakeImageInfo.thumbwidth,
  height: fakeImageInfo.thumbheight,
});
check(draftRow.status === "pending", "an ingested row is ALWAYS a draft — this is the review gate");
check(draftRow.kind === HERO_KIND, "...of kind 'hero'");
check(
  draftRow.url.includes("/storage/v1/object/public/"),
  "...pointing at our Storage, never at Wikimedia"
);
check(
  draftRow.source_url.includes("commons.wikimedia.org"),
  "...while still recording where it came from"
);
check(draftRow.width === 1600 && draftRow.height === 1067, "...with its real dimensions");
check(
  mediaRowFromCommons({ code: "br", url: "u", width: "0" }).width === null,
  "a zero dimension stores as null, not 0"
);

// The licensing gate. CC BY / BY-SA both require attribution, so an image we
// cannot credit is a licensing failure and must never be publishable.
check(isPublishable(draftRow), "a fully credited image can be approved");
check(!isPublishable({ ...draftRow, author: null }), "an uncreditable image can never be approved");
check(!isPublishable({ ...draftRow, license: "  " }), "...nor one with no named licence");
check(!isPublishable({ ...draftRow, url: null }), "...nor one with no image");
check(!isPublishable(null), "...and a missing row is not publishable");

// One wording, one place — the same discipline as theme.js's onFill().
check(
  formatPhotoCredit(draftRow) === "Photo: A. Botanist / Wikimedia (CC BY-SA 4.0)",
  "the credit line names the author and the licence"
);
check(
  formatPhotoCredit({ license: "Public domain" }) === "Photo: Wikimedia (Public domain)",
  "an anonymous public-domain image still credits its source"
);
check(formatPhotoCredit({}) === null, "nothing creditable renders no caption");

// Row → page. RLS already hides pending rows from the app, but the same
// function runs against a service-role read in the review script, where
// everything is visible — so status is checked here too.
const approvedRow = {
  ...draftRow,
  kind: "hero",
  status: "approved",
  license_url: draftRow.license_url,
  source_url: draftRow.source_url,
};
const hero = heroFromMediaRows([approvedRow]);
check(hero?.url === draftRow.url, "an approved hero row becomes the page's hero");
check(
  hero.credit === "Photo: A. Botanist / Wikimedia (CC BY-SA 4.0)",
  "...carrying its pre-composed credit"
);
check(hero.licenseUrl === extmeta.LicenseUrl.value, "...and its licence link");
check(heroFromMediaRows([draftRow]) === null, "a PENDING row never becomes a hero");
check(
  heroFromMediaRows([{ ...approvedRow, kind: "landmark" }]) === null,
  "a landmark is not a hero"
);
check(heroFromMediaRows([]) === null, "no media reads as no hero");
check(heroFromMediaRows(undefined) === null, "...and so does a missing embed");

// The country page renders the hero through pageFromCountryRow, so the embed
// has to survive that mapping.
const rowWithMedia = {
  code: "br",
  name: "Brazil",
  has_outline: true,
  country_media: [approvedRow],
};
check(
  pageFromCountryRow(rowWithMedia).hero?.url === draftRow.url,
  "a fetched country row carries its hero photo onto the page"
);
check(
  pageFromCountryRow({ code: "br", name: "Brazil" }).hero === null,
  "a country with no media has no hero — and the page must render anyway"
);
check(
  countryRowFromPage(pageFromCountryRow(rowWithMedia)).hero === undefined,
  "hero is read-only: seeding a country never writes back into country_media"
);

// Storage transforms are an optimisation with a fallback, never a dependency —
// image transformation is a Pro-plan feature.
const variant = imageVariantUrl(draftRow.url, { width: 960 });
check(
  variant.includes("/storage/v1/render/image/public/"),
  "a variant URL uses the render endpoint"
);
check(
  variant.includes("width=960") && variant.includes("resize=cover"),
  "...at the requested width, cropped the way the layout crops"
);
check(
  imageVariantUrl("https://example.com/x.jpg", { width: 960 }) === "https://example.com/x.jpg",
  "a non-Storage URL is returned untouched rather than rewritten into a 404"
);
check(imageVariantUrl(draftRow.url, {}) === draftRow.url, "no width means no transform");
check(imageVariantUrl(null) === null, "a missing URL doesn't throw");

// Widths snap to a ladder: a continuous width would mint a new CDN cache entry
// per viewport, which is slower for everyone and free for no one.
check(
  IMAGE_WIDTH_LADDER.every((w, i, a) => i === 0 || w > a[i - 1]),
  "the width ladder ascends"
);
check(heroImageWidth(320, 2) === 640, "a 320pt box at 2x asks for 640px");
check(
  heroImageWidth(680, 2) === IMAGE_WIDTH_LADDER[IMAGE_WIDTH_LADDER.length - 1],
  "an oversized request is capped at the stored width"
);
check(
  heroImageWidth(0) === IMAGE_WIDTH_LADDER[0],
  "an unmeasured box asks for the smallest rung, not NaN"
);

// ---------------------------------------------------------------------------
// Globe hover tooltip placement (src/game/mapLabels.js). The globe draws into a
// fixed square viewBox, so a label's box and position are pure arithmetic — and
// the two ways this looks like a bug (a chip half off the canvas, or a chip
// covering the country it names) are exactly what the clamp and the gap exist
// to prevent.
// ---------------------------------------------------------------------------
console.log("\nGlobe labels");

const VIEW = 400;
check(
  monoTextWidth("Chad", 10) === 4 * 10 * MONO_ADVANCE_RATIO,
  "monospaced width is computable, not measurable"
);
check(monoTextWidth("", 10) === 0, "empty text has no width");
check(monoTextWidth("Chad", 0) === 0, "a zero font size has no width");
check(monoTextWidth(null, 10) === 0, "a missing name doesn't throw");

const box = tooltipBox("Chad", 10, 4, 2);
check(
  box.width === monoTextWidth("Chad", 10) + 8,
  "the chip adds horizontal padding on both sides"
);
check(box.height === 14, "...and vertical padding above and below");

// Middle of the canvas: straightforward, above the point, horizontally centred.
const mid = placeTooltip([200, 200], box, VIEW, 6);
check(mid.y + box.height <= 200 - 6 + 0.001, "the chip sits ABOVE the point it names, never on it");
check(Math.abs(mid.textX - 200) < 0.001, "...centred on it horizontally");
check(
  mid.textY > mid.y && mid.textY < mid.y + box.height,
  "the text baseline sits inside its own chip"
);

// The limb is most of the globe — a sphere foreshortens hard toward its edge —
// so off-canvas clamping is the common case, not the corner case.
const left = placeTooltip([2, 200], box, VIEW, 6);
check(left.x >= 0, "a chip near the left limb is clamped onto the canvas");
const right = placeTooltip([398, 200], box, VIEW, 6);
check(right.x + right.width <= VIEW + 0.001, "...and so is one near the right limb");

// No room above: flip below rather than sliding down over the country.
const top = placeTooltip([200, 3], box, VIEW, 6);
check(top.y >= 3 + 6 - 0.001, "with no room above, the chip flips BELOW the point");
check(top.y + top.height <= VIEW + 0.001, "...still inside the canvas");

check(placeTooltip(null, box, VIEW) === null, "no center means no tooltip");
check(placeTooltip([NaN, 10], box, VIEW) === null, "a country projected to NaN names nothing");

// ---------------------------------------------------------------------------
// Realistic terrain (src/game/terrainTint.js + src/data/countryTerrain.js).
//
// The first version of this shaded land by the latitude of a country's centre,
// which painted Egypt and Greece identically and had no idea most of Australia
// is sand. This classifies each country from the CIA World Factbook climate and
// landform prose the repo already carries for all 194 — the same reviewed text
// a player can read on the country page.
//
// The Factbook is DESCRIPTIVE, not classificatory: it says "hot, dry summers
// give way to moderate winters", almost never "boreal". So the text is asked
// about moisture, relief and the far north, and latitude supplies the thermal
// axis — which is also how a real biome map is built.
// ---------------------------------------------------------------------------
console.log("\nTerrain");

check(
  TERRAIN_CLASSES.every((c) => typeof map.terrain[c] === "string"),
  "every terrain class has a colour"
);
check(
  new Set(Object.values(map.terrain)).size === TERRAIN_CLASSES.length,
  "and no two classes share one"
);

// The latitude fallback still exists — as a floor for a country with no prose,
// not as the answer.
check(bandFromLatitude(0) === "tropicalDry", "the equator falls back to dry tropics");
check(bandFromLatitude(75) === "tundra", "past the Arctic Circle, tundra");
check(bandFromLatitude(-45) === "temperate", "bands are symmetric about the equator");
check(
  bandFromLatitude(undefined) === "temperate",
  "an unknown latitude falls back rather than throwing"
);
// Number(null) is 0, not NaN. Without an explicit guard a plain coercion turns
// "this country has no centroid" into "this country is on the equator", and
// every polygon-less microstate comes out equatorial.
check(bandFromLatitude(null) === "temperate", "a NULL latitude is absent, not zero");
check(classifyTerrain({ latitude: null }).terrain === "temperate", "...and the classifier agrees");

// The three text traps, each found against real Factbook prose and each one a
// place a naive keyword match gets it exactly backwards.
check(
  classifyTerrain({ climate: "Temperate rather than arctic, despite the latitude.", latitude: 65 })
    .terrain !== "tundra",
  "'temperate rather than arctic' is not an arctic claim — negations are stripped"
);
check(
  classifyTerrain({
    climate: "Cool winters and mild summers, except along the Mediterranean coast.",
    latitude: 46,
  }).terrain !== "mediterranean",
  "'the Mediterranean coast' is a location, not a climate"
);
check(
  classifyTerrain({ climate: "Italy's climate is predominantly Mediterranean.", latitude: 42 })
    .terrain === "mediterranean",
  "...while a climate that IS Mediterranean is one"
);
check(
  classifyTerrain({ climate: "The south is temperate, the north subarctic.", latitude: 62 })
    .terrain === "boreal",
  "'subarctic' is taiga, and must never satisfy the arctic pattern"
);

// The same words mean different ground at different latitudes — which is the
// whole reason this is a hybrid rather than a keyword lookup.
check(
  classifyTerrain({ climate: "Conditions range from arid to semiarid.", latitude: 48 }).terrain ===
    "drySteppe",
  "high-latitude aridity is cold steppe"
);
check(
  classifyTerrain({ climate: "Conditions range from arid to semiarid.", latitude: -25 }).terrain ===
    "desert",
  "...and low-latitude aridity is hot desert"
);
check(
  classifyTerrain({
    climate: "Tropical on the coast, arid in the interior, with rainy seasons.",
    latitude: 1,
  }).terrain === "tropicalDry",
  "dryness WITH a wet season is savanna and Sahel, not Sahara"
);
check(
  classifyTerrain({
    climate: "Temperate but shifts with altitude.",
    geography: "Mostly mountainous, the Alps rising in the south.",
    latitude: 47,
  }).terrain === "highland",
  "a country whose climate is organised by altitude is a mountain country"
);
check(
  classifyTerrain({ geography: "Mountains rise in the west.", climate: "Temperate.", latitude: 60 })
    .terrain !== "highland",
  "...while merely having mountains is not enough — nearly every country does"
);
check(classifyTerrain({}).terrain === "temperate", "no text and no latitude still yields a class");

// Against the real dataset.
check(Object.keys(COUNTRY_TERRAIN).length >= 190, "every country gets a terrain class");
check(
  Object.values(COUNTRY_TERRAIN).every((t) => TERRAIN_CLASSES.includes(t.terrain)),
  "...and every one of them is a class the palette knows"
);
// Spot checks a geography teacher would recognise. These are the point of the
// whole exercise: if the classifier regresses, it regresses here first.
for (const [code, want] of Object.entries({
  eg: "desert",
  sa: "desert",
  au: "desert",
  mn: "desert",
  kz: "drySteppe",
  ru: "tundra",
  ca: "tundra",
  fi: "boreal",
  se: "boreal",
  gb: "temperate",
  de: "temperate",
  fr: "temperate",
  gr: "mediterranean",
  it: "mediterranean",
  cd: "tropicalWet",
  id: "tropicalWet",
  my: "tropicalWet",
  ng: "tropicalDry",
  ch: "highland",
  np: "highland",
  bt: "highland",
})) {
  check(terrainClass(code) === want, `${code} reads as ${want}`);
}
// Most classes should actually appear — a classifier that collapses everything
// into two colours is the failure mode that looks fine in a unit test.
const terrainSpread = new Set(Object.values(COUNTRY_TERRAIN).map((t) => t.terrain));
check(
  terrainSpread.size >= 8,
  `the world uses ${terrainSpread.size} of ${TERRAIN_CLASSES.length} terrain classes`
);
// And most of it should come from real text, not the latitude floor.
const fromText = Object.values(COUNTRY_TERRAIN).filter((t) => t.source.startsWith("text")).length;
check(
  fromText > Object.keys(COUNTRY_TERRAIN).length / 2,
  `${fromText} countries are classified from their own description`
);

// The basemap toggle.
check(BASEMAPS.includes(DEFAULT_BASEMAP), "the default basemap is one of the basemaps");
check(
  nextBasemap("terrain") === "simple" && nextBasemap("simple") === "terrain",
  "the toggle round-trips"
);
check(
  nextBasemap("nonsense") === BASEMAPS[0],
  "an unknown basemap toggles to a real one rather than sticking"
);
check(
  normalizeSettings({ basemap: "nope" }).basemap === DEFAULT_BASEMAP,
  "a corrupt stored basemap falls back"
);
check(normalizeSettings({ basemap: "simple" }).basemap === "simple", "...and a valid one is kept");
check(DEFAULT_SETTINGS.basemap === DEFAULT_BASEMAP, "the default settings carry a basemap");

// ---------------------------------------------------------------------------
// Country-page topics (src/data/countryTopics.js + theme.topicAccents). The
// allowlist predates the icons and is the load-bearing part: `facts` is a jsonb
// blob, so rendering whatever keys are present would surface `_sources` and
// every future field the moment it landed.
// ---------------------------------------------------------------------------
console.log("\nCountry-page topics");

check(new Set(COUNTRY_TOPIC_KEYS).size === COUNTRY_TOPICS.length, "topic keys are unique");
check(
  COUNTRY_TOPICS.every((t) => t.label && t.glyph),
  "every topic has a label and a glyph"
);
check(COUNTRY_TOPIC_KEYS[0] === "physical_geography", "reading order starts with the land itself");
check(topicFor("climate").label === "Climate", "a topic is findable by key");
check(
  topicFor("_sources") === null,
  "metadata is not a topic — this is the allowlist doing its job"
);

// Colour-coding: catalog here, palette in theme.js, same split as MODES and
// modeAccents. A topic with no accent would render an invisible glyph.
for (const t of COUNTRY_TOPICS) {
  check(typeof topicAccents[t.key] === "string", `${t.key} has an accent`);
  // The accent colours an 11px mono label — small text, so AA body, not large.
  const ratio = contrastRatio(topicAccents[t.key], colors.surfaceRaised);
  check(ratio >= CONTRAST.body, `${t.key}'s accent is readable on a card (${ratio.toFixed(2)}:1)`);
}
check(
  !Object.values(topicAccents).includes(colors.sand),
  "sand is never one of them — at 2.30:1 it is never text on light"
);

// topicsPresent is what the page actually renders from.
const someFacts = { climate: "Warm.", _sources: ["x"], economy: "  ", physical_geography: "Flat." };
const present = topicsPresent(someFacts);
check(present.length === 2, "only topics with real content are shown");
check(present[0].key === "physical_geography", "...still in reading order, not object order");
check(!present.some((t) => t.key === "economy"), "a whitespace-only fact is not content");
check(topicsPresent(null).length === 0, "a country with no facts shows no topic rows");
check(topicsPresent("nope").length === 0, "...and neither does a malformed blob");

// ---------------------------------------------------------------------------
// "Play with Brazil" — a round about ONE country (src/game/countryRound.js).
// These buttons used to start an ordinary round of a single mode, in which the
// country on the button was not guaranteed to appear at all.
// ---------------------------------------------------------------------------
console.log("\nCountry rounds");

check(compactNumber(216422446) === "216 million", "big numbers are spelled out, not abbreviated");
check(compactNumber(8515767) === "8.5 million", "...with one decimal below ten");
check(compactNumber(0) === "0", "zero is a number, not a null");
check(compactNumber(-5) === null, "a negative population is not a question");
check(compactNumber("nope") === null, "...and neither is a non-number");
check(formatArea(8515767) === "8.5 million km²", "area carries its unit");

// Multiplicative, not additive: the question is "what order of magnitude is
// this country?" — ±10% distractors would make it a reading test.
const popWrong = magnitudeDistractors(216422446, compactNumber, 3);
check(popWrong.length === 3, "a numeric question gets a full set of distractors");
check(!popWrong.includes(compactNumber(216422446)), "none of them IS the answer");
check(new Set(popWrong).size === 3, "and none of them duplicates another");
// Rounding is exactly how two options collide, so it is pinned rather than hoped for.
check(
  magnitudeDistractors(1000, () => "same", 3).length === 0,
  "distractors that all format identically are dropped rather than shown twice"
);

// Border counts are small integers a player can actually hold in their head,
// so this is the one place additive distractors are the right shape.
const borders = borderCountDistractors(9, 3);
check(
  borders.length === 3 && !borders.includes(9),
  "border-count distractors are near, and never the answer"
);
check(
  borderCountDistractors(0, 3).every((n) => n >= 0),
  "a landlocked-island country never offers a negative count"
);

// The fact builder, driven from fixtures rather than the live dataset.
const fixtureCountries = [
  { code: "br", name: "Brazil", region: "Americas", capital: "Brasília" },
  { code: "ar", name: "Argentina", region: "Americas", capital: "Buenos Aires" },
  { code: "pe", name: "Peru", region: "Americas", capital: "Lima" },
  { code: "cl", name: "Chile", region: "Americas", capital: "Santiago" },
  { code: "uy", name: "Uruguay", region: "Americas", capital: "Montevideo" },
  { code: "no", name: "Norway", region: "Europe", capital: "Oslo" },
  { code: "jp", name: "Japan", region: "Asia", capital: "Tokyo" },
  { code: "ng", name: "Nigeria", region: "Africa", capital: "Abuja" },
  { code: "nz", name: "New Zealand", region: "Oceania", capital: "Wellington" },
];
const fixtureNames = Object.fromEntries(fixtureCountries.map((c) => [c.code, c.name]));
const firstN = (arr, n) => arr.slice(0, n);
const identity = (arr) => arr;
const factQs = buildCountryFactQuestions(fixtureCountries[0], {
  countries: fixtureCountries,
  page: { neighbors: ["ar", "pe"], population: 216422446, areaKm2: 8515767 },
  sample: firstN,
  shuffle: identity,
  optionCount: 4,
  nameFor: (c) => fixtureNames[c],
});
check(factQs.length === 5, "a well-stocked country yields every fact question");
check(
  factQs.every((q) => q.country.code === "br"),
  "every question is about THIS country"
);
check(
  factQs.every((q) => q.options.includes(q.correct)),
  "the answer is always among the options"
);
check(
  factQs.every((q) => new Set(q.options).size === 4),
  "no question offers the same option twice"
);
check(
  factQs.every((q) => q.prompt.includes("Brazil")),
  "every prompt names the country — that is the whole point"
);
const borderQ = factQs.find((q) => q.type === "borderCount");
check(borderQ.correct === "2", "the border count comes from the same neighbours the page lists");
const neighborQ = factQs.find((q) => q.type === "neighbor");
check(
  ["Argentina", "Peru"].includes(neighborQ.correct),
  "the neighbour question's answer really is a neighbour"
);
check(
  !neighborQ.options.some((o) => o !== neighborQ.correct && ["Argentina", "Peru"].includes(o)),
  "...and no distractor is secretly also a neighbour, which would make two options right"
);

// A country we know almost nothing about yields a shorter round, never a
// broken question: two options, or "undefined" as an answer, is far worse.
const sparseCountryQs = buildCountryFactQuestions(fixtureCountries[5], {
  countries: fixtureCountries,
  page: {},
  sample: firstN,
  shuffle: identity,
  optionCount: 4,
  nameFor: (c) => fixtureNames[c],
});
check(sparseCountryQs.length === 1, "a country with no content still gets the region question");
check(
  sparseCountryQs.every((q) => q.options.includes(q.correct)),
  "...and it is still well-formed"
);

// End to end against the real dataset.
const brRound = buildCountryRound("br");
check(
  brRound.length > 0 && brRound.length <= ROUND_LENGTH,
  "a real country round is non-empty and capped"
);
check(
  brRound.every((q) => q.country.code === "br"),
  "every question in it is about Brazil"
);
check(
  new Set(brRound.map((q) => q.type)).size === brRound.length,
  "no question type repeats within a round"
);
// Asked of an UNCAPPED round. Brazil yields ten candidate questions and the
// round keeps eight, so a capped round drops two at random — roughly one run
// in fifty dropped both media modes and failed a test that was making a claim
// about the builder, not about the shuffle.
const brFull = buildCountryRound("br", 20);
check(
  brFull.some((q) => q.type === "locator") && brFull.some((q) => q.type === "flag"),
  "it mixes in the media modes, not just facts"
);
// The locator is the one question whose `correct` is an ISO code rather than
// one of its own options — it is answered on the globe, not from the list. A
// mixed round therefore has to branch on the QUESTION's type, never the round's
// mode, or every locator answer inside a country round is marked wrong.
for (const q of brRound) {
  if (q.type === "locator") {
    check(
      Array.isArray(q.choices) && q.choices.length > 1,
      "a locator question carries its map choices"
    );
    check(
      q.choices.some((c) => c.code === q.correct),
      "...and its answer is one of them"
    );
  } else {
    check(q.options.includes(q.correct), `a ${q.type} question is answerable from its own options`);
  }
}
check(buildCountryRound("zz").length === 0, "an unknown country is an empty round, not a crash");
check(MODES.country != null && MODES.country.accent != null, "the mode is registered and themed");

// The subject has to survive a URL, or a shared link to a country round is a
// link to a generic one.
check(
  routeToPath({
    name: "quiz",
    mode: "country",
    countryCode: "br",
    difficulty: "all",
    timed: false,
  }) === "/play/country/br",
  "a country round is linkable"
);
check(pathToRoute("/play/country/br").countryCode === "br", "...and comes back with its subject");
check(pathToRoute("/play/flag").countryCode === null, "a generic round carries no subject");

// ---------------------------------------------------------------------------
// The raster basemap (src/game/globeRaster.js). Countries are projected
// FORWARD — world point to screen. A photograph has to go the other way: for
// every pixel in the disc, which point of the Earth is there? That inverse is
// what this tests, against a four-texel synthetic texture rather than against a
// photograph, so a failure names the bug instead of looking slightly wrong.
// ---------------------------------------------------------------------------
console.log("\nGlobe raster basemap");

// viewToWorld must be the exact inverse of globeProjection.rotate(). If it
// drifts, the map slides off the countries and every border is subtly wrong —
// the kind of bug that looks like bad data rather than bad math.
for (const spin of [
  { lng: 0, lat: 0 },
  { lng: 137, lat: -22 },
  { lng: -64, lat: 71 },
]) {
  const o = orientation(spin.lng, spin.lat);
  for (const [lng, lat] of [
    [0, 0],
    [45, 30],
    [-120, -60],
    [179, 12],
  ]) {
    const world = lngLatToVec(lng, lat);
    const view = rotate(world, o);
    const back = viewToWorld(view[0], view[1], view[2], o);
    const err = Math.max(...[0, 1, 2].map((i) => Math.abs(back[i] - world[i])));
    check(
      err < 1e-9,
      `viewToWorld inverts rotate at spin ${spin.lng}/${spin.lat}, point ${lng}/${lat}`
    );
  }
}

const [lonBack, latBack] = vecToLonLat(lngLatToVec(-73.5, 45.5));
check(
  Math.abs(lonBack + 73.5) < 1e-9 && Math.abs(latBack - 45.5) < 1e-9,
  "a vector round-trips to its own lon/lat"
);
// asin(1.0000001) is NaN, and the sub-viewer point is the one pixel a reader is
// most likely looking at.
check(Number.isFinite(vecToLonLat([0, 0, 1.0000001])[1]), "a float-error pole does not become NaN");

// Longitude wraps, latitude clamps: the antimeridian is a seam in the image but
// not on the Earth, and clamping there smears one column across the Pacific.
check(
  texelIndex(-180, 0, 8, 4) === texelIndex(180, 0, 8, 4),
  "the antimeridian samples the same texel from both sides"
);
check(texelIndex(0, 90, 4, 2) < texelIndex(0, -90, 4, 2), "north is the top row of the texture");
check(texelIndex(-179.9, 0, 8, 4) >= 0, "a longitude just west of the seam is in range");
check(texelIndex(0, 0, 8, 4) % 4 === 0, "an index always lands on a pixel boundary");

// Bilinear sampling — the reason a 4096-wide source is worth its bytes. With
// nearest-neighbour, zooming in just shows the texels as bigger rectangles.
const [uMid] = texelCoords(0, 0, 8, 4);
check(uMid === 4, "longitude 0 is the middle column");
check(
  texelCoords(-180, 0, 8, 4)[0] === texelCoords(180, 0, 8, 4)[0],
  "the seam is one place, not two"
);
check(texelCoords(0, 91, 8, 4)[1] === 0, "a latitude past the pole clamps to the top row");
{
  // Two texels, black and white. A point exactly between them must read grey —
  // that is the whole of bilinear, and it is what nearest-neighbour cannot do.
  const ramp = new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]);
  const out = [0, 0, 0];
  sampleSmooth(ramp, -90, 0, 2, 1, out);
  check(out[0] === 0, "sampling directly on a texel returns that texel");
  sampleSmooth(ramp, 0, 0, 2, 1, out);
  check(
    out[0] > 100 && out[0] < 155,
    `halfway between two texels blends them (${out[0].toFixed(0)})`
  );
  // The seam again: the sampler must wrap to the first column, not clamp to
  // the last, or the Pacific gets a bright stripe down it.
  sampleSmooth(ramp, 179.9, 0, 2, 1, out);
  check(
    Number.isFinite(out[0]),
    "sampling at the antimeridian wraps rather than reading past the end"
  );
}

// Render against a texture whose four quadrants are distinguishable, so what
// lands where is checkable rather than plausible.
const TW = 4;
const TH = 2;
const tex = new Uint8Array(TW * TH * 4);
for (let y = 0; y < TH; y++) {
  for (let x = 0; x < TW; x++) {
    const i = (y * TW + x) * 4;
    tex[i] = x * 60;
    tex[i + 1] = y * 200;
    tex[i + 2] = 7;
    tex[i + 3] = 255;
  }
}
const SIZE = 32;
// The frame is deliberately not square in production — the SVG above it fills
// the whole container — so the renderer takes an explicit centre and radius.
// A square frame here just keeps the arithmetic in the checks readable.
const RADIUS = SIZE * 0.475;
const renderAt = (dest, spin, zoom = 1, w = SIZE, h = SIZE, smooth = false) =>
  renderGlobeRaster({
    dest,
    width: w,
    height: h,
    src: tex,
    srcWidth: TW,
    srcHeight: TH,
    spin,
    radius: RADIUS * zoom,
    smooth,
  });

// The render loop INLINES viewToWorld → vecToLonLat → texelIndex/sampleSmooth
// for speed (that is what pays for bilinear while moving). Inlined code drifts,
// and drift here is imagery sliding off the borders — so every pixel of a
// rendered frame is re-derived through the reference helpers and must match.
{
  const big = new Uint8Array(64 * 32 * 4);
  for (let i = 0; i < big.length; i++) big[i] = (i * 2654435761) >>> 24;
  const W = 41;
  const H = 29;
  const cx = 19.3;
  const cy = 15.1;
  const r = 13.7;
  for (const smooth of [false, true]) {
    for (const spin of [
      { lng: 0, lat: 0 },
      { lng: 137, lat: -42 },
      { lng: -179.5, lat: 71 },
    ]) {
      const out = new Uint8Array(W * H * 4);
      renderGlobeRaster({
        dest: out,
        width: W,
        height: H,
        src: big,
        srcWidth: 64,
        srcHeight: 32,
        spin,
        centerX: cx,
        centerY: cy,
        radius: r,
        smooth,
      });
      const o = orientation(spin.lng, spin.lat);
      let mismatches = 0;
      const rgb = [0, 0, 0];
      for (let py = 0; py < H; py++) {
        for (let px = 0; px < W; px++) {
          const vx = (px + 0.5 - cx) / r;
          const vy = (cy - py + 0.5) / r;
          const vz2 = 1 - vx * vx - vy * vy;
          const di = (py * W + px) * 4;
          if (vz2 < 0 && Math.abs(vz2) > 1e-9) {
            if (out[di + 3] !== 0) mismatches++;
            continue;
          }
          const [lon, lat] = vecToLonLat(viewToWorld(vx, vy, vz2 > 0 ? Math.sqrt(vz2) : 0, o));
          let ref;
          if (smooth) {
            sampleSmooth(big, lon, lat, 64, 32, rgb);
            ref = rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))));
          } else {
            const si = texelIndex(lon, lat, 64, 32);
            ref = [big[si], big[si + 1], big[si + 2]];
          }
          // Uint8Array truncates and Uint8ClampedArray rounds; allow 1.
          for (let c = 0; c < 3; c++) if (Math.abs(out[di + c] - ref[c]) > 1) mismatches++;
          if (out[di + 3] !== 255) mismatches++;
        }
      }
      check(
        mismatches === 0,
        `the inlined render loop matches the reference helpers (${smooth ? "bilinear" : "nearest"}, spin ${spin.lng}/${spin.lat})`
      );
    }
  }
}

// Mip chain: each level is a 2x2 box average of the one above, down to the
// floor; the level picker never goes coarser than a texel per screen pixel.
{
  const W = 16;
  const H = 8;
  const base = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < base.length; i++) base[i] = (i * 37) % 256;
  const chain = buildMipChain(base, W, H, 4);
  check(
    chain.map((l) => l.width).join() === "16,8,4" && chain[0].data === base,
    "the chain halves down to the floor, and level 0 is the source itself"
  );
  const avg = (x, y, c) =>
    Math.round(
      (base[(y * W + x) * 4 + c] +
        base[(y * W + x + 1) * 4 + c] +
        base[((y + 1) * W + x) * 4 + c] +
        base[((y + 1) * W + x + 1) * 4 + c]) /
        4
    );
  check(
    [0, 1, 2].every((c) => Math.abs(chain[1].data[(1 * 8 + 3) * 4 + c] - avg(6, 2, c)) <= 1),
    "a coarse texel is the average of the four fine texels it replaces"
  );
  const levels = [{ width: 4096 }, { width: 2048 }, { width: 1024 }, { width: 512 }];
  check(
    mipLevelFor(levels, 150) === 2,
    "a 150px-radius globe (942px equator) samples the 1024 level"
  );
  check(
    mipLevelFor(levels, 400) === 0,
    "a 400px-radius globe (2513px equator) keeps the full source"
  );
  check(
    levels[mipLevelFor(levels, 300)].width >= 2 * Math.PI * 300,
    "the chosen level never has fewer texels than the equator has pixels"
  );
  check(mipLevelFor(levels, 10) === 3, "a tiny globe takes the coarsest level");

  // Registration survives a level change: a smooth east-west ramp sampled at
  // level 1 lands on the same longitude as at level 0, within half a coarse
  // texel's value step — the imagery does not slide off the borders.
  const RW = 64;
  const RH = 32;
  const ramp = new Uint8ClampedArray(RW * RH * 4);
  for (let y = 0; y < RH; y++)
    for (let x = 0; x < RW; x++) {
      const i = (y * RW + x) * 4;
      ramp[i] = x * 4;
      ramp[i + 1] = y * 8;
      ramp[i + 3] = 255;
    }
  const rampChain = buildMipChain(ramp, RW, RH, 16);
  const drawLevel = (L) => {
    const out = new Uint8ClampedArray(30 * 30 * 4);
    renderGlobeRaster({
      dest: out,
      width: 30,
      height: 30,
      src: L.data,
      srcWidth: L.width,
      srcHeight: L.height,
      spin: { lng: -40, lat: 10 },
      radius: 14,
      smooth: true,
    });
    return out;
  };
  const f0 = drawLevel(rampChain[0]);
  const f1 = drawLevel(rampChain[1]);
  let worst = 0;
  for (let py = 8; py < 22; py++)
    for (let px = 8; px < 22; px++) {
      const i = (py * 30 + px) * 4;
      worst = Math.max(worst, Math.abs(f0[i] - f1[i]), Math.abs(f0[i + 1] - f1[i + 1]));
    }
  check(worst <= 2, `a coarser mip level stays registered with the source (worst Δ ${worst})`);
}

// The in-motion budget adapts to measured frame time, damped and bounded.
{
  const lim = { targetMs: 8, min: 60000, max: 300000 };
  check(
    adaptMotionBudget(120000, 16, lim) === 84000,
    "a frame at twice the target cuts the budget, but by at most 30%"
  );
  check(
    adaptMotionBudget(120000, 2, lim) === 138000,
    "a fast frame grows the budget, but by at most 15%"
  );
  check(adaptMotionBudget(100000, 8, lim) === 100000, "a frame on target holds the budget");
  check(adaptMotionBudget(62000, 200, lim) === 60000, "the budget never drops below the floor");
  check(adaptMotionBudget(290000, 1, lim) === 300000, "...or rises past the cap");
  check(
    adaptMotionBudget(100000, 0, lim) === 115000,
    "a frame too fast for the timer to see counts as headroom"
  );
  let b = 300000;
  for (let i = 0; i < 40; i++) b = adaptMotionBudget(b, b / 15000, lim); // a 15k-px/ms device
  check(
    Math.abs(b - 120000) < 12000,
    `a device converges near its target-time budget (${b} px ≈ 8ms)`
  );
  check(
    GLOBE_RASTER_MOTION_MIN_PIXELS <= GLOBE_RASTER_MOTION_PIXELS &&
      GLOBE_RASTER_MOTION_PIXELS <= GLOBE_RASTER_MOTION_MAX_PIXELS &&
      GLOBE_RASTER_MOTION_MAX_PIXELS < GLOBE_RASTER_SETTLED_PIXELS,
    "motion budgets are ordered: floor ≤ start ≤ cap < settled"
  );
}

const frame = new Uint8Array(SIZE * SIZE * 4);
renderAt(frame, { lng: 0, lat: 0 });
const at = (x, y) => frame.slice((y * SIZE + x) * 4, (y * SIZE + x) * 4 + 4);
check(at(0, 0)[3] === 0, "a corner outside the disc is fully transparent");
check(at(SIZE / 2, SIZE / 2)[3] === 255, "the centre of the disc is opaque");
// At spin 0/0 the viewer faces lon 0, which is the middle of the source image.
check(at(SIZE / 2, SIZE / 2)[0] === 120, "the centre samples the texel at lon 0");
// Northern hemisphere is the top row of an equirectangular source.
check(at(SIZE / 2, SIZE / 2 - 8)[1] === 0, "above the equator samples the top row");
check(at(SIZE / 2, SIZE / 2 + 8)[1] === 200, "below it samples the bottom row");

// Spinning east must move the sampled column — the check that would catch an
// inverse rotation that is right at the identity and wrong everywhere else.
const spun = new Uint8Array(SIZE * SIZE * 4);
renderAt(spun, { lng: 90, lat: 0 });
const centreIdx = ((SIZE / 2) * SIZE + SIZE / 2) * 4;
check(spun[centreIdx] !== frame[centreIdx], "spinning the globe changes what is under the viewer");

// Zoom grows the disc; at 2x the pixel that was at the limb is now well inside
// it, which is what keeps the raster registered with the vector layer.
const zoomed = new Uint8Array(SIZE * SIZE * 4);
renderAt(zoomed, { lng: 0, lat: 0 }, 2);
// x = 0 sits just outside the disc at 1x (radius is 0.475 of the frame) and
// well inside it at 2x.
const edge = ((SIZE / 2) * SIZE + 0) * 4;
check(
  frame[edge + 3] === 0 && zoomed[edge + 3] === 255,
  "zooming in fills pixels that were off the sphere"
);

// A reused buffer must not keep last frame's pixels where this frame has none.
const reused = new Uint8Array(SIZE * SIZE * 4).fill(255);
renderAt(reused, { lng: 0, lat: 0 });
check(reused[3] === 0, "a reused buffer is cleared outside the disc, not left with stale pixels");

// A wide frame is the real case: the container is wider than it is tall, the
// sphere is centred in it, and the corners are ocean-free. A renderer that
// assumed square would smear here.
const WIDE_W = 48;
const wide = new Uint8Array(WIDE_W * SIZE * 4);
renderAt(wide, { lng: 0, lat: 0 }, 1, WIDE_W, SIZE);
const wideAt = (x, y) => wide.slice((y * WIDE_W + x) * 4, (y * WIDE_W + x) * 4 + 4);
check(wideAt(WIDE_W / 2, SIZE / 2)[3] === 255, "a non-square frame still has its sphere centred");
check(wideAt(WIDE_W / 2, SIZE / 2)[0] === 120, "...sampling the same texel a square frame did");
check(wideAt(1, SIZE / 2)[3] === 0, "...and its far corners are off the sphere");

// The smooth path has to produce the same GEOMETRY as the fast one — same disc,
// same transparent surround — and differ only in the colours it blends.
const smoothFrame = new Uint8Array(SIZE * SIZE * 4);
renderAt(smoothFrame, { lng: 0, lat: 0 }, 1, SIZE, SIZE, true);
let sameAlpha = true;
for (let i = 3; i < smoothFrame.length; i += 4) {
  if ((smoothFrame[i] === 0) !== (frame[i] === 0)) sameAlpha = false;
}
check(sameAlpha, "bilinear covers exactly the same disc as nearest-neighbour");
check(smoothFrame[((SIZE / 2) * SIZE + SIZE / 2) * 4 + 3] === 255, "...and still fills its centre");

// ---------------------------------------------------------------------------
console.log("\nBrand mark");

// The mark is drawn from geometry rather than loaded from a PNG, and TWO things
// consume that geometry: components/CompassMark.js on screen, and
// scripts/build-brand-assets.js when it rasterizes the app icon. These checks
// exist because a drift between them would be invisible — nobody ever sees the
// home-screen icon and the loading mark side by side.

check(
  MARK_DETAILS.every((d) => starPoints(d).length === 8),
  "every level of detail draws a four-point star (8 polygon points)"
);
check(
  MARK_DETAILS.every((d) =>
    starPoints(d).every(([x, y]) => x >= 0 && x <= MARK_VIEWBOX && y >= 0 && y <= MARK_VIEWBOX)
  ),
  "...and none of its points leave the viewBox"
);

// The star is what makes the mark a compass: N/S/E/W tips, four waists. If a
// point drifted off-axis the whole thing would read as a shuriken.
for (const detail of MARK_DETAILS) {
  const pts = starPoints(detail);
  const c = MARK_VIEWBOX / 2;
  const tips = [pts[0], pts[2], pts[4], pts[6]];
  check(
    tips.every(([x, y]) => x === c || y === c),
    `${detail}: the four tips sit on the cardinal axes`
  );
}

// Kit §LOGO: "Below 32px use the simplified compass (star + ring + centre dot)."
// The SIMPLIFIED one keeps the ring — dropping it makes a different mark, not a
// smaller one, and getting this backwards rendered the desktop rail's 28px
// lockup as a bare star.
check(markDetail(MARK_DETAILED_FLOOR) === "detailed", "32px and up gets the full artwork");
check(markDetail(MARK_DETAILED_FLOOR - 1) === "simple", "below 32px drops to the simplified mark");
check(hasRing("simple"), "the simplified mark KEEPS its ring — that is what 'simplified' means");
check(!hasGraticule("simple"), "...and loses only the graticule");
check(markDetail(MARK_SIMPLE_FLOOR - 1) === "micro", "below 20px is star and pivot only");
check(!hasRing("micro"), "...with no ring, which is unreadable at that size");
check(hasGraticule("detailed"), "only the full artwork carries a graticule");

// The smaller the render, the fatter the star and the bigger the pivot. A 7-unit
// waist at 16px is a third of a pixel; this is why the mark swaps rather than
// scales.
check(
  dotRadius("micro") > dotRadius("simple") && dotRadius("simple") > dotRadius("detailed"),
  "the pivot dot grows as the artwork shrinks"
);
check(starPoints("micro")[1][0] > starPoints("detailed")[1][0], "...and so does the star's waist");

// The ring has to stay inside the box once its stroke is counted, or the
// rasterizer clips a flat edge onto the circle.
check(
  MARK_DETAILS.filter(hasRing).every((d) => RING_RADIUS + ringWidth(d) / 2 <= MARK_VIEWBOX / 2),
  "the ring plus half its stroke fits inside the viewBox"
);

// The graticule is a real orthographic projection, not decorative squiggles —
// the same projection the globe uses. Every arc must therefore stay inside the
// sphere it belongs to.
const gratArcs = graticuleArcs();
check(gratArcs.length === 4, "the graticule is two meridians and two parallels");
check(
  gratArcs.every((d) =>
    /^M [\d.-]+ [\d.-]+ A [\d.-]+ [\d.-]+ 0 [01] [01] [\d.-]+ [\d.-]+$/.test(d)
  ),
  "...each a single unrotated elliptical arc, the only form the rasterizer parses"
);
check(
  gratArcs.every((d) => {
    const n = d.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const c = MARK_VIEWBOX / 2;
    // Endpoints, and the semi-axes that govern the bulge between them.
    return (
      Math.hypot(n[0] - c, n[1] - c) <= RING_RADIUS + 0.01 &&
      Math.hypot(n[7] - c, n[8] - c) <= RING_RADIUS + 0.01 &&
      n[2] <= RING_RADIUS + 0.01 &&
      n[3] <= RING_RADIUS + 0.01
    );
  }),
  "...and no arc escapes the ring it is drawn inside"
);

// The tones are held in brandMark.js rather than theme.js because the Node
// rasterizer cannot import theme.js's neighbours. That duplication is the risk;
// this is the check that makes it safe.
check(MARK_TONES.pine.star === colors.brand, "the pine mark's star is the brand pine token");
check(MARK_TONES.pine.ring === colors.accent, "...its ring is lakewater");
check(MARK_TONES.pine.dot === colors.ember, "...and its pivot is ember");
check(MARK_TONES.cream.star === colors.onFill, "the knockout mark's star is parchment");
check(MARK_TONES.cream.dot === colors.brass, "...and its pivot is brass");
check(MARK_TONES.brass.dot === colors.brandDeep, "the gilt mark pivots on nightwood");
check(APP_ICON.ground === colors.brand, "the app icon's ground is pine, per the kit");
check(APP_ICON.artworkScale === 0.74, "...with the artwork at 74% of the canvas");

// A single colour flattens the whole mark, for the places it has to disappear
// into surrounding type rather than shout in four brand colours.
const flatTone = markTone("#123456");
check(
  flatTone.star === "#123456" && flatTone.ring === "#123456" && flatTone.dot === "#123456",
  "a bare colour tints every part of the mark"
);
check(
  markTone("nonsense-tone").star === MARK_TONES.pine.star,
  "an unknown tone name is not a hole"
);

// Kit §LOGO: clear space is 0.5x the mark height, so it scales with the lockup.
check(clearSpace(32) === 16, "clear space is half the mark height");
check(MARK_MIN_SIZE === 16, "the icon floor is the kit's 16px");

// ---------------------------------------------------------------------------
console.log("\nMaterials");

// CSS angles measure clockwise from "to top"; SVG wants two points. Getting it
// wrong is SILENT — the wash still renders, just lit from the wrong corner,
// which is the one thing the kit says must never happen.
const downward = gradientVector(180);
check(
  Math.abs(downward.y1 - 0) < 1e-9 &&
    Math.abs(downward.y2 - 1) < 1e-9 &&
    Math.abs(downward.x1 - 0.5) < 1e-9,
  "180deg runs top to bottom"
);
const rightward = gradientVector(90);
check(
  Math.abs(rightward.x1 - 0) < 1e-9 && Math.abs(rightward.x2 - 1) < 1e-9,
  "90deg runs left to right"
);
const duskRamp = gradientVector(materials.dusk.ramp.angle);
check(
  duskRamp.y2 > duskRamp.y1 && duskRamp.x2 > duskRamp.x1,
  "the dusk ramp falls downward and slightly right, as 168deg should"
);

check(
  MATERIALS.every((name) => materials[name].glow || materials[name].ramp || materials[name].grain),
  "every material actually specifies something to draw"
);

// "Light enters from ONE corner. Never two, never centred." A composition lit
// from two corners has no light source, and it is the difference between a lit
// room and a smear.
for (const name of MATERIALS) {
  const glow = materials[name].glow ?? [];
  if (glow.length < 2) continue;
  const corners = new Set(glow.map((g) => `${Math.round(g.cx)},${Math.round(g.cy)}`));
  check(corners.size === 1, `${name}: every glow comes from the same corner`);
}

// The grain periods are beaten against each other so the texture never visibly
// tiles. Two equal periods would collapse into one stripe and read as corduroy.
for (const name of MATERIALS) {
  const stripes = [...(materials[name].weave ?? []), ...(materials[name].grain ?? [])];
  if (stripes.length < 2) continue;
  const periods = stripes.map((s) => s.period);
  check(new Set(periods).size === periods.length, `${name}: no two stripe periods are equal`);
  check(
    stripes.every((s) => s.thickness < s.period),
    `${name}: every stripe is thinner than its own period, so the ground shows through`
  );
}

// Texture is decoration; at these opacities it must be felt, not seen. Paper in
// particular is 3% ink — anything heavier reads as dirt behind the type.
check(
  materials.paper.weave.every((w) => w.opacity <= 0.04),
  "the paper weave stays at or under 4% ink"
);

// A material that fails to draw must fall back to the right brand colour rather
// than to a hole in the layout.
check(
  MATERIALS.filter((n) => n !== "lantern").every((n) => /^#[0-9A-Fa-f]{6}$/.test(materialBase(n))),
  "every ground material has an opaque base colour"
);
check(
  materialBase("nonsense") === "transparent",
  "an unknown material is transparent, not a crash"
);

// Kit: the two permitted inks on dark, and lichen's 16px floor OVER A MATERIAL
// (rather than 14px on flat pine) — inside the dusk wash's lit corner the
// ground reaches L~0.12, where lichen measures 3.4:1.
for (const name of ["dusk", "duskDeep", "pineGrain", "walnut"]) {
  const ink = materialInk(name);
  check(ink.primary === colors.onFill, `${name}: primary ink is parchment`);
  check(ink.quiet === colors.onFillQuiet, `...and the quiet ink is lichen`);
  check(ink.quietMinSize >= 16, `...which may not be set below 16px over a material`);
}
check(materialInk("paper").primary === colors.text, "paper carries bark ink, being a light ground");

// M2.5 step 6.4.1 (contrast audit) — the dusk wash's lit corner is brighter
// than flat pine, and that corner is exactly where a card's eyebrow tends to
// sit (the oversized CompassMark bleeds off that same corner, top-right).
// `materialInk()`'s L~0.12 comment above was itself measured from this exact
// composite; this pins it as a check instead of a comment, using the
// material's own stop + glow data so it can't drift into a hand-typed hex.
// Two real screens once used `colors.brass` as an eyebrow ink there —
// HomeScreen's "Daily challenge" kicker and AchievementsScreen's level-card
// XP readout — reasoning it was the sanctioned "eyebrow on dark" pattern.
// Composited at full glow strength, brass measures ~2.6:1: it fails even the
// 3:1 UI floor, well short of the 4.5:1 an 11px label actually needs. Brass
// stays a fill/decoration; onFill is the ink an eyebrow over that corner
// needs instead.
function compositeOverGlow(baseHex, glow) {
  const toRgb = (hex) => {
    const n = hex.replace("#", "");
    return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  };
  const base = toRgb(baseHex);
  const fg = toRgb(glow.color);
  const blended = fg.map((c, i) => c * glow.opacity + base[i] * (1 - glow.opacity));
  return "#" + blended.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
}
const duskCorner = compositeOverGlow(materials.dusk.ramp.stops[0].color, materials.dusk.glow[0]);
check(
  contrastRatio(colors.onFill, duskCorner) >= CONTRAST.body,
  "parchment ink clears body contrast even at the dusk wash's brightest corner"
);
check(
  contrastRatio(colors.brass, duskCorner) < CONTRAST.large,
  "brass fails even UI contrast at that same corner — it must never be a text ink there, only a fill or decoration"
);

console.log("\nReview policy (M2.12 step 9)");
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2026-09-16T12:00:00Z");
const agoISO = (daysAgo) => new Date(NOW - daysAgo * DAY).toISOString();
const rvRow = (daysAgo, countries) => ({ played_at: agoISO(daysAgo), countries });

// --- stats folding ---
const basicStats = countryStats(
  [
    rvRow(1, [
      { code: "lv", correct: false },
      { code: "fr", correct: true },
    ]),
    rvRow(3, [{ code: "lv", correct: true }]),
  ],
  NOW
);
check(
  basicStats.get("lv").seen === 2 && basicStats.get("lv").right === 1,
  "attempts and hits are counted per country"
);
check(basicStats.get("lv").accuracy === 0.5, "accuracy is hits over attempts");
check(
  basicStats.get("lv").daysSinceSeen === 1,
  "recency comes from the most recent row, not the first"
);
check(
  basicStats.get("lv").daysSinceMiss === 1,
  "the last MISS is tracked separately from the last sighting"
);
check(basicStats.get("fr").daysSinceMiss === null, "a country never missed has no miss date");

// Sparse rows must be tolerated, not thrown on — older rounds predate the
// countries column entirely.
check(
  countryStats([{ score: 5, total: 8 }], NOW).size === 0,
  "a row with no countries contributes nothing"
);
check(countryStats(null, NOW).size === 0, "a null result set is empty, not an error");
check(
  countryStats([{ countries: [{ correct: true }] }], NOW).size === 0,
  "an entry with no code is skipped"
);

// A missing timestamp must not date the row to 1970 — that would mark every
// country in it permanently stale.
const undated = countryStats([{ countries: [{ code: "jp", correct: true }] }], NOW);
check(
  undated.get("jp").daysSinceSeen === null,
  "a row with no played_at means 'no recency information', not 1970"
);
check(studyReason(undated.get("jp"), NOW) === null, "...so it is not wrongly marked stale");

// --- the three reasons, and their precedence ---
const recent = countryStats([rvRow(2, [{ code: "lv", correct: false }])], NOW).get("lv");
check(studyReason(recent, NOW) === "recent-miss", "a miss inside the window is a recent miss");
check(
  studyReason(countryStats([rvRow(1, [{ code: "x1", correct: false }])], NOW).get("x1"), NOW) ===
    "recent-miss",
  "one miss is enough — waiting for a third data point is the surface arriving too late"
);

const sloppy = countryStats(
  [
    rvRow(40, [{ code: "gh", correct: false }]),
    rvRow(41, [{ code: "gh", correct: false }]),
    rvRow(42, [{ code: "gh", correct: true }]),
  ],
  NOW
).get("gh");
check(
  studyReason(sloppy, NOW) === "low-accuracy",
  "poor accuracy over enough attempts is its own reason"
);

const unlucky = countryStats([rvRow(40, [{ code: "pe", correct: false }])], NOW).get("pe");
check(
  studyReason(unlucky, NOW) === "stale",
  "a single old miss is NOT low-accuracy — the attempt minimum stops one unlucky answer branding a country forever"
);

const forgotten = countryStats([rvRow(40, [{ code: "jp", correct: true }])], NOW).get("jp");
check(
  studyReason(forgotten, NOW) === "stale",
  "100% accuracy but not seen in weeks is still worth review — the case a pure accuracy metric cannot see"
);
check(
  studyReason(countryStats([rvRow(1, [{ code: "jp", correct: true }])], NOW).get("jp"), NOW) ===
    null,
  "recently correct is solid, and reported as nothing at all"
);
check(studyReason(null, NOW) === "unseen", "a country with no stats is unseen");
check(
  studyReason({ seen: 0 }, NOW) === "unseen",
  "...and unseen is a fourth state, never conflated with needing study"
);

// Precedence: a recent miss outranks bad accuracy, because it is the more
// actionable of the two.
const both = countryStats(
  [
    rvRow(1, [{ code: "ee", correct: false }]),
    rvRow(30, [{ code: "ee", correct: false }]),
    rvRow(31, [{ code: "ee", correct: false }]),
  ],
  NOW
).get("ee");
check(
  studyReason(both, NOW) === "recent-miss",
  "a recent miss outranks poor accuracy — it is the more actionable signal"
);

// --- the list ---
const HISTORY = [
  rvRow(1, [
    { code: "lv", correct: false },
    { code: "fr", correct: true },
  ]),
  rvRow(2, [{ code: "lv", correct: false }]),
  rvRow(40, [{ code: "jp", correct: true }]),
  rvRow(41, [
    { code: "pe", correct: false },
    { code: "pe", correct: false },
    { code: "pe", correct: true },
  ]),
];
const list = needsStudy(HISTORY, { now: NOW });
check(list.length > 0, "a history with misses produces a study list");
check(
  list.every((r) => r.reason !== "unseen"),
  "NEVER-SEEN countries are excluded — 195 unseen entries would bury the handful you actually got wrong"
);
check(
  list.length < COUNTRIES.length,
  "...which is why the list is a handful, not the whole dataset"
);
check(list[0].code === "lv", "the most urgent (a recent miss, 0% accuracy) leads the list");
check(
  REASON_ORDER_OK(list),
  "the list is ordered by reason urgency: every recent-miss precedes every low-accuracy, which precedes every stale"
);
check(
  list.every((r) => r.name && r.region),
  "every row carries the name and region a surface needs, so it renders without a second lookup"
);
check(
  needsStudy([{ countries: [{ code: "zzz", correct: false }], played_at: agoISO(1) }], { now: NOW })
    .length === 0,
  "a code from a retired dataset is dropped rather than rendered as a blank row"
);

function REASON_ORDER_OK(rows) {
  const rank = { "recent-miss": 0, "low-accuracy": 1, stale: 2 };
  for (let i = 1; i < rows.length; i++) {
    if (rank[rows[i - 1].reason] > rank[rows[i].reason]) return false;
  }
  return true;
}

// --- regions ---
const byRegion = studyByRegion(HISTORY, { now: NOW });
check(
  byRegion.every((r) => r.seen > 0),
  "a region you have never touched is omitted rather than shown at 0"
);
check(
  byRegion.every((r) => r.strength >= 0 && r.strength <= 1),
  "strength is a ratio in [0,1]"
);
check(
  byRegion.every((r) => r.seen <= r.total),
  "you cannot have seen more of a region than it contains"
);
check(
  byRegion.length < 2 || byRegion[0].strength <= byRegion[1].strength,
  "the weakest region leads"
);
check(
  byRegion.every((r) => r.weak === r.countries.length),
  "the count and the list it summarises cannot disagree"
);

// --- practice set ---
const practice = practiceSet(HISTORY, { now: NOW });
check(practice.length > 0 && practice.length <= REVIEW_PRACTICE_SIZE, "the practice set is capped");
check(practice[0] === "lv", "it takes the TOP of the urgency order, not an arbitrary slice");
check(
  practice.every((code) => list.some((r) => r.code === code)),
  "you practise exactly the countries the list showed you"
);
check(practiceSet([], { now: NOW }).length === 0, "no history means nothing to practise");

// The set has to survive the round builder, including on modes with their own
// pool rules (a shape question needs a drawn outline).
const practiceRound = buildRound("flag", "all", ROUND_LENGTH, {
  only: practiceSet(HISTORY_MANY(), { now: NOW }),
});
check(practiceRound.length === ROUND_LENGTH, "a practice round is still a full round");
// A SHORT weak set is the normal state of the Review surface, not an edge
// case. It must repeat rather than fall back, or "practice your weak spots"
// silently hands out a generic round — worse than useless, because it is
// misleading. Caught in a browser: 6 weak countries produced a round of
// Guatemala and Thailand.
const tinyPractice = buildRound("flag", "all", ROUND_LENGTH, { only: ["lv"] });
check(tinyPractice.length === ROUND_LENGTH, "a one-country weak set still fills a whole round");
check(
  tinyPractice.every((q) => q.country.code === "lv"),
  "...entirely with that country, by repeating it rather than falling back to the world"
);
const sixPractice = buildRound("flag", "all", ROUND_LENGTH, {
  only: ["lv", "ee", "gh", "jp", "mn", "np"],
});
check(
  sixPractice.every((q) => ["lv", "ee", "gh", "jp", "mn", "np"].includes(q.country.code)),
  "a six-country weak set — fewer than a round — stays entirely inside the set"
);
check(
  buildRound("shape", "all", ROUND_LENGTH, { only: ["zzz"] }).length === ROUND_LENGTH,
  "a weak set this mode cannot ask about at all falls back, rather than building an empty round"
);

function HISTORY_MANY() {
  return COUNTRIES.slice(0, 40).map((c, i) => rvRow(i + 1, [{ code: c.code, correct: false }]));
}
const manyOnly = practiceSet(HISTORY_MANY(), { now: NOW });
const narrowed = buildRound("flag", "all", ROUND_LENGTH, { only: manyOnly });
check(
  narrowed.every((q) => manyOnly.includes(q.country.code)),
  "when there ARE enough weak countries, the round is drawn only from them"
);

console.log("\nFocus-region preferences in round-building (M2.8 step 4)");

// A focus-region round draws only from the chosen regions — practicePrefs'
// soft preference, not Review's explicit "only these codes" request, but the
// same buildRound() opts seam.
const europeOnly = buildRound("flag", "all", ROUND_LENGTH, { regions: ["Europe"] });
check(
  europeOnly.every((q) => q.country.region === "Europe"),
  "a one-region focus draws only from that region"
);
const twoRegions = buildRound("flag", "all", ROUND_LENGTH, { regions: ["Europe", "Oceania"] });
check(
  twoRegions.every((q) => ["Europe", "Oceania"].includes(q.country.region)),
  "a multi-region focus draws only from those regions"
);
const manyRuns = Array.from({ length: 20 }, () =>
  buildRound("flag", "all", ROUND_LENGTH, { regions: [] })
).flat();
check(
  new Set(manyRuns.map((q) => q.country.region)).size > 1,
  "an empty focus draws from every region, unchanged from today's behavior"
);
// A region focus too narrow for this MODE's own pool (Oceania has fewer
// shape-outline countries than a round needs) falls back to the full pool
// rather than failing the round — the same honest fallback narrowToCodes()
// uses for an unaskable weak set, just triggered by a preference instead of
// an explicit request.
check(
  buildRound("shape", "all", ROUND_LENGTH, { regions: ["Oceania"] }).length === ROUND_LENGTH,
  "a focus region too thin for this mode's pool falls back to the full pool"
);
// Region focus and the Review surface's `only` can both be set at once
// without crashing — `only`'s own codes win when the two disagree, since it
// is the more specific, explicit request.
const regionAndOnly = buildRound("flag", "all", ROUND_LENGTH, {
  regions: ["Europe"],
  only: ["jp"], // Japan is Asia, outside the region focus
});
check(
  regionAndOnly.every((q) => q.country.code === "jp"),
  "an explicit `only` set wins over a broader region focus"
);

// --- summary ---
check(reviewSummary([], { now: NOW }).state === "empty", "no history reads as empty");
check(
  reviewSummary([rvRow(1, [{ code: "fr", correct: true }])], { now: NOW }).state === "clear",
  "a clean history reads as clear, not as empty"
);
check(
  reviewSummary(HISTORY, { now: NOW }).state === "work",
  "a history with weak spots reads as work"
);
check(
  reviewSummary(HISTORY, { now: NOW }).solid + reviewSummary(HISTORY, { now: NOW }).weak ===
    reviewSummary(HISTORY, { now: NOW }).seen,
  "solid + weak always accounts for everything seen"
);

console.log("\nMarathon presentation (M2.12 steps 7-8)");

// Name Every Country: the four tiers are four (prompt, answer) pairs.
check(
  marathonPresentation("nameEveryCountry", "easy").prompt === "highlight" &&
    marathonPresentation("nameEveryCountry", "easy").answer === "choices",
  "NEC Easy: the globe highlights it, you pick from four"
);
check(
  marathonPresentation("nameEveryCountry", "medium").prompt === "name" &&
    marathonPresentation("nameEveryCountry", "medium").answer === "globe",
  "NEC Medium: it is named, you find it on the globe"
);
check(
  marathonPresentation("nameEveryCountry", "hard").prompt === "highlight" &&
    marathonPresentation("nameEveryCountry", "hard").answer === "type",
  "NEC Hard: the globe highlights it, you type it"
);
check(
  marathonPresentation("nameEveryCountry", "expert").prompt === "none" &&
    marathonPresentation("nameEveryCountry", "expert").answer === "type",
  "NEC Expert: nothing is prompted at all — a blank map and a text field"
);

// Identify All Flags is the SAME table crossed with a flag prompt, which is
// why step 8 needed no new rendering.
check(
  ["easy", "medium", "hard"].every(
    (t) => marathonPresentation("identifyAllFlags", t).prompt === "flag"
  ),
  "every flag tier prompts with a flag"
);
check(
  marathonPresentation("identifyAllFlags", "medium").suggest === true &&
    marathonPresentation("identifyAllFlags", "hard").suggest === false,
  "Medium suggests, Hard does not — the single flag that separates them, same as the quiz"
);

// THE LEAK GUARD: the globe must never highlight the target on a tier where
// the globe is how you answer.
check(
  marathonHighlights("nameEveryCountry", "medium") === false,
  "Medium does NOT highlight — the globe is the answer surface, so a highlight would be the answer"
);
check(
  marathonHighlights("nameEveryCountry", "expert") === false,
  "Expert highlights nothing — there is no target to light"
);
check(
  ["easy", "hard"].every((t) => marathonHighlights("nameEveryCountry", t)),
  "...while the two tiers that prompt BY highlighting do"
);

// Which tiers draw a globe at all.
check(
  ["easy", "medium", "hard", "expert"].every((t) => marathonUsesGlobe("nameEveryCountry", t)),
  "every Name Every Country tier shows the globe, Expert's blank map included"
);
check(
  ["easy", "medium", "hard"].every((t) => !marathonUsesGlobe("identifyAllFlags", t)),
  "no flag tier draws a globe — it would give away the country it just asked for"
);

// Recall is exactly one tier.
check(marathonIsRecall("nameEveryCountry", "expert") === true, "Expert is the free-recall tier");
check(
  ["easy", "medium", "hard"].every((t) => !marathonIsRecall("nameEveryCountry", t)),
  "...and the only one"
);

// Fallbacks: an unknown mode or tier must still render something answerable.
check(
  marathonPresentation("nonsense", "easy").answer === "choices",
  "an unknown mode falls back to something answerable, not to undefined"
);
check(
  marathonPresentation("identifyAllFlags", "expert").prompt === "flag",
  "a tier the mode lacks falls back to that mode's Easy, not another mode's"
);
check(marathonHint("nameEveryCountry", "expert").length > 0, "every tier carries an instruction");
check(
  marathonHint("nameEveryCountry", "expert") !== marathonHint("nameEveryCountry", "easy"),
  "...and Expert's is its own — a blank globe with a text field explains nothing by itself"
);

// The two marathons' catalogs line up with what the engine can run.
check(
  tiersFor("nameEveryCountry").length === 4 && tiersFor("identifyAllFlags").length === 3,
  "the marathons' menus match their built tiers"
);
check(
  tiersFor("nameEveryCountry").every((t) => isTierBuilt("nameEveryCountry", t.key)) &&
    tiersFor("identifyAllFlags").every((t) => isTierBuilt("identifyAllFlags", t.key)),
  "every marathon tier on the menu is actually built"
);

console.log("\nMarathon engine (M2.12 step 7 part 1)");
const eqCode = (a, b) => a === b;
const T3 = ["fr", "de", "es"];

// --- shapes ---
check(
  ["easy", "medium", "hard"].every((t) => runShape(t) === "prompted"),
  "the prompted tiers all share one run shape"
);
check(
  runShape("expert") === "recall",
  "Expert is free recall — a blank map is a different loop, not a harder version of the same one"
);
check(runShape("nonsense") === "prompted", "an unknown tier defaults to the prompted shape");

// --- the clock is a parameter, never read ---
const run0 = startRun({ tier: "easy", targets: T3, now: 1000, durationMs: 10000 });
check(remainingMs(run0, 1000) === 10000, "a fresh run has its whole duration left");
check(remainingMs(run0, 6000) === 5000, "the clock is a pure function of `now`");
check(remainingMs(run0, 99999) === 0, "...and never goes negative");
check(elapsedMs(run0, 6000) === 5000, "elapsed is the mirror of remaining");
check(
  elapsedMs(run0, 99999) === 10000,
  "elapsed is capped at the duration — a run cannot report having taken longer than it had"
);
check(!isOver(run0, 5000) && isOver(run0, 11000), "the run ends when the clock does");

// --- prompted flow ---
check(currentTarget(run0, 1000) === "fr", "the first target is the first in the shuffled list");
const a1 = submitAnswer(run0, "fr", { now: 1100, isMatch: eqCode });
check(a1.outcome === "correct" && a1.run.found.length === 1, "a right answer is recorded");
check(currentTarget(a1.run, 1100) === "de", "...and advances to the next target");
const a2 = submitAnswer(a1.run, "zz", { now: 1200, isMatch: eqCode });
check(
  a2.outcome === "wrong" && a2.run.missed.length === 1 && a2.run.found.length === 1,
  "a wrong answer is recorded as missed and does not count as found"
);
check(
  currentTarget(a2.run, 1200) === "es",
  "...and still advances — a marathon never stalls on one question"
);

// THE BUG THIS CAUGHT: a prompted run must end when every target has been
// SHOWN, not when every target has been FOUND. Otherwise a run that missed
// anything keeps going with nothing left to ask.
const a3 = submitAnswer(a2.run, "zz", { now: 1300, isMatch: eqCode });
check(
  isOver(a3.run, 1300),
  "a prompted run ends once every target has been shown, even with misses outstanding"
);
check(currentTarget(a3.run, 1300) === null, "...and offers no further target");
check(
  submitAnswer(a3.run, "fr", { now: 1400, isMatch: eqCode }).outcome === "over",
  "answering after the end is a no-op, not a late point"
);

// --- skipping ---
const skipped = skipTarget(run0, 1100);
check(
  skipped.missed.length === 1 && skipped.index === 1,
  "a skip counts as missed — in a timed game, pretending skipping is free makes the score meaningless"
);
check(
  skipTarget(startRun({ tier: "expert", targets: T3, now: 0 }), 10).missed.length === 0,
  "there is nothing to skip on a recall run"
);

// --- recall flow ---
let rec = startRun({ tier: "expert", targets: T3, now: 0, durationMs: 10000 });
check(currentTarget(rec, 0) === null, "a recall run names no target — that is the whole point");
const r1 = submitAnswer(rec, "de", { now: 100, isMatch: eqCode });
rec = r1.run;
check(
  r1.outcome === "correct" && rec.found[0] === "de",
  "a recalled country is matched in any order"
);
const r2 = submitAnswer(rec, "de", { now: 200, isMatch: eqCode });
check(
  r2.outcome === "duplicate" && r2.run.missed.length === 0,
  "naming one you already found is a DUPLICATE, not a miss — it must not be punished"
);
check(r2.run.found.length === 1, "...and cannot be scored twice");
const r3 = submitAnswer(r2.run, "zz", { now: 300, isMatch: eqCode });
check(
  r3.outcome === "wrong" && r3.run.missed[0] === "zz",
  "a recall miss records what was actually guessed, so the results can say what you tried"
);
check(
  remaining(r3.run).length === 2,
  "a recall miss consumes no target — there was no target to consume"
);
const done = ["fr", "es"].reduce(
  (acc, code) => submitAnswer(acc, code, { now: 400, isMatch: eqCode }).run,
  r3.run
);
check(isOver(done, 400), "a recall run ends when everything has been named");

// --- ending ---
const ended = endRun(run0, 5000);
check(ended.endedAt === 5000, "ending stamps the time");
check(
  endRun(ended, 9000).endedAt === 5000,
  "endRun is idempotent — a timer and an unmount cannot stamp two different times"
);
check(
  remainingMs(ended, 99999) === 6000 && elapsedMs(ended, 99999) === 4000,
  "a closed run's clock stops where it stopped, however long ago that was"
);

// --- scoring ---
const partial = marathonScore(a3.run, 1300);
check(
  partial.found === 1 && partial.total === 3 && partial.missed === 2,
  "the count is the headline"
);
check(!partial.completedAll && partial.speedBonus === 0, "an incomplete run earns no speed bonus");
check(partial.score === 1 * MARATHON_POINTS_PER_FIND, "...so its score is purely what it found");

let sweep = startRun({ tier: "easy", targets: ["fr", "de"], now: 0, durationMs: 10000 });
sweep = submitAnswer(sweep, "fr", { now: 10, isMatch: eqCode }).run;
sweep = submitAnswer(sweep, "de", { now: 20, isMatch: eqCode }).run;
const sweepScore = marathonScore(endRun(sweep, 20), 20);
check(
  sweepScore.completedAll && sweepScore.speedBonus > 0,
  "naming everything quickly earns the bonus"
);
check(
  marathonScore(endRun(sweep, 10000), 10000).speedBonus === 0,
  "...and naming everything on the buzzer earns none of it"
);
check(marathonScore(null, 0).found === 0, "a missing run scores zero rather than throwing");

// THE RULE: count always outranks time. 40 slow beats 20 fast, and no
// weighting may ever let it be otherwise.
const slowMany = { found: 40, elapsedMs: 300000 };
const fastFew = { found: 20, elapsedMs: 10000 };
check(compareRuns(slowMany, fastFew) < 0, "more countries beats faster, always");
check(
  compareRuns({ found: 30, elapsedMs: 100 }, { found: 30, elapsedMs: 200 }) < 0,
  "a tie on count is broken by the faster sitting"
);
check(
  [fastFew, slowMany].sort(compareRuns)[0].found === 40,
  "compareRuns drops straight into sort()"
);

console.log("\nHigher or Lower tiers (M2.12 step 6)");

// THE INVARIANT. "Harder" means a tighter band, never an unfair one. If this
// ever fails, some tier is emitting coin flips.
check(
  Object.entries(HIGHER_LOWER_TIERS).every(([, band]) => band.minRatio >= HIGHER_LOWER_MIN_RATIO),
  "every tier's floor is at or above the fairness minimum — Hard is the closest FAIR pair, never a coin flip"
);
check(
  HIGHER_LOWER_TIERS.hard.minRatio === HIGHER_LOWER_MIN_RATIO,
  "Hard sits exactly ON the floor — the tightest still-answerable band there is"
);
check(
  HIGHER_LOWER_TIERS.easy.minRatio > HIGHER_LOWER_TIERS.medium.minRatio &&
    HIGHER_LOWER_TIERS.medium.minRatio > HIGHER_LOWER_TIERS.hard.minRatio,
  "the bands tighten monotonically from Easy to Hard"
);
check(
  HIGHER_LOWER_TIERS.easy.maxRatio === Infinity,
  "Easy has no ceiling — a wildly obvious pair is exactly what Easy wants"
);

// A tier must never be able to relax the floor, even if someone edits the
// table to a smaller number: compareMetric clamps.
check(
  compareMetric(
    { code: "a", v: 100 },
    { code: "b", v: 101 },
    { key: "population", field: "v" },
    { minRatio: 1.0, maxRatio: Infinity }
  ) === null,
  "a band that tries to go below the fairness floor is clamped, not obeyed"
);

// --- the band actually bands ---
const POP = { key: "population", field: "v" };
check(
  compareMetric({ code: "a", v: 100 }, { code: "b", v: 1000 }, POP, HIGHER_LOWER_TIERS.easy) ===
    "b",
  "a 10x gap is a fine Easy pair"
);
check(
  compareMetric({ code: "a", v: 100 }, { code: "b", v: 1000 }, POP, HIGHER_LOWER_TIERS.hard) ===
    null,
  "...and is rejected by Hard for being far too obvious — the ceiling is what makes it harder"
);
check(
  compareMetric({ code: "a", v: 100 }, { code: "b", v: 140 }, POP, HIGHER_LOWER_TIERS.hard) === "b",
  "a 1.4x gap is a Hard pair"
);
check(
  compareMetric({ code: "a", v: 100 }, { code: "b", v: 110 }, POP, HIGHER_LOWER_TIERS.hard) ===
    null,
  "a 1.1x gap is below the floor and rejected even on Hard"
);
check(
  compareMetric({ code: "a", v: 100 }, { code: "b", v: 100 }, POP, HIGHER_LOWER_TIERS.easy) ===
    null,
  "a tie is never a question, at any tier"
);

// Land borders band on the DIFFERENCE, because a ratio is meaningless on small
// integers — 4 vs 5 is a real question but only a 1.25 ratio.
const BORDERS = { key: "borders", field: "v" };
check(
  compareMetric({ code: "a", v: 4 }, { code: "b", v: 5 }, BORDERS, HIGHER_LOWER_TIERS.hard) === "b",
  "4 borders against 5 is a real Hard question"
);
check(
  compareMetric({ code: "a", v: 4 }, { code: "b", v: 5 }, BORDERS, HIGHER_LOWER_TIERS.easy) ===
    null,
  "...and far too tight for Easy, which wants a gap of 3+"
);
check(
  compareMetric({ code: "a", v: 0 }, { code: "b", v: 8 }, BORDERS, HIGHER_LOWER_TIERS.easy) === "b",
  "a zero border count is still comparable on a discrete metric (a ratio would divide by zero)"
);

// --- whole rounds, run many times because the pool is sampled ---
const diffByCode = Object.fromEntries(COUNTRIES.map((c) => [c.code, c.difficulty]));
const ratioOf = (q) => {
  const m = METRIC_BY_KEY[q.metric];
  const av = q.a[m.field];
  const bv = q.b[m.field];
  return m.key === "borders" ? null : Math.max(av, bv) / Math.min(av, bv);
};

for (const tier of ["easy", "medium", "hard"]) {
  const band = HIGHER_LOWER_TIERS[tier];
  let full = true;
  let inBand = true;
  let rightCountries = true;
  let everFair = true;
  for (let i = 0; i < 25; i++) {
    const round = buildRound("higherLower", "all", ROUND_LENGTH, { tier });
    if (round.length !== ROUND_LENGTH) full = false;
    for (const q of round) {
      const r = ratioOf(q);
      if (r !== null && (r < band.minRatio || r > band.maxRatio)) inBand = false;
      if (r !== null && r < HIGHER_LOWER_MIN_RATIO) everFair = false;
      if (band.difficulties) {
        if (
          !band.difficulties.includes(diffByCode[q.a.code]) ||
          !band.difficulties.includes(diffByCode[q.b.code])
        ) {
          rightCountries = false;
        }
      }
      if (q.a.code === q.b.code) inBand = false;
    }
  }
  check(full, `${tier} fills a full round, every time, over 25 rounds`);
  check(inBand, `${tier} never emits a pair outside its own band`);
  check(everFair, `${tier} never emits an unfair near-tie`);
  check(rightCountries, `${tier} draws only from its own familiarity pool`);
}

// The teaching payoff survives every tier — the mode is a coin flip without it.
for (const tier of ["easy", "medium", "hard"]) {
  const round = buildRound("higherLower", "all", ROUND_LENGTH, { tier });
  check(
    round.every((q) => METRIC_BY_KEY[q.metric] && q.prompt && q.prompt.length > 0),
    `${tier} labels its metric on every question`
  );
  check(
    round.every((q) => {
      const readout = metricReadout(q);
      return readout && readout.includes(q.a.name) && readout.includes(q.b.name);
    }),
    `${tier} keeps the value readback, naming both countries`
  );
  check(
    round.every((q) => q.options.length === 2 && q.options.includes(q.correct)),
    `${tier} still offers exactly the two countries, one of which is correct`
  );
}

// An untiered round (the Daily, a country round) must behave exactly as it did
// before this milestone: the original floor, no ceiling.
check(
  higherLowerBand(undefined).maxRatio === Infinity &&
    higherLowerBand(undefined).minRatio === HIGHER_LOWER_MIN_RATIO,
  "an untiered round keeps the original open band, unchanged by this milestone"
);
check(higherLowerBand("nonsense").difficulties === null, "...and draws from every country");

console.log("\nCountry Locator tiers (M2.12 step 5)");

// --- the presentation table ---
check(
  locatorPresentation("easy").preOriented && locatorPresentation("medium").preOriented,
  "Easy and Medium open framed on the neighbourhood"
);
check(
  !locatorPresentation("hard").preOriented && !locatorPresentation("expert").preOriented,
  "Hard and Expert make you spin for it"
);
check(
  locatorHighlights("easy") && !["medium", "hard", "expert"].some(locatorHighlights),
  "only Easy lights up the candidates"
);

// THE pairing this module exists to keep: highlight and the tappable set move
// together. Lighting four countries and then accepting taps anywhere would be
// the worst of both.
check(
  LOCATOR_TIERS.every(
    (t) => locatorHighlights(t) === (locatorTappable(t, [{ code: "fr" }]) !== null)
  ),
  "highlight and restrict-to-candidates always agree — a lit tier is a shortlist tier"
);
check(
  locatorTappable("easy", [{ code: "fr" }, { code: "de" }]).length === 2,
  "Easy restricts taps to its shortlist"
);
check(
  locatorTappable("hard", [{ code: "fr" }]) === null,
  "every harder tier opens the whole globe — null means no restriction"
);

// --- borders and basemap ---
check(
  ["easy", "medium", "hard"].every(locatorShowsBorders) && !locatorShowsBorders("expert"),
  "Expert alone draws no borders"
);
check(locatorBasemap("expert") === "terrain", "...which is exactly why Expert forces terrain");
check(
  !locatorShowsBorders("expert") && locatorBasemap("expert") === "terrain",
  "borders-off and terrain are locked together: an unbordered `simple` globe is a flat green ball, unanswerable rather than hard"
);
check(
  ["easy", "medium", "hard"].every((t) => locatorBasemap(t) === "simple"),
  "the bordered tiers use the kit's simple map, which reads borders best"
);

// An unknown tier must degrade to something playable, never to undefined.
check(
  locatorPresentation("nonsense").restrictToCandidates === true,
  "an unknown tier falls back to the Easy presentation rather than a globe with nothing tappable"
);
check(locatorPresentation(undefined).preOriented === true, "...and so does a missing one");

// --- framing ---
const LOC_CODES = ["fr", "de", "es", "it"];
const easyView = locatorStartView("easy", LOC_CODES, COUNTRY_CENTERS);
const hardView = locatorStartView("hard", LOC_CODES, COUNTRY_CENTERS);
check(easyView.zoom > 1, "a pre-oriented tier zooms in on the neighbourhood");
check(
  hardView.zoom === 1 &&
    hardView.spin.lng === DEFAULT_SPIN.lng &&
    hardView.spin.lat === DEFAULT_SPIN.lat,
  "an unoriented tier starts at the plain world view"
);
// The leak this guards against: a start view derived from the answer would
// hand over the answer before the player touched anything.
check(
  ["hard", "expert"].every((t) => {
    const a = locatorStartView(t, ["fr"], COUNTRY_CENTERS);
    const b = locatorStartView(t, ["nz"], COUNTRY_CENTERS);
    return a.spin.lng === b.spin.lng && a.spin.lat === b.spin.lat;
  }),
  "an unoriented tier's start view does not depend on the answer — France and New Zealand open identically"
);
check(
  easyView.spin.lng !== locatorStartView("easy", ["nz"], COUNTRY_CENTERS).spin.lng,
  "...while a pre-oriented tier's obviously does"
);

// --- the question carries its tier ---
for (const tier of LOCATOR_TIERS) {
  const round = buildRound("locator", "all", 4, { tier });
  check(
    round.length === 4 && round.every((q) => q.locatorTier === tier),
    `a ${tier} locator round tags every question with its tier`
  );
  check(
    round.every((q) => q.choices.length === 4 && q.choices.some((c) => c.code === q.correct)),
    `...and still carries its candidates, including the answer (${tier})`
  );
}

// A country round mixes a locator question in and passes no tier, so it must
// keep the pre-M2.12 presentation rather than losing its highlights.
const countryRound = buildCountryRound("br");
const embeddedLocator = countryRound.find((q) => q.type === "locator");
check(
  !embeddedLocator || embeddedLocator.locatorTier === "easy",
  "a locator question inside a country round defaults to the Easy presentation"
);

// The fill policy still hides nothing once the answer is in — the reveal is
// the teaching moment on every tier.
check(
  locatorFillState("fr", { choices: [{ code: "fr" }], correctCode: "fr", answered: true }) ===
    "correct",
  "the answer is revealed as correct after answering, on every tier"
);

console.log("\nShape similarity + tiered rounds (M2.12 step 4)");

// --- the path parser, against the real generated data ---
check(
  ringsOf(COUNTRY_PATHS.it).length >= 2,
  "a multi-part country parses into several rings (Italy has islands)"
);
check(
  ringsOf("").length === 0 && ringsOf(null).length === 0,
  "an empty or missing path parses to no rings"
);
check(
  Object.keys(COUNTRY_PATHS).every((c) => ringsOf(COUNTRY_PATHS[c]).length > 0),
  "every drawn country's path parses into at least one ring"
);
check(
  ringsOf(COUNTRY_PATHS.it).every((r) =>
    r.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
  ),
  "no ring contains a NaN coordinate"
);

// --- signatures ---
check(shapeSignature("fr") !== null, "a real country has a silhouette signature");
check(shapeSignature("zzz") === null, "an unknown code has none, rather than an empty grid");
check(shapeSignature("fr").filled > 0, "a signature has at least one filled cell");
check(
  shapeSignature("cl").aspect < shapeSignature("ru").aspect,
  "aspect is recorded: Chile's box is far taller-than-wide compared to Russia's"
);

// --- the measure ---
check(shapeSimilarity("fr", "fr") === 1, "a country is identical to itself");
check(
  similarShapes("pt", null, 3).length === 3 &&
    similarShapes("pt", null, 3)[0].score >= similarShapes("pt", null, 3)[2].score,
  "similarShapes returns the requested count, best-confusable first"
);
check(
  similarShapes("pt", ["it", "es"], 5).every((r) => ["it", "es"].includes(r.code)),
  "a pool restricts the search, so an obscure round never offers a famous lookalike"
);
check(
  similarShapes("pt", null, 3).every((r) => r.code !== "pt"),
  "a country is never its own lookalike"
);
check(shapeSimilarity("fr", "zzz") === 0, "an unknown code scores 0 rather than throwing");
check(
  Object.keys(COUNTRY_PATHS).every((c) => {
    const s = shapeSimilarity(c, "fr");
    return s >= 0 && s <= 1;
  }),
  "every score is in [0,1]"
);
check(
  Math.abs(shapeSimilarity("pt", "tw") - shapeSimilarity("tw", "pt")) < 1e-9,
  "the measure is symmetric — the aspect penalty uses a ratio, so order cannot matter"
);

// The property the whole design exists for: normalizing away SIZE means
// similarity is about shape, not area. Two countries of wildly different size
// can score high, and two of similar size can score low.
check(
  shapeSimilarity("pt", "tw") > 0.6,
  "Portugal and Taiwan — very different sizes, similar proportions — score as lookalikes"
);
check(shapeSimilarity("fr", "ru") < 0.3, "France and Russia do not, despite both being large");

// The distinctive outlines must NOT qualify, or "Expert = lookalike shapes"
// means nothing.
check(
  ["fr", "ru", "cl", "no"].every((c) => !hasLookalike(c)),
  "the unmistakable outlines (France, Russia, Chile, Norway) have no lookalike"
);
check(hasLookalike("lk") || hasLookalike("al"), "...while the genuinely blobby ones do");

// --- the Expert pool ---
const ALL_DRAWN = Object.keys(COUNTRY_PATHS);
const LOOKALIKES = lookalikePool(ALL_DRAWN);
check(
  LOOKALIKES.length >= ROUND_LENGTH,
  `the lookalike pool can fill a round (${LOOKALIKES.length} countries)`
);
check(
  LOOKALIKES.length < ALL_DRAWN.length,
  "...and is a real subset — if everything qualified the filter would be doing nothing"
);
check(
  LOOKALIKES.every((c) => hasLookalike(c, ALL_DRAWN)),
  "every country in the pool actually has a lookalike"
);
check(
  !LOOKALIKES.includes("fr") && !LOOKALIKES.includes("ru"),
  "the unmistakable outlines are excluded from the pool"
);

// --- what each tier actually builds, across the whole type-in family ---
for (const mode of ["flag", "capital", "capitalReverse", "shape"]) {
  const easy = buildRound(mode, "all", ROUND_LENGTH, { tier: "easy" });
  const medium = buildRound(mode, "all", ROUND_LENGTH, { tier: "medium" });
  const hard = buildRound(mode, "all", ROUND_LENGTH, { tier: "hard" });
  check(
    easy.length === ROUND_LENGTH &&
      easy.every((q) => q.answer === undefined && q.options.length === 4),
    `${mode} Easy is 4-option multiple choice`
  );
  check(
    medium.length === ROUND_LENGTH &&
      medium.every((q) => q.answer === "type" && q.suggest === true),
    `${mode} Medium is type-in WITH suggestions`
  );
  check(
    hard.length === ROUND_LENGTH && hard.every((q) => q.answer === "type" && q.suggest === false),
    `${mode} Hard is type-in, blind`
  );
  check(
    medium.every((q) => q.answerPool.includes(q.correct)),
    `${mode} Medium's suggestion pool always contains the right answer`
  );
  check(
    hard.every((q) => matchAnswer(q.correct, q.correct, q.answerPool) === "match"),
    `${mode} Hard's own answer validates against its own pool`
  );
}

// Capital rounds answer with CAPITALS, country rounds with COUNTRY names —
// the pools must not be crossed, or autocomplete offers the wrong noun.
const capMedium = buildRound("capital", "all", 4, { tier: "medium" });
check(
  capMedium.every((q) => q.answerPool.includes(q.country.capital)),
  "a capital question's pool is capitals, not country names"
);
const revMedium = buildRound("capitalReverse", "all", 4, { tier: "medium" });
check(
  revMedium.every((q) => q.answerPool.includes(q.country.name)),
  "a reverse-capital question's pool is country names"
);

// --- Shape Expert specifically ---
const shapeExpert = buildRound("shape", "all", ROUND_LENGTH, { tier: "expert" });
check(
  shapeExpert.length === ROUND_LENGTH &&
    shapeExpert.every((q) => q.answer === "type" && q.suggest === false),
  "Shape Expert is blind type-in"
);
check(
  shapeExpert.every((q) => hasLookalike(q.country.code)),
  "every Shape Expert target has a genuinely confusable lookalike"
);
check(
  shapeExpert.every((q) => q.country.difficulty !== "easy"),
  "...and is an obscure country, matching the tier's own microcopy"
);
// Run it repeatedly: the pool is sampled, so a one-shot check could pass by luck.
let expertOk = true;
for (let i = 0; i < 30; i++) {
  const r = buildRound("shape", "all", ROUND_LENGTH, { tier: "expert" });
  if (r.length !== ROUND_LENGTH || !r.every((q) => hasLookalike(q.country.code))) expertOk = false;
}
check(expertOk, "Shape Expert holds over 30 rounds — the pool never thins out mid-sample");

// The modes without an expert tier must fall back rather than emit a broken one.
check(
  buildRound("flag", "all", 4, { tier: "expert" }).every((q) => q.answer === undefined),
  "Flag has no Expert tier, so asking for one falls back to multiple choice"
);

console.log("\nTyped-answer matching (M2.12 step 3)");

// --- normalization, against the real accented names in the dataset ---
check(normalize("Brazil") === "brazil", "case folds");
check(normalize("  BRAZIL  ") === "brazil", "whitespace trims");
check(normalize("Côte d'Ivoire") === "cote d ivoire", "accents and punctuation are stripped");
check(
  normalize("São Tomé and Príncipe") === "sao tome and principe",
  "every accent in the dataset normalizes, not a hand-listed few"
);
check(
  normalize("Guinea-Bissau") === "guinea bissau",
  "a hyphen becomes a space, so 'guinea bissau' agrees — deleting it would make 'guineabissau'"
);
check(normalize("the Gambia") === "gambia", "a leading article is noise");
check(normalize(null) === "" && normalize(undefined) === "", "non-strings normalize to empty");
check(
  canonical("USA") === "united states" && canonical("Holland") === "netherlands",
  "canonical resolves an alias to the name the dataset actually uses"
);
check(canonical("Brazil") === "brazil", "...and passes a non-alias straight through, normalized");

// --- exact and alias hits, over the whole real dataset ---
check(
  COUNTRIES.every((c) => matchAnswer(c.name, c.name) === "match"),
  "every one of the 196 country names matches itself exactly"
);
check(
  COUNTRIES.every((c) => matchAnswer(c.name.toUpperCase(), c.name) === "match"),
  "...and in any case"
);
check(
  COUNTRIES.every((c) => matchAnswer(c.capital, c.capital) === "match"),
  "every capital matches itself, accents included"
);
check(
  matchAnswer("cote d ivoire", "Côte d'Ivoire") === "match" &&
    matchAnswer("Sao Tome and Principe", "São Tomé and Príncipe") === "match",
  "an unaccented spelling of an accented name is a full match, not merely close"
);
check(
  matchAnswer("Brasil", "Brazil") === "match" &&
    matchAnswer("Holland", "Netherlands") === "match" &&
    matchAnswer("USA", "United States") === "match" &&
    matchAnswer("Burma", "Myanmar") === "match",
  "known alternative names are full matches via the alias table"
);

// --- THE SAFETY PROPERTY: names one edit apart must never match each other ---
const ONE_EDIT_TRAPS = [
  ["Iceland", "Ireland"],
  ["Ireland", "Iceland"],
  ["Iran", "Iraq"],
  ["Iraq", "Iran"],
  ["Gambia", "Zambia"],
  ["Zambia", "Gambia"],
];
check(
  ONE_EDIT_TRAPS.every(([typed, target]) => matchAnswer(typed, target) === "miss"),
  "the one-edit country pairs (iceland/ireland, iran/iraq, gambia/zambia) never match each other"
);

// The general form of that property, over the entire dataset: no country name
// may be accepted as any OTHER country name. This is the test that would catch
// a future loosening of the threshold.
const crossMatches = [];
for (const a of COUNTRIES) {
  for (const b of COUNTRIES) {
    if (a.code === b.code) continue;
    if (matchAnswer(a.name, b.name) !== "miss") crossMatches.push(`${a.name} -> ${b.name}`);
  }
}
check(
  crossMatches.length === 0,
  `no country name is ever accepted as a different country (${crossMatches.slice(0, 3).join(", ")})`
);

// --- the middle state: real typos in long names ---
check(
  matchAnswer("Kyrgystan", "Kyrgyzstan") === "close",
  "a dropped letter in a long name is close"
);
check(matchAnswer("Netherland", "Netherlands") === "close", "a missing plural is close");
check(matchAnswer("Switzerlnd", "Switzerland") === "close", "a dropped vowel is close");
check(matchAnswer("Afghanistn", "Afghanistan") === "close", "another long-name typo is close");
check(
  isCorrectAnswer("match") && isCorrectAnswer("close") && !isCorrectAnswer("miss"),
  "close earns the point — that is the entire purpose of the middle state"
);

// --- misses ---
check(matchAnswer("", "Brazil") === "miss", "an empty answer is a miss, not a match on empty");
check(matchAnswer("   ", "Brazil") === "miss", "whitespace only is a miss");
check(matchAnswer("France", "Germany") === "miss", "a different country is a miss");
check(
  matchAnswer("Guinea", "Papua New Guinea") === "miss",
  "a substring is a miss — similarity divides by the LONGER string"
);
check(matchAnswer("xxxxx", "Brazil") === "miss", "nonsense is a miss");

// The alternatives backstop: naming a real, different answer that happens to
// score close is still a miss.
check(
  matchAnswer("Austria", "Australia", ["Austria", "Australia"]) === "miss",
  "naming a different real answer is never a typo, whatever it scores"
);

// --- similarity and distance, the primitives ---
check(levenshtein("", "") === 0 && levenshtein("abc", "abc") === 0, "distance is 0 for identical");
check(
  levenshtein("", "abc") === 3 && levenshtein("abc", "") === 3,
  "distance against empty is length"
);
check(levenshtein("kitten", "sitting") === 3, "the textbook case: kitten -> sitting is 3");
check(similarity("abc", "abc") === 1, "similarity is 1 for identical");
check(similarity("", "") === 1, "two empties are identical");
check(
  similarity("guinea", "papua new guinea") < 0.5,
  "similarity is normalized by the longer string, so a substring scores low"
);

// --- suggestions ---
const SUGGEST_POOL = ["Guatemala", "Guinea", "Guyana", "Papua New Guinea", "Uruguay", "Germany"];
check(suggestAnswers("", SUGGEST_POOL).length === 0, "no input suggests nothing");
check(
  suggestAnswers("gu", SUGGEST_POOL)[0] === "Guatemala",
  "prefix hits rank above substring hits"
);
check(
  suggestAnswers("gu", SUGGEST_POOL).includes("Papua New Guinea"),
  "...but substring hits still appear"
);
check(
  suggestAnswers("gu", SUGGEST_POOL).indexOf("Papua New Guinea") >
    suggestAnswers("gu", SUGGEST_POOL).indexOf("Guyana"),
  "...below every prefix hit"
);
check(
  suggestAnswers("xyzzy", SUGGEST_POOL).length === 0,
  "suggestions are NOT fuzzy — three wrong letters must not hand over the answer"
);
check(
  suggestAnswers(
    "g",
    COUNTRIES.map((c) => c.name),
    6
  ).length === 6,
  "the suggestion list is capped, so it is never just the answer key"
);
check(
  suggestAnswers(
    "cote",
    COUNTRIES.map((c) => c.name)
  ).includes("Côte d'Ivoire"),
  "suggestions match on the normalized form, so an unaccented query finds an accented name"
);

// --- the question shapes the tiers produce ---
const flagEasy = buildRound("flag", "all", 4, { tier: "easy" });
const flagMedium = buildRound("flag", "all", 4, { tier: "medium" });
const flagHard = buildRound("flag", "all", 4, { tier: "hard" });
check(
  flagEasy.every((q) => q.answer === undefined && q.options.length === 4),
  "Easy is unchanged — a question object is byte-identical to pre-milestone"
);
check(
  flagMedium.every((q) => q.answer === "type" && q.suggest === true),
  "Medium is a typed question WITH suggestions"
);
check(
  flagHard.every((q) => q.answer === "type" && q.suggest === false),
  "Hard is a typed question with NO suggestions — that single flag is the whole difference"
);
check(
  flagHard.every((q) => q.answerPool.length === COUNTRIES.length),
  "a typed question carries its own answer pool, so the surface needs to know nothing about the mode"
);
check(
  flagMedium.every((q) => matchAnswer(q.correct, q.correct, q.answerPool) === "match"),
  "every typed question's own correct answer matches against its own pool"
);

console.log("\nInteraction difficulty catalog (M2.12 step 2)");

// The six tiered games, and only those. Daily and a country round deliberately
// have no menu — see the note in data/difficulties.js.
check(
  ["flag", "capital", "capitalReverse", "shape", "locator", "higherLower"].every((m) =>
    TIERED_MODES.includes(m)
  ),
  "the original six games carry a tier menu"
);
check(
  ["nameEveryCountry", "identifyAllFlags"].every((m) => TIERED_MODES.includes(m)),
  "...and so do the two pro marathons — a marathon is a different run length, not a different kind of choice"
);
check(TIERED_MODES.includes("currency"), "...and Currency Quiz joins the type-in family");
check(TIERED_MODES.includes("language"), "...and so does Language Quiz");
check(TIERED_MODES.length === 10, "ten tiered modes in total, and nothing else");
check(
  !hasTiers("daily") && !hasTiers("country"),
  "Daily and a country round have no tier menu — a Daily with difficulty would be incomparable between players"
);

// Shape and Locator are the two modes with a genuinely different interaction
// left past "hard", so they are the only two with expert.
check(
  tiersFor("shape").length === 4 && tiersFor("locator").length === 4,
  "Shape and Locator each offer four tiers, including expert"
);
check(
  ["flag", "capital", "capitalReverse", "higherLower"].every((m) => tiersFor(m).length === 3),
  "the other four offer three — past 'type it blind' there is nothing further to remove"
);
check(
  tiersFor("shape").some((t) => t.key === "expert") &&
    !tiersFor("flag").some((t) => t.key === "expert"),
  "expert exists only where a new interaction exists, not merely a smaller pool"
);

// Ordering and completeness — every tier is well-formed and in ascending order.
check(
  TIERED_MODES.every((m) =>
    tiersFor(m).every((t) => t.key && t.label && t.description && t.description.length > 5)
  ),
  "every tier carries a key, a label and a real one-line description"
);
check(
  TIERED_MODES.every((m) => {
    const idx = tiersFor(m).map((t) => TIER_ORDER.indexOf(t.key));
    return idx.every((v, i) => v >= 0 && (i === 0 || v > idx[i - 1]));
  }),
  "every mode's tiers are valid and in ascending order"
);
check(
  TIERED_MODES.every((m) => tiersFor(m)[0].key === "easy"),
  "every tiered mode starts at easy"
);
check(
  TIERED_MODES.every((m) => new Set(tiersFor(m).map((t) => t.key)).size === tiersFor(m).length),
  "no mode lists the same tier twice"
);

// The exact microcopy the product asked for, spot-checked at the ends of the
// range — these lines are the menu's whole reason to exist.
check(
  tierFor("flag", "easy").description === "Four flags, one answer.",
  "Flag easy reads 'Four flags, one answer.'"
);
check(
  tierFor("flag", "hard").description === "Type it blind — close spelling counts.",
  "Flag hard names the close-spelling rule, which is what decides whether anyone tries it"
);
check(
  tierFor("locator", "expert").description === "No borders — read the land itself.",
  "Locator expert reads 'No borders — read the land itself.'"
);
check(
  tierFor("higherLower", "hard").description === "Tight margins, deep cuts.",
  "Higher or Lower hard reads 'Tight margins, deep cuts.'"
);
check(
  tierFor("flag", "expert") === null,
  "asking for a tier a mode lacks returns null, not a blank shell"
);

// Selection: an unrecognised tier falls back to the MODE's first tier, not to
// a global default a mode might not offer.
check(normalizeInteractionTier("shape", "expert") === "expert", "a valid tier passes through");
check(
  normalizeInteractionTier("flag", "expert") === "easy",
  "a tier the mode lacks falls back to its first"
);
check(
  normalizeInteractionTier("flag", undefined) === "easy" &&
    normalizeInteractionTier("flag", null) === "easy",
  "a missing tier resolves to the mode's first"
);
check(normalizeInteractionTier("daily", "hard") === null, "a mode with no menu has no tier at all");

// Capability vs selection. Everything is easy today, so every pick still
// builds the multiple-choice shape — but the pick itself is never rewritten.
check(isTierBuilt("flag", "easy") === true, "easy is built for every mode today");
check(
  isTierBuilt("flag", "medium") === true && isTierBuilt("flag", "hard") === true,
  "Flag's typed tiers are built (step 3's proving ground)"
);
check(isTierBuilt("shape", "expert") === true, "Shape's Expert tier is built (step 4)");
check(
  ["flag", "capital", "capitalReverse", "shape", "locator", "higherLower"].every((m) =>
    tiersFor(m).every((t) => isTierBuilt(m, t.key))
  ),
  "steps 3-6 are complete: every tier of every FREE game has a real interaction built"
);
check(
  TIERED_MODES.every((m) => tiersFor(m).every((t) => isTierBuilt(m, t.key))),
  "M2.12 steps 3-8 are complete: every tier of every tiered mode has a real interaction built"
);
// The fallback mechanism still has to work, so it is proved against a mode
// with no built tiers at all rather than against whichever one happens to be
// next on the checklist — which is what made this check go stale four times.
check(isTierBuilt("daily", "hard") === false, "a mode with no built tiers reports so");
check(
  effectiveTier("daily", "hard") === null,
  "a mode with no tier menu has no effective tier, rather than a made-up one"
);
check(normalizeInteractionTier("daily", "hard") === null, "...and no selection either");
check(
  TIERED_MODES.every((m) => tiersFor(m).every((t) => effectiveTier(m, t.key) !== null)),
  "every tier on every mode resolves to something buildable"
);

// The two axes stay orthogonal: a round can be any tier over any pool.
check(
  buildRound("flag", "all", 4, { tier: "hard" }).length === 4 &&
    buildRound("flag", "hard", 4, { tier: "easy" }).length === 4,
  "interaction tier and country pool are independent — either can vary without the other"
);
check(
  buildRound("flag", "all", 4, { tier: "garbage" }).every((q) => q.options.length === 4),
  "a nonsense tier still produces a playable round"
);

console.log("\nEntitlements (M2.12 step 1)");
check(
  TIERS.length === 2 && TIERS[0] === "free" && TIERS[1] === "pro",
  "two tiers, ordered free -> pro"
);
check(DEFAULT_TIER === "pro", "every account is pro by default — the paywall is a later step");

// The free four, exactly — plus Daily and a country round, which have their
// own entry points. Everything else is Pro.
const EXPECTED_FREE_GAMES = ["flag", "capital", "shape", "locator"];
check(
  JSON.stringify(FREE_MODES.filter((m) => m !== "daily" && m !== "country")) ===
    JSON.stringify(EXPECTED_FREE_GAMES),
  "the free games are exactly Flag, Capital, Shape and Locator, in Home's order"
);
const EXPECTED_PRO_GAMES = [
  "capitalReverse",
  "higherLower",
  "nameEveryCountry",
  "identifyAllFlags",
  "currency",
  "language",
  "nationalAnimal",
  "foodOrigin",
  "city",
  "river",
  "mountain",
  "ocean",
  "landmark",
];
check(
  JSON.stringify(PRO_MODES) === JSON.stringify(EXPECTED_PRO_GAMES),
  "Pro is Capital Reverse, Higher or Lower, the two marathons, M2.7's eight games and Landmark Quiz"
);
check(MODE_TIERS.higherLower === "pro", "Higher or Lower moved to Pro");
check(
  MODE_TIERS.capitalReverse === "pro" && MODES.capitalReverse != null,
  "Capital Reverse is kept as its own Pro game, not folded or retired"
);
// Six Pro games are "coming": their content was hand-compiled, not sourced,
// and a product for students never invents its content.
const EXPECTED_COMING = ["nationalAnimal", "foodOrigin", "city", "river", "mountain", "ocean"];
check(
  JSON.stringify([...COMING_SOON_MODES].sort()) === JSON.stringify([...EXPECTED_COMING].sort()),
  "exactly the six unsourced games are flagged coming"
);
check(
  EXPECTED_COMING.every((m) => isComingSoon(m) && isProMode(m)),
  "...each still listed in the Pro catalog, so Home shows it as SOON"
);
check(
  [
    "flag",
    "capital",
    "shape",
    "locator",
    "capitalReverse",
    "higherLower",
    "currency",
    "language",
    "nameEveryCountry",
    "identifyAllFlags",
  ].every((m) => !isComingSoon(m)),
  "every other game stays playable"
);

// Being a marathon is a property of the GAME, not its price. (It was once
// derived from "is Pro", which routed every new Pro quiz to the marathon
// screen the moment the roster changed.)
check(
  JSON.stringify(MARATHON_MODES) === JSON.stringify(["nameEveryCountry", "identifyAllFlags"]),
  "exactly two marathons"
);
check(
  ["currency", "language", "capitalReverse", "higherLower"].every(
    (m) => isProMode(m) && !MARATHON_MODES.includes(m)
  ),
  "a Pro quiz is not a marathon"
);
check(
  MODE_TIERS.daily === "free" && MODE_TIERS.country === "free",
  "Daily and a country round are never behind the wall"
);

// The catalog and the derived lists cannot drift: every mode is in exactly one.
check(
  FREE_MODES.length + PRO_MODES.length === Object.keys(MODE_TIERS).length,
  "every catalogued mode lands in exactly one of FREE_MODES/PRO_MODES"
);
check(
  FREE_MODES.every((m) => !PRO_MODES.includes(m)),
  "the two lists are disjoint"
);

// Every mode Home can actually launch has to be catalogued, or a game would
// silently escape the tier system the day it is added.
check(
  Object.keys(MODES).every((m) => MODE_TIERS[m] !== undefined),
  "every mode in MODES is catalogued in MODE_TIERS"
);

check(isProMode("nameEveryCountry") === true, "isProMode is true for a pro game");
check(isProMode("flag") === false, "isProMode is false for a free game");
check(
  isProMode("somethingNobodyBuilt") === false,
  "an uncatalogued mode is not pro — the safe failure is letting someone play"
);

// The question itself.
check(
  EXPECTED_FREE_GAMES.every((m) => isUnlocked(m, "free")),
  "free unlocks all four free games"
);
check(
  PRO_MODES.every((m) => !isUnlocked(m, "free")),
  "free does NOT unlock the pro games"
);
check(
  Object.keys(MODE_TIERS).every((m) => isUnlocked(m, "pro")),
  "pro unlocks everything in the catalog"
);
check(
  Object.keys(MODE_TIERS).every((m) => isUnlocked(m)),
  "with no tier passed the default (pro) applies, so nothing is locked today"
);

// A corrupt tier must not decide what someone can play.
check(
  normalizeTier("free") === "free" && normalizeTier("pro") === "pro",
  "valid tiers pass through"
);
check(
  normalizeTier(undefined) === DEFAULT_TIER &&
    normalizeTier(null) === DEFAULT_TIER &&
    normalizeTier("PRO") === DEFAULT_TIER &&
    normalizeTier({}) === DEFAULT_TIER,
  "anything unrecognised falls back to the default tier rather than being trusted"
);
check(
  isUnlocked("nameEveryCountry", "garbage") === true,
  "an unreadable tier resolves through the default rather than answering undefined"
);

check(
  unlockedModes("free").length === FREE_MODES.length,
  "unlockedModes('free') is exactly the free catalog"
);
check(
  unlockedModes("pro").length === Object.keys(MODE_TIERS).length,
  "unlockedModes('pro') is the whole catalog"
);

// The tier rides in settings, and survives a round-trip through storage.
check(DEFAULT_SETTINGS.tier === DEFAULT_TIER, "settings carry the default tier");
check(normalizeSettings({ tier: "free" }).tier === "free", "a stored tier is read back");
check(
  normalizeSettings({ tier: "wizard" }).tier === DEFAULT_TIER,
  "a corrupt stored tier falls back to the default"
);
check(
  normalizeSettings({}).tier === DEFAULT_TIER,
  "settings written before tiers existed still resolve to a valid tier"
);

// The PRO badge's ink pairing, driven through the same tokens the component
// uses — brass is decorative only, so the badge cannot be brass type.
check(
  contrastRatio(colors.emberInk, colors.emberSurface) >= CONTRAST.body,
  "the PRO badge's emberInk on emberSurface clears AA body contrast"
);
check(
  contrastRatio(colors.brass, colors.surfaceRaised) < CONTRAST.body,
  "...which is why the badge is not brass type: brass on cream fails body contrast outright"
);

console.log("\nLeaderboard policy (M2.6 step 1)");
const lbEntries = [
  { userId: "a", displayName: "Amara", value: 300 },
  { userId: "b", displayName: "Bo", value: 500 },
  { userId: "c", displayName: "Chen", value: 500 },
  { userId: "d", displayName: "Dana", value: 100 },
];
const lbRanked = rankLeaderboard(lbEntries, null);
check(
  lbRanked.map((e) => e.userId).join(",") === "b,c,a,d",
  "rankLeaderboard sorts by value descending"
);
check(
  JSON.stringify(lbRanked.map((e) => e.rank)) === JSON.stringify([1, 1, 3, 4]),
  "tied scores share a rank, and the next distinct score skips ahead by the tie count (competition ranking)"
);
check(
  lbRanked.every((e) => e.isYou === false),
  "no currentUserId means nobody is flagged isYou"
);
check(
  rankLeaderboard(lbEntries, "c").find((e) => e.userId === "c").isYou === true &&
    rankLeaderboard(lbEntries, "c").filter((e) => e.isYou).length === 1,
  "isYou flags exactly the matching userId's row"
);
check(
  JSON.stringify(
    rankLeaderboard([
      { userId: "b", value: 500 },
      { userId: "c", value: 500 },
    ]).map((e) => ({
      id: e.userId,
      rank: e.rank,
    }))
  ) ===
    JSON.stringify(
      rankLeaderboard([
        { userId: "c", value: 500 },
        { userId: "b", value: 500 },
      ]).map((e) => ({
        id: e.userId,
        rank: e.rank,
      }))
    ),
  "a tie between two players breaks the same way regardless of input order (deterministic tie-break)"
);
check(rankLeaderboard([], "a").length === 0, "rankLeaderboard tolerates an empty entry list");
check(rankLeaderboard(null, "a").length === 0, "rankLeaderboard tolerates a missing entry list");
check(
  rankLeaderboard([{ userId: "e", displayName: "Eve" }], null)[0].value === 0,
  "an entry with no value is treated as 0 rather than throwing"
);

const lbTop = topWithYou(lbEntries, "d", 2);
check(
  lbTop.rows.length === 2 && lbTop.rows.map((e) => e.userId).join(",") === "b,c",
  "topWithYou returns only the top `limit` ranked rows"
);
check(
  lbTop.you !== null && lbTop.you.userId === "d" && lbTop.youInTop === false,
  "a player outside the top N still gets their own ranked row back, flagged as not in the visible top"
);
const lbTopInside = topWithYou(lbEntries, "b", 2);
check(
  lbTopInside.youInTop === true && lbTopInside.you.userId === "b",
  "a player inside the top N is reported as such"
);
check(
  topWithYou(lbEntries, "nobody-playing").you === null,
  "topWithYou reports no 'you' row when currentUserId matches nothing"
);
check(
  topWithYou(lbEntries, "a").rows.length === Math.min(lbEntries.length, LEADERBOARD_TOP_N),
  "topWithYou defaults its limit to LEADERBOARD_TOP_N"
);
check(
  topWithYou([], "a").rows.length === 0 && topWithYou([], "a").you === null,
  "topWithYou tolerates an empty leaderboard"
);

console.log("\nLeaderboard row mapping (M2.6 step 3)");
check(
  JSON.stringify(entryFromLeaderboardRow({ user_id: "u1", display_name: "Amara", xp: 420 })) ===
    JSON.stringify({ userId: "u1", displayName: "Amara", value: 420 }),
  "entryFromLeaderboardRow maps a leaderboard_global row to the ranking policy's entry shape"
);
check(
  entryFromLeaderboardRow({ user_id: "u2", display_name: "Bo" }).value === 0,
  "a missing xp maps to 0 rather than undefined, so a fresh user_stats row still ranks last, not throwing"
);
check(
  JSON.stringify(entryFromLeaderboardRow(null)) ===
    JSON.stringify({ userId: null, displayName: null, value: 0 }),
  "entryFromLeaderboardRow tolerates a missing row"
);
check(
  rankLeaderboard(
    [
      { user_id: "u1", display_name: "Amara", xp: 300 },
      { user_id: "u2", display_name: "Bo", xp: 500 },
    ].map(entryFromLeaderboardRow),
    "u2"
  )[0].userId === "u2",
  "mapped leaderboard_global rows rank correctly end to end through rankLeaderboard"
);

console.log("\nDaily leaderboard row mapping (M2.6 step 5.2)");
check(
  JSON.stringify(
    entryFromDailyLeaderboardRow({
      user_id: "u1",
      display_name: "Amara",
      daily_date: "2026-09-21",
      score: 9,
    })
  ) === JSON.stringify({ userId: "u1", displayName: "Amara", value: 9 }),
  "entryFromDailyLeaderboardRow maps a leaderboard_daily row's score to the ranking policy's entry shape"
);
check(
  entryFromDailyLeaderboardRow({ user_id: "u2", display_name: "Bo" }).value === 0,
  "a missing score maps to 0 rather than undefined, so a row from before scoring existed still ranks last, not throwing"
);
check(
  JSON.stringify(entryFromDailyLeaderboardRow(null)) ===
    JSON.stringify({ userId: null, displayName: null, value: 0 }),
  "entryFromDailyLeaderboardRow tolerates a missing row"
);
check(
  rankLeaderboard(
    [
      { user_id: "u1", display_name: "Amara", score: 6 },
      { user_id: "u2", display_name: "Bo", score: 10 },
    ].map(entryFromDailyLeaderboardRow),
    "u2"
  )[0].userId === "u2",
  "mapped leaderboard_daily rows rank correctly end to end through rankLeaderboard"
);

console.log("\nDaily share card text (M2.6 step 6.1)");
check(
  buildDailyShareText({ score: 5, total: 6 }) ===
    "I scored 5/6 on today's Worldwise Daily Challenge 🌍",
  "buildDailyShareText renders a plain score/total line with no streak or rank"
);
check(
  buildDailyShareText({ score: 5, total: 6, streak: 7 }) ===
    "I scored 5/6 on today's Worldwise Daily Challenge 🌍\n🔥 7-day streak",
  "buildDailyShareText adds a streak line when a positive streak is given"
);
check(
  buildDailyShareText({ score: 5, total: 6, rank: 12 }) ===
    "I scored 5/6 on today's Worldwise Daily Challenge 🌍\nRanked #12 today",
  "buildDailyShareText adds a rank line when a positive rank is given"
);
check(
  buildDailyShareText({ score: 5, total: 6, streak: 7, rank: 12 }) ===
    "I scored 5/6 on today's Worldwise Daily Challenge 🌍\n🔥 7-day streak\nRanked #12 today",
  "buildDailyShareText includes both streak and rank when both are given"
);
check(
  buildDailyShareText({ score: 5, total: 6, streak: 0, rank: 0 }) ===
    "I scored 5/6 on today's Worldwise Daily Challenge 🌍",
  "a zero streak or rank is omitted rather than printed as '0-day streak'/'Ranked #0'"
);
check(
  buildDailyShareText({ score: -3, total: 6 }) ===
    "I scored 0/6 on today's Worldwise Daily Challenge 🌍",
  "a negative score clamps to 0 rather than printing"
);
check(
  buildDailyShareText({ score: 9, total: 6 }) ===
    "I scored 6/6 on today's Worldwise Daily Challenge 🌍",
  "a score above total clamps to total rather than overrunning it"
);
check(
  buildDailyShareText() === "I scored 0/0 on today's Worldwise Daily Challenge 🌍",
  "buildDailyShareText tolerates being called with no arguments at all"
);

console.log("\nCurrency Quiz (M2.7 step 1)");
check(
  COUNTRIES.every((c) => currencyFor(c.code) !== null),
  "every COUNTRIES code has a currency entry"
);
check(
  Object.values(CURRENCY_BY_CODE).every(
    (c) =>
      typeof c.name === "string" &&
      c.name.length > 0 &&
      typeof c.iso === "string" &&
      c.iso.length === 3
  ),
  "every currency entry carries a non-empty name and a 3-letter ISO code"
);
check(
  CURRENCY_NAMES.length > OPTIONS_PER_QUESTION * 2,
  "enough distinct currency names to fill a round's distractors"
);
check(MODES.currency != null && MODES.currency.accent != null, "the mode is registered and themed");
check(MODE_TIERS.currency === "pro", "Currency Quiz is a Pro game");
check(PRO_MODES.includes("currency"), "...and shows up in the derived Pro list");

const currencyRound = buildRound("currency", "all", ROUND_LENGTH);
check(currencyRound.length === ROUND_LENGTH, "a currency round is a full round");
check(
  currencyRound.every((q) => q.type === "currency" && q.options.length === OPTIONS_PER_QUESTION),
  "every question has four options"
);
check(
  currencyRound.every((q) => q.options.includes(q.correct)),
  "the correct currency is always among the options"
);
check(
  currencyRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a currency name across its own options — a shared currency " +
    "(Euro, the CFA francs, the East Caribbean dollar) must never show twice as if " +
    "two different answers were offered"
);
check(
  currencyRound.every((q) => q.correct === currencyFor(q.country.code).name),
  "the correct answer always matches this country's own currency"
);

// Portugal shares the euro with two dozen other countries: this is the case
// the dedup-by-name distractor logic exists for. Narrowing the pool to just
// Portugal pins the fix rather than hoping a random round happens to draw a
// eurozone target.
const ptRound = buildRound("currency", "all", 1, { only: ["pt"] });
check(
  ptRound.length === 1 && new Set(ptRound[0].options).size === ptRound[0].options.length,
  "a eurozone target still gets four visually distinct options"
);
check(ptRound[0].correct === "Euro", "...with Euro correctly named as Portugal's currency");

console.log("\nLanguage Quiz (M2.7 step 2)");
check(
  COUNTRIES.every((c) => languageFor(c.code) !== null),
  "every COUNTRIES code has a language entry"
);
check(
  Object.values(LANGUAGE_BY_CODE).every((name) => typeof name === "string" && name.length > 0),
  "every language entry carries a non-empty name"
);
check(
  LANGUAGE_NAMES.length > OPTIONS_PER_QUESTION * 2,
  "enough distinct language names to fill a round's distractors"
);
check(MODES.language != null && MODES.language.accent != null, "the mode is registered and themed");
check(MODE_TIERS.language === "pro", "Language Quiz is a Pro game");
check(PRO_MODES.includes("language"), "...and shows up in the derived Pro list");

const languageRound = buildRound("language", "all", ROUND_LENGTH);
check(languageRound.length === ROUND_LENGTH, "a language round is a full round");
check(
  languageRound.every((q) => q.type === "language" && q.options.length === OPTIONS_PER_QUESTION),
  "every question has four options"
);
check(
  languageRound.every((q) => q.options.includes(q.correct)),
  "the correct language is always among the options"
);
check(
  languageRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a language name across its own options — a shared language " +
    "(English, Arabic, French, Spanish...) must never show twice as if two different " +
    "answers were offered"
);
check(
  languageRound.every((q) => q.correct === languageFor(q.country.code)),
  "the correct answer always matches this country's own language"
);

// French is shared across France plus more than a dozen African states: the
// case the dedup-by-name distractor logic exists for. Narrowing the pool to
// just France pins the fix rather than hoping a random round happens to draw
// a Francophone target.
const frRound = buildRound("language", "all", 1, { only: ["fr"] });
check(
  frRound.length === 1 && new Set(frRound[0].options).size === frRound[0].options.length,
  "a widely-shared-language target still gets four visually distinct options"
);
check(frRound[0].correct === "French", "...with French correctly named as France's language");

console.log("\nNational Animal Quiz (M2.7 step 3)");
check(
  COUNTRIES.every((c) => nationalAnimalFor(c.code) !== null),
  "every COUNTRIES code has a national animal entry"
);
check(
  Object.values(NATIONAL_ANIMAL_BY_CODE).every(
    (name) => typeof name === "string" && name.length > 0
  ),
  "every national animal entry carries a non-empty name"
);
check(
  NATIONAL_ANIMAL_NAMES.length > OPTIONS_PER_QUESTION * 2,
  "enough distinct national animal names to fill a round's distractors"
);
check(
  MODES.nationalAnimal != null && MODES.nationalAnimal.accent != null,
  "the mode is registered and themed"
);
check(MODE_TIERS.nationalAnimal === "pro", "National Animal Quiz is a Pro game");
check(PRO_MODES.includes("nationalAnimal"), "...and shows up in the derived Pro list");

const nationalAnimalRound = buildRound("nationalAnimal", "all", ROUND_LENGTH);
check(nationalAnimalRound.length === ROUND_LENGTH, "a national animal round is a full round");
check(
  nationalAnimalRound.every(
    (q) => q.type === "nationalAnimal" && q.options.length === OPTIONS_PER_QUESTION
  ),
  "every question has four options"
);
check(
  nationalAnimalRound.every((q) => q.options.includes(q.correct)),
  "the correct national animal is always among the options"
);
check(
  nationalAnimalRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a national animal name across its own options — a shared animal " +
    "(the many lions, the three Gulf states' Arabian oryx) must never show twice as if " +
    "two different answers were offered"
);
check(
  nationalAnimalRound.every((q) => q.correct === nationalAnimalFor(q.country.code)),
  "the correct answer always matches this country's own national animal"
);

// The lion is shared across nearly twenty of these entries (Belgium through
// the UK): the case the dedup-by-name distractor logic exists for. Narrowing
// the pool to just the UK pins the fix rather than hoping a random round
// happens to draw a lion-sharing target.
const gbRound = buildRound("nationalAnimal", "all", 1, { only: ["gb"] });
check(
  gbRound.length === 1 && new Set(gbRound[0].options).size === gbRound[0].options.length,
  "a lion-sharing target still gets four visually distinct options"
);
check(gbRound[0].correct === "Lion", "...with Lion correctly named as the UK's national animal");

console.log("\nFood Origin Quiz (M2.7 step 4)");
check(
  COUNTRIES.every((c) => foodOriginFor(c.code) !== null),
  "every COUNTRIES code has a food origin entry"
);
check(
  Object.values(FOOD_ORIGIN_BY_CODE).every((name) => typeof name === "string" && name.length > 0),
  "every food origin entry carries a non-empty name"
);
check(
  FOOD_NAMES.length > OPTIONS_PER_QUESTION * 2,
  "enough distinct dish names to fill a round's distractors"
);
check(
  MODES.foodOrigin != null && MODES.foodOrigin.accent != null,
  "the mode is registered and themed"
);
check(MODE_TIERS.foodOrigin === "pro", "Food Origin Quiz is a Pro game");
check(PRO_MODES.includes("foodOrigin"), "...and shows up in the derived Pro list");

const foodOriginRound = buildRound("foodOrigin", "all", ROUND_LENGTH);
check(foodOriginRound.length === ROUND_LENGTH, "a food origin round is a full round");
check(
  foodOriginRound.every(
    (q) => q.type === "foodOrigin" && q.options.length === OPTIONS_PER_QUESTION
  ),
  "every question has four options"
);
check(
  foodOriginRound.every((q) => q.options.includes(q.correct)),
  "the correct dish is always among the options"
);
check(
  foodOriginRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a dish name across its own options — a shared or disputed dish " +
    "(Jollof rice, pavlova, arepas, couscous) must never show twice as if two different " +
    "answers were offered"
);
check(
  foodOriginRound.every((q) => q.correct === foodOriginFor(q.country.code)),
  "the correct answer always matches this country's own dish"
);

// Jollof rice is claimed by both Ghana and Nigeria — the real, well-known
// "Jollof wars" rivalry, and the case the dedup-by-name distractor logic
// exists for. Narrowing the pool to just Nigeria pins the fix rather than
// hoping a random round happens to draw both claimants together.
const ngRound = buildRound("foodOrigin", "all", 1, { only: ["ng"] });
check(
  ngRound.length === 1 && new Set(ngRound[0].options).size === ngRound[0].options.length,
  "a jointly-claimed dish target still gets four visually distinct options"
);
check(
  ngRound[0].correct === "Jollof rice",
  "...with Jollof rice correctly named as Nigeria's dish"
);

console.log("\nCity Quiz (M2.7 step 5)");
check(
  COUNTRIES.every((c) => largestCityFor(c.code) !== null),
  "every COUNTRIES code has a largest-city entry"
);
check(
  Object.values(LARGEST_CITY_BY_CODE).every((name) => typeof name === "string" && name.length > 0),
  "every city entry carries a non-empty name"
);
check(
  CITY_NAMES.length > OPTIONS_PER_QUESTION * 2,
  "enough distinct city names to fill a round's distractors"
);
check(MODES.city != null && MODES.city.accent != null, "the mode is registered and themed");
check(MODE_TIERS.city === "pro", "City Quiz is a Pro game");
check(PRO_MODES.includes("city"), "...and shows up in the derived Pro list");

const cityRound = buildRound("city", "all", ROUND_LENGTH);
check(cityRound.length === ROUND_LENGTH, "a city round is a full round");
check(
  cityRound.every((q) => q.type === "city" && q.options.length === OPTIONS_PER_QUESTION),
  "every question has four options"
);
check(
  cityRound.every((q) => q.options.includes(q.correct)),
  "the correct city is always among the options"
);
check(
  cityRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a city name across its own options"
);
check(
  cityRound.every((q) => q.correct === largestCityFor(q.country.code)),
  "the correct answer always matches this country's own largest city"
);

// This is the whole reason the mode exists rather than reusing `capital`
// (see cities.js and ROADMAP.md's own warning on this step): a meaningful
// chunk of the catalog has to genuinely diverge from COUNTRIES' capital
// field, or City Quiz is Capital Quiz with extra steps.
const divergentCities = COUNTRIES.filter((c) => largestCityFor(c.code) !== c.capital);
check(
  divergentCities.length >= 30,
  `at least 30 countries' largest city differs from their capital (found ${divergentCities.length})`
);

// Turkey is the textbook case: Ankara is the capital, Istanbul is by far the
// largest city. Narrowing the pool to just Turkey pins that the engine
// actually surfaces the city fact rather than silently falling back to the
// capital.
const trRound = buildRound("city", "all", 1, { only: ["tr"] });
check(
  trRound.length === 1 && trRound[0].correct === "Istanbul",
  "Turkey's largest-city question names Istanbul, not the capital Ankara"
);
check(
  trRound[0].correct !== trRound[0].country.capital,
  "...and that answer is genuinely distinct from the capital field"
);

console.log("\nRivers data model (M2.7 step 6.1)");
// Step 6.1 only: the pure FEATURE-keyed data model, not yet wired into
// buildOne()/MODES — that's step 6.2. These checks pin the shape the engine
// step will rely on, rather than exercising a round.
check(
  RIVERS.every((r) => typeof r.name === "string" && r.name.length > 0),
  "every river carries a non-empty name"
);
check(new Set(RIVERS.map((r) => r.name)).size === RIVERS.length, "no two rivers share a name");
check(
  RIVERS.every((r) => Array.isArray(r.countries) && r.countries.length >= 2),
  "every river touches at least two countries — the whole reason this is a feature-keyed file"
);
check(
  RIVERS.every((r) => new Set(r.countries).size === r.countries.length),
  "no river lists the same country twice"
);
const riverValidCodes = new Set(COUNTRIES.map((c) => c.code));
check(
  RIVERS.every((r) => r.countries.every((code) => riverValidCodes.has(code))),
  "every country code named by a river actually exists in COUNTRIES"
);
check(
  RIVER_NAMES.length === RIVERS.length && RIVER_NAMES.includes("Nile"),
  "RIVER_NAMES mirrors the catalog"
);
check(
  countriesForRiver("Nile").includes("eg") && countriesForRiver("Nile").includes("ug"),
  "countriesForRiver looks up a river's countries by name"
);
check(countriesForRiver("Not A River") === null, "an unknown river name resolves to null");
check(
  riversThrough("eg").includes("Nile") && riversThrough("cz").includes("Elbe"),
  "riversThrough looks up a country's rivers by code"
);
check(
  riversThrough("ws").length === 0,
  "a country with no catalogued river resolves to an empty list"
);

console.log("\nRiver Quiz engine integration (M2.7 step 6.2)");
check(MODES.river != null && MODES.river.accent != null, "the mode is registered and themed");
check(MODE_TIERS.river === "pro", "River Quiz is a Pro game");
check(PRO_MODES.includes("river"), "...and shows up in the derived Pro list");

const riverRound = buildRound("river", "all", ROUND_LENGTH);
check(riverRound.length === ROUND_LENGTH, "a river round is a full round");
check(
  riverRound.every((q) => q.type === "river" && q.options.length === OPTIONS_PER_QUESTION),
  "every question has four options"
);
check(
  riverRound.every((q) => q.options.includes(q.correct)),
  "the correct country is always among the options"
);
check(
  riverRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a country name across its own options"
);
check(
  riverRound.every((q) => countriesForRiver(q.river).includes(q.country.code)),
  "the correct country is genuinely one the named river flows through"
);
check(
  riverRound.every((q) => {
    const flowsThrough = new Set(countriesForRiver(q.river));
    return q.options.every((name) => {
      const c = COUNTRIES.find((cc) => cc.name === name);
      return name === q.correct || (c && !flowsThrough.has(c.code));
    });
  }),
  "every distractor is a country the river does NOT flow through — any country it " +
    "does touch would also be a correct answer"
);
check(
  riverRound.every((q) => RIVER_NAMES.includes(q.river)),
  "every question's river comes from the catalog"
);

// The Nile touches ten countries. Building many full-catalog rounds and
// collecting whichever one happens to ask about the Nile pins that `correct`
// genuinely varies across plays rather than always naming the same country —
// without reaching for buildOne() directly, which the engine keeps internal.
const nileQuestions = [];
for (let i = 0; i < 60 && nileQuestions.length < 15; i++) {
  const q = buildRound("river", "all", RIVERS.length).find((q) => q.river === "Nile");
  if (q) nileQuestions.push(q);
}
check(nileQuestions.length > 5, "enough sampled Nile questions to check variation");
check(
  nileQuestions.every((q) => countriesForRiver("Nile").includes(q.country.code)),
  "every Nile question names one of the Nile's own countries"
);
check(
  new Set(nileQuestions.map((q) => q.country.code)).size > 1,
  "...and which one varies across repeated questions rather than being fixed"
);

console.log("\nMountains data model (M2.7 step 7.1)");
// Step 7.1 only: the pure FEATURE-keyed data model, not yet wired into
// buildOne()/MODES — mirroring Rivers' own step 6.1. These checks pin the
// shape the engine step (7.2) will rely on, rather than exercising a round.
check(
  MOUNTAIN_RANGES.every((r) => typeof r.name === "string" && r.name.length > 0),
  "every range carries a non-empty name"
);
check(
  new Set(MOUNTAIN_RANGES.map((r) => r.name)).size === MOUNTAIN_RANGES.length,
  "no two ranges share a name"
);
check(
  MOUNTAIN_RANGES.every((r) => Array.isArray(r.countries) && r.countries.length >= 2),
  "every range crosses at least two countries — the whole reason this is a feature-keyed file"
);
check(
  MOUNTAIN_RANGES.every((r) => new Set(r.countries).size === r.countries.length),
  "no range lists the same country twice"
);
const rangeValidCodes = new Set(COUNTRIES.map((c) => c.code));
check(
  MOUNTAIN_RANGES.every((r) => r.countries.every((code) => rangeValidCodes.has(code))),
  "every country code named by a range actually exists in COUNTRIES"
);
check(
  MOUNTAIN_RANGE_NAMES.length === MOUNTAIN_RANGES.length && MOUNTAIN_RANGE_NAMES.includes("Andes"),
  "MOUNTAIN_RANGE_NAMES mirrors the catalog"
);
check(
  countriesForRange("Andes").includes("pe") && countriesForRange("Andes").includes("ar"),
  "countriesForRange looks up a range's countries by name"
);
check(countriesForRange("Not A Range") === null, "an unknown range name resolves to null");
check(
  rangesThrough("fr").includes("Alps") && rangesThrough("fr").includes("Pyrenees"),
  "rangesThrough looks up a country's ranges by code"
);
check(
  rangesThrough("ws").length === 0,
  "a country with no catalogued range resolves to an empty list"
);

console.log("\nMountain Quiz engine integration (M2.7 step 7.2)");
check(MODES.mountain != null && MODES.mountain.accent != null, "the mode is registered and themed");
check(MODE_TIERS.mountain === "pro", "Mountain Quiz is a Pro game");
check(PRO_MODES.includes("mountain"), "...and shows up in the derived Pro list");

const mountainRound = buildRound("mountain", "all", ROUND_LENGTH);
check(mountainRound.length === ROUND_LENGTH, "a mountain round is a full round");
check(
  mountainRound.every((q) => q.type === "mountain" && q.options.length === OPTIONS_PER_QUESTION),
  "every question has four options"
);
check(
  mountainRound.every((q) => q.options.includes(q.correct)),
  "the correct country is always among the options"
);
check(
  mountainRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a country name across its own options"
);
check(
  mountainRound.every((q) => countriesForRange(q.range).includes(q.country.code)),
  "the correct country is genuinely one the named range crosses"
);
check(
  mountainRound.every((q) => {
    const crosses = new Set(countriesForRange(q.range));
    return q.options.every((name) => {
      const c = COUNTRIES.find((cc) => cc.name === name);
      return name === q.correct || (c && !crosses.has(c.code));
    });
  }),
  "every distractor is a country the range does NOT cross — any country it " +
    "does cross would also be a correct answer"
);
check(
  mountainRound.every((q) => MOUNTAIN_RANGE_NAMES.includes(q.range)),
  "every question's range comes from the catalog"
);

// The Andes cross seven countries. Building many full-catalog rounds and
// collecting whichever one happens to ask about the Andes pins that `correct`
// genuinely varies across plays rather than always naming the same country —
// without reaching for buildOne() directly, which the engine keeps internal.
const andesQuestions = [];
for (let i = 0; i < 60 && andesQuestions.length < 15; i++) {
  const q = buildRound("mountain", "all", MOUNTAIN_RANGES.length).find((q) => q.range === "Andes");
  if (q) andesQuestions.push(q);
}
check(andesQuestions.length > 5, "enough sampled Andes questions to check variation");
check(
  andesQuestions.every((q) => countriesForRange("Andes").includes(q.country.code)),
  "every Andes question names one of the Andes' own countries"
);
check(
  new Set(andesQuestions.map((q) => q.country.code)).size > 1,
  "...and which one varies across repeated questions rather than being fixed"
);

console.log("\nOceans data model (M2.7 step 8.1)");
// Step 8.1 only: the pure FEATURE-keyed data model, not yet wired into
// buildOne()/MODES — mirroring Rivers' (6.1) and Mountains' (7.1) own first
// steps. These checks pin the shape the engine step (8.2) will rely on,
// rather than exercising a round.
check(
  OCEANS.every((o) => typeof o.name === "string" && o.name.length > 0),
  "every ocean carries a non-empty name"
);
check(new Set(OCEANS.map((o) => o.name)).size === OCEANS.length, "no two oceans share a name");
check(
  OCEANS.every((o) => Array.isArray(o.countries) && o.countries.length >= 2),
  "every ocean borders at least two countries — the whole reason this is a feature-keyed file"
);
check(
  OCEANS.every((o) => new Set(o.countries).size === o.countries.length),
  "no ocean lists the same country twice"
);
const oceanValidCodes = new Set(COUNTRIES.map((c) => c.code));
check(
  OCEANS.every((o) => o.countries.every((code) => oceanValidCodes.has(code))),
  "every country code named by an ocean actually exists in COUNTRIES"
);
check(
  OCEAN_NAMES.length === OCEANS.length && OCEAN_NAMES.includes("Pacific Ocean"),
  "OCEAN_NAMES mirrors the catalog"
);
check(
  countriesForOcean("Pacific Ocean").includes("jp") &&
    countriesForOcean("Pacific Ocean").includes("cl"),
  "countriesForOcean looks up an ocean's countries by name"
);
check(countriesForOcean("Not An Ocean") === null, "an unknown ocean name resolves to null");
check(
  oceansThrough("za").includes("Atlantic Ocean") && oceansThrough("za").includes("Indian Ocean"),
  "oceansThrough looks up a country's oceans by code — South Africa borders both"
);
check(oceansThrough("ch").length === 0, "a landlocked country resolves to an empty list");

console.log("\nOcean Quiz engine integration (M2.7 step 8.2)");
check(MODES.ocean != null && MODES.ocean.accent != null, "the mode is registered and themed");
check(MODE_TIERS.ocean === "pro", "Ocean Quiz is a Pro game");
check(PRO_MODES.includes("ocean"), "...and shows up in the derived Pro list");

const oceanRound = buildRound("ocean", "all", ROUND_LENGTH);
check(
  oceanRound.length === ROUND_LENGTH,
  "an ocean round is a full round, even though OCEANS has fewer entries than ROUND_LENGTH"
);
check(
  oceanRound.every((q) => q.type === "ocean" && q.options.length === OPTIONS_PER_QUESTION),
  "every question has four options"
);
check(
  oceanRound.every((q) => q.options.includes(q.correct)),
  "the correct country is always among the options"
);
check(
  oceanRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a country name across its own options"
);
check(
  oceanRound.every((q) => countriesForOcean(q.ocean).includes(q.country.code)),
  "the correct country is genuinely one that borders the named ocean"
);
check(
  oceanRound.every((q) => {
    const borders = new Set(countriesForOcean(q.ocean));
    return q.options.every((name) => {
      const c = COUNTRIES.find((cc) => cc.name === name);
      return name === q.correct || (c && !borders.has(c.code));
    });
  }),
  "every distractor is a country the ocean does NOT border — any country it " +
    "does border would also be a correct answer"
);
check(
  oceanRound.every((q) => OCEAN_NAMES.includes(q.ocean)),
  "every question's ocean comes from the catalog"
);

// The Pacific borders 40 countries. Building many full-catalog rounds and
// collecting whichever one happens to ask about the Pacific pins that
// `correct` genuinely varies across plays rather than always naming the same
// country — without reaching for buildOne() directly, which the engine keeps
// internal.
const pacificQuestions = [];
for (let i = 0; i < 60 && pacificQuestions.length < 15; i++) {
  const q = buildRound("ocean", "all", OCEANS.length).find((q) => q.ocean === "Pacific Ocean");
  if (q) pacificQuestions.push(q);
}
check(pacificQuestions.length > 5, "enough sampled Pacific questions to check variation");
check(
  pacificQuestions.every((q) => countriesForOcean("Pacific Ocean").includes(q.country.code)),
  "every Pacific question names one of the Pacific's own countries"
);
check(
  new Set(pacificQuestions.map((q) => q.country.code)).size > 1,
  "...and which one varies across repeated questions rather than being fixed"
);

console.log("Practice preferences policy (M2.8 step 1)");
check(
  isValidFocusRegion("Africa") && isValidFocusRegion("Oceania"),
  "isValidFocusRegion accepts every learning-path region"
);
check(
  !isValidFocusRegion("Antarctica") && !isValidFocusRegion(""),
  "isValidFocusRegion rejects an unknown or empty region"
);
check(
  DIFFICULTIES.every((d) => isValidPracticeDifficulty(d.key)),
  "isValidPracticeDifficulty accepts every difficulty tier's key"
);
check(!isValidPracticeDifficulty("extreme"), "isValidPracticeDifficulty rejects an unknown tier");
check(
  isValidStreakGoal(STREAK_GOAL_MIN) && isValidStreakGoal(STREAK_GOAL_MAX),
  "isValidStreakGoal accepts its own min/max bounds"
);
check(
  !isValidStreakGoal(STREAK_GOAL_MIN - 1) && !isValidStreakGoal(STREAK_GOAL_MAX + 1),
  "isValidStreakGoal rejects just outside its bounds"
);
check(
  !isValidStreakGoal(0) &&
    !isValidStreakGoal(7.5) &&
    !isValidStreakGoal("7") &&
    !isValidStreakGoal(null),
  "isValidStreakGoal rejects zero, a fraction, a string, and null"
);
check(
  JSON.stringify(normalizePracticePrefs(undefined)) === JSON.stringify(DEFAULT_PRACTICE_PREFS),
  "normalizePracticePrefs(undefined) falls back to the defaults"
);
check(
  JSON.stringify(normalizePracticePrefs(null)) === JSON.stringify(DEFAULT_PRACTICE_PREFS),
  "normalizePracticePrefs(null) falls back to the defaults"
);
check(
  JSON.stringify(normalizePracticePrefs({}).focusRegions) === "[]",
  "a missing focusRegions normalizes to an empty (no-focus) selection"
);
check(
  JSON.stringify(normalizePracticePrefs({ focusRegions: ["Oceania", "Africa"] }).focusRegions) ===
    JSON.stringify(["Africa", "Oceania"]),
  "normalizePracticePrefs orders focusRegions by the catalog's own display order"
);
check(
  JSON.stringify(normalizePracticePrefs({ focusRegions: ["Africa", "Atlantis"] }).focusRegions) ===
    JSON.stringify(["Africa"]),
  "normalizePracticePrefs drops an unknown region (e.g. a retired one from an old client)"
);
check(
  JSON.stringify(normalizePracticePrefs({ focusRegions: ["Africa", "Africa"] }).focusRegions) ===
    JSON.stringify(["Africa"]),
  "normalizePracticePrefs dedupes a repeated region"
);
check(
  normalizePracticePrefs({ difficulty: "hard" }).difficulty === "hard",
  "normalizePracticePrefs accepts a valid difficulty"
);
check(
  normalizePracticePrefs({ difficulty: "extreme" }).difficulty ===
    DEFAULT_PRACTICE_PREFS.difficulty,
  "normalizePracticePrefs falls back to the default difficulty on an unknown value"
);
check(
  normalizePracticePrefs({ streakGoal: 30 }).streakGoal === 30,
  "normalizePracticePrefs accepts a valid streak goal"
);
check(
  normalizePracticePrefs({ streakGoal: -5 }).streakGoal === null &&
    normalizePracticePrefs({ streakGoal: "30" }).streakGoal === null &&
    normalizePracticePrefs({ streakGoal: 9999 }).streakGoal === null,
  "normalizePracticePrefs falls back to no goal on an invalid streak goal"
);

console.log("Practice preferences cloud sync (M2.8 step 2)");
check(
  JSON.stringify(
    practicePrefsPatchFromPrefs({
      focusRegions: ["Oceania", "Africa"],
      difficulty: "hard",
      streakGoal: 30,
    })
  ) ===
    JSON.stringify({
      difficulty_pref: "hard",
      focus_regions: ["Africa", "Oceania"],
      streak_goal: 30,
    }),
  "practicePrefsPatchFromPrefs maps to the profiles row's own column names, normalized"
);
check(
  JSON.stringify(practicePrefsPatchFromPrefs({ difficulty: "extreme", streakGoal: -5 })) ===
    JSON.stringify({
      difficulty_pref: DEFAULT_PRACTICE_PREFS.difficulty,
      focus_regions: [],
      streak_goal: null,
    }),
  "practicePrefsPatchFromPrefs falls back to defaults for invalid input, like normalizePracticePrefs"
);

check(
  JSON.stringify(practicePrefsFromProfileRow(null)) === JSON.stringify(DEFAULT_PRACTICE_PREFS),
  "practicePrefsFromProfileRow(null) falls back to the defaults (no profile row read yet)"
);
check(
  JSON.stringify(
    practicePrefsFromProfileRow({
      difficulty_pref: "easy",
      focus_regions: ["Asia"],
      streak_goal: 7,
    })
  ) === JSON.stringify({ focusRegions: ["Asia"], difficulty: "easy", streakGoal: 7 }),
  "practicePrefsFromProfileRow reads the profiles row's own columns back into the prefs shape"
);
{
  const prefs = { focusRegions: ["Europe", "Asia"], difficulty: "medium", streakGoal: 14 };
  check(
    JSON.stringify(practicePrefsFromProfileRow(practicePrefsPatchFromPrefs(prefs))) ===
      JSON.stringify(normalizePracticePrefs(prefs)),
    "a patch built from prefs reads back to the same normalized prefs (round-trip)"
  );
}

check(
  JSON.stringify(mergePracticePrefs({ focusRegions: ["Africa"] }, null)) ===
    JSON.stringify(normalizePracticePrefs({ focusRegions: ["Africa"] })),
  "mergePracticePrefs with no cloud row keeps local prefs as-is"
);
check(
  JSON.stringify(
    mergePracticePrefs({ focusRegions: ["Africa"] }, { focusRegions: ["Asia"] }).focusRegions
  ) === JSON.stringify(["Africa", "Asia"]),
  "mergePracticePrefs unions focusRegions from both sides rather than picking one"
);
check(
  mergePracticePrefs({ streakGoal: 10 }, { streakGoal: 30 }).streakGoal === 30,
  "mergePracticePrefs takes the higher streakGoal when both sides set one"
);
check(
  mergePracticePrefs({ streakGoal: 30 }, { streakGoal: null }).streakGoal === 30,
  "mergePracticePrefs keeps local's streakGoal when the cloud has none"
);
check(
  mergePracticePrefs({ streakGoal: null }, { streakGoal: 10 }).streakGoal === 10,
  "mergePracticePrefs takes the cloud's streakGoal when local has none"
);
check(
  mergePracticePrefs({ difficulty: "easy" }, { difficulty: "hard" }).difficulty === "hard",
  "mergePracticePrefs prefers the cloud's difficulty when both sides chose a non-default one"
);
check(
  mergePracticePrefs({ difficulty: "easy" }, {}).difficulty === "easy",
  "mergePracticePrefs keeps local's difficulty when the cloud is still at the default"
);
check(
  mergePracticePrefs({}, { difficulty: "hard" }).difficulty === "hard",
  "mergePracticePrefs takes the cloud's difficulty when local is still at the default"
);

console.log("\nDark scheme (colour-scheme setting + the lamp-turned-low palette)");

// --- the resolver: preference × OS → scheme ---
check(DEFAULT_COLOR_SCHEME === "system", "the default preference follows the OS");
check(
  COLOR_SCHEME_PREFS.join() === "system,light,dark",
  "the preference is exactly system | light | dark"
);
check(resolveColorScheme("system", "dark") === "dark", "system + OS dark → dark");
check(resolveColorScheme("system", "light") === "light", "system + OS light → light");
check(
  resolveColorScheme("system", null) === "light" &&
    resolveColorScheme("system", undefined) === "light" &&
    resolveColorScheme("system", "no-preference") === "light",
  "an OS that reports nothing resolves to light"
);
check(resolveColorScheme("light", "dark") === "light", "a manual light override beats a dark OS");
check(resolveColorScheme("dark", "light") === "dark", "a manual dark override beats a light OS");
check(resolveColorScheme("sepia", "dark") === "dark", "an unknown preference behaves as system");
check(normalizeColorSchemePref("dusk") === "system", "an unknown stored preference falls back");
check(normalizeColorSchemePref("dark") === "dark", "a known preference is kept");
check(
  statusBarStyle("dark") === "light" && statusBarStyle("light") === "dark",
  "status-bar glyphs contrast with the page"
);
check(normalizeSettings(null).colorScheme === "system", "settings default colorScheme to system");
check(
  normalizeSettings({ colorScheme: "dark" }).colorScheme === "dark" &&
    normalizeSettings({ colorScheme: 7 }).colorScheme === "system",
  "settings keep a valid colorScheme and reject junk"
);

// --- every semantic token resolves by scheme ---
const LIGHT = themeFor("light");
const DARK = themeFor("dark");
check(
  Object.keys(LIGHT.colors).sort().join() === Object.keys(DARK.colors).sort().join(),
  "the dark palette defines exactly the same semantic tokens as the light one"
);
check(
  Object.keys(LIGHT.topicAccents).sort().join() === Object.keys(DARK.topicAccents).sort().join(),
  "...and the same topic accents"
);
check(
  MATERIALS.every((n) => DARK.materials[n] != null),
  "...and a dark variant of every material"
);
check(activeScheme() === "light", "the suite (and a first render) starts in light");
check(colors.surface === LIGHT.colors.surface, "the live colors view reads light by default");
setActiveScheme("dark");
check(
  colors.surface === DARK.colors.surface &&
    type.h1.color === DARK.colors.brand &&
    hairline.borderColor === DARK.colors.border &&
    materials.paper.base === DARK.colors.surface &&
    topicAccents.climate === DARK.topicAccents.climate &&
    elevation(2).shadowColor === DARK.colors.shadow,
  "switching scheme re-resolves colors, type, hairline, materials, topics and elevation"
);
check(
  Object.keys({ ...colors }).length === Object.keys(DARK.colors).length,
  "the live view spreads and enumerates like a plain object"
);
setActiveScheme("light");
let themedBuilds = 0;
const themedProbe = themed(() => {
  themedBuilds++;
  return { ground: colors.surface };
});
const probeLight = themedProbe.ground;
setActiveScheme("dark");
const probeDark = themedProbe.ground;
void themedProbe.ground;
setActiveScheme("light");
void themedProbe.ground;
check(
  probeLight === LIGHT.colors.surface && probeDark === DARK.colors.surface,
  "themed() styles resolve against the active scheme"
);
check(themedBuilds === 2, "...built once per scheme, then cached");
check(setActiveScheme("nope") === "light", "an unknown scheme falls back to light");

// Mode accents used as type (the quiz badge eyebrow) must read in both schemes.
for (const scheme of ["light", "dark"]) {
  setActiveScheme(scheme);
  for (const [mode, accent] of Object.entries(modeAccents)) {
    check(
      contrastRatio(accentInk(accent), colors.surfaceRaised) >= CONTRAST.body,
      `${scheme}: the ${mode} badge label reads on the card (accentInk)`
    );
  }
}
setActiveScheme("light");
check(
  accentInk(modeAccents.flag) === modeAccents.flag,
  "a mode accent that reads keeps its own hue"
);
check(
  accentInk(modeAccents.capitalReverse) === colors.emberInk,
  "brass never becomes type on light — it falls back to the eyebrow ink"
);

// --- warm-biased, not neutral grey ---
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
for (const name of ["surface", "surfaceRaised", "surfaceSunken", "text", "textMuted"]) {
  const [r, , b] = rgbOf(DARK.colors[name]);
  check(r > b, `dark ${name} is warm-biased (red over blue), not neutral grey`);
}
for (const ground of DARK_GROUNDS) {
  check(
    contrastRatio(ground, "#000000") < 1.6,
    `dark ground ${ground} is genuinely dark — the lamp is low, not off`
  );
}

// --- the contrast suite, re-run on DARK_GROUNDS ---
// Same contract as LIGHT_GROUNDS: both grounds, every ink, no picking the one
// that passes. Run through the active-scheme functions, so onFill() is tested
// the way the components call it.
setActiveScheme("dark");
const dc = DARK.colors;
check(DARK_GROUNDS.length === 2, "there are two dark grounds, and both get checked");
for (const bg of ["surface", "surfaceRaised", "surfaceSunken"]) {
  check(contrastRatio(dc.text, dc[bg]) >= CONTRAST.body, `dark: body text on ${bg} meets 4.5:1`);
}
for (const ground of DARK_GROUNDS) {
  for (const ink of [
    "text",
    "textSecondary",
    "textMuted",
    "textFaint",
    "brand",
    "link",
    "accent",
    "emberInk",
    "successInk",
    "danger",
  ]) {
    check(
      contrastRatio(dc[ink], ground) >= CONTRAST.body,
      `dark: ${ink} clears body contrast on ${ground}`
    );
  }
  check(
    contrastRatio(dc.success, ground) >= CONTRAST.large,
    `dark: success status clears UI contrast on ${ground}`
  );
  for (const [topic, tint] of Object.entries(DARK.topicAccents)) {
    check(
      contrastRatio(tint, ground) >= CONTRAST.body,
      `dark: the ${topic} topic label clears body contrast on ${ground}`
    );
  }
}
// Labels on fills: the lifted dark fills take nightwood, and onFill() knows.
for (const name of [
  "brand",
  "brandDeep",
  "accent",
  "emberInk",
  "success",
  "danger",
  "brass",
  "accentLight",
]) {
  const fill = dc[name];
  check(
    contrastRatio(onFill(fill), fill) >= CONTRAST.body,
    `dark: a ${name} fill carries its label at 4.5:1 (through onFill)`
  );
}
check(onFill(dc.brand) === dc.brandDeep, "dark: sage pine fills take nightwood ink");
check(
  onFill(dc.success) === onFill(dc.danger),
  "dark: success and danger take the same ink, so one resolved-answer style covers both"
);
for (const [mode, fill] of Object.entries(modeAccents)) {
  check(
    contrastRatio(onFill(fill), fill) >= CONTRAST.body,
    `dark: the ${mode} tile still carries its label at 4.5:1`
  );
}
check(
  contrastRatio(dc.successInk, dc.successSurface) >= CONTRAST.body &&
    contrastRatio(dc.danger, dc.dangerSurface) >= CONTRAST.body &&
    contrastRatio(dc.emberInk, dc.emberSurface) >= CONTRAST.body,
  "dark: each status ink clears body contrast on its own wash"
);
check(
  !String(dc.onFill).includes("rgba") && !String(dc.onFillQuiet).includes("rgba"),
  "dark: neither ink on a dark fill carries alpha"
);
// Materials: dark variants keep every material rule, and type on them still
// clears contrast at the dusk wash's brightest corner.
const darkDuskCorner = compositeOverGlow(
  DARK.materials.dusk.ramp.stops[0].color,
  DARK.materials.dusk.glow[0]
);
check(
  contrastRatio(dc.onFill, darkDuskCorner) >= CONTRAST.body,
  "dark: parchment ink clears body contrast at the dark dusk wash's brightest corner"
);
check(
  materialInk("paper").primary === dc.text &&
    contrastRatio(materialInk("paper").quiet, dc.surface) >= CONTRAST.body,
  "dark: paper (now bark) carries parchment ink, and its quiet ink still reads"
);
for (const name of MATERIALS) {
  const m = DARK.materials[name];
  const glow = m.glow ?? [];
  if (glow.length > 1) {
    const corners = new Set(glow.map((g) => `${Math.round(g.cx)},${Math.round(g.cy)}`));
    check(corners.size === 1, `dark ${name}: light still enters from one corner`);
  }
  const stripes = [...(m.weave ?? []), ...(m.grain ?? [])];
  const periods = stripes.map((s) => s.period);
  check(new Set(periods).size === periods.length, `dark ${name}: no two stripe periods are equal`);
}
check(
  DARK.materials.paper.weave.every((w) => w.opacity <= 0.04),
  "dark: the paper weave stays at or under 4%"
);
check(
  MATERIALS.filter((n) => n !== "lantern").every((n) =>
    /^#[0-9A-Fa-f]{6}$/.test(DARK.materials[n].base)
  ),
  "dark: every ground material has an opaque base colour"
);
// The map is already the dark stage: identical in both schemes, and it reads
// against both page grounds by hue and frame rather than needing to change.
const mapSnapshot = JSON.stringify(map);
setActiveScheme("light");
check(JSON.stringify(map) === mapSnapshot, "the map tokens are identical in both schemes");
check(map.stage === LIGHT.colors.brand, "the map stage stays pine even when brand lifts to sage");
for (const ink of [map.onMap, map.onMapQuiet]) {
  check(
    contrastRatio(ink, map.ocean) >= CONTRAST.body && contrastRatio(ink, map.land) >= CONTRAST.body,
    `map ink ${ink} reads on ocean and land, in either scheme`
  );
}
setActiveScheme("light");

console.log("\nQuestions per game (10 by default, Pro chooses 2 to unlimited)");
check(ROUND_LENGTH === 10, "a round is 10 questions by default");
check(DAILY_LENGTH === 6, "...while the Daily Challenge keeps its own length");
check(buildDaily().length === DAILY_LENGTH, "...and the Daily really is built at that length");

// Validation / clamping.
check(normalizeQuestionCount(undefined) === ROUND_LENGTH, "no stored value → the default");
check(normalizeQuestionCount("lots") === ROUND_LENGTH, "junk → the default");
check(normalizeQuestionCount(NaN) === ROUND_LENGTH, "NaN → the default");
check(normalizeQuestionCount(1) === QUESTION_COUNT_MIN, "below the minimum clamps up to 2");
check(normalizeQuestionCount(-40) === QUESTION_COUNT_MIN, "negative clamps up to 2");
check(
  normalizeQuestionCount(10000) === QUESTION_COUNT_STEPS[QUESTION_COUNT_STEPS.length - 1],
  "above the top rung clamps down to it (unlimited is chosen explicitly, not by overflow)"
);
check(normalizeQuestionCount(7.6) === 8, "fractions round to a whole question count");
check(normalizeQuestionCount("15") === 15, "a numeric string from storage is accepted");
check(normalizeQuestionCount(UNLIMITED) === UNLIMITED, "unlimited survives");
check(
  normalizeSettings({}).questionCount === ROUND_LENGTH &&
    normalizeSettings({ questionCount: UNLIMITED }).questionCount === UNLIMITED &&
    normalizeSettings({ questionCount: 0 }).questionCount === QUESTION_COUNT_MIN,
  "settings normalize the stored question count"
);

// The gate: free plays the fixed length whatever the preference says.
check(FEATURE_TIERS.questionCount === "pro", "choosing the question count is a Pro feature");
check(
  !hasFeature("questionCount", "free") && hasFeature("questionCount", "pro"),
  "...free lacks it"
);
check(!hasFeature("nonsense", "pro"), "an uncatalogued feature is never granted, even to pro");
check(roundLengthFor(25, "free") === ROUND_LENGTH, "free: a stored 25 still plays 10");
check(
  roundLengthFor(UNLIMITED, "free") === ROUND_LENGTH,
  "free: a stored unlimited still plays 10"
);
check(roundLengthFor(25, "pro") === 25, "pro: the chosen length is used");
check(roundLengthFor(1, "pro") === QUESTION_COUNT_MIN, "pro: still clamped to the minimum");
check(
  roundLengthFor(UNLIMITED, "pro") === Infinity,
  "pro: unlimited reaches buildRound as Infinity"
);

// The stepper ladder.
check(
  stepQuestionCount(10, 1) === 15 && stepQuestionCount(10, -1) === 8,
  "the stepper walks rungs"
);
check(
  stepQuestionCount(7, 1) === 8 && stepQuestionCount(7, -1) === 5,
  "an off-ladder value steps to the next rung"
);
check(stepQuestionCount(100, 1) === UNLIMITED, "one step past the top rung is unlimited");
check(stepQuestionCount(UNLIMITED, 1) === UNLIMITED, "...and unlimited is the ceiling");
check(
  stepQuestionCount(UNLIMITED, -1) === 100,
  "stepping down from unlimited lands on the top rung"
);
check(stepQuestionCount(2, -1) === 2, "2 is the floor");
check(
  describeQuestionCount(UNLIMITED) === "Unlimited" && describeQuestionCount(5) === "5 questions",
  "the readout names the length"
);

// The setting reaches buildRound, finite counts and unlimited alike.
check(buildRound("flag", "all", 3).length === 3, "a 3-question round is 3 questions");
check(buildRound("capital", "all", 25).length === 25, "a 25-question round is 25 questions");
for (const mode of ["flag", "capital", "shape", "locator"]) {
  const pool = poolFor(mode, "all");
  const r = buildRound(mode, "all", Infinity);
  check(
    r.length === pool.length && new Set(r.map((q) => q.country.code)).size === r.length,
    `${mode}: unlimited is every country in the pool once (${r.length}), never an endless repeat`
  );
}
for (const mode of ["river", "mountain", "ocean", "higherLower", "currency"]) {
  const r = buildRound(mode, "all", Infinity);
  check(
    Number.isFinite(r.length) && r.length >= ROUND_LENGTH,
    `${mode}: unlimited resolves to a finite, full-sized round (${r.length})`
  );
}
check(
  buildRound("flag", "all", Infinity, { regions: ["Europe"] }).every(
    (q) => q.country.region === "Europe"
  ),
  "unlimited respects the player's focus regions"
);
check(
  buildRound("flag", "all", Infinity, { only: ["fr", "de", "jp"] }).length === 3,
  "unlimited Review practice is exactly the weak set, once each"
);

console.log("\nName Every Country — stopwatch");
check(marathonClock("nameEveryCountry") === "stopwatch", "Name Every Country runs on a stopwatch");
check(
  marathonClock("identifyAllFlags") === "stopwatch",
  "Identify All Flags is a stopwatch too — no Pro game has a countdown"
);

const SW_TARGETS = ["fr", "de", "jp", "br", "kE"];
const codeMatch = (v, code) => v === code;
let sw = startRun({ tier: "easy", targets: SW_TARGETS, now: 1000, durationMs: null });
check(isStopwatch(sw) && sw.durationMs === null, "durationMs: null starts a stopwatch run");
check(
  !isStopwatch(startRun({ tier: "easy", targets: SW_TARGETS, now: 0 })),
  "an omitted duration is still the default countdown — existing callers unchanged"
);
check(remainingMs(sw, 10_000_000) === Infinity, "a stopwatch never runs out of time");
check(!isOver(sw, 1000 + 60 * 60 * 1000), "...so an hour in, the run is still going");
check(elapsedMs(sw, 1000 + 42_000) === 42_000, "elapsed counts up from the start");
check(
  elapsedMs(sw, 1000 + 2 * 60 * 60 * 1000) === 2 * 60 * 60 * 1000,
  "...uncapped — there is no duration to clamp to"
);

sw = submitAnswer(sw, "fr", { now: 2000, isMatch: codeMatch }).run;
sw = submitAnswer(sw, "nope", { now: 3000, isMatch: codeMatch }).run; // de wrong
sw = skipTarget(sw, 4000); // jp skipped
sw = endRun(sw, 61_000); // stopped by hand before br/kE were shown
check(isOver(sw, 61_000), "ending a stopwatch run by hand ends it");
check(elapsedMs(sw, 999_999) === 60_000, "the completion time is frozen at the stop");
const swCountries = marathonResultCountries(sw);
check(
  JSON.stringify(swCountries) ===
    JSON.stringify([
      { code: "fr", correct: true },
      { code: "de", correct: false },
      { code: "jp", correct: false },
    ]),
  "prompted: named + shown-and-missed (wrong or skipped); never-shown targets are NOT misses"
);
const swRound = marathonRoundResult(sw, { mode: "nameEveryCountry", now: 61_000 });
check(
  swRound.mode === "nameEveryCountry" &&
    swRound.score === 1 &&
    swRound.total === SW_TARGETS.length &&
    swRound.timed === true &&
    swRound.xp === 0 &&
    swRound.elapsedMs === 60_000,
  "the round result is 'X of N named', timed, with its completion time and no round XP"
);
check(
  swRound.difficulty === "all",
  "a marathon writes difficulty 'all', so learning-path mastery ignores it"
);
check(
  resultRowFromRound("u1", swRound, "2026-11-03").countries === swRound.countries,
  "it persists through the same game_results.countries capture as a quiz round"
);

// Free recall: the whole set is the question, so an unnamed country is a miss.
let rc = startRun({ tier: "expert", targets: ["fr", "de", "jp"], now: 0, durationMs: null });
rc = submitAnswer(rc, "jp", { now: 500, isMatch: codeMatch }).run;
rc = submitAnswer(rc, "atlantis", { now: 600, isMatch: codeMatch }).run;
rc = endRun(rc, 90_000);
check(
  JSON.stringify(marathonResultCountries(rc)) ===
    JSON.stringify([
      { code: "jp", correct: true },
      { code: "fr", correct: false },
      { code: "de", correct: false },
    ]),
  "recall: named + every country left unnamed; a wrong guess ('atlantis') is not a country"
);

// Naming every one ends it, and the speed bonus is against par, not a clock.
let swFull = startRun({ tier: "easy", targets: ["fr", "de"], now: 0, durationMs: null });
swFull = submitAnswer(swFull, "fr", { now: 1, isMatch: codeMatch }).run;
swFull = submitAnswer(swFull, "de", { now: 2, isMatch: codeMatch }).run;
check(isOver(swFull, 3), "a stopwatch run ends when every target is done");
const fast = marathonScore(endRun(swFull, MARATHON_STOPWATCH_PAR_MS / 2), 0);
const slow = marathonScore(endRun(swFull, MARATHON_STOPWATCH_PAR_MS * 3), 0);
check(
  fast.completedAll && fast.speedBonus > 0 && slow.speedBonus === 0,
  "finishing under par earns a speed bonus; at par or slower earns none"
);
check(
  compareRuns(fast, slow) < 0,
  "between two complete runs, the faster completion time ranks first"
);

console.log("\nCurrency Quiz — tiered, with typed answers");
check(
  tiersFor("currency")
    .map((t) => t.key)
    .join() === "easy,medium,hard",
  "Currency Quiz offers Easy, Medium and Hard"
);
check(
  ["easy", "medium", "hard"].every((t) => isTierBuilt("currency", t)),
  "...and every one is built, so none falls back"
);
const curEasy = buildRound("currency", "all", ROUND_LENGTH, { tier: "easy" });
check(
  curEasy.length === ROUND_LENGTH && curEasy.every((q) => !q.answer && q.options.length === 4),
  "Easy: four options, no typed surface"
);
const curMed = buildRound("currency", "all", ROUND_LENGTH, { tier: "medium" });
check(
  curMed.every((q) => q.answer === "type" && q.suggest === true && q.answerPool === CURRENCY_NAMES),
  "Medium: typed, with suggestions drawn from every currency name"
);
const curHard = buildRound("currency", "all", ROUND_LENGTH, { tier: "hard" });
check(
  curHard.every((q) => q.answer === "type" && q.suggest === false),
  "Hard: typed, blind"
);
check(
  curHard.every((q) => q.correct && CURRENCY_NAMES.includes(q.correct)),
  "every typed question's answer is a real catalog name"
);
// The bare noun is accepted only when unique.
check(
  currencyShortNames("Japanese yen").join() === "yen",
  "'yen' is accepted for 'Japanese yen' — no other currency ends in yen"
);
check(currencyShortNames("Australian dollar").length === 0, "'dollar' is never accepted alone");
check(currencyShortNames("Swiss franc").length === 0, "...nor is 'franc'");
check(currencyShortNames("Euro").length === 0, "a one-word name has nothing to shorten");
const yenQ = { correct: "Japanese yen", answerPool: CURRENCY_NAMES, accept: ["yen"] };
check(
  isCorrectAnswer(matchAnswerAccepting("yen", yenQ.correct, yenQ.answerPool, yenQ.accept)),
  "typing 'yen' scores Japanese yen"
);
check(
  isCorrectAnswer(matchAnswerAccepting("japanese yen", yenQ.correct, yenQ.answerPool, [])),
  "the full name always scores"
);
check(
  !isCorrectAnswer(
    matchAnswerAccepting("Chinese renminbi", yenQ.correct, yenQ.answerPool, yenQ.accept)
  ),
  "a DIFFERENT real currency is still a miss"
);
check(
  !isCorrectAnswer(
    matchAnswerAccepting(
      "dollar",
      "Australian dollar",
      CURRENCY_NAMES,
      currencyShortNames("Australian dollar")
    )
  ),
  "'dollar' for the Australian dollar is a miss — a shared word is a guess"
);

console.log("\nLanguage Quiz — tiered, with typed answers");
check(
  tiersFor("language")
    .map((t) => t.key)
    .join() === "easy,medium,hard" &&
    ["easy", "medium", "hard"].every((t) => isTierBuilt("language", t)),
  "Language Quiz offers Easy, Medium and Hard, all built"
);
const langEasy = buildRound("language", "all", ROUND_LENGTH, { tier: "easy" });
check(
  langEasy.length === ROUND_LENGTH && langEasy.every((q) => !q.answer && q.options.length === 4),
  "Easy: four options, no typed surface"
);
const langMed = buildRound("language", "all", ROUND_LENGTH, { tier: "medium" });
check(
  langMed.every(
    (q) => q.answer === "type" && q.suggest === true && q.answerPool === LANGUAGE_NAMES
  ),
  "Medium: typed, with suggestions from every language name"
);
check(
  buildRound("language", "all", ROUND_LENGTH, { tier: "hard" }).every(
    (q) => q.answer === "type" && q.suggest === false
  ),
  "Hard: typed, blind"
);
check(
  Object.keys(ALSO_OFFICIAL).every((code) => COUNTRIES.some((c) => c.code === code)),
  "every co-official entry is a real country code"
);
check(
  Object.entries(ALSO_OFFICIAL).every(([code, langs]) => !langs.includes(languageFor(code))),
  "no co-official list repeats the country's own primary"
);
// Canada: primary English, French co-official.
const caLang = { correct: languageFor("ca"), pool: LANGUAGE_NAMES, accept: alsoOfficialFor("ca") };
check(
  isCorrectAnswer(matchAnswerAccepting("French", caLang.correct, caLang.pool, caLang.accept)),
  "typing French for Canada scores — it is co-official"
);
check(
  !isCorrectAnswer(matchAnswerAccepting("Spanish", caLang.correct, caLang.pool, caLang.accept)),
  "typing Spanish for Canada does not"
);
check(
  isCorrectAnswer(
    matchAnswerAccepting("English", languageFor("ie"), LANGUAGE_NAMES, alsoOfficialFor("ie"))
  ),
  "English for Ireland scores, although the catalog's primary is Irish"
);
// Easy never offers a true co-official language as a wrong option.
let coOfficialLeak = false;
for (let i = 0; i < 300; i++) {
  const q = buildRound("language", "all", 1, { tier: "easy", only: ["ca"] })[0];
  if (q.options.includes("French")) coOfficialLeak = true;
}
check(!coOfficialLeak, "Easy never offers French as a wrong answer for Canada");

console.log("\nPro stopwatch + personal bests");
// No Pro game counts down.
check(
  PRO_MODES.filter((m) => m === "nameEveryCountry" || m === "identifyAllFlags").every(
    (m) => marathonClock(m) === "stopwatch"
  ),
  "every Pro marathon runs on a stopwatch"
);

// The key: mode + tier + length — different shapes are different contests.
check(
  bestKey({ mode: "currency", tier: "hard", total: 10 }) === "currency|hard|10",
  "a best is keyed by mode, tier and length"
);
check(
  bestKey({ mode: "currency", tier: "hard", total: 10 }) !==
    bestKey({ mode: "currency", tier: "easy", total: 10 }),
  "...so a Hard best is never compared with an Easy one"
);
check(
  bestKey({ mode: "x", tier: null, total: 5 }) === "x|easy|5",
  "an untiered round keys as easy"
);

// Better = more correct; on a tie, pbFaster. Speed never outranks score.
check(
  isBetter({ score: 8, elapsedMs: 90000 }, { score: 7, elapsedMs: 10000 }),
  "more correct wins, however slow"
);
check(
  isBetter({ score: 8, elapsedMs: 50000 }, { score: 8, elapsedMs: 60000 }),
  "on equal scores, faster wins"
);
check(
  !isBetter({ score: 8, elapsedMs: 60000 }, { score: 8, elapsedMs: 60000 }),
  "a dead heat is not a new best"
);
check(isBetter({ score: 1, elapsedMs: 1 }, null), "anything valid beats no best");
check(
  normalizeResult({ score: -1, elapsedMs: 5 }) === null &&
    normalizeResult({ score: 3, elapsedMs: NaN }) === null &&
    normalizeResult(null) === null,
  "a malformed result is not a result"
);

// Recording.
const pbK = bestKey({ mode: "currency", tier: "hard", total: 10 });
const pbFirst = recordResult({}, pbK, { score: 7, total: 10, elapsedMs: 80000 });
check(pbFirst.newBest && pbFirst.previous === null, "the first real round is a new best");
const pbSlower = recordResult(pbFirst.bests, pbK, { score: 7, total: 10, elapsedMs: 90000 });
check(
  !pbSlower.newBest && pbSlower.bests === pbFirst.bests && pbSlower.best.elapsedMs === 80000,
  "a slower equal score is not a best, and the map is untouched"
);
const pbFaster = recordResult(pbFirst.bests, pbK, { score: 7, total: 10, elapsedMs: 61000 });
check(
  pbFaster.newBest &&
    pbFaster.previous.elapsedMs === 80000 &&
    pbFaster.bests[pbK].elapsedMs === 61000,
  "a faster equal score is a new best, and reports what it beat"
);
check(pbFirst.bests[pbK].elapsedMs === 80000, "recording never mutates the old map");
check(
  !recordResult({}, pbK, { score: 0, total: 10, elapsedMs: 1000 }).newBest,
  "a zero-score round is never celebrated as a best, however fast"
);

// Local + cloud merge, and deriving from game_results rows.
const pbMerged = mergeBests(
  { [pbK]: { score: 7, total: 10, elapsedMs: 70000 }, other: { score: 1, total: 2, elapsedMs: 5 } },
  { [pbK]: { score: 8, total: 10, elapsedMs: 99000 }, junk: { score: "x" } }
);
check(
  pbMerged[pbK].score === 8 && pbMerged.other.score === 1 && !("junk" in pbMerged),
  "merging keeps the better per key, both sides' unique keys, and drops junk"
);
const rowBests = bestsFromRows([
  { mode: "currency", tier: "hard", total: 10, score: 6, elapsed_ms: 50000 },
  { mode: "currency", tier: "hard", total: 10, score: 9, elapsed_ms: 70000 },
  { mode: "currency", tier: "hard", total: 10, score: 9, elapsed_ms: 65000 },
  { mode: "flag", tier: null, total: 10, score: 10, elapsed_ms: null }, // free round: no time
]);
check(
  rowBests[pbK].score === 9 && rowBests[pbK].elapsedMs === 65000,
  "bests derive from game_results history: best score, then fastest"
);
check(
  Object.keys(rowBests).length === 1,
  "rows without a stopwatch time (free rounds, pre-migration rows) contribute nothing"
);

// The clock is pure.
check(roundElapsed(1000, 4500, 99999) === 3500, "a finished round's time is end - start");
check(roundElapsed(1000, null, 2500) === 1500, "a running round reads against `now`");
check(formatElapsed(83400) === "1:23.4", "m:ss.t under an hour — tenths matter on a stopwatch");
check(formatElapsed(3723000) === "1:02:03", "h:mm:ss beyond an hour");

// Persisted through the existing row, and ONLY when present.
const proRow = resultRowFromRound(
  "u1",
  { mode: "currency", score: 7, total: 10, xp: 0, tier: "hard", elapsedMs: 61234.6 },
  "2026-11-04"
);
check(
  proRow.elapsed_ms === 61235 && proRow.tier === "hard",
  "a Pro round's row carries its time and tier"
);
const freeRow = resultRowFromRound(
  "u1",
  { mode: "flag", score: 7, total: 10, xp: 90 },
  "2026-11-04"
);
check(
  !("elapsed_ms" in freeRow) && !("tier" in freeRow),
  "a free round's row is byte-identical to before — it can never trip on missing columns"
);
const pbFallback = withoutStopwatchColumns(proRow);
check(
  !("elapsed_ms" in pbFallback) && !("tier" in pbFallback) && pbFallback.score === 7,
  "the pre-migration fallback row drops only the stopwatch columns"
);
check(
  marathonRoundResult(
    endRun(startRun({ tier: "hard", targets: ["fr"], now: 0, durationMs: null }), 5000),
    { mode: "identifyAllFlags", now: 5000 }
  ).tier === "hard",
  "a marathon result carries its tier, so its best is keyed by it"
);

console.log("\nQuiz facts — the one-unambiguous-answer gate");
// Highest point: Wikidata x Factbook cross-check, on real strings.
check(
  JSON.stringify(
    parseFactbookHighest(
      "Mount Everest (highest peak in Asia and highest point on earth above sea level) 8,849 m"
    )
  ) === JSON.stringify({ name: "Mount Everest", elevationM: 8849 }),
  "parses the Factbook's highest-point line, dropping the parenthetical"
);
check(
  validateHighestPoint(
    [{ name: "Mount Everest", elevationM: 8848.86 }],
    "Mount Everest (highest peak in Asia) 8,849 m"
  ).status === "usable",
  "Everest: 8,848.86 m and 8,849 m are the same mountain — usable"
);
check(
  namesAgree("Hüiten Peak", "Nayramadlin Orgil (Khuiten Peak)") &&
    namesAgree("Dufourspitze", "Dufourspitze on Monte Rosa"),
  "names agree across transliteration (Hüiten/Khuiten) and qualifiers (on Monte Rosa)"
);
check(
  validateHighestPoint([{ name: "Mount Fuji", elevationM: 3777.24 }], "Mount Fuji 3,776 m").value
    .elevationM === 3776,
  "...and the usable value carries the Factbook's rounded metre"
);
check(
  validateHighestPoint([{ name: "Peak A", elevationM: 3000 }], "Peak B 3,000 m").status ===
    "contested",
  "different names at the same height are contested, not merged"
);
check(
  validateHighestPoint([{ name: "Peak A", elevationM: 3000 }], "Peak A 3,400 m").status ===
    "contested",
  "the same name at different heights is contested"
);
check(
  validateHighestPoint(
    [
      { name: "Peak A", elevationM: 3000 },
      { name: "Peak B", elevationM: 3001 },
    ],
    "Peak A 3,000 m"
  ).status === "multiple",
  "two highest points on Wikidata is multiple"
);
check(validateHighestPoint([], null).status === "missing", "nothing at all is missing");

// Largest city.
check(
  validateLargestCity([
    { name: "Istanbul", population: 15655924 },
    { name: "Istanbul", population: 15655924 },
    { name: "Ankara", population: 5803482 },
  ]).value.name === "Istanbul",
  "the most populous city wins; duplicate class paths don't count twice"
);
check(
  validateLargestCity([
    { name: "A", population: 1000000 },
    { name: "B", population: 980000 },
  ]).status === "contested",
  "two cities within 5% are too close to call — contested"
);
check(validateLargestCity([]).status === "missing", "no city is missing");
check(
  JSON.stringify(
    parseUrbanAreas(
      "22.620 million S&atilde;o Paulo, 13.728 million Rio de Janeiro, 4.873 million BRAS&Iacute;LIA (capital) (2023)"
    )
  ) ===
    JSON.stringify([
      { name: "São Paulo", population: 22620000 },
      { name: "Rio de Janeiro", population: 13728000 },
      { name: "Brasília", population: 4873000 },
    ]),
  "parses the Factbook's urban areas, decoding entities and un-shouting the capital"
);
check(
  validateLargestCity(
    [
      { name: "Kano", population: 4348000 },
      { name: "Port Harcourt", population: 3480000 },
    ],
    "15.946 million Lagos, 4.348 million Kano (2023)"
  ).status === "contested",
  "a single-source #1 that the Factbook disagrees with (Kano vs Lagos) is contested, never usable"
);
check(
  validateLargestCity(
    [
      { name: "Tokyo", population: 14264798 },
      { name: "Yokohama", population: 3757630 },
    ],
    "37.194 million TOKYO (capital), 19.013 million Osaka (2023)"
  ).value.name === "Tokyo",
  "both sources naming the same #1 is usable"
);

// Rivers, on the Factbook's real format.
const brRivers =
  "Amazon river mouth (shared with Peru [s]) - 6,400 km; Río de la Plata/Paraná river source (shared with Paraguay, Argentina, and Uruguay [m]) - 4,880 km<br><br><strong>note:</strong> [s] after country name indicates river source";
check(
  JSON.stringify(parseRivers(brRivers)) ===
    JSON.stringify([
      { name: "Amazon", km: 6400 },
      { name: "Río de la Plata/Paraná", km: 4880 },
    ]),
  "parses the length-ranked river list, dropping mouth/source and the footnote"
);
check(
  validateLongestRiver(brRivers).value.name === "Amazon",
  "the longest river is the top of the list"
);
check(validateLongestRiver("").status === "missing", "no list is missing — never guessed");

// Waters.
check(
  JSON.stringify(
    validateWaters("0 km (landlocked)", "Southern Asia, between China and India").value
  ) === JSON.stringify({ landlocked: true, bodies: [] }),
  "landlocked is itself a usable, unambiguous fact"
);
check(
  JSON.stringify(
    validateWaters("7,491 km", "Eastern South America, bordering the Atlantic Ocean").value.bodies
  ) === JSON.stringify(["Atlantic Ocean"]),
  "one named body is usable"
);
const jpW = validateWaters(
  "29,751 km",
  "Eastern Asia, island chain between the North Pacific Ocean and the Sea of Japan, east of the Korean Peninsula"
);
check(
  jpW.status === "multiple" &&
    jpW.set.includes("North Pacific Ocean") &&
    jpW.set.includes("Sea of Japan"),
  "two named bodies is multiple — the set is recorded but nothing is promoted"
);
check(
  validateWaters("7,200 km", "Southeastern Europe and Southwestern Asia").status === "missing",
  "coastal with no body named is missing, not guessed"
);
check(
  JSON.stringify(
    parseWaters("Western Africa, bordering the Gulf of Guinea, between Benin and Cameroon")
  ) === JSON.stringify(["Gulf of Guinea"]),
  "'Gulf of X' is a body of water"
);

// National animal: exactly one Wikidata-classified animal among the symbols.
check(
  JSON.stringify(
    parseNationalSymbols(
      "llama, Andean condor; two national flowers, the cantuta and the patuju; national colors: red, yellow, green"
    )
  ) === JSON.stringify(["llama", "Andean condor", "cantuta", "patuju"]),
  "parses the symbols line, dropping colours and the 'two national flowers' preamble"
);
check(
  JSON.stringify(parseNationalSymbols("red sun disc, chrysanthemum")) ===
    JSON.stringify(["red sun disc", "chrysanthemum"]),
  "a symbol containing 'anthem' (chrysANTHEMum) is not mistaken for the national anthem"
);
check(
  validateNationalAnimal([{ symbol: "eagle", isAnimal: true }]).value.name === "eagle",
  "exactly one animal is usable"
);
check(
  validateNationalAnimal([
    { symbol: "llama", isAnimal: true },
    { symbol: "Andean condor", isAnimal: true },
    { symbol: "cantuta", isAnimal: false },
  ]).status === "multiple",
  "two animals is multiple — no picking one"
);
check(
  validateNationalAnimal([{ symbol: "rhododendron blossom", isAnimal: false }]).status ===
    "missing",
  "a plant symbol means no national animal — missing, not invented"
);
check(
  validateNationalAnimal([{ symbol: "eagle", isAnimal: null }]).status === "missing",
  "an unclassified symbol is not assumed to be an animal"
);

// Coverage + the promotion gate.
const cov = coverageReport({
  aa: { fields: { highestPoint: { status: "usable", review: "approved" } } },
  bb: { fields: { highestPoint: { status: "usable", review: "pending" } } },
  cc: { fields: { highestPoint: { status: "contested" } } },
});
check(
  cov.highestPoint.usable === 2 &&
    cov.highestPoint.approved === 1 &&
    cov.highestPoint.contested === 1,
  "coverage counts usable, approved and each failure kind per field"
);
check(
  isPromotable({ status: "usable", review: "approved" }) &&
    !isPromotable({ status: "usable", review: "pending" }) &&
    !isPromotable({ status: "contested", review: "approved" }),
  "only usable AND human-approved values may be promoted"
);

console.log("\nCountry photo gallery (ADR 0006)");
check(GALLERY_KIND === "landmark", "gallery rows are the many-per-country 'landmark' kind");
check(
  galleryObjectPath("pe", "Q676203", "https://upload/x/Machu.JPG") === "landmark/pe/Q676203.jpg",
  "a gallery object key is per landmark (Q-id), so a re-run overwrites rather than accumulates"
);
check(
  galleryObjectPath("pe", "not-a-qid", "x.jpg") === null &&
    galleryObjectPath("PER", "Q1", "x.jpg") === null,
  "a malformed country or entity yields no key rather than a wrong one"
);
const gRow = mediaRowFromCommons({
  code: "pe",
  kind: GALLERY_KIND,
  url: "https://x/landmark/pe/Q1.jpg",
  storagePath: "landmark/pe/Q1.jpg",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:A.jpg",
  author: "A",
  license: "CC BY-SA 4.0",
  title: " Nazca Lines ",
  position: 1,
  sourceEntity: "Q1",
});
check(
  gRow.status === "pending" &&
    gRow.title === "Nazca Lines" &&
    gRow.position === 1 &&
    gRow.source_entity === "Q1",
  "an ingested gallery row is pending, titled, ordered and keyed by its Wikidata entity"
);
const hRow = mediaRowFromCommons({ code: "pe", url: "u", storagePath: "p", sourceUrl: "s" });
check(
  !("title" in hRow) && !("position" in hRow) && !("source_entity" in hRow),
  "a HERO row's payload is unchanged — it works against a database without the gallery migration"
);
const g = galleryFromMediaRows([
  {
    kind: "landmark",
    url: "b",
    title: "Second",
    position: 1,
    status: "approved",
    author: "x",
    license: "CC BY 4.0",
  },
  {
    kind: "landmark",
    url: "a",
    title: "First",
    position: 0,
    status: "approved",
    author: "y",
    license: "CC0",
  },
  {
    kind: "landmark",
    url: "p",
    title: "Draft",
    position: 2,
    status: "pending",
    author: "z",
    license: "CC0",
  },
  { kind: "hero", url: "h", status: "approved" },
]);
check(
  JSON.stringify(g.map((x) => x.title)) === JSON.stringify(["First", "Second"]),
  "the gallery is the APPROVED landmark rows only, in position order — never a pending one, never the hero"
);
check(
  g[0].credit === "Photo: y / Wikimedia (CC0)",
  "each gallery item carries the same composed credit as the hero"
);
check(
  galleryFromMediaRows(
    Array.from({ length: 9 }, (_, i) => ({
      kind: "landmark",
      url: `u${i}`,
      position: i,
      status: "approved",
    }))
  ).length === GALLERY_MAX,
  "never more than GALLERY_MAX photos"
);
check(galleryFromMediaRows(null).length === 0, "no rows is an empty gallery");

console.log("\nLandmark Quiz photo pool (Phase 1 backlog, step 1)");
// Step 1 only: the pure row-to-pool model, not yet wired into buildOne()/
// MODES — mirroring how Rivers/Mountains/Oceans each separated their pure
// data model from engine wiring. There is no bundled catalog to pin here
// (unlike those three): the "data" is whatever a future fetch of
// content.country_media hands this, so these checks pin the SHAPE that
// fetch's rows must satisfy instead.
const landmarkRows = [
  // Brazil: two approved landmarks: position 1 should lose to position 0.
  {
    country_code: "br",
    kind: "landmark",
    url: "https://example.com/corcovado.jpg",
    title: "Christ the Redeemer",
    position: 0,
    status: "approved",
    author: "A. Photographer",
    license: "CC BY-SA 4.0",
  },
  {
    country_code: "br",
    kind: "landmark",
    url: "https://example.com/sugarloaf.jpg",
    title: "Sugarloaf Mountain",
    position: 1,
    status: "approved",
    author: "B. Photographer",
    license: "CC BY 4.0",
  },
  // Egypt: approved, but with no position — must not win over a positioned row.
  {
    country_code: "eg",
    kind: "landmark",
    url: "https://example.com/pyramids.jpg",
    title: "Pyramids of Giza",
    status: "approved",
    author: "C. Photographer",
    license: "Public domain",
  },
  // Peru: still pending — must not appear at all.
  {
    country_code: "pe",
    kind: "landmark",
    url: "https://example.com/machu-picchu.jpg",
    title: "Machu Picchu",
    position: 0,
    status: "pending",
    author: "D. Photographer",
    license: "CC0",
  },
  // Japan: a hero row, not a landmark — must not leak into the landmark pool.
  { country_code: "jp", kind: "hero", url: "https://example.com/fuji.jpg", status: "approved" },
  // Greenland: a territory, not a gameplay country — even an approved
  // landmark row here must never make it playable (PLACES vs COUNTRIES).
  {
    country_code: "gl",
    kind: "landmark",
    url: "https://example.com/icefjord.jpg",
    title: "Ilulissat Icefjord",
    position: 0,
    status: "approved",
    author: "E. Photographer",
    license: "CC BY 4.0",
  },
];
const byCountry = landmarksByCountry(landmarkRows);
check(
  byCountry.br?.title === "Christ the Redeemer",
  "the lowest-position row wins when a country has more than one approved photo"
);
check(
  byCountry.br?.credit === "Photo: A. Photographer / Wikimedia (CC BY-SA 4.0)",
  "the chosen photo carries mediaPolicy's own composed credit line, not a duplicated one"
);
check(byCountry.eg?.title === "Pyramids of Giza", "a row with no position still resolves");
check(!("pe" in byCountry), "a PENDING row never becomes playable");
check(!("jp" in byCountry), "a HERO row is not a landmark — it never leaks into the pool");
check(
  landmarksByCountry(null) && Object.keys(landmarksByCountry(null)).length === 0,
  "a missing rows argument resolves to an empty pool rather than throwing"
);

const landmarkPool = landmarkCountryPool(landmarkRows);
check(
  landmarkPool.map((c) => c.code).sort().join(",") === "br,eg",
  "the playable pool is exactly the gameplay COUNTRIES with an approved photo — Peru (pending), " +
    "Japan (hero, not landmark) and Greenland (a territory, not a COUNTRY) are all excluded"
);
check(
  landmarkPool.find((c) => c.code === "br").photo.title === "Christ the Redeemer",
  "each pool entry carries its resolved photo alongside the usual country fields"
);
check(
  landmarkPool.find((c) => c.code === "br").name === "Brazil",
  "...without losing the country's own name/region/etc. from COUNTRIES"
);
check(landmarkCountryPool([]).length === 0, "no rows at all is an empty, not a broken, pool");

console.log("\nLandmark Quiz engine integration (Phase 1 backlog, step 3)");
// `landmarkPool` above (br, eg) is exactly the kind of short pool this step
// has to fill a full ROUND_LENGTH round from, the same way OCEANS' four
// entries already force buildOceanRound() to repeat.
const landmarkRound = buildLandmarkRound(landmarkPool, ROUND_LENGTH);
check(landmarkRound.length === ROUND_LENGTH, "a short approved pool still fills a full round");
check(
  landmarkRound.every((q) => q.type === "landmark" && q.options.length === OPTIONS_PER_QUESTION),
  "every question has four options"
);
check(
  landmarkRound.every((q) => q.options.includes(q.correct)),
  "the correct country is always among the options"
);
check(
  landmarkRound.every((q) => new Set(q.options).size === q.options.length),
  "no question repeats a country name across its own options"
);
check(
  landmarkRound.every((q) => ["br", "eg"].includes(q.country.code)),
  "every question's country comes from the fetched pool, not the wider COUNTRIES list"
);
check(
  landmarkRound.every((q) => q.country.photo && typeof q.country.photo.url === "string"),
  "the resolved photo rides through as q.country.photo — no separate field was invented"
);
check(
  new Set(landmarkRound.map((q) => q.country.code)).size === 2,
  "a 2-country pool is actually exercised across the repeated round, not just one country"
);
check(
  buildLandmarkRound([], ROUND_LENGTH).length === 0,
  "an empty pool (nothing approved yet) returns an empty round rather than a fabricated one"
);
check(
  buildLandmarkRound(null, ROUND_LENGTH).length === 0,
  "a missing pool is handled the same way as an empty one"
);
console.log("\nLandmark Quiz UI wiring (Phase 1 backlog, step 4)");
check(
  MODES.landmark != null && MODES.landmark.title === "Landmark Quiz",
  "the MODES entry step 3 deliberately left out now exists"
);
check(
  !isComingSoon("landmark"),
  "unlike the six hand-compiled games, Landmark carries no comingSoon flag — its photos are real, not invented"
);
check(MODE_TIERS.landmark === "pro", "Landmark Quiz is a Pro game, the same slot as every mode since the free four");
check(
  typeof modeAccents.landmark === "string" && modeAccents.landmark !== modeAccents.mountain,
  "landmark gets its own accent, distinct from the other ember-family tints"
);

console.log("\nSpeed Round engine (Phase 1 backlog, step 1)");
const sr0 = startSpeedRun(1000);
check(
  sr0.combo === 0 && sr0.score === 0 && sr0.correct === 0 && sr0.wrong === 0,
  "a fresh run starts at zero on every counter"
);
check(remainingSpeedMs(sr0, 1000) === 60_000, "a fresh run has its whole 60s left");
check(remainingSpeedMs(sr0, 30_000 + 1000) === 30_000, "the clock is a pure function of `now`");
check(remainingSpeedMs(sr0, 999_999) === 0, "...and never goes negative");
check(elapsedSpeedMs(sr0, 30_000 + 1000) === 30_000, "elapsed is the mirror of remaining");
check(
  elapsedSpeedMs(sr0, 999_999) === 60_000,
  "elapsed is capped at the duration, the same way marathon.js's countdown caps it"
);
check(!isSpeedRunOver(sr0, 30_000) && isSpeedRunOver(sr0, 61_000), "the run ends when the clock does");

// --- the combo multiplier ---
check(comboMultiplier(0) === 1, "no streak yet is still 1x — a combo multiplies, never zeroes");
check(comboMultiplier(2) === 1, "under one full step is still 1x");
check(comboMultiplier(3) === 2, "SPEED_ROUND_COMBO_STEP correct answers earns the next multiplier");
check(comboMultiplier(6) === 3, "two steps earns 3x");
check(
  comboMultiplier(999) === SPEED_ROUND_COMBO_MAX,
  "an enormous streak is capped — one lucky run can't make every later answer worth infinity"
);

// --- scoring a run ---
let sr = startSpeedRun(0);
sr = submitSpeedAnswer(sr, true, 100); // combo 1 -> 1x
sr = submitSpeedAnswer(sr, true, 200); // combo 2 -> 1x
sr = submitSpeedAnswer(sr, true, 300); // combo 3 -> 2x
check(
  sr.combo === 3 && sr.bestCombo === 3 && sr.correct === 3 && sr.score === 1 + 1 + 2,
  "three in a row: the third answer is the one that crosses the step and earns the new rate"
);
sr = submitSpeedAnswer(sr, false, 400);
check(
  sr.combo === 0 && sr.wrong === 1 && sr.correct === 3 && sr.score === 4,
  "a wrong answer breaks the combo back to zero but costs no score and does not end the run"
);
check(!isSpeedRunOver(sr, 400), "a miss never ends a sprint — only the clock does");
sr = submitSpeedAnswer(sr, true, 500); // combo back to 1 -> 1x
check(sr.bestCombo === 3, "bestCombo remembers the run's peak streak after it's been broken");

const srEnded = endSpeedRun(sr, 60_000);
check(isSpeedRunOver(srEnded, 60_000), "ending the run stops the clock");
check(
  submitSpeedAnswer(srEnded, true, 60_500) === srEnded,
  "answering after the end is a no-op, the same contract marathon.js's submitAnswer uses"
);
check(endSpeedRun(srEnded, 70_000) === srEnded, "ending an already-ended run is idempotent");

const summary = speedRunSummary(srEnded, 60_000);
check(
  summary.score === 5 && summary.correct === 4 && summary.wrong === 1 && summary.bestCombo === 3,
  "the summary carries the run's final score, tallies and peak combo"
);
check(
  Math.abs(summary.accuracy - 4 / 5) < 1e-9,
  "accuracy is correct answers over every answer attempted"
);
check(speedRunSummary(null).accuracy === 0, "a null run summarizes to a harmless all-zero result");

// --- step 2: the endless mixed-type question stream ---
const SPEED_ROUND_TYPE_SET = new Set(["flag", "capital", "capitalReverse", "shape", "currency", "language"]);
const speedStream = buildSpeedStream(40);
check(speedStream.length === 40, "buildSpeedStream returns exactly as many questions as asked for");
check(
  speedStream.every((q) => SPEED_ROUND_TYPE_SET.has(q.type)),
  "every question is one of the six single-target text/flag modes — never locator or higherLower"
);
check(
  speedStream.every((q) => q.correct != null && Array.isArray(q.options) && q.options.length === 4),
  "every question is a real, fully-built buildOne() question, not a stub"
);
check(
  new Set(speedStream.map((q) => q.type)).size === SPEED_ROUND_TYPE_SET.size,
  "a long enough stream mixes every type in, not just the first one drawn"
);
// shape's pool (OUTLINE_COUNTRIES) is well under 196, so a stream longer than
// it has to cycle back through the pool rather than run dry.
const longStream = buildSpeedStream(300);
check(longStream.length === 300, "the stream is UNBOUNDED — far more than any one mode's own pool");
check(
  longStream.filter((q) => q.type === "shape").every((q) => !q.country.noOutline),
  "cycling never hands a shape question a country with no outline, even past one full lap"
);
check(buildSpeedStream(0).length === 0, "a zero-length stream is just an empty array, not an error");

// --- step 3: persisting a finished sprint ---
const speedStreamForHistory = buildSpeedStream(3);
let srForResult = startSpeedRun(0);
const speedHistory = [];
speedStreamForHistory.forEach((q, i) => {
  const picked = i === 1 ? "__wrong__" : q.correct;
  const isRight = picked === q.correct;
  speedHistory.push({ question: q, picked, isRight });
  srForResult = submitSpeedAnswer(srForResult, isRight, i * 100);
});
srForResult = endSpeedRun(srForResult, 60_000);
const speedResult = speedRoundResult(srForResult, speedHistory, { now: 60_000 });
check(speedResult.mode === "speed", "the round is stamped with its mode, defaulting to \"speed\"");
check(
  speedResult.difficulty === "all" && speedResult.timed === true,
  "a sprint draws from the untiered pool and is always a timed sitting"
);
check(
  speedResult.score === srForResult.score && speedResult.total === 3,
  "score is the combo-multiplied total, not a correct count; total is every attempt, right or wrong"
);
check(speedResult.xp === 0, "a sprint awards its own score, not round XP — mirrors the two marathons");
check(speedResult.elapsedMs === 60_000, "elapsedMs is the sitting's own clock, read from the ended run");
check(
  speedResult.countries.length === 3 &&
    speedResult.countries[1].correct === false &&
    speedResult.countries.filter((c) => c.correct).length === 2,
  "countries is derived from the history via the existing countriesFromHistory(), one entry per question"
);
check(
  speedRoundResult(srForResult, speedHistory, { mode: "speed", now: 60_000 }).mode === "speed",
  "the mode can also be passed explicitly"
);

console.log("Onboarding gate + content (Phase 1 backlog, step 1)");

const onboardingGate = (over) => resolveOnboarding({ hydrated: true, completedAt: null, ...over });

check(onboardingGate({}).show === true, "a fresh device with nothing on file is shown onboarding");
check(onboardingGate({}).markComplete === true, "...and marked complete the moment it is shown");

check(
  onboardingGate({ hydrated: false }).show === false,
  "nothing is shown before local storage has answered"
);
check(
  onboardingGate({ hydrated: false }).markComplete === false,
  "...and nothing is marked either — we don't yet know what we know"
);

check(
  onboardingGate({ completedAt: "2026-09-04T00:00:00.000Z" }).show === false,
  "a device already onboarded is never shown it again"
);
check(
  onboardingGate({ completedAt: "2026-09-04T00:00:00.000Z" }).markComplete === false,
  "...and re-showing is not re-marked, since it was never going to show"
);

check(resolveOnboarding().show === false, "called with nothing at all, it stays quiet");

// The same invariant resolveInterestPrompt() rests on: there is no input
// where we both decline to mark and still intend to show. That combination
// would re-show onboarding on every subsequent launch forever.
for (const over of [{}, { hydrated: false }, { completedAt: "x" }]) {
  const r = onboardingGate(over);
  if (r.show && !r.markComplete) {
    check(false, `showing without marking would re-show forever: ${JSON.stringify(over)}`);
  }
}

check(ONBOARDING_STEPS.length > 0, "there is at least one how-to-play step");
check(
  new Set(ONBOARDING_STEPS.map((s) => s.key)).size === ONBOARDING_STEPS.length,
  "every onboarding step has a unique key"
);
check(
  ONBOARDING_STEPS.every((s) => s.key && s.title && s.body),
  "every onboarding step has a key, a title, and body copy"
);

// The async sections. Everything above is synchronous, so the summary waits on
// just these two promises before deciding the exit code.
contentResolverChecks()
  .then(syncWiringChecks)
  .then(() => {
    console.log(fails ? `\nFAILED (${fails})` : "\nAll engine tests passed ✓");
    process.exit(fails ? 1 : 0);
  });
