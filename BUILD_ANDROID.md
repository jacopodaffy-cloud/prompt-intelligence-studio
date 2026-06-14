# Building the Android APK

The app is packaged as a native Android APK with **Capacitor**, and the build runs
in the cloud via **GitHub Actions** — so you need **nothing installed** except a
GitHub account. The APK runs fully **offline** (the prompt engine is client-side).

---

## Option A — Cloud build (recommended, zero local setup)

### 1. Put the project on GitHub
```bash
cd prompt-intelligence-studio
git init
git add .
git commit -m "Prompt Intelligence Studio"
git branch -M main
# Create an empty repo at https://github.com/new (no README), then:
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Let it build
The push automatically triggers the **Build Android APK** workflow.
(You can also run it manually: repo → **Actions** tab → *Build Android APK* → **Run workflow**.)

### 3. Download your APK
When the run finishes (~4–7 min), open it and download the
**`PromptIntelligenceStudio-debug`** artifact at the bottom. Unzip it to get
**`app-debug.apk`**.

### 4. Install on your phone
1. Copy `app-debug.apk` to your Android device (USB, Drive, email…).
2. Tap it. Allow **“Install unknown apps”** when prompted.
3. Done — the app installs like any other.

> This is an **unsigned debug APK** — perfect for installing on your own devices.
> For the Google Play Store you'll need a signed *release* build (see below).

---

## Option B — Build locally

Requires **Node.js 18+**, **JDK 17**, and **Android Studio** (with the Android SDK).

```bash
npm install
npm run build              # Next.js static export -> ./out
npx cap add android        # one time only — creates the ./android project
npx cap sync android       # copy the web build into the native project
npx cap open android       # opens Android Studio -> Build > Build APK(s)
```
Or skip Android Studio and build from the CLI:
```bash
cd android
./gradlew assembleDebug    # Windows: gradlew assembleDebug
# APK -> android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Going to the Play Store (signed release)

1. Generate a keystore:
   ```bash
   keytool -genkey -v -keystore release.keystore -alias prompt -keyalg RSA -keysize 2048 -validity 10000
   ```
2. In `android/app/build.gradle`, add a `signingConfigs.release` block referencing it.
3. Build: `./gradlew assembleRelease` (or `bundleRelease` for an `.aab`).

I can wire up release signing + a Play-ready workflow whenever you're ready.

---

## App identity

- **App ID:** `com.promptintelligence.studio`
- **App name:** Prompt Intelligence Studio
- Change these in [`capacitor.config.ts`](capacitor.config.ts) before your first build.
- Custom launcher icon / splash screen: drop assets in and run
  `npx @capacitor/assets generate` (optional — defaults are used otherwise).
