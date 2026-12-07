# LogiSim Pro — macOS `.dmg` Installer & Easy Push-Update Guide

LogiSim Pro ships with a custom macOS `.dmg` installer (branded drag-to-Applications window + 1024px retina icon for Apple Silicon `arm64` & Intel `x64`) and a **$0 automatic updater** powered by GitHub Releases.

---

## Option A: Build the macOS `.dmg` Installer Directly on Your Mac (One Double-Click)

1. Download or export this project folder to your Mac.
2. Double-click **`Build-Mac-DMG.command`** in Finder (or run `bash Build-Mac-DMG.command` in Terminal).
3. Wait ~1–2 minutes while it installs Electron, builds `build/icon.icns`, and packages the `.dmg`.
4. Finder opens the `release/` folder automatically with your installable `.dmg` files (`LogiSim Pro-1.0.0-arm64.dmg` for M1–M4 Macs and `LogiSim Pro-1.0.0-x64.dmg` for Intel Macs).

> **First-launch note on unsigned Macs ($0 without Apple's $99/yr Developer Program):** Right-click `LogiSim Pro.app` in Applications → **Open** once, and macOS will remember your approval permanently.

---

## Option B: Easy Push-Update Workflow (Ship Future Updates in 1 Step)

Whenever you edit the app and want every installed Mac to get the new version automatically:

1. Create a free GitHub repository (if you haven't already).
2. Double-click **`Push-Update.command`** (or run `npm run push-update`).
3. On the first run, paste your GitHub repo URL when prompted—it automatically configures `electron/update-config.json`, `electron-builder.yml`, and your `origin` remote.
4. Pick `1) Patch`, `2) Minor`, or `3) Major` and enter a short update summary.
5. The script automatically verifies TypeScript + the offline bundle, bumps `package.json`, commits, tags `vX.Y.Z`, and pushes to GitHub.
6. GitHub Actions (`.github/workflows/release-mac.yml`) runs on a free macOS runner, builds both Apple Silicon & Intel `.dmg` + `.zip` + `latest-mac.yml`, and publishes the GitHub Release in ~2–3 minutes.

### What Happens on Users' Macs
- **On launch** (or via **LogiSim Pro → Check for Updates...** in the macOS menu bar), the app checks your GitHub Releases feed automatically.
- **With Apple Developer code signing:** downloads in the background and shows a 1-click **"Restart & Update"** toast.
- **Without Apple Developer code signing ($0 mode):** detects the new version automatically and shows a 1-click **"Download .dmg"** toast pointing directly to the exact `arm64` or `x64` installer asset.

---

## Optional: Zero-Warning Public Distribution (Apple Notarization)

If you later join the Apple Developer Program and want silent in-place Squirrel restarts with zero Gatekeeper prompts, add these secrets under **GitHub Repo → Settings → Secrets → Actions**:
- `CSC_LINK` (base64 `.p12` Developer ID Application certificate)
- `CSC_KEY_PASSWORD`
- `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`
