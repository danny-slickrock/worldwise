// Quiz engine — builds rounds of multiple-choice questions from the dataset.
import { COUNTRIES, PLACES, OUTLINE_COUNTRIES, LOCATOR_COUNTRIES } from "../data/countries";
import {
  ROUND_LENGTH,
  DAILY_LENGTH,
  OPTIONS_PER_QUESTION,
  DEFAULT_DIFFICULTY,
  HIGHER_LOWER_METRICS,
} from "../constants";
import { modeAccents } from "../theme";
import { COUNTRY_CENTERS } from "../data/worldGeo";
import { pickCandidateCodes } from "./locatorRound";
import { metricPool } from "../data/countryMetrics";
import { buildHigherLowerQuestion, higherLowerBand, METRIC_BY_KEY } from "./higherLower";
import { buildCountryFactQuestions } from "./countryRound";
import { getCountryPage } from "../data/countryPages";
import { countryName } from "../data/countries";
import { effectiveTier } from "../data/difficulties";
import { lookalikePool } from "./shapeSimilarity";
import { currencyFor, currencyShortNames, CURRENCY_NAMES } from "../data/currencies";
import { languageFor, alsoOfficialFor, LANGUAGE_NAMES } from "../data/languages";
import { nationalAnimalFor } from "../data/nationalAnimals";
import { foodOriginFor } from "../data/foodOrigin";
import { largestCityFor } from "../data/cities";
import { RIVERS } from "../data/rivers";
import { MOUNTAIN_RANGES } from "../data/mountains";
import { OCEANS } from "../data/oceans";

// Countries a given mode is allowed to draw its target from. Shape needs a map
// outline, and Locator needs a world-map path, so each excludes the countries
// that lack its asset. A difficulty tier (see constants.js) further narrows the
// pool; "all" leaves it untouched.
export const poolFor = (mode, difficulty = DEFAULT_DIFFICULTY) => {
  const base =
    mode === "shape" ? OUTLINE_COUNTRIES : mode === "locator" ? LOCATOR_COUNTRIES : COUNTRIES;
  return difficulty === DEFAULT_DIFFICULTY ? base : base.filter((c) => c.difficulty === difficulty);
};

const DISTRACTORS = OPTIONS_PER_QUESTION - 1;

