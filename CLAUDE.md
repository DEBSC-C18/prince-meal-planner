# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
npx expo start           # Start dev server (Metro bundler)
npx expo start --tunnel  # Start with ngrok tunnel — required to reach Expo Go on phone over any network
npx expo start --android # Launch on Android emulator
npx expo start --ios     # Launch on iOS simulator (Mac only)
```

Always use `npx expo install <pkg>` instead of `npm install` for new packages — the CLI pins the SDK-compatible version automatically. After adding a package that requires native permissions (e.g. `expo-contacts`), add it to the `plugins` array in `app.json`.

Current SDK: **Expo 54** · React Native 0.81.5 · React 19.1.0 · TypeScript 5.8

## Architecture Overview

Single-file-per-screen Expo managed-workflow app with bottom-tab navigation. No backend — all state lives in memory and is persisted to `AsyncStorage`.

### State layer (`src/context.tsx`)

A single React Context (`AppProvider` / `useApp`) wraps the whole app, managed with `useReducer`. Full `AppState` shape:

```ts
{ mealPlan, appointments, allergies, contacts, language, debugMode, loaded }
```

- `loaded: boolean` gates persistence — the `useEffect` that writes to `AsyncStorage` only fires after the initial `LOAD` action resolves.
- AsyncStorage keys: `mealPlan`, `appointments`, `allergies`, `contacts`, `language`.
- `debugMode` is intentionally **not** persisted — always resets to `false` on launch.

### Day locking rules (`src/utils.ts → isLocked`)

- Today and all past days: always locked.
- Tomorrow: locked when `new Date().getHours() >= 18`.
- `debugMode` from context overrides all locks inside `PlannerScreen` at render time — `isLocked` itself is not aware of debug mode.
- A third planning week becomes available only on Saturday or Sunday (`getAvailableWeekCount`).

### Data model (`src/types.ts`, `src/data.ts`)

- `MealPlan = Record<string, DayPlan>` — keys are `YYYY-MM-DD` strings produced by `dateKey(Date)`.
- Each `MenuItem` carries `slot` (breakfast/lunch/dinner), `protein` (fish/meat/veggie/other), and `allergens[]`.
- The weekly challenge (`computeChallenge`) scans all three slots across the week — any slot can satisfy fish/meat/veggie.
- `proposeWeek` guarantees fish, meat, and veggie each appear in the dinner slot of at least one unlocked day, then fills breakfast/lunch randomly while skipping allergen-blocked items.
- To add a dish, add an entry to `MENU` in `src/data.ts` — no other file needs updating.

### i18n (`src/i18n.ts`)

Three languages: `en`, `fr`, `es`. All user-visible strings live in `TRANSLATIONS[lang]`. Access the correct object in any component with:

```ts
const t = TRANSLATIONS[state.language ?? 'en'];
```

`formatTime(hhmm, lang)` returns 12h format for `en`, 24h for `fr`/`es`. `TIME_SLOTS` exports all 48 half-hour strings (`'00:00'` … `'23:30'`).

### Navigation & persistent UI (`App.tsx`)

`createBottomTabNavigator` with a fully custom `tabBar` prop (`CustomTabBar`). The tab bar renders two layers:
1. `QuickCallBar` — three one-tap `tel:` call buttons, always visible above the tab row.
2. Standard tab buttons with a badge on Schedule for upcoming appointment count.

All screens use `SafeAreaView` from `react-native-safe-area-context` (not from `react-native`) with `edges={['top','left','right']}` to avoid Android status-bar overlap. The root `StatusBar` is `translucent={false}`.

### Notifications (`App.tsx → scheduleReminderIfNeeded`)

Called on every state change after `loaded`. Cancels any existing scheduled notification then re-schedules one at 20:00 if any of the next 3 days has no meal planned. Debug mode exposes an immediate test trigger in `SettingsScreen`.
