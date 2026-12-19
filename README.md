# Diva · Onion OS

Rebuilt web console: **Talk** with Diva, **Play** Peel Protocol (catch gold, dodge rust).

Live: https://opendipius849-lab.github.io/Onion-ai/

**Night Circuit** (full city racer): https://opendipius849-lab.github.io/Onion-ai/race.html  
Map, houses, trees, crowds, cars & bikes, gangs, police, day/night. WASD or on-screen pad.

# Diva

Diva is a Jarvis-style personal assistant: voice-first, calm, and useful.  
This repository contains the **web console** you can run locally, plus a clear map of what Android actually allows on an **Itel A58 Lite (HiOS / system ~v7.6.0)**.

## Run on the Itel with **no computer**

The **web Diva** can run entirely on the phone:

1. On the Itel, open Chrome or HiBrowser (not a tiny in-app WebView if you can help it).
2. Go to the GitHub Pages URL after it is enabled, or open `web/index.html` from a host that uses **https**.
3. Allow **microphone** when asked.
4. Browser menu → **Add to Home screen** — Diva then looks like an app.

Voice only works on **https** (or localhost). GitHub file preview (`http` / raw) often blocks the mic.

What this phone-only mode **can** do: talk, time/date, local replies, home-screen icon, some offline cache.

What it **cannot** do without the Android APK (and that APK **cannot** be compiled on the Itel itself): contacts, calls, SMS, files, Accessibility, background HiOS service.

So: **yes for the assistant in the browser. No for a full native install with no PC and no cloud builder.**

## Android companion (skeleton)

Kotlin app in `android/` (`com.onionai.diva`). Open that folder in **Android Studio** on a PC, plug the Itel with USB debugging, and Run.

On the phone after install: tap **Grant**, then HiOS **unrestricted battery** + **autostart**.  
This is still a sandboxed app — not root and not “complete access.” Details: `android/README.md`.

## Run the console

Open `web/index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080 --directory web
```

Then open the preview URL. Allow microphone access if you want voice.

Wake word in the UI: **“Diva”**.

## What Diva can do today (this repo)

- Chat and voice replies in the browser
- Time, date, reminders (in-page)
- Device/status notes you type in
- Planned Android companion contract (see below)

Diva **cannot** silently take over a phone. Android will not grant that.

## Complete access to your Itel A58 Lite — what is actually required

“Complete access” on modern Android is **not** something a normal app can have.  
HiOS (Itel) still uses Google’s sandbox: one app cannot read every file, every message, and every screen unless **you** grant each capability, and some things need **root** (not recommended).

### 1. You must own the phone and unlock it yourself

Diva can only act on **your** device, with **your** taps on permission dialogs.  
Nobody can legally or technically “remote-grant” Accessibility, SMS, or admin rights.

### 2. Install a companion app you built and signed (not a random APK)

A real on-phone Diva needs an Android app (`android/` in a later drop) signed with **your** keystore, installed via:

- USB debugging + `adb install`, or  
- sideload from Files after you enable **Unknown sources / Install unknown apps**

### 3. Developer options (for a developer-owned device)

On the Itel A58 Lite:

1. Settings → About phone → tap **Build number** 7 times  
2. Settings → System → **Developer options**  
3. Enable **USB debugging**  
4. Connect USB and accept the RSA fingerprint on the phone  

Useful `adb` checks (computer with Android platform-tools):

```bash
adb devices
adb shell getprop ro.build.version.release
adb shell getprop ro.product.model
```

That is for **your** debugging, not remote control of someone else’s phone.

### 4. Permissions a companion app can request (user must approve)

| Goal | Android permission / API | Notes on A58 Lite / HiOS |
| --- | --- | --- |
| Voice | `RECORD_AUDIO` | Required for wake word |
| Speak | `TextToSpeech` | Works offline with system TTS |
| Calls | `CALL_PHONE`, `READ_PHONE_STATE` | User must confirm |
| Contacts | `READ_CONTACTS` / `WRITE_CONTACTS` | Runtime prompt |
| SMS | `SEND_SMS`, `READ_SMS`, `RECEIVE_SMS` | Often restricted / Play policy |
| Notifications | Notification listener | Separate toggle in Settings |
| Calendar | `READ_CALENDAR` / `WRITE_CALENDAR` | Runtime prompt |
| Location | `ACCESS_FINE_LOCATION` | Plus location toggle |
| Photos / files | Photo picker / `READ_MEDIA_*` | Scoped storage; not whole disk |
| Bluetooth / Wi‑Fi | nearby / change-network APIs | Vendor UI may extra-prompt |
| Screen help | **Accessibility service** | Powerful; user enables in Settings → Accessibility. Easy to abuse — only enable an app you trust |
| Overlay | `SYSTEM_ALERT_WINDOW` | Extra HiOS toggle |
| Battery ignore | Ignore battery optimizations | HiOS kills background apps hard |
| Autostart | HiOS autostart / protected apps | Must whitelist Diva or it dies in background |

Without these grants, Diva only works in the browser tab.

### 5. What you still **cannot** get without root (do not root this phone for Diva)

- Full disk as any user  
- Other apps’ private data  
- Silent keylogging / screen capture without Accessibility + consent  
- Bypassing lock screen or Google/Itel account  
- Carrier / baseband control  

Rooting an Itel A58 Lite is **unsupported**, often bricks budget devices, voids warranty, and is **not** part of this project. Diva will not include exploits, Magisk modules, or spyware.

### 6. HiOS / v7.6.0 extras you must flip by hand

Budget Itel builds aggressively kill assistants. After installing a companion:

- Settings → Battery → **unrestricted** for Diva  
- Autostart / protected apps → **allow Diva**  
- Notifications → **allowed**  
- Accessibility → Diva (only if you want UI automation **you** requested)  
- Default assistant (if HiOS exposes it) → Diva  

Until those are on, “Jarvis on the phone” will sleep as soon as the screen is off.

### 7. Network

The web console talks to whatever LLM you configure later (API key on **your** machine).  
The phone would need:

- Internet (Wi‑Fi or mobile data)  
- Optional: your PC on the same LAN if Diva’s brain stays on the computer  

There is **no** hidden tunnel, no remote admin, no “complete assess” backdoor in this repo.

## Honest summary

| You want | What you need |
| --- | --- |
| Chat like Jarvis in a browser | This repo + mic permission in Chrome |
| Diva on the Itel | A signed Android companion + the table of permissions above |
| Runs in background | HiOS battery + autostart whitelist |
| Control apps/UI | Accessibility **you** enable |
| Truly total device control | Not available without root; **out of scope** |

## Safety

Diva is for **your** device and **your** voice.  
Do not install Accessibility or Device Admin for unknown APKs.  
This project will never ship stealers, overlay scams, or remote “full access” kits.

## License

MIT — see `LICENSE`.
