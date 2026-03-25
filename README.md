# MOVIE-PLEX

> For a full, resourceful, and detailed README, please see `docs/README_FULL.md`.
> For a presentation of what the application looks like, please see docs folder, there are 19 screenshots.

This project is also summarized below for quick reference.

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
## Build & Publish Android

For Android, this project uses EAS (Expo Application Services) for builds. See `/docs/build-and-publish-android.md` for a complete, step-by-step guide on using `eas build` to generate APK or AAB artifacts and how to upload them to Google Play.

If you prefer local/native builds, the docs also include steps to use Android Studio and `expo prebuild`.
# movie-plex