// Every accent comes from `modeAccents` in the theme rather than a local hex.
// The brand kit forbids inventing hues — new colours are made by tinting navy
// and earth — so the six modes draw from the brand set plus two sanctioned
// tints. Each is checked in test/engine.test.js for the contrast its own label
// needs: white on every fill except sand, which takes ink (see theme.onFill).
export const MODES = {
  flag: {
    key: "flag",
    title: "Flag Guesser",
    blurb: "Whose flag is this?",
    icon: "\u2691",
    accent: modeAccents.flag,
  },
  capital: {
    key: "capital",
    title: "Capital Quiz",
    blurb: "Name the capital",
    icon: "\u2605",
    accent: modeAccents.capital,
  },
  capitalReverse: {
    key: "capitalReverse",
    title: "Capital Quiz: Reverse",
    blurb: "Which country has this capital?",
    icon: "\u21c4",
    accent: modeAccents.capitalReverse,
  },
  shape: {
    key: "shape",
    title: "Shape Guesser",
    blurb: "Identify the outline",
    icon: "\u25c7",
    accent: modeAccents.shape,
  },
  locator: {
    key: "locator",
    title: "Country Locator",
    blurb: "Find it on the map",
    icon: "\u2316",
    accent: modeAccents.locator,
  },
  higherLower: {
    key: "higherLower",
    title: "Higher or Lower",
    blurb: "Which one is bigger?",
    icon: "\u21c5",
    accent: modeAccents.higherLower,
  },
  daily: {
    key: "daily",
    title: "Daily Challenge",
    blurb: "A mixed round every day",
    icon: "\u25c9",
    accent: modeAccents.daily,
  },
  // M2.7 step 1: the first of the milestone's "extend the engine, no new
  // bespoke UI" games \u2014 same shape as capital/capitalReverse, one new fact
  // per country rather than a new answer surface.
  currency: {
    key: "currency",
    title: "Currency Quiz",
    blurb: "Name the currency",
    icon: "$",
    accent: modeAccents.currency,
  },
  // M2.7 step 2: same shape again — one new per-country fact, reusing the
  // flag artwork for its prompt media and the currency branch's dedupe-by-
  // name distractor logic, since a language is shared across even more
  // countries than a currency is.
  language: {
    key: "language",
    title: "Language Quiz",
    blurb: "Name the language",
    icon: "A",
    accent: modeAccents.language,
  },
  // M2.7 step 3: same shape again. Fewer than half of COUNTRIES have ever
  // legislated an official national animal (see nationalAnimals.js's own
  // note), so this is the least-codified of the three "one new per-country
  // fact" games — the dedupe-by-name distractor logic is copied from
  // currency/language unchanged, and matters just as much here: the many
  // shared lions, brown bears, and the three Gulf states' Arabian oryx are
  // exactly the case it exists for.
  nationalAnimal: {
    // COMING — not playable until its content comes from a SOURCED pass
    // (see COMING_SOON below). Never shipped on hand-compiled facts.
    comingSoon: true,
    key: "nationalAnimal",
    title: "National Animal Quiz",
    blurb: "Name the national animal",
    icon: "P",
    accent: modeAccents.nationalAnimal,
  },
  // M2.7 step 4: same shape again. "Origin" is itself a judgment call for a
  // lot of these — cuisines cross borders constantly — so, like
  // nationalAnimal before it, the dedupe-by-name distractor logic isn't a
  // defensive extra here, it's load-bearing: Jollof rice (Ghana/Nigeria),
  // pavlova (Australia/New Zealand) and arepas (Colombia/Venezuela) are all
  // real, well-known shared or disputed claims in this catalog.
  foodOrigin: {
    // COMING — not playable until its content comes from a SOURCED pass
    // (see COMING_SOON below). Never shipped on hand-compiled facts.
    comingSoon: true,
    key: "foodOrigin",
    title: "Food Origin Quiz",
    blurb: "Name the dish that originated here",
    icon: "F",
    accent: modeAccents.foodOrigin,
  },
  // M2.7 step 5: same shape again, and the last of the milestone's "one new
  // per-country fact" games before Rivers/Mountains/Oceans switch to a
  // feature-based data model. A country's largest city is genuinely distinct
  // from its capital for roughly a third of the catalog (see cities.js) —
  // that split is the whole reason this mode exists rather than being a
  // reskin of Capital Quiz.
  city: {
    // COMING — not playable until its content comes from a SOURCED pass
    // (see COMING_SOON below). Never shipped on hand-compiled facts.
    comingSoon: true,
    key: "city",
    title: "City Quiz",
    blurb: "Name the largest city",
    icon: "C",
    accent: modeAccents.city,
  },
  // M2.7 step 6.2: the first of the milestone's feature-based games (step
  // 6.1 settled the data model). The TARGET of a question is the river
  // itself, not a country — a river belongs to several countries at once,
  // unlike every per-country fact mode above it.
  river: {
    // COMING — not playable until its content comes from a SOURCED pass
    // (see COMING_SOON below). Never shipped on hand-compiled facts.
    comingSoon: true,
    key: "river",
    title: "River Quiz",
    blurb: "Which country does it flow through?",
    icon: "R",
    accent: modeAccents.river,
  },
  // M2.7 step 7.2: the second feature-based game, same shape as river — the
  // TARGET is the range, not a country.
  mountain: {
    // COMING — not playable until its content comes from a SOURCED pass
    // (see COMING_SOON below). Never shipped on hand-compiled facts.
    comingSoon: true,
    key: "mountain",
    title: "Mountain Quiz",
    blurb: "Which country does it cross?",
    icon: "M",
    accent: modeAccents.mountain,
  },
  // M2.7 step 8.2. The third and last feature-based game — same shape as
  // river/mountain, over OCEANS instead of RIVERS/MOUNTAIN_RANGES.
  ocean: {
    // COMING — not playable until its content comes from a SOURCED pass
    // (see COMING_SOON below). Never shipped on hand-compiled facts.
    comingSoon: true,
    key: "ocean",
    title: "Ocean Quiz",
    blurb: "Which country borders it?",
    icon: "O",
    accent: modeAccents.ocean,
  },
  // Phase 1 backlog, Landmark Quiz step 4. Deliberately carries no
  // `comingSoon` flag, unlike the six games just above: those wait on a
  // SOURCED content pass because their facts were hand-compiled, but a
  // landmark photo is real, licensed photography that only exists once
  // Danny's production ingest + human review (ADR 0006) has approved it —
  // never invented. The approved pool staying thin is a data-availability
  // problem QuizScreen's own empty state covers, not a reason to gate the
  // tile.
  landmark: {
    key: "landmark",
    title: "Landmark Quiz",
    blurb: "Name the country from this landmark",
    icon: "L",
    accent: modeAccents.landmark,
  },
  // Not offered on Home: a country round is meaningless without a country, so
  // it is only ever reached from a country page's "Play with …" button, which
  // supplies one. MODES still carries it because QuizScreen reads its title and
  // accent like any other mode.
  country: {
    key: "country",
    title: "Country Focus",
    blurb: "Everything about one place",
    icon: "\u25ce",
    accent: modeAccents.country,
  },

  // The two pro marathons (M2.12 steps 7-8). Catalogued here before they are
  // built so Home can render and badge them from the same MODES table every
  // other tile reads, rather than carrying a second hardcoded list of
  // "coming soon" games beside it. buildRound() has no branch for either —
  // they are marathons, not 8-question rounds, and get their own engine.
  nameEveryCountry: {
    key: "nameEveryCountry",
    title: "Name Every Country",
    blurb: "How many can you get?",
    icon: "\u2632",
    accent: modeAccents.nameEveryCountry,
  },
  identifyAllFlags: {
    key: "identifyAllFlags",
    title: "Identify All Flags",
    blurb: "Every flag, against the clock",
    icon: "\u2690",
    accent: modeAccents.identifyAllFlags,
  },
};
// The six games whose content was HAND-COMPILED (data/nationalAnimals.js,
// foodOrigin.js, cities.js, rivers.js, mountains.js, oceans.js) rather than
// drafted from the sourced Factbook/Wikidata pipeline. Per product decision
// (Nov 2026) they are "coming", not playable: a geography product for
// students never invents its content.
//   · River / Mountain / Ocean wait on promoting the physical-geography
//     enrichment pass to all 196.
//   · National Animal / Food Origin / City need a new sourced-content pass.
// The engine and data files stay, unused, so each game is one flag flip once
// its sourced data lands — build it then with the stopwatch/PB pattern.
export const COMING_SOON_MODES = Object.keys(MODES).filter((m) => MODES[m].comingSoon);
export const isComingSoon = (mode) => Boolean(MODES[mode]?.comingSoon);

