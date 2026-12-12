# Interval Preview for Android

Install the signed APK on Android 8 or newer with an up-to-date Android System WebView. Launch **Interval Preview**. The web app, lessons, Standard band recordings, kits and rig engine are local. Links and embedded videos still need a connection. The tuner and other listening tools can request microphone access. This preview has its own storage. Export backups before clearing its data or uninstalling.

## Optional recordings

Save your work first. Long-press the launcher icon, choose **Add sounds**, and select an original ZIP in the Android document picker. Keep the ZIP intact. Repeat for the other pack if wanted. Interval reloads after each successful import. The launcher must support app shortcuts.

- **Guitar-Bass** adds Studio acoustic, nylon, electric and finger bass.
- **Keys-Partner** adds Studio keyboards, pick and upright bass, plus the partner's lead guitar, takes and recorded phrases.

The signed app pins both archive hashes. It reads the matching private ZIPs directly without extracting user paths. The two packs and the base APK together carry the same audio as the full APK.

## Local build

Use Python 3.11+, Node 22+, JDK 17, Android SDK Platform 35 and Build Tools 35.0.0. Run at the checkout root. Replace the paths and keep the signing folder private, outside the checkout and synced folders.

```
python dev/android/build.py.txt --jdk JDK_ROOT --platform SDK/platforms/android-35 --tools SDK/build-tools/35.0.0 --keys PRIVATE_FOLDER
```

For an entirely new signing identity only, first run with `--init-key` and a new folder. Reuse the same key for updates. Increment versionCode and versionName in AndroidManifest.xml for subsequent builds. The builder checks the live web build, packages the runtime allowlist, verifies signatures and alignment, and compares every packed file with its source. Output goes to ignored `out/`. The optional `--full` flag bundles every recording in a single larger APK for local use.

To exercise the packaged assets, extract just the APK's `assets/` directory into a fresh temporary directory. With Playwright and desktop Chrome available, run `node dev/android/smoke.cjs TEMP_DIRECTORY`. This checks the app in a mobile viewport with local requests served from the extracted files and a simulated export receiver. It does not run Android.

Before release, check a physical phone for installation, rotation and back navigation, playback, microphone permission, import and export, and sound pack installation. This is a private preview of the working tree. The website release manifest is separate.
