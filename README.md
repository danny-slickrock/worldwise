# Worldwise

A geography learning platform that teaches *how the world works* through curiosity, context, and
games — not rote memorization. **Worldwise** is the flagship product of **Slickrock Studio**, built
with **Expo** (React Native + React Native Web) so one codebase runs on web, iOS, and Android.

> Guiding principle: every feature should make someone more curious about the world. Answer "why
> should I care?", not just "where is it?".

<p align="center">
  <img src="./docs/screenshots/home.png" width="32%" alt="The Play tab: a grid of free and Pro game modes" />
  <img src="./docs/screenshots/country-page.png" width="32%" alt="A country page for Brazil, with its globe hero and context card" />
  <img src="./docs/screenshots/globe.png" width="32%" alt="The spinnable 3D globe on the Explore tab" />
</p>

## Where things stand

**Phase 1 (games) is complete**, and **Phase 2 (accounts, cloud sync, and learning features)** is
well underway — accounts & cloud sync, country pages, interactive maps, a spinnable 3D globe,
learner interests, learning paths, achievements/levels/collections, leaderboards, and
personalization are all shipped. See [CLAUDE.md](./CLAUDE.md) for the full per-milestone status and
[ROADMAP.md](./ROADMAP.md) for what's next and what's blocked on human-only steps (API keys,
billing, dashboard settings).

## What's in the app today

- **19 game modes**, from free favorites (Flag Guesser, Capital Quiz, Shape Guesser, Country
  Locator) to a Pro shelf (Higher or Lower, Currency/Language/National Animal/Food Origin/City
  quizzes, River/Mountain/Ocean quizzes, Landmark Quiz, and two timed marathons — Name Every
  Country and Identify All Flags) plus a free 60-second Speed Round and a daily, date-seeded
  Daily Challenge
- **All 196 sovereign countries**, with a separate atlas of 8 non-sovereign territories
  (Greenland, Antarctica, Western Sahara, Kosovo, Puerto Rico, New Caledonia, the Falklands, the
  French Southern Lands) for exploration
- **Country pages** — an outline hero, facts, neighbors, and a "why it matters" context card,
  reached from the map, the index, or any question
- **A spinnable, zoomable 3D globe** with a real orthographic terrain basemap, and a flat World
  Map as the fallback surface
- **Learning paths** — one per region, nodes ordered easy → hard, with real mastery tracking
- **Accounts & cloud sync** (magic link + Google sign-in via Supabase), with offline-first local
  progress that merges into the cloud on sign-in
- **Achievements, XP levels, and region collections**, plus global and Daily leaderboards with a
  shareable score card
- **Personalization** — learner interests, practice preferences (focus regions, difficulty,
  streak goals), and a study/review screen that surfaces what to practice next
- **First-run onboarding**, light/dark/system appearance, and a responsive chrome (bottom tabs on
  mobile, a side rail on desktop)
- Premium, map-first visual design — see `src/theme.js` for the full token set

Flag images load from [flagcdn.com](https://flagcdn.com) and country outlines from the
[mapsicon](https://github.com/djaiss/mapsicon) project at runtime, so the app and repo stay light.

## Run it

Requires Node 18+.

```bash
npm install

npm run web      # run in your browser
npm start        # run on a device via Expo Go (scan the QR code)
```

If Expo prompts to install a matching `react-native-svg`, run `npx expo install react-native-svg`.

### Checks

```bash
npm test         # pure-logic engine tests (tsx, fast — no React Native or network)
npm run typecheck  # tsc --noEmit parse/JSX check
npm run lint      # eslint (expo config)
npm run format    # prettier
npm run build     # expo export --platform web — confirms the app bundles
```

Keep `npm run web`, `npm test`, `npm run typecheck`, and `npm run lint` green before committing —
see [CLAUDE.md](./CLAUDE.md) for the full set of project conventions.

### Backend (Phase 2+, optional — needs Docker for the local stack)

```bash
npx supabase start     # local Postgres + Auth on :54321 (Studio :54323)
npx supabase db reset  # reapply every migration from scratch locally
npx supabase stop      # shut the local stack down
```

The deployed web app talks to a live Supabase project; the commands above are for local schema
verification only. See CLAUDE.md's "Auth/DB changes deserve more than a green test run" section
before touching `supabase/migrations/`.

## Project structure

The architecture map, module-by-module, lives in [CLAUDE.md](./CLAUDE.md) — it's kept current as
part of every change, so it's the source of truth rather than a copy here that would drift. The
short version: `App.js` is the shell; `src/data/` holds content and datasets; `src/game/` holds
pure, React-Native-free game logic (the half `test/engine.test.js` can import); `src/storage/` and
other IO-boundary files sit beside their pure counterparts; `src/components/` and `src/screens/`
are the UI; `supabase/migrations/` is the schema, as code.

## Contributing

Changes land through an automated daily build that works one scoped, reviewable chunk of the
current milestone at a time — see "How the daily builds run" in [ROADMAP.md](./ROADMAP.md). Human
contributions follow the same conventions documented in [CLAUDE.md](./CLAUDE.md).

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the milestone-by-milestone plan and current status.