// The games that are a timed SITTING (MarathonScreen + game/marathon.js)
// rather than a round of questions. A property of the game, not its price.
export const MARATHON_MODES = ["nameEveryCountry", "identifyAllFlags"];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const sample = (arr, n) => shuffle(arr).slice(0, n);

// Seeded RNG so the Daily Challenge is identical for everyone on a given date.
function seededPick(arr, seed, n) {
  let s = seed;
  const pool = [...arr];
  const out = [];
  while (out.length < n && pool.length) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    out.push(pool.splice(s % pool.length, 1)[0]);
  }
  return out;
}

// `tier` rides through unused for now: every mode's built tier is "easy", so
// every question is still the 4-option shape. Step 4 is where a tier starts
// changing what comes out of here.
function buildOne(type, target, tier = null) {
  if (type === "capital") {
    const distractors = sample(
      COUNTRIES.filter((c) => c.code !== target.code),
      DISTRACTORS
    ).map((c) => c.capital);
    return {
      type,
      country: target,
      prompt: `What is the capital of ${target.name}?`,
      correct: target.capital,
      options: shuffle([target.capital, ...distractors]),
      ...typedAnswer(tier, CAPITAL_NAMES),
    };
  }
  if (type === "capitalReverse") {
    const distractors = sample(
      COUNTRIES.filter((c) => c.code !== target.code),
      DISTRACTORS
    ).map((c) => c.name);
    return {
      type,
      country: target,
      prompt: `Which country has ${target.capital} as its capital?`,
      correct: target.name,
      options: shuffle([target.name, ...distractors]),
      ...typedAnswer(tier, COUNTRY_NAMES),
    };
  }
  if (type === "locator") {
    // The map is the answer surface: highlight a few candidate countries and
    // ask the player to tap the named one. Distractors must also have a map
    // path, so they can be drawn as tappable choices. `correct` is the code;
    // `choices` carries the {code, name} pairs the map needs to render.
    // Distractors come from the answer's geographic neighbourhood, not the
    // whole world. Two reasons, and the second is the one that matters.
    //
    // The globe can only frame all four candidates at once if they are near
    // each other — no orientation of a sphere shows Paraguay and Japan
    // together, and the answer surface is now a globe (M2.3.7 step 2).
    //
    // Independently, it makes the question harder in the way the game is
    // actually about. Paraguay against Bolivia and Uruguay asks whether you
    // know where Paraguay is; Paraguay against Norway asks only which
    // continent, which the prompt has effectively already told you.
    const locatorPool = LOCATOR_COUNTRIES.map((c) => c.code);
    const candidateCodes = pickCandidateCodes(
      target.code,
      COUNTRY_CENTERS,
      locatorPool,
      DISTRACTORS,
      sample
    );
    const byCode = new Map(LOCATOR_COUNTRIES.map((c) => [c.code, c]));
    const choices = shuffle(candidateCodes.map((c) => byCode.get(c)).filter(Boolean)).map((c) => ({
      code: c.code,
      name: c.name,
    }));
    return {
      type,
      country: target,
      prompt: `Where is ${target.name}?`,
      correct: target.code,
      options: choices.map((c) => c.name),
      choices,
      // The tier rides ON THE QUESTION, like every other answer-surface flag,
      // so QuizScreen and GlobeMap branch on the question rather than on the
      // round's mode — the rule a mixed country round forces. A country round
      // mixes a locator question in among fact questions and passes no tier,
      // so this resolves to the easy presentation there, unchanged.
      locatorTier: tier ?? "easy",
    };
  }
  if (type === "currency") {
    // Distractors are deduped by CURRENCY NAME, not by country — several
    // eurozone or CFA-franc countries would otherwise offer "Euro" or "West
    // African CFA franc" as two visually identical options, one of which the
    // matcher would silently mark wrong even though it reads as correct.
    const correct = currencyFor(target.code)?.name ?? null;
    const seen = new Set(correct ? [correct] : []);
    const distractors = [];
    for (const c of shuffle(COUNTRIES.filter((c) => c.code !== target.code))) {
      const name = currencyFor(c.code)?.name;
      if (!name || seen.has(name)) continue;
      seen.add(name);
      distractors.push(name);
      if (distractors.length >= DISTRACTORS) break;
    }
    return {
      type,
      country: target,
      prompt: `What is the currency of ${target.name}?`,
      correct,
      options: shuffle([correct, ...distractors]),
      // Medium/Hard type the answer. Several names carry a qualifier
      // ("Japanese yen"), so the bare noun is accepted too — but only where
      // it is unique in the catalog (see currencyShortNames).
      ...typedAnswer(tier, CURRENCY_NAMES),
      ...(typedAnswer(tier, CURRENCY_NAMES) ? { accept: currencyShortNames(correct) } : null),
    };
  }
  if (type === "language") {
    // Same dedupe-by-NAME logic as currency, and needed even more here: a
    // language is shared across far more countries than any one currency is
    // (English and Arabic alone cover dozens), so two options reading
    // identically is the normal case to guard against, not an edge case.
    const correct = languageFor(target.code);
    // A co-official language is never offered as a WRONG option: "French"
    // as a distractor for Canada would be marked wrong while being true.
    const alsoOfficial = alsoOfficialFor(target.code);
    const seen = new Set([...(correct ? [correct] : []), ...alsoOfficial]);
    const distractors = [];
    for (const c of shuffle(COUNTRIES.filter((c) => c.code !== target.code))) {
      const name = languageFor(c.code);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      distractors.push(name);
      if (distractors.length >= DISTRACTORS) break;
    }
    const typed = typedAnswer(tier, LANGUAGE_NAMES);
    return {
      type,
      country: target,
      prompt: `What is the official language of ${target.name}?`,
      correct,
      options: shuffle([correct, ...distractors]),
      // Medium/Hard type it. Any co-official language counts too — typed,
      // "English" for Ireland is a true answer the matcher would otherwise
      // refuse as a different real one. The reveal still names the primary.
      ...typed,
      ...(typed ? { accept: alsoOfficial } : null),
    };
  }
  if (type === "nationalAnimal") {
    // Same dedupe-by-NAME logic as currency/language, and for the same
    // reason: a shared national animal (the many lions, the three Gulf
    // states' Arabian oryx) is the normal case, not an edge case.
    const correct = nationalAnimalFor(target.code);
    const seen = new Set(correct ? [correct] : []);
    const distractors = [];
    for (const c of shuffle(COUNTRIES.filter((c) => c.code !== target.code))) {
      const name = nationalAnimalFor(c.code);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      distractors.push(name);
      if (distractors.length >= DISTRACTORS) break;
    }
    return {
      type,
      country: target,
      prompt: `What is the national animal of ${target.name}?`,
      correct,
      options: shuffle([correct, ...distractors]),
    };
  }
  if (type === "foodOrigin") {
    // Same dedupe-by-NAME logic as currency/language/nationalAnimal, and for
    // the same reason: "origin" is itself a judgment call for a lot of these,
    // and several entries in foodOrigin.js are real, well-known shared or
    // disputed claims (Jollof rice, pavlova, arepas, couscous) rather than a
    // coincidence of the catalog.
    const correct = foodOriginFor(target.code);
    const seen = new Set(correct ? [correct] : []);
    const distractors = [];
    for (const c of shuffle(COUNTRIES.filter((c) => c.code !== target.code))) {
      const name = foodOriginFor(c.code);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      distractors.push(name);
      if (distractors.length >= DISTRACTORS) break;
    }
    return {
      type,
      country: target,
      prompt: `Which dish originated in ${target.name}?`,
      correct,
      options: shuffle([correct, ...distractors]),
    };
  }
  if (type === "city") {
    // Same dedupe-by-NAME logic as currency/language/nationalAnimal/
    // foodOrigin. No two countries in cities.js currently share a largest
    // city, but the guard costs nothing and keeps this branch the same
    // shape as its siblings rather than a special case that trusts the data.
    const correct = largestCityFor(target.code);
    const seen = new Set(correct ? [correct] : []);
    const distractors = [];
    for (const c of shuffle(COUNTRIES.filter((c) => c.code !== target.code))) {
      const name = largestCityFor(c.code);
      if (!name || seen.has(name)) continue;
      seen.add(name);
      distractors.push(name);
      if (distractors.length >= DISTRACTORS) break;
    }
    return {
      type,
      country: target,
      prompt: `What is the largest city of ${target.name}?`,
      correct,
      options: shuffle([correct, ...distractors]),
    };
  }
  if (type === "river") {
    // Unlike every branch above, `target` here is a RIVER (see data/
    // rivers.js), not a country — the question's subject is the feature
    // itself, because a river belongs to several countries at once. One of
    // those countries is sampled fresh per question as `correct`, so repeat
    // plays of the same river don't always name the same country; `country`
    // still carries that country's full record so the context card, "learn
    // more" link and countriesFromHistory() logging all work unchanged.
    //
    // Distractors are sampled from countries NOT on the river's own list —
    // every country the river DOES touch would also be a correct answer, so
    // including one as a "wrong" option would silently mark a correct guess
    // wrong. (Rivers.js itself requires every entry to touch at least two
    // countries, so there is always a real pool of other-river countries to
    // draw a correct answer AND distractors from — nothing deduped here.)
    const flowsThrough = new Set(target.countries);
    const correctCode = sample(target.countries, 1)[0];
    const correct = COUNTRIES.find((c) => c.code === correctCode);
    const distractors = sample(
      COUNTRIES.filter((c) => !flowsThrough.has(c.code)),
      DISTRACTORS
    ).map((c) => c.name);
    return {
      type,
      river: target.name,
      country: correct,
      prompt: `Which of these countries does the ${target.name} flow through?`,
      correct: correct.name,
      options: shuffle([correct.name, ...distractors]),
    };
  }
  if (type === "mountain") {
    // Mirrors "river"'s shape exactly — `target` is a RANGE (see
    // data/mountains.js), not a country, for the same reason: a range
    // crosses several countries at once. `correct` is sampled fresh per
    // question from the range's own countries; distractors come from every
    // country NOT on that list, since any country the range DOES cross
    // would also be a correct answer.
    const crosses = new Set(target.countries);
    const correctCode = sample(target.countries, 1)[0];
    const correct = COUNTRIES.find((c) => c.code === correctCode);
    const distractors = sample(
      COUNTRIES.filter((c) => !crosses.has(c.code)),
      DISTRACTORS
    ).map((c) => c.name);
    return {
      type,
      range: target.name,
      country: correct,
      prompt: `Which of these countries does the ${target.name} cross?`,
      correct: correct.name,
      options: shuffle([correct.name, ...distractors]),
    };
  }
  if (type === "ocean") {
    // Mirrors "river"/"mountain"'s shape exactly — `target` is an OCEAN (see
    // data/oceans.js), not a country, for the same reason: an ocean borders
    // several countries at once. `correct` is sampled fresh per question from
    // the ocean's own countries; distractors come from every country NOT on
    // that list, since any country the ocean DOES border would also be a
    // correct answer.
    const borders = new Set(target.countries);
    const correctCode = sample(target.countries, 1)[0];
    const correct = COUNTRIES.find((c) => c.code === correctCode);
    const distractors = sample(
      COUNTRIES.filter((c) => !borders.has(c.code)),
      DISTRACTORS
    ).map((c) => c.name);
    return {
      type,
      ocean: target.name,
      country: correct,
      prompt: `Which of these countries borders the ${target.name}?`,
      correct: correct.name,
      options: shuffle([correct.name, ...distractors]),
    };
  }
  if (type === "landmark") {
    // Phase 1 backlog, Landmark step 3: `target` is a landmarkPool.js entry —
    // a COUNTRIES record plus a resolved `photo` ({url, title, credit}) for
    // one approved landmark image (game/landmarkPool.js's
    // landmarkCountryPool()). The photo needs no new field here: `country:
    // target` already carries every other per-country fact through this way,
    // so it rides as `q.country.photo` — the same place QuizScreen already
    // reads `q.country.name`/`q.country.code` for every other mode.
    const distractors = sample(
      COUNTRIES.filter((c) => c.code !== target.code),
      DISTRACTORS
    ).map((c) => c.name);
    return {
      type,
      country: target,
      prompt: "Which country is this a landmark of?",
      correct: target.name,
      options: shuffle([target.name, ...distractors]),
      ...typedAnswer(tier, COUNTRY_NAMES),
    };
  }
  // flag & shape both ask "which country?"
  const distractors = sample(
    COUNTRIES.filter((c) => c.code !== target.code),
    DISTRACTORS
  ).map((c) => c.name);
  return {
    type,
    country: target,
    prompt: type === "flag" ? "Which country's flag is this?" : "Which country is this?",
    correct: target.name,
    options: shuffle([target.name, ...distractors]),
    ...typedAnswer(tier, COUNTRY_NAMES),
  };
}

