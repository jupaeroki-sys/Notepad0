# NoteFlow 📱

NoteFlow is an offline-first Android notepad built with **React + Vite + Capacitor**.

## APK build

The repository is intentionally kept **web-first + Capacitor** so the Android project can be regenerated cleanly instead of committing a stale native project.

### GitHub Actions — recommended

Push to `main` or `master`, then open **GitHub → Actions → Build NoteFlow Android APK**.

The workflow:
1. installs dependencies
2. builds the React app
3. installs the Android platform through Capacitor
4. syncs the app
5. builds `app-debug.apk`
6. uploads the APK as a workflow artifact

You can also start it manually with **Actions → Build NoteFlow Android APK → Run workflow**.

### Termux

For editing and pushing:

```bash
git clone https://github.com/jupaeroki-sys/Notepad0.git
cd Notepad0
npm install
npm run build
git add .
git commit -m "prepare NoteFlow Android APK"
git push
```

You do **not** need Android Studio on the phone if GitHub Actions is doing the APK build.

If you later install the Android SDK/Java locally, the native project can be generated with:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android
chmod +x gradlew
./gradlew assembleDebug
```

APK output:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## Ionic later

The app already uses React and Capacitor, so it is a good base for a later **Ionic React** migration. Ionic React can be introduced gradually: the existing services and data model can remain while UI components are migrated to Ionic components.

## Current features

- Offline note storage
- Checklist notes
- Search
- Tags
- Pin/archive/trash
- JSON backup/restore
- Light/dark theme
- Capacitor Preferences storage
- Android APK build workflow

## Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Capacitor 8
- Android
- Lucide React
- Motion

