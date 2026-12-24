# Interval Preview for Android

## Interval Porcelain 11 · Opal

Open **one** installer from `out/porcelain/` on Android 8 or later with a current Android System WebView. Choose **Update** over Interval Porcelain 10. Leave the earlier installation in place to preserve local songs, preferences and imported sounds. Interval Preview is a separate app.

- **Interval-Android-Porcelain-Full-11.apk** includes all recordings in one installation.
- **Interval-Android-Porcelain-11.apk** includes Standard audio, both Tess voices, the new low guitar and pick bass recordings and the same graphics. For additional sounds, long-press the app icon and select **Add sounds** once per optional ZIP.

The app opens Jam. Auto visual quality tries Opal on WebViews with WebGL 2 and gzip stream support. Select Standard for lighter rendering. Android uses precomputed lighting and a phone pixel budget. The live path tracer, its room probe and the localhost recording frame belong to the desktop build. Linked videos need internet access.

Use the local build command below with the existing private **Porcelain** signing folder and `--opal-both` to make both installers from a single checked snapshot. Use `--opal-standard` or `--opal` to build only Standard or Full. The builder checks the shared outputs, phone shell, optical fingerprints and matching assets, then verifies the signed files. Rebuild after runtime changes. The Windows launcher reads the generated files next to Interval.exe on the next load.

Run `python dev/android/check.py.txt` at the checkout root to check for stale APK assets and sound packs without using a signing key. This compares the packaged web app. Run the full builder again for native wrapper or signing changes.

Extract the `assets/` trees of the signed APK and the prior APK into separate empty directories. Run the following for each new edition with a disposable Chrome profile.

```
node dev/android/smoke.cjs NEW_DIRECTORY --opal --upgrade-from PREVIOUS_DIRECTORY --transfer --pins
```

This exercises local storage across an asset change, day and night playback, graphics recovery, offline lesson recordings, navigation, WAV export through a simulated receiver and the F to Fm change from Practice into Jam. Check the installer and native WebView on hardware separately.

## Interval Porcelain

For [Preview 3](../render/truth/set-1121/live-04/README.md), use the same command and Porcelain key with `--porcelain3`. The Studio 04 build creates `out/porcelain/Interval-Android-Porcelain-3.apk`. Choose **Update** over Preview 2 to keep the app's data. Test the extracted files with `smoke.cjs` and its existing `--porcelain` switch.

The [fretboard porcelain trial](../render/truth/set-1121/live-03/README.md) has a signed Android installer. **Interval Porcelain** uses a separate Android package and private storage, so it can sit beside **Interval Preview**. Install `out/porcelain/Interval-Android-Porcelain-2.apk` on Android 8 or later. Use Update to keep the earlier Porcelain app's storage and sound packs. The Standard recordings and texture are in the APK.

Open Jam and press Play. The first launch uses mixed porcelain. To change it, save any edits, long-press the app icon, choose **Marker finish**, then choose **Mixed porcelain**, **Black selected notes**, **Ivory tones** or **Original markers** and tap **Reload Jam**. Android launchers without app shortcuts can still launch the default finish. The original renderer is the fallback if the phone cannot render porcelain. The finish applies across the shared live fretboards. Outlined notes keep their own finish to distinguish them from selected notes.

Build with the command below plus `--porcelain` and its own private signing folder. The builder uses the checked local v3 snapshot, validates the glaze against the filename fingerprint and packages the signed application in `out/porcelain/`. Keep the Porcelain signing identity for later updates and increment its version in the Porcelain branch in `build.py.txt`. Both optional pack ZIPs are generated beside the APK. Use the smoke command below with `--porcelain` to test the extracted assets including the four launch modes. This does not exercise the Android launcher or WebView.

## Standard preview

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