// Restrict a pool to a specific set of country codes, or leave it alone.
//
// A SHORT set repeats rather than falling back to the whole world, and that is
// the important case, not an edge case: a player with four weak countries is
// the normal state of the Review surface, and "practice your weak spots"
// quietly handing them a generic round would be worse than useless — it would
// be misleading. Drilling four countries across eight questions is what
// practice actually means.
//
// The pool is only abandoned when NOTHING survives — a weak set this mode
// cannot ask about at all (every code lacking an outline, say), where the
// alternative is an empty round.
function narrowToCodes(pool, only, count) {
  if (!Array.isArray(only) || only.length === 0) return pool;
  const wanted = new Set(only);
  const narrowed = pool.filter((c) => wanted.has(c.code));
  if (narrowed.length === 0) return pool;
  if (narrowed.length >= count) return narrowed;

  // Repeat the set until it can fill a round. shuffle() downstream still
  // randomises the order, so the repeats are spread rather than adjacent.
  const filled = [];
  while (filled.length < count) filled.push(...narrowed);
  return filled;
}

// M2.8 step 4: narrow a pool to the player's chosen focus regions.
//
// A PREFERENCE, not a filter the player explicitly asked this one round to
// obey the way `only` (Review's weak-spot practice) is — so it falls back to
// the untouched pool whenever the focus can't fill a round, rather than
// repeating a short list the way narrowToCodes() does for an explicit "only
// these" request. A country.region miss (a region picked that this mode's
// own pool excludes every country from — not reachable with today's data,
// since every LEARNING_PATH_REGIONS value has far more than ROUND_LENGTH
// countries in every mode's pool, but still the honest fallback) reads the
// same way: play the full pool rather than fail the round.
function narrowToRegions(pool, regions, count) {
  if (!Array.isArray(regions) || regions.length === 0) return pool;
  const wanted = new Set(regions);
  const narrowed = pool.filter((c) => wanted.has(c.region));
  return narrowed.length >= count ? narrowed : pool;
}

