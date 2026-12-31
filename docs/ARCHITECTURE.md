# PatterSync Architecture

PatterSync is a TypeScript monorepo that relays live Malayalam dictation from an Android phone to a Windows desktop workspace, with instant conversion between **Malayalam Unicode** and legacy **ISM 3.00 / ML-TTKarthika (ISFOC)** formatting.

```text
patter-sync/
├── web/      # Landing page, dynamic GitHub Releases catalog & PKCE auth portal
├── desktop/  # Electron 45 + React Windows workspace, converter & document exporters
├── mobile/   # Capacitor 9 + Android React app for speech capture & QR/PIN pairing
└── server/   # Express 5 REST API & Socket.IO room relay gateway (Clean Architecture)
```

---

## High-Level Data Flow

```mermaid
flowchart LR
    Mobile["Android App (mobile/)"] -->|"1. QR Scan / PIN -> session:join"| Server["Relay Server (server/)"]
    Desktop["Windows App (desktop/)"] -->|"1. session:create -> 6-Char PIN & QR"| Server
    Mobile -->|"2. transcript:update / transcript:save (JSON)"| Server
    Server -->|"3. Room Broadcast"| Desktop
    Desktop -->|"4. Unicode -> ML-TTKarthika Copy & Export"| Word["Word 2007 / DOCX / PDF"]
    Web["Web Auth Portal (web/)"] -->|"pattersync://auth/callback (PKCE)"| Desktop
    Web -->|"pattersync://auth/callback (PKCE)"| Mobile
```

---

## 1. Pairing Flow (QR Code & 6-Digit PIN)

Device pairing runs over Socket.IO (`server/src/infrastructure/socket/relay.socket.ts` and `server/src/shared/constants/socket-events.constants.ts`):

1. **Session Creation (Desktop):** Desktop emits `session:create` (optionally reusing a saved `localStorage` session code if no active laptop holds it). The server creates a 6-character alphanumeric room ID (`SESSION_CODE_LENGTH = 6`) and joins the desktop socket with role `laptop`.
2. **QR & PIN Rendering (Desktop):** Desktop renders the 6-digit PIN along with a scannable `pattersync://pair/<CODE>` QR code (`qrcode.react`).
3. **Scanning or Manual Join (Android):** Mobile scans the QR code using ML Kit (`@capacitor-mlkit/barcode-scanning`) or accepts a manual 6-character PIN, then emits `session:join` with role `mobile`.
4. **Presence & Lifecycle:** When both devices occupy the room, the server emits `device:connected` / `device:disconnected` presence events to peers. Idle rooms expire automatically after `15 minutes` (`SESSION_IDLE_TTL_MS`).

---

## 2. Live Malayalam Speech-to-Text Relay

PatterSync keeps audio processing on-device and relays only lightweight text payloads:

1. **Capture (Mobile):** `mobile/src/hooks/useMobileVoiceStream.ts` captures Malayalam (`ml-IN`) speech via `@capgo/capacitor-speech-recognition` natively on Android (with Web Speech API fallback in browser contexts). No raw audio leaves the device.
2. **Relay Events (Mobile -> Server -> Desktop):**
   - `voice:status`: broadcasts active microphone state (`{ active }`) to the paired desktop.
   - `transcript:update`: streams interim and finalized Unicode text (`{ text, isFinal }`) to the room.
   - `transcript:save`: synchronizes saved transcript records between paired devices.
3. **Local-First Persistence:** Desktop (`desktop/src/storage/transcriptDb.ts`) and Mobile (`mobile/src/storage/transcriptDb.ts`) store drafts and saved transcripts locally in IndexedDB via `dexie`. On Windows, Desktop can also mirror saved transcripts as `.txt` / `.json` files in a user-selectable local directory (defaulting to `Documents\PatterSync Transcripts`).

---

## 3. Unicode -> ML-TTKarthika (ISFOC) Conversion & Export

Traditional desktop publishing and legacy Word 2007 Malayalam templates rely on `ML-TTKarthika` (ISFOC) font encoding rather than Unicode.

