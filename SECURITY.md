# Security Policy

## Supported Versions

Only the latest minor release line receives active updates and security patches.

| Version | Supported | Notes |
| --- | --- | --- |
| `1.1.x` | :white_check_mark: Supported | Current stable release line with in-app updates and ML-TTKarthika support |
| `1.0.x` | :warning: Security fixes only | Upgrade to `1.1.x` recommended |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub Issues, discussions, or pull requests.**

Instead, report vulnerabilities confidentially using GitHub Private Vulnerability Reporting under this repository's **Security** tab:

- **[Submit a Private Security Advisory](https://github.com/fahadmb123/patter-sync-system/security/advisories/new)**

To help us reproduce and resolve the issue quickly, please include:
- The affected surface (`desktop/`, `mobile/`, `web/`, or `server/`) and version (`v1.1.0`, etc.).
- Step-by-step reproduction details or a proof of concept.
- Expected security impact (e.g., auth/token exposure, deep-link spoofing, Socket.IO room isolation, or local file/clipboard handling).

---

## Data & Security Model Overview

PatterSync is designed around local-first storage and minimal server retention:

- **Local Speech Keys & Credentials:** Speech recognition runs client-side (on-device Android speech services or browser Web Speech API). Any user-supplied (BYOK) speech keys or client preferences stay locally on the user's device and are never transmitted to or stored on PatterSync relay servers. Desktop refresh tokens are encrypted at rest via Electron `safeStorage` (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`).
- **Local-First Transcript History:** Spoken transcripts are relayed ephemerally between paired sockets inside short-lived rooms (`15 min` idle TTL) and persisted locally in `dexie` (IndexedDB) and optional user-chosen Windows backup folders rather than a central transcript database.
- **Deep-Link Auth Callback (`pattersync://`):** Browser-to-app authentication uses PKCE (`state`, `codeChallenge`, and `codeVerifier`) verification before exchanging short-lived authorization codes for session tokens via `pattersync://auth/callback`.
- **Android In-App Updates:** Downloaded `.apk` updates require HTTPS GitHub Release asset URLs (`https://`), verify non-empty downloads in private app cache (`FileProvider`), and rely on Android's `REQUEST_INSTALL_PACKAGES` permission prompt.