// Shape Expert's target pool: countries that are BOTH obscure and genuinely
// confusable by outline — the tier's own promise, "Lookalike shapes, obscure
// countries, blind."
//
// Both filters are applied, then relaxed in order if the pool gets too thin to
// fill a round. Obscurity is dropped first: a round of famous-but-confusable
// countries is still recognisably Expert, while a round of obscure countries
// with unmistakable outlines is just Hard with a smaller pool, which is the
// one thing this tier must not collapse into.
//
// Returns null when it has nothing better to offer, so the caller keeps the
// ordinary pool rather than being handed an empty one.
function expertShapePool(mode, tier, base, count) {
  if (mode !== "shape" || tier !== "expert") return null;

  const byCode = new Map(base.map((c) => [c.code, c]));
  const confusable = lookalikePool([...byCode.keys()]);
  if (!confusable.length) return null;

  const obscure = confusable.filter((code) => byCode.get(code)?.difficulty !== "easy");
  const chosen = obscure.length >= count ? obscure : confusable;
  return chosen.length >= count ? chosen.map((code) => byCode.get(code)) : null;
}

// The answer-surface flags a typed tier adds to a question.
//
// These ride on the QUESTION, not the round, because QuizScreen branches on
// the question's own shape — a country round mixes types, and "what mode is
// this round?" is the wrong question to ask when deciding how to render one
// item. Same rule the locator already forced.
//
//   answer      "type" selects the text-input surface; absent means options.
//   suggest     Medium shows autocomplete, Hard does not. That single flag is
//               the entire difference between the two tiers.
//   answerPool  What autocomplete draws from, and the alternatives the matcher
//               uses to refuse a DIFFERENT real country that happens to score
//               close (see answerMatch.js).
//
// Returns nothing at all for easy/null, so an untiered question object is
// byte-identical to what it was before this milestone.
function typedAnswer(tier, pool) {
  if (tier !== "medium" && tier !== "hard" && tier !== "expert") return null;
  // Only Medium assists. Hard and Expert are both blind — Expert's extra
  // difficulty is in WHICH countries it asks about (confusable outlines,
  // obscure places), not in taking away an assist Hard still had.
  return { answer: "type", suggest: tier === "medium", answerPool: pool };
}

