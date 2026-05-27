# Souvi — Brazilian Tourist Guide App

A mobile-first tourist guide app for Brazilian cities, built with Expo React Native. Targets tourists visiting cities like Natal, RN, with AI-powered chat, interactive maps, curated itineraries, and rich local content.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- **Mobile:** Expo SDK 54, Expo Router (file-based routing), React Native
- **Maps:** react-native-maps@1.18.0 (native only — uses MapContainer platform split for web)
- **Fonts:** DM Sans + Playfair Display (via @expo-google-fonts)
- **State:** React Context (AppContext) + AsyncStorage for persistence
- **AI Chat:** Souvi AI with smart mock responses (ready for Claude API integration)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mobile/` — Expo app
  - `app/(tabs)/` — 5 tab screens: index (Home), explore, itineraries, chat, profile
  - `components/` — PlaceCard, RestaurantCard, ItineraryCard, Header, WeatherWidget, etc.
  - `components/MapContainer.native.tsx` + `MapContainer.web.tsx` — platform split for maps
  - `context/AppContext.tsx` — shared app state (favorites, settings, language)
  - `data/mockData.ts` — mock data for Natal, RN (places, restaurants, itineraries, events)
  - `constants/colors.ts` — Souvi design tokens (orange + teal palette)
- `artifacts/api-server/` — Express backend
- `lib/api-spec/openapi.yaml` — API contract source of truth

## Architecture decisions

- **Platform split for maps:** react-native-maps is native-only; MapContainer.native.tsx and MapContainer.web.tsx allow web bundling without crashing.
- **AppContext for shared state:** favorites, accessibility toggle, language, and offline flag are all in AppContext with AsyncStorage persistence.
- **Mock-first AI:** Souvi chat uses contextual mock responses keyed to common queries; ready to swap in Claude API via backend proxy.
- **Frontend-only first build:** No database used — all data is AsyncStorage + static mock data for fast first delivery.

## Product

- **Home** — personalized greeting, weather widget, trending places, restaurants nearby, events, suggested itineraries
- **Explore** — interactive map (native) with category filter pills, bottom place list, tap-to-preview cards with navigation
- **Itineraries** — For You / Popular / My Trips tabs, full itinerary detail with timeline stops and GPS buttons
- **Souvi AI** — conversational chat with quick action chips, contextual responses about Natal
- **Profile** — level progress, stats, achievement badges, city history, language/accessibility settings

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- react-native-maps@1.18.0 is pinned — do NOT upgrade (breaks Expo Go). Do NOT add to plugins in app.json.
- Use MapContainer (platform split) instead of importing react-native-maps directly in shared files.
- Fonts: DM Sans + Playfair Display loaded in _layout.tsx with SplashScreen gating — do not remove the font-gating pattern.
- Never run `npx expo start` directly — use `restart_workflow` tool.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for mobile development guidelines
