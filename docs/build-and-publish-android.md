# Build & Publish Android (APK / AAB) — Movie-Plex

This guide walks through building an APK or an AAB (for Play Store) using Expo Application Services (EAS). It assumes your project already contains `app.json` and the Expo setup.

## Prerequisites

- Node.js installed and Yarn or npm
- Expo account: https://expo.dev
- An Expo project (this repo is already configured with `app.json`)
- Android developer account on Google Play Console (for publishing)
- `eas.json` present in the repo (we added one)

## Recommended approach: EAS Build (recommended)

1. Install EAS CLI globally (PowerShell):

```powershell
npm i -g eas-cli
# or
npm install --global eas-cli
```

2. Log in to Expo:

```powershell
eas login
```

3. Configure your project (first time only). If you want to let EAS manage credentials for you:

```powershell
# This will create/modify native configuration and will prompt you
# to choose how to manage credentials
eas build:configure
```

You already have `eas.json` (two profiles: `production` (app-bundle) and `apk` (apk)). You can edit `eas.json` if you prefer different profiles.

4. Update `app.json` with a unique `android.package` and increment `android.versionCode` before each upload to Google Play.

Example:
```json
{
  "expo": {
    "version": "1.0.1",
    "android": { "versionCode": 2 }
  }
}
```

5. Build an APK (for testing):

```powershell
# Build with `apk` profile (produces a single APK file)
eas build --platform android --profile apk
```

6. Build an AAB for Play Store (recommended):

```powershell
# Build an Android App Bundle to upload to Google Play
# (using production profile that sets android.buildType: 'app-bundle')
eas build --platform android --profile production
```

7. After the build completes, EAS will return a URL to the artifact(s). Download the `*.apk` or `*.aab` and test or upload to the Play Console.

### Test on a device

- Using ADB (requires Android Studio/ADB installed), install an APK:

```powershell
adb install path\to\app.apk
```

- For an AAB, if you want to test locally, use `bundletool` to generate an APK set and extract an APK for device testing or use Google Play's internal testing track.

## Optional: Let EAS manage credentials or use your own

When running `eas build`, it will ask if you want to let EAS manage credentials (recommended for most users). If you want to upload your own keystore, follow the interactive prompts.

To view or manage stored credentials:

```powershell
eas credentials
```

## Alternative: Local Android build via Android Studio (native builds)

If you want to create a signed APK manually using Android Studio, follow these steps:

1. Install Android Studio and required SDKs.
2. Run `expo prebuild` or `expo run:android` to generate native projects.
3. Open the `android` folder in Android Studio, set the proper `versionCode` and `versionName` and create a signed APK (Build > Generate Signed Bundle/APK...)

This route gives full native control but requires local native toolchains.

## Publish to Google Play

1. Create a Google Play Console account (one-time $25 USD fee).
2. Create a new app and fill out store listing details (description, screenshots, icons, privacy policy, content rating, etc.).
3. Upload your AAB or APK to the Production/Testing or Internal testing channel.
4. Fill out the required forms (content rating, target audience, privacy policy link, etc.)
5. Submit the app for review.

## Other notes

- Troubleshooting npm peer dependency errors: If your EAS build shows `npm ci --include=dev exited with non-zero code: 1` with messages about peer dependency mismatches (e.g., `react-test-renderer` vs `react`), you have two options:
  - Update your project's `react`/`react-dom` and test library versions so they align with the peer requirements. This is the most robust approach.
  - Allow legacy peer dependencies for the EAS build by setting `NPM_CONFIG_LEGACY_PEER_DEPS=true` in `eas.json` (note: we added this environment variable to the `apk` and `production` profiles in this repository). This tells npm to skip strict peer dependency enforcement during the build.

- **Increment `android.versionCode`** each time you create an update; Play requires a higher `versionCode` for updates.
- **AAB recommended**: For Google Play, prefer AAB (`app-bundle`) to support modern signing and distribution. EAS produces an AAB in the `production` profile.
- **Version management**: Update `expo.version` for the human-readable version and `android.versionCode` for Play Store uploads.

If you want, I can:
- Add a `README.md` section with these build/publish steps
- Add a CI/CD EAS workflow or GitHub Actions example
- Run a local build command or create the `eas.json` for additional build profiles

Which of the follow-up tasks would you like me to do next?

- A) Create a `README` section and example GitHub Actions for building with EAS
- B) Configure Play Store metadata (help you prepare screenshots & store listing locally)
- C) Create a local script that automates `eas build` and downloads the artifact