// Computed once: every answer a country-naming question can have.
const COUNTRY_NAMES = COUNTRIES.map((c) => c.name);
const CAPITAL_NAMES = COUNTRIES.map((c) => c.capital);

// Build a standard single-mode round. Falls back to the full pool if a tier
// doesn't have enough countries to fill the round (keeps hard-mode Shape safe).
// `opts.tier` is the INTERACTION tier (data/difficulties.js) — how you answer.
// `difficulty` is the POOL filter — which countries get asked about. They are
// different axes and this signature is where that stays visible: a round can
// be "type it blind" over famous countries, or "pick from four" over obscure
// ones, and neither implies the other.
// `opts.regions` (M2.8 step 4) is a third, orthogonal axis again: the
// player's own practice-preferences focus (practicePrefsPolicy.js), applied
// as a soft preference rather than a hard filter — see narrowToRegions().
//
// The tier is resolved through effectiveTier(), so a tier whose interaction
// isn't built yet quietly produces the multiple-choice question shape rather
// than a question with no answer surface. Steps 4-6 retire those fallbacks one
// family at a time.
export function buildRound(mode, difficulty = DEFAULT_DIFFICULTY, count = ROUND_LENGTH, opts = {}) {
  const tier = effectiveTier(mode, opts.tier);
  // A Pro player's "unlimited" arrives as Infinity (game/questionCount.js).
  // Every branch below resolves it to a FINITE pool size before any helper
  // sees it — several of them fill a short pool by repeating it, and "repeat
  // until Infinity" never returns.
  const unlimited = count === Infinity;

  // Higher or Lower does not have a "target" country the way every other mode
  // does — a question is a PAIR, so it is built from the metric pool rather
  // than by sampling one country and decorating it. Unlimited: one pass
  // through the pool's countries, in pairs.
  if (mode === "higherLower") {
    const n = unlimited ? Math.floor(metricPool(HIGHER_LOWER_METRICS[0].field).length / 2) : count;
    return buildHigherLowerRound(n, tier);
  }
  // Rivers has no country pool to sample a "target" from the usual way — the
  // target IS the river. See buildRiverRound below.
  if (mode === "river") return buildRiverRound(unlimited ? RIVERS.length : count, tier);
  // Mountains is the same carve-out, over MOUNTAIN_RANGES instead of RIVERS.
  if (mode === "mountain") {
    return buildMountainRound(unlimited ? MOUNTAIN_RANGES.length : count, tier);
  }
  // Oceans is the same carve-out again, over OCEANS instead of RIVERS/
  // MOUNTAIN_RANGES. Four oceans can't be "every target once" in any useful
  // sense — each question samples a fresh coastline country — so unlimited
  // is a fixed generous run instead.
  if (mode === "ocean") {
    return buildOceanRound(unlimited ? OCEANS.length * ROUND_LENGTH : count, tier);
  }

  const tiered = poolFor(mode, difficulty);
  const wide = tiered.length >= count ? tiered : poolFor(mode, DEFAULT_DIFFICULTY);
  if (unlimited) {
    // Every country the round may ask about, once: the tiered pool (unless it
    // is empty), narrowed by Review's explicit set or the player's regions.
    const hasOnlyU = Array.isArray(opts.only) && opts.only.length > 0;
    const base = tiered.length ? tiered : poolFor(mode, DEFAULT_DIFFICULTY);
    let pool = base;
    if (hasOnlyU) {
      const want = new Set(opts.only);
      const hits = base.filter((c) => want.has(c.code));
      if (hits.length) pool = hits;
    } else {
      pool = narrowToRegions(base, opts.regions, 1);
    }
    return buildRound(mode, difficulty, pool.length, {
      ...opts,
      only: pool === base ? opts.only : pool.map((c) => c.code),
      regions: null,
    });
  }
  // M2.8 step 4: the player's own focus-region preference (practicePrefsPolicy.js).
  // Skipped entirely when `only` is also set — "practice your weak spots" is
  // an explicit, complete request from the caller (Review), and a passive
  // preference set elsewhere should never silently drop a weak country for
  // sitting outside the player's focus regions.
  const hasOnly = Array.isArray(opts.only) && opts.only.length > 0;
  const regioned = hasOnly ? wide : narrowToRegions(wide, opts.regions, count);
  // M2.12 step 9: "practice your weak spots" hands in the codes the Review
  // surface decided need work, and the round is built from those alone.
  //
  // Narrowing rather than replacing the pool matters: the filter still has to
  // pass through poolFor()'s own rules (a shape question needs an outline, a
  // locator question needs a map path), so a weak country the mode cannot ask
  // about is dropped here rather than producing an unanswerable question. Too
  // few survivors falls back to the full pool — a round slightly off-target
  // beats a round with holes in it.
  const base = narrowToCodes(regioned, opts.only, count);
  const pool = expertShapePool(mode, tier, base, count) ?? base;
  const targets = sample(pool, count);
  return targets.map((t) => buildOne(mode, t, tier));
}

