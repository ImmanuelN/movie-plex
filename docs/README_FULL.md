# Movie-Plex — Full Documentation

Movie-Plex is an Expo + React Native app for discovering movies and TV shows. It uses a typed IMDB API client and provides a modern UI with hero sliders, carousels, search, detail screens, and media viewing.

This document provides in-depth setup, dev, test, build/publish, and architecture details.

## Features
- Home screen with hero slider, trending lists, and curated categories
- Search with debounced queries and recent history
- Movie & Series details (images, cast, trailers & clips, episodes)
- Actor pages with filmography and images
- Browse by genre categories and similar titles
- Random suggestion screen
- Watchlist powered by Zustand (persisted locally)
- Image gallery (modal + swipe) and WebView for IMDb-hosted videos
- React Query for background caching
- Reanimated animations for enhanced UI

---

## Local Setup

1. Clone and install:
```powershell
git clone https://github.com/ImmanuelN/movie-plex.git
cd movie-plex
npm install
```

2. Install optional tools
```powershell
npm install -g eas-cli
# For Android Studio debugging and native build
# Install Android Studio and ensure Android SDK is configured
```

3. Run dev server and open app
```powershell
# Start dev server
npm start

# Open on emulator/device (Android)
npm run android
```

---

## Testing & Lint
- Run tests: `npm test`
- Run linter: `npm run lint`
- Format code: `npm run format`

---

## Build & Publish (Android - EAS)
Use EAS to generate artifacts.

1. Install & log in
```powershell
npm i -g eas-cli
eas login
```
2. Configure builds
```powershell
eas build:configure
```
3. Build APK (test)
```powershell
npm run eas:build:apk
```
4. Build AAB (production)
```powershell
npm run eas:build:aab
```
5. Install/testing
```powershell
adb install path\to\app.apk
```
6. Upload to Play Console

---

## Environment & Secrets
- Use `.env` for local variables (add to `.gitignore`) and `eas secret:create` for build secrets.

---

## Troubleshooting
- Cache issues: `expo start -c`
- Missing nested navigation route: use `navigation.navigate('Home', { screen: 'MovieDetails', params: { titleId } })`
- EAS credential issues: `eas credentials`

---

## Contributing
1. Fork & branch
2. Implement with tests
3. Submit PR with description

---

## Project map
- `src/api` — endpoints, client wrappers
- `src/features/*` — domain-specific screens
- `src/components/*` — shared UI
- `src/navigation` — route definitions
- `src/theme` — tokens and colors
- `src/store` — Zustand stores
- `docs` — docs and how-tos

---

## More help
Tell me which follow-up you'd like next: CI for EAS builds, Play Store metadata templates, or local debug scripts.
