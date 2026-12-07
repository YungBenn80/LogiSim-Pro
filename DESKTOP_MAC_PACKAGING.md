# LogiSim Pro — Zero-Terminal Mac App & 1-Click Auto-Updater Guide

LogiSim Pro runs natively on macOS (Apple Silicon `arm64` & Intel `x64`) and updates itself directly from the top-left macOS menu bar (**LogiSim Pro → Check for Updates...**) at **$0 cost** using GitHub Releases.

---

## 1. Publish Your First (and Every Future) Update — Zero Terminal Needed

1. Push your latest app changes from AI Studio to your GitHub repository.
2. Open your repository on GitHub → click the **Actions** tab → select **Release macOS DMG & Auto-Updater**.
3. Click the **Run workflow** button (leave version blank to auto-bump `1.0.0 → 1.0.1`, or type any version like `1.1.0`) → click **Run workflow**.
4. Wait ~2–3 minutes while GitHub's free macOS runner builds both Apple Silicon & Intel `.dmg` + `.zip` files and publishes them automatically under **Releases** with your repo pre-wired into the app!

---

## 2. How to Update Inside the Mac App (Zero Terminal, Zero ZIP Downloads)

1. Open **LogiSim Pro** from your **Applications** folder.
2. In the top-left macOS menu bar, click **LogiSim Pro → Check for Updates...**
   - *(If your copy was built locally before GitHub Releases was connected, paste your GitHub repo URL once into the in-app prompt and click **Save & Check Updates**—it's remembered permanently!)*
3. LogiSim Pro automatically downloads the update with a live progress bar right inside the app.
4. Click **Restart & Install**—the app swaps in the new version and relaunches automatically!

---

## Optional: Build a Local `.dmg` on Your Mac

If you ever want to build a `.dmg` locally on macOS without GitHub Actions, run:
```bash
xattr -cr . && chmod +x Build-Mac-DMG.command && ./Build-Mac-DMG.command
```
Your `.dmg` installers appear in `release/`.
