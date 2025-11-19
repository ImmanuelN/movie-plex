# MOVIE-PLEX

Movie-Plex is a modern Expo + React Native application for movie and TV discovery. It uses the IMDBdb API for data and offers a cinematic UI with fast animations and local persistence.

This repo includes a modular architecture with a feature-based layout, a typed API client, a Zustand store for watchlist, and sample screens for Home, Search, and Movie Details.

Quick start:

1. Install dependencies

```powershell
npm install
```

If you are transitioning to a new Expo SDK (like SDK 54 / Expo Go 54.0.6), use the Expo CLI to upgrade packages:

```powershell
npm install -g expo-cli
expo upgrade
```

2. Start the app

```powershell
npm start
```

3. Generate placeholder assets (if you don't have app icons/splash images yet):

```powershell
npm run generate-assets
```

4. Re-check Expo dependencies and run doctor:

```powershell
npm run check-deps
npm run doctor
```

3. Run tests

```powershell
pnpm test
```

Notes: This project uses Expo SDK and modern tooling. For details on the API wrapper, refer to `src/api`. For design tokens and theme, see `src/theme`.
# movie-plex