// A round of river questions. `RIVERS` is a feature catalog, not a country
// pool, so this bypasses poolFor()/sample-a-target-then-decorate the way
// every per-country mode works — the round samples RIVERS directly and
// buildOne("river", …) does the rest per question.
function buildRiverRound(count, tier = null) {
  return sample(RIVERS, count).map((r) => buildOne("river", r, tier));
}

// A round of mountain-range questions, mirroring buildRiverRound exactly over
// MOUNTAIN_RANGES instead of RIVERS.
function buildMountainRound(count, tier = null) {
  return sample(MOUNTAIN_RANGES, count).map((r) => buildOne("mountain", r, tier));
}

// A round of ocean questions, mirroring buildRiverRound/buildMountainRound's
// shape — except OCEANS has only four entries (the Southern Ocean is
// deliberately excluded; see data/oceans.js), fewer than ROUND_LENGTH, so a
// plain sample() would silently hand back a short round instead of a full
// one. Cycle a freshly shuffled catalog instead — the same repeat-to-fill
// approach narrowToCodes() already uses above for a short weak-spot set — so
// repeats are spread across the round rather than the round being cut short.
function buildOceanRound(count, tier = null) {
  const filled = [];
  while (filled.length < count) filled.push(...shuffle(OCEANS));
  return filled.slice(0, count).map((o) => buildOne("ocean", o, tier));
}

// Phase 1 backlog, Landmark step 3: a round of landmark-photo questions —
// the first mode whose catalog is neither bundled (RIVERS/MOUNTAIN_RANGES/
// OCEANS) nor all of COUNTRIES, but whatever content.country_media rows a
// network fetch resolved. That is the async wrinkle this step has to settle,
// and the answer is: buildRound()/buildOne() stay exactly as pure and
// synchronous as every other mode — this function takes `pool` already
// fetched and shaped (game/landmarkPool.js's landmarkCountryPool()) rather
// than reaching for the network itself. The fetch and whatever loading state
// covers the wait are entirely the caller's job (QuizScreen, step 4), the
// same way buildDaily()/buildCountryRound() are called directly instead of
// through buildRound()'s mode switch — this is deliberately NOT wired into
// buildRound() either, for the same reason: it needs an argument (the
// fetched pool) buildRound()'s signature has no slot for, and threading one
// through would make every other mode's call site carry a parameter that
// means nothing to it.
//
// The approved pool will stay short for a long while (ADR 0006's pilot
// covers five countries), so — mirroring buildOceanRound() just above — a
// non-empty pool repeats to fill a full-length round rather than handing
// back a short one. An EMPTY pool (nothing approved yet, or the fetch
// failed) returns an empty array: there is nothing to repeat, and the
// caller's empty/"coming soon" state (step 4) is what covers that, not a
// fabricated question.
export function buildLandmarkRound(pool, count, tier = null) {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  const filled = [];
  while (filled.length < count) filled.push(...shuffle(pool));
  return filled.slice(0, count).map((c) => buildOne("landmark", c, tier));
}

// A round of pair comparisons, cycling the metrics so one round asks about
// population, area and borders rather than eight variations of the same thing.
//
// A metric that cannot produce a fair pair — too few countries carry the value,
// or every sampled pair was a tie — is skipped rather than retried forever, and
// the next metric is tried instead. That keeps a round full-length even if a
// metric's data thins out later.
function buildHigherLowerRound(count, tier = null) {
  const band = higherLowerBand(tier);
  const questions = [];
  for (let i = 0; questions.length < count && i < count * HIGHER_LOWER_METRICS.length; i++) {
    const metric = HIGHER_LOWER_METRICS[i % HIGHER_LOWER_METRICS.length];
    const pool = higherLowerPool(metric.field, band, count);
    const question = buildHigherLowerQuestion(pool, metric, sample, band);
    if (question) questions.push(question);
  }
  return questions;
}

// The countries a Higher or Lower tier draws from: famous ones on Easy,
// less-familiar ones as it gets harder.
//
// The familiarity axis lives on COUNTRIES (`difficulty`), not on the metric
// table, so the two are joined here rather than duplicated there. A pool that
// comes out too thin to build a question from falls back to the full one —
// a round that is slightly easier than advertised beats a round with holes in
// it, and the ratio band (the part that actually makes it hard) still applies.
function higherLowerPool(field, band, count) {
  const full = metricPool(field);
  if (!band.difficulties) return full;
  const allowed = new Set(
    COUNTRIES.filter((c) => band.difficulties.includes(c.difficulty)).map((c) => c.code)
  );
  const narrowed = full.filter((m) => allowed.has(m.code));
  // Needs comfortably more than two: the builder draws PAIRS and rejects the
  // ones outside its band, so a pool of three would exhaust its attempts.
  return narrowed.length >= Math.max(count, 8) ? narrowed : full;
}

