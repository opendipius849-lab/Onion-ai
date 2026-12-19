# Diva Android companion (skeleton)

Kotlin app `com.onionai.diva` for a **phone you own** (Itel A58 Lite / HiOS ~7.6.0).

## Build

On a machine with Android Studio (this sandbox has no Android SDK):

1. Open the `android/` folder in Android Studio.
2. Let Gradle sync (AGP 8.7, JDK 17).
3. Plug the Itel with USB debugging on.
4. Run on the device.

```bash
# after installing Android SDK + platform-tools
cd android
# ./gradlew :app:installDebug   # when wrapper jar is present from Android Studio
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

The Gradle **wrapper JAR** is not committed; Android Studio creates it on first open.

## First run on Itel A58 Lite

1. Tap **Grant** and accept mic (required for Listen). Other prompts are optional.
2. Settings → Apps → Diva → Battery → **Unrestricted**.
3. HiOS Autostart / Protected apps → **allow Diva**.
4. Notifications allowed.

## What this skeleton does

- On-device chat + TTS
- Speech recognition if HiOS provides it
- Runtime permission requests

## What it does not do

- Root, exploit, or bypass the lock screen
- Accessibility / notification-listener spyware
- Read other apps’ private data
- Run hidden in the background without a visible notification

Those limits are Android’s, not a missing feature.
