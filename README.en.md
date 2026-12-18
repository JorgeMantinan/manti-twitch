# manti-twitch (frontend)

> 🇬🇧 English · 🇪🇸 [Español](README.md)

[![Vercel](https://img.shields.io/badge/Vercel-desplegado-000000?logo=vercel&logoColor=white)](https://manti-twitch.vercel.app)

Frontend of the Twitch bot "manti-twitch": an **Expo / React Native** app
(with React 19) that also runs on the web and gives the streamer and their
moderators an interface to run raffles with the chat and play live (prize
roulette, battleship, bingo and hangman), as well as to check the channel's
subscribers and followers. It authenticates with Twitch OAuth against the
backend and communicates with it over HTTP and Socket.IO.

Published site at https://manti-twitch.vercel.app (the backend is at
https://manti-twitch-backend.onrender.com).

## Features

- **Login with Twitch**: a button that redirects to the backend's OAuth; the
  JWT arrives as a one-time `?code=` that is redeemed with
  `POST /auth/exchange`, then stored (SecureStore on native, localStorage on
  web), and the session lasts 30 days with a sliding refresh
  (`ensureFreshToken` on app mount). Sign-out button on the home screen.
- **Panels by role**: `ToolsUsers` (users), `ToolsMods` (moderators, with a
  follower search) and `ToolsStreamer` (streamer, with current subscribers).
- **Prize roulette (SmartRoulette)**: a prize wheel with weights, automatic
  and batch draws, duels, prize chains, anti-repeat, winner announcement in
  the chat, subscriber/follower filters, gift badges, mini view and overlay
  view for OBS, dark theme, anonymous mode, CSV export, action log and
  configuration by URL.
- **Battleship (Ships)**: a naval battle game with chat participants,
  subs-only mode, manual participant adding and moderator controls.
- **Bingo**: bingo cards with chat participants, automatic mode, number
  drawing and line/bingo alerts.
- **Hangman**: secret channel phrase, drawn letters, per-player misses (6 per
  nick), subs-only mode, hangman figure and phrase audio when guessed from the
  chat (`!ahorcado <frase>`).
- **Channel data**: listing of current and historical subscribers (`MySubs`)
  and a follower search by streamer and dates (`ListFollowers`).

## Stack

- Expo ~54 (React Native 0.81, React 19.1) with **expo-router** (file-based
  routing, `typedRoutes` and `reactCompiler` enabled)
- react-native-web (web target, Metro bundler, static output)
- socket.io-client (real-time games, with token in `handshake.auth`)
- expo-secure-store, expo-auth-session, expo-web-browser, jwt-decode
- patch-package (postinstall), ESLint (eslint-config-expo)
- Jest + Testing Library (unit) and Cypress (E2E)

## Structure

```
manti-twitch-frontend/
├── app/                      pages (expo-router)
│   ├── _layout.tsx           root: theme + token refresh
│   ├── index.tsx             home: login/logout and role panels
│   ├── SmartRoulette.tsx     prize roulette
│   ├── Ships.tsx             battleship
│   ├── Bingo.tsx             bingo
│   ├── Ahorcado.tsx          hangman
│   ├── MySubs.tsx            channel subscribers
│   ├── ListFollowers.tsx     follower search
│   └── ToolsMods.tsx / ToolsStreamer.tsx / ToolsUsers.tsx  panels
├── components/               modals (bingo, hangman), figure, SVG wheel
├── services/
│   ├── api.ts                backend HTTP client (BASE_URL fixed on Render)
│   └── auth.ts               token, exchange, refresh and logout
├── constants/                api (endpoints) and theme
├── utils/                    hangman, hangman audio, cards, session and battleship engine (`utils/ships/`)
├── hooks/                    color scheme and theme colors
├── assets/                   icons, backgrounds and hangman audio clips
├── __tests__/                Jest 4 suites: `services/api`, `utils/{bingoCard,ahorcado,shipsEngine}` + mock helpers
├── cypress/                  7 E2E specs in `e2e/`, own support and tsconfig
├── patches/                  react-native-web patch (pointerEvents)
├── app.json / vercel.json / jest.config.js / cypress.config.js / tsconfig.json
└── package.json              name "ruleta-frontend", v1.3.0
```

## Requirements

- Node.js **24.x** (pinned in `engines`; 20.x is deprecated on Vercel).
- A deployed (or local) backend to point at; the base URL is in
  `constants/api.ts`.
- A `.npmrc` with `legacy-peer-deps=true`: required, `jest-expo@56` has a peer
  conflict with `react@19.1.0` and without that option `npm install` fails.
- The `postinstall` runs patch-package (applies
  `patches/react-native-web+0.21.2.patch`).

## Getting started

```bat
npm install
npm run start        :: Expo dev server (port 8081)
npm run web          :: web target variant
```

It does not use `.env`: the backend base URL is the `BASE_URL` constant in
`constants/api.ts`. In development it is best to use `expo start` (Metro), not
webpack/vite. The `@/` path alias maps to `app/` (`tsconfig.json`).

```bat
npm run lint         :: ESLint (flat config, eslint-config-expo)
```

## Tests

```bat
npm test             :: Jest (4 suites, 43 tests)
npm run test:watch
npm run cypress:open :: Cypress interactive mode (requires the dev server)
npm run cypress:run  :: Cypress headless mode
```

- **Jest** (`jest.config.js`, preset `react-native`):
  `services/api.test.ts`, `utils/bingoCard.test.ts`, `utils/ahorcado.test.ts`
  and `utils/shipsEngine.test.ts`. The mocks in `__tests__/helpers/` must be
  applied (expo-secure-store, expo-haptics).
- **Cypress** (`cypress/e2e/`, 7 specs and 51 tests): `smart-roulette.cy.ts`,
  `ships.cy.ts`, `ships-visual.cy.ts`, `bingo.cy.ts`, `ahorcado.cy.ts`,
  `roulette-features.cy.ts` and `home.cy.ts`. The auth mock is in
  `cypress/support/commands.ts`
  (`setAuth(role)` generates a fake JWT in localStorage) and Socket.IO is
  intercepted in `beforeEach` so the specs never touch the real backend.

## Deployment

- **Vercel**, publishing the `main` branch: `vercel.json` uses
  `buildCommand: npx expo export --platform web` and `outputDirectory: dist`.
  `cleanUrls: true` is required because Expo emits `Bingo.html` and the router
  navigates to `/Bingo`.
- In the Vercel project configuration: `CYPRESS_INSTALL_BINARY=0` (to avoid
  downloading Cypress on every build) and Node 24.x.
- GitHub Pages has been retired (the `gh-pages` branch and the `docs/` folder
  were deleted).
- The backend (Render) and the frontend (Vercel) are deployed separately; the
  backend's CORS is limited to the Vercel domain.

## Status

- Active and deployed in production; v1.3.0 with all four games operational.
- Current coverage: 43 Jest tests (4 suites) and 51 Cypress E2E (7 specs)
  green; there is no CI/CD pipeline (they run locally).
- Implementation notes and design decisions in `../AGENTS.md`; pending items
  in `../MEJORAS.md`.
