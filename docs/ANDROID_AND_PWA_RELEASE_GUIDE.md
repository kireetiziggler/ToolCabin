# ToolCabin — PWA & Capacitor Android Production Release Guide

This guide covers building, configuring, signing, testing, and shipping **ToolCabin** as both an installable **Progressive Web App (PWA)** and a **Google Play-ready Android App Bundle (`.aab`)** built with Capacitor from the shared web codebase.

---

## 1. Architecture Overview

- **Single Shared Codebase**: `src/` powers both the hosted Website/PWA and the native Capacitor Android application (`com.toolcabin.app`).
- **Local-First Privacy**: PDF, Image, Video, Audio, Resume Builder, ATS Checker, Indian Financial Calculators, Regional Land Converters, Text, and Developer tools run strictly on-device. User documents are never uploaded to or retained on ToolCabin servers.
- **Android Platform Bridges (`src/platform/`)**:
  - `nativeBridge.ts`: Runtime detection (`getRuntimePlatform`, `isAndroidNative`), hardware back-button routing + double-back exit guard, native StatusBar/SplashScreen theme sync, scoped-storage file saving (`Documents/ToolCabin` with `Cache` fallback), and native Android Share Sheet integration.
  - `apiClient.ts`: Routes `/api/*` requests through the Express backend on Web (or `VITE_API_BASE_URL` on Android), with clean direct keyless HTTPS fallbacks for live currency rates and public YouTube oEmbed metadata when running standalone on Android.
  - `admobService.ts`: Wraps `@capacitor-community/admob` + Android Google Mobile Ads SDK, completely separated from Website AdSense (`src/config/monetization.ts`).
- **Zero-Ad Initial State**: `ADS_ENABLED` defaults to `false` across both Web and Android until explicitly enabled via environment variables after policy review and consent setup.

---

## 2. Prerequisites (Local Machine or CI)

To compile an Android `.aab` or `.apk`, your build machine requires:

1. **Node.js 22+** and **npm**
2. **JDK 21** (required by Capacitor 8 / Android Gradle Plugin; verify with `java -version`)
3. **Android Studio (Meerkat / Narwhal or newer)** with:
   - **Android SDK Platform 36** (`compileSdkVersion = 36`, `targetSdkVersion = 36`)
   - **Android SDK Build-Tools 36.0.0** (or latest 36.x)
   - **Android SDK Command-line Tools**
   - `ANDROID_HOME` (or `ANDROID_SDK_ROOT`) exported in your shell environment

---

## 3. Environment Configuration (Web AdSense vs. Android AdMob)

Keep **Website AdSense** and **Android AdMob** configurations strictly separated. Copy `.env.example` to `.env.local` (never commit `.env.local` or secrets):

### Master Kill-Switch (Keep `false` Initially)
```env
VITE_ADS_ENABLED="false"
```

### Website Only (Google AdSense)
```env
VITE_ADSENSE_PUBLISHER_ID="ca-pub-XXXXXXXXXXXXXXXX"
VITE_AD_SLOT_HEADER=""
VITE_AD_SLOT_HOMEPAGE=""
VITE_AD_SLOT_CATEGORY=""
VITE_AD_SLOT_TOOL_FOOTER=""
VITE_AD_SLOT_DIRECTORY=""
```

### Android App Only (Google AdMob)
- **Development builds (`npm run dev` / Android `debug` buildType)**: Automatically use Google's official test AdMob App ID (`ca-app-pub-3940256099942544~3347511713`) and official test ad unit IDs. Never place production IDs in debug builds.
- **Production release builds**: Provide your AdMob IDs via release build environment variables AND `android/keystore.properties` (`ADMOB_APP_ID=...`):

```env
VITE_ADMOB_APP_ID="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY"
VITE_ADMOB_BANNER_ID="ca-app-pub-XXXXXXXXXXXXXXXX/1111111111"
VITE_ADMOB_NATIVE_ID="ca-app-pub-XXXXXXXXXXXXXXXX/2222222222"
VITE_ADMOB_REWARDED_ID="ca-app-pub-XXXXXXXXXXXXXXXX/3333333333"
```

### Optional Android Backend Proxy URL
```env
# Optional: point Capacitor Android to your deployed HTTPS backend for /api/*
# Omit to use built-in direct keyless HTTPS public API fallbacks.
VITE_API_BASE_URL="https://your-production-domain.com"
```

---

## 4. Exact Setup & Sync Commands

```bash
# 1. Install dependencies
npm install

# 2. Run unit tests and typecheck/lint
npm test
npm run lint

# 3. Build the production web bundle + PWA service worker into dist/
npm run build

# 4. Sync dist/, plugins, and Capacitor config into the android/ native project
npx cap sync android

# 5. Open the Android project in Android Studio (optional for IDE debugging)
npx cap open android
```

---

## 5. Generating an Upload Keystore & Configuring Signed `.aab` Releases

Google Play requires all new apps to be uploaded as a signed **Android App Bundle (`.aab`)** with Play App Signing enabled.

### Step 1: Auto-Generate Upload Keystore & `android/keystore.properties` (One Command)
On your local machine with JDK 21 installed, run:
```bash
npm run android:keystore:init
```
This automatically generates a strong random password, creates `android/toolcabin-upload.keystore` (gitignored), and writes `android/keystore.properties` (gitignored) with Google's official test AdMob App ID as a safe default while `ADS_ENABLED=false`. Back up both generated files securely outside git!

