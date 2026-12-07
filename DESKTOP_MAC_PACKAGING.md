# LogiSim Pro — macOS `.dmg` Installer & Auto-Updater Guide

LogiSim Pro is pre-configured to package as a standalone native macOS desktop application (`.dmg` installer for both Apple Silicon `arm64` and Intel `x64` Macs) with automatic background updates powered by **GitHub Releases** ($0 hosting cost).

---

## 1. Build a Local `.dmg` Installer on Your Mac

From your project root on macOS:

```bash
# 1. Install web dependencies
npm install

# 2. Install Electron + electron-builder + electron-updater (one-time)
npm run setup:desktop

# 3. Generate the native macOS .icns app icon from public/favicon.svg
npm run mac:icon

# 4. Build the offline web bundle and create the macOS .dmg installer
npm run dist:mac
```

Your ready-to-install `.dmg` and `.zip` files will appear inside the `release/` folder.

---

## 2. Ship One-Command Future Updates (Auto-Updater)

The desktop app uses `electron-updater` + `latest-mac.yml` hosted free on GitHub Releases:

1. Push this repo to GitHub.
2. Whenever you want to release a new version:
   ```bash
   npm version patch   # or minor / major (e.g. 1.0.1)
   git push origin main --follow-tags
   ```
3. The included `.github/workflows/release-mac.yml` workflow automatically runs on a macOS runner, builds the Apple Silicon + Intel `.dmg` and `.zip`, generates `latest-mac.yml`, and publishes the GitHub Release.
4. Existing Mac users automatically receive an in-app **"Restart & Update"** toast the next time they open LogiSim Pro—no manual re-downloading required!

---

## 3. Optional: Apple Code Signing & Notarization (For Public Distribution)

If you distribute outside your own Mac and want zero Gatekeeper warnings, add these repository secrets in GitHub Settings → Secrets → Actions:
- `CSC_LINK` (base64 `.p12` Apple Developer ID Application certificate)
- `CSC_KEY_PASSWORD`
- `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`