// "Play with Brazil" — a mixed round about ONE country.
//
// These buttons used to start an ordinary round of a single mode, in which the
// country on the button was not even guaranteed to appear: you tapped "Play
// with Brazil" and got asked about Latvia.
//
// The round mixes the three modes that already have their own media and answer
// surfaces (flag, outline, the globe) with the fact questions built by the pure
// countryRound.js. Those three are NOT rebuilt there: the locator's
// neighbourhood candidate-picking is the one genuinely subtle piece in this
// file, and forking it to ask about one country would be the kind of duplicate
// that silently drifts.
//
// Deliberately shuffled and capped rather than padded. A country with thin
// content yields a shorter round, which is better than the alternative — the
// only way to reach eight questions about a place we know five things about is
// to ask something twice.
export function buildCountryRound(code, count = ROUND_LENGTH) {
  // PLACES, not COUNTRIES: this round is only ever reached from a place's own
  // page, so it is the one game mode a territory can legitimately be the
  // subject of. Greenland's page offering a Play button that built an empty
  // round would be worse than offering none. Distractors still come from
  // COUNTRIES throughout — the subject may be a territory, the wrong answers
  // should not be.
  const target = PLACES.find((c) => c.code === code);
  if (!target) return [];

  const page = getCountryPage(code);
  const questions = buildCountryFactQuestions(target, {
    countries: COUNTRIES,
    page: page ?? {},
    sample,
    shuffle,
    optionCount: OPTIONS_PER_QUESTION,
    nameFor: countryName,
  });

  // The media-bearing modes, each only where its asset exists — asking for the
  // outline of a country mapsicon has no vector for, or the globe position of
  // one Natural Earth has no polygon for, is a broken question rather than a
  // hard one.
  // Both capital questions need a capital, and Antarctica has no government to
  // have one. The reverse question needs more than that: it asks "which
  // COUNTRY has this capital", which no territory is a correct answer to, so
  // it is asked only about countries however good the data is.
  if (target.capital) questions.push(buildOne("capital", target));
  if (target.capital && !target.territory) questions.push(buildOne("capitalReverse", target));
  questions.push(buildOne("flag", target));
  if (!target.noOutline && OUTLINE_COUNTRIES.some((c) => c.code === code)) {
    questions.push(buildOne("shape", target));
  }
  if (LOCATOR_COUNTRIES.some((c) => c.code === code)) {
    questions.push(buildOne("locator", target));
  }

  return shuffle(questions).slice(0, count);
}

// Build the mixed Daily Challenge, deterministic per date.
export function buildDaily(count = DAILY_LENGTH, date = new Date()) {
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const targets = seededPick(COUNTRIES, seed, count);
  const types = ["flag", "capital", "shape"];
  return targets.map((t, i) => {
    // Keep the schedule deterministic, but never ask for the outline of a
    // country that has none — fall back to its flag instead.
    let type = types[i % types.length];
    if (type === "shape" && t.noOutline) type = "flag";
    return buildOne(type, t);
  });
}

// Speed Round (Phase 1 backlog) step 2: the question types a sprint mixes.
// Every one of these is a mode buildOne() already builds from a single plain
// country target with a text/flag answer surface — not locator (the answer
// surface is a tappable map, which a sprint has no room to render well in a
// few seconds) and not higherLower (a question there is a PAIR of countries,
// not one target). This list is independent of entitlements.js's MODE_TIERS —
// a sprint is its own game, not a wrapper around the Pro paywall — so it
// names its six modes directly rather than deriving them from FREE_MODES.
const SPEED_ROUND_TYPES = ["flag", "capital", "capitalReverse", "shape", "currency", "language"];

// Build an endless mixed-type question stream, `count` questions long. A
// sibling to buildDaily() above — same "cycle a type list against a country
// list" shape — but UNBOUNDED rather than a fixed ROUND_LENGTH/DAILY_LENGTH:
// a sprint can easily run through more questions than one pass of any single
// mode's own pool (shape's OUTLINE_COUNTRIES is well under COUNTRIES), so
// both the type order and each type's own pool are CYCLED — reshuffled and
// restarted once exhausted — rather than sampled once. That's the same
// repeat-to-fill approach buildOceanRound() above already uses for a catalog
// shorter than a round; here every pool involved is short relative to an
// open-ended sprint. Never seeded, unlike the Daily — a sprint timed to the
// player's own clock has no "identical for everyone today" requirement.
export function buildSpeedStream(count) {
  const types = [];
  while (types.length < count) types.push(...shuffle(SPEED_ROUND_TYPES));

  // One shuffled, cycling queue of targets PER TYPE — sharing a single queue
  // across types would let the narrowest pool (shape) run dry first and then
  // silently start handing out targets lacking what a later type actually
  // needs (an outline, say).
  const cycles = new Map();
  const nextTarget = (type) => {
    let cycle = cycles.get(type);
    if (!cycle || cycle.length === 0) {
      cycle = shuffle(poolFor(type, DEFAULT_DIFFICULTY));
      cycles.set(type, cycle);
    }
    return cycle.pop();
  };

  return types.slice(0, count).map((type) => buildOne(type, nextTarget(type)));
}
