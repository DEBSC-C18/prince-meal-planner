# Prince Meal Planner

A mobile meal planning app built with Expo (React Native). Plan weekly meals, track appointments, manage allergies, and get push-notification reminders — all offline with no backend required.

## Features

- **Weekly meal planner** — breakfast, lunch, and dinner slots across two (or three) planning weeks
- **Smart proposals** — auto-fills the week guaranteeing fish, meat, and veggie dinners while respecting your allergen settings
- **Weekly challenge** — tracks protein variety across all three meals
- **Appointment scheduler** — quick-call buttons for saved contacts, with badge counts for upcoming events
- **Allergen filtering** — blocks dishes containing selected allergens from proposals
- **Push notifications** — 20:00 reminder on days when upcoming meals are unplanned
- **Day locking** — past days and today are locked; tomorrow locks at 18:00
- **Debug mode** — override locks and trigger test notifications instantly
- **Multilingual** — English, French, and Spanish (12h / 24h time formatting)
- **Dark UI** — full dark theme throughout

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Expo SDK 54 (managed workflow) |
| UI | React Native 0.81.5 · React 19.1.0 |
| Navigation | React Navigation v7 (bottom tabs) |
| Persistence | AsyncStorage |
| Notifications | expo-notifications |
| Contacts | expo-contacts |
| Language | TypeScript 5.8 |

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your phone (iOS or Android)

### Install

```bash
git clone https://github.com/DEBSC-C18/prince-meal-planner.git
cd prince-meal-planner
npm install
```

### Run

```bash
npx expo start           # Metro bundler — scan QR with Expo Go
npx expo start --tunnel  # Use if phone and computer are on different networks
npx expo start --android # Android emulator
npx expo start --ios     # iOS simulator (Mac only)
```

## Project Structure

```
├── App.tsx          # Root: navigation, tab bar, notification scheduling
├── index.ts         # Entry point
├── app.json         # Expo config
├── src/
│   ├── context.tsx  # Global state (AppProvider / useApp / useReducer)
│   ├── types.ts     # TypeScript types
│   ├── data.ts      # Menu items (MENU array) and meal data helpers
│   ├── utils.ts     # Day locking, week availability, date helpers
│   └── i18n.ts      # Translations (en / fr / es) and time formatting
└── assets/          # Icons and images
```

### Adding a dish

Add an entry to the `MENU` array in `src/data.ts` — no other file needs updating.

## License

MIT