*(Optional manual alternative)*: You can also run `keytool` directly and copy `android/keystore.properties.example` to `android/keystore.properties`:
```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore toolcabin-upload.keystore \
  -alias toolcabin-upload \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### Step 2: Build the Signed Release App Bundle (`.aab`) or Debug `.apk`
```bash
# Signed release .aab for Google Play:
npm run android:bundle

# Or debug .apk (uses Android's automatic debug keystore + official Google test AdMob IDs):
npm run android:debug
```

The signed bundle is output at:
```text
android/app/build/outputs/bundle/release/app-release.aab
```

### Step 4: Verify & Test the `.aab` Locally with `bundletool`
```bash
# Build universal APKs from the signed .aab to test on a connected Android device
bundletool build-apks \
  --bundle=android/app/build/outputs/bundle/release/app-release.aab \
  --output=toolcabin-release.apks \
  --ks=/absolute/path/to/toolcabin-upload.keystore \
  --ks-key-alias=toolcabin-upload

bundletool install-apks --apks=toolcabin-release.apks
```

---

## 6. PWA Verification & Web Deployment

1. Build & run the production server:
   ```bash
   npm run build
   npm start
   ```
2. Verify PWA installability in Chrome DevTools → **Application**:
   - **Manifest**: Valid `/manifest.webmanifest` with `192x192`, `512x512`, and `maskable` icons, `display: standalone`, and `start_url: /`.
   - **Service Worker**: Active with `navigateFallback: '/index.html'` so deep routes (`/tools/compress-pdf`, `/categories/calculators`, etc.) launch cleanly offline and from the installed app icon.
   - **Update Handling**: Deploying a new build surfaces the non-intrusive **"Update available — Refresh"** prompt (`PWAUpdatePrompt.tsx`).
   - **API Bypass**: `/api/*` uses `NetworkOnly` caching so live exchange rates and oEmbed lookups never serve stale error pages.

---

## 7. Google Play Review, AdMob & Privacy Compliance Checklist

- **Target API Level 36**: Configured in `android/variables.gradle` (`compileSdkVersion = 36`, `targetSdkVersion = 36`, `minSdkVersion = 24`).
- **Scoped Storage Only**: `AndroidManifest.xml` declares only `INTERNET` and `ACCESS_NETWORK_STATE`—no `MANAGE_EXTERNAL_STORAGE` or broad media permissions.
- **Zero Document Collection**: All user files are processed locally; Play Console Data Safety form accurately declares **No user files/documents collected or shared**.
- **Ad Placement Safety**:
  - `ADS_ENABLED=false` initially.
  - Reusable components (`BannerAd`, `NativeAd`, `RewardedAd`) never overlay upload inputs, conversion buttons, progress bars, or download actions.
  - Android Banner Ads apply bottom safe-margin (`margin: 60`) so they never cover the mobile bottom navigation bar.
  - Before setting `VITE_ADS_ENABLED="true"` in production, complete Google Play Console Advertising ID declaration, publish `app-ads.txt` on your developer website, and verify Google UMP consent for EEA/UK/Switzerland users.
- **Not a Bare WebView Wrapper**: Includes native StatusBar/SplashScreen theme sync, hardware/predictive back-button navigation (`enableOnBackInvokedCallback="true"`), native scoped-storage downloads + Share Sheet toast, offline shell support, and thumb-zone bottom navigation.

---

## 8. Android Device QA Test Matrix

Run this checklist on physical Android devices (Android 10 through Android 16 / API 29–36) before publishing to Play Console:

| Workflow | Verification Steps | Expected Outcome |
| :--- | :--- | :--- |
| **App Launch & Deep Routes** | Launch from Android launcher icon and navigate across Home → All Tools → Tool Detail → Policy pages | Branded splash dismisses smoothly; status bar adapts to light/dark mode; no white flash or blank screen |
| **Android Back Button** | Open Search modal → press Back; navigate Home → Tool → press Back; press Back twice on Home | First Back closes modal/drawer; next Back navigates history; root Home prompts *"Press back again to exit ToolCabin"* |
| **File Picker** | Open PDF Compressor, Image Compressor, and Audio/Video tools and tap file upload area | Android system document/media picker opens cleanly without requesting broad storage permissions |
| **PDF Processing** | Merge 2 PDFs and Compress a multi-page PDF | Top progress bar animates; output saves to `Documents/ToolCabin` and shows Download + Share toast |
| **Image Conversion** | Convert PNG/JPG to WebP and resize an image | Canvas processing succeeds; exported file opens via Android Share Sheet / Files app |
| **Audio & Video Tools** | Trim/convert an audio clip and inspect/extract video frames | Local Web Audio / MediaRecorder processing finishes cleanly without WebView crash |
| **Downloads & Share** | Trigger export on any tool, tap **Share** on the bottom-right confirmation toast | Android native Share Sheet opens with the saved file URI via `FileProvider` |
| **Offline Mode** | Enable Airplane Mode, relaunch app, open calculators, converters, PDF/Image/Dev tools | Offline indicator appears; app shell and all local tools continue working; Currency/YouTube tools display graceful offline messages |
| **Ad Safety (`ADS_ENABLED=false`)** | Inspect Home, Category, Directory, and Tool workspaces | Zero ad containers rendered; zero calls to AdMob or AdSense |
| **Dev Test Ads (`ADS_ENABLED=true` in Debug)** | Run debug build with `VITE_ADS_ENABLED=true` | Only official Google Test Ads appear; never overlapping upload/convert/progress/download buttons |