- **Converter Engine (`mlttKarthikaConverter.ts`):** Registered at startup in `desktop/src/main.tsx` and `mobile/src/main.tsx`, `convertUnicodeToIsfocKarthika` maps Malayalam vowels, consonants, chillus, conjuncts, and matras into `ML-TTKarthika` glyph codes while keeping Latin text and punctuation intact via `splitMlttKarthikaSegments`.
- **Rendering Safeguards (`TranscriptText.tsx`):** Handles legacy font edge cases such as glyph `\u00AD` (`ണ്ട`), rendering an inline SVG glyph matching the font metrics when browser layout treats U+00AD as an invisible soft hyphen.
- **Rich Clipboard Integration (`desktop/electron/main.cts`):** Clicking copy in Karthika mode invokes `clipboard:write-rich` with `text/plain`, `text/html`, and `text/rtf` (`ClipboardItem`) payloads tagged with `ML-TTKarthika` so pasting into Word 2007 or PageMaker applies the legacy font automatically.
- **Document Export (`desktop/src/utils/documentExporter.ts`):** Supports exporting transcripts as `.docx` (`docx` library with `'ML-TTKarthika'` runs in Karthika mode) and `.pdf` via Electron save dialogs (`document:export-docx`, `document:export-pdf`).

---

## 4. Browser Auth & Deep-Link Callback (`pattersync://`)

Desktop and Mobile authenticate through the Web portal (`web/`) using PKCE:

1. Desktop or Mobile generates `{ state, codeVerifier, codeChallenge }` and opens the Web login URL with `?source=desktop|mobile&state=...&challenge=...`.
2. After signing in (or completing email verification / 15-minute Brevo password reset), `server/` issues a short-lived authorization code (`desktop-auth` routes + Prisma/Turso persistence).
3. Web redirects back to `pattersync://auth/callback?code=...&state=...`.
   - **Windows Desktop:** Handled via `app.setAsDefaultProtocolClient('pattersync')` and `second-instance` listener in `desktop/electron/main.cts`; refresh tokens are stored using Electron `safeStorage` (`session.enc`).
   - **Android:** Handled via `<intent-filter>` (`android:scheme="pattersync"`, `android:host="auth"`) in `AndroidManifest.xml` and Capacitor `appUrlOpen`; refresh tokens are persisted with `@capacitor/preferences`.
   - Both clients also run a short-lived PKCE polling fallback while browser auth is open.

---

## 5. GitHub Releases Auto-Update Flow

All release distribution is backed by GitHub Releases (`fahadmb123/patter-sync-system`):

| Platform | Mechanism | Installer / Artifacts |
| --- | --- | --- |
| **Windows (`desktop/`)** | `electron-updater` (`autoDownload = false`, `autoInstallOnAppQuit = true`) wired through `updater:check`, `updater:download`, `updater:install`, and live progress events (`0%–100%`) -> `quitAndInstall(false, true)`. | `PatterSync-Setup-<version>.exe` + `latest.yml` |
| **Android (`mobile/`)** | `checkForUpdates.ts` queries `/releases/latest`, compares semver via `@capacitor/app` (`App.getInfo()`), and triggers `AppUpdaterPlugin.java` (`HttpURLConnection` -> `cacheDir/updates/`, `downloadProgress` events -> `FileProvider` `Intent.ACTION_VIEW` with `REQUEST_INSTALL_PACKAGES` permission handling). | `PatterSync-v<version>.apk` |
| **Web (`web/`)** | `web/src/config/releases.ts` fetches `/releases` and caches parsed Windows `.exe` / Android `.apk` links and sizes in `localStorage` for 15 minutes. | Landing showcase & changelog table |

---

## Visual Overview

| Windows Desktop Workspace (`desktop/`) | Android Mic Client (`mobile/`) |
| --- | --- |
| ![PatterSync Desktop Workspace](./assets/desktop-workspace.jpg) | ![PatterSync Android Mic](./assets/android-mic.jpg) |

