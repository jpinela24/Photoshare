# PhotoShare — 15s TikTok / Instagram Reel storyboard

One vertical short (9:16, **1080×1920**, **≤15s**, H.264, 30–60fps) for TikTok + Reels.
Same export for both platforms. Record the **real app** at a phone-shaped
viewport (~430×930) in **dark theme**. Verified live against the demo library —
the screens, folder names, and numbers below are real.

**Login (view-only):** use your demo/viewer account at the app URL. Enough to reach
every screen in this storyboard except Settings (admin-only, not needed here).

---

## Hook
Open **cold** on the photo grid scrolling — no logo card first. Caption: **"I deleted Google Photos."**

## Shot list (~15s, 6 beats, cut on the beat of trending audio)

| # | t | Screen to record (how to get there) | On-screen caption |
|---|------|--------------------------------------|-------------------|
| 1 | 0.0–2.5s | **Library grid**, scrolling fast — the folder tiles (Business, Family, Food, Friends, Gym Life, Screenshots, Tech…) with photo collages | **"I deleted Google Photos."** |
| 2 | 2.5–5.0s | **Open a folder** (click *Family*) → the cinematic staggered zoom-in as the photos load | **"Self-hosted. No cloud. Free."** |
| 3 | 5.0–7.5s | **Map view** (sidebar → Map) → GPS pins across the world map | **"Every trip, mapped 📍"** |
| 4 | 7.5–10.0s | **Duplicate Finder** (sidebar → Duplicates) → the result: *"2 groups · 5.8 MB wasted"*, "Keep" badges | **"Find dupes. Reclaim space."** |
| 5 | 10.0–12.5s | **Storage Stats** (sidebar → Storage Stats) → library size, photo/folder counts, largest-folders list | **"Your whole library. $0/mo."** |
| 6 | 12.5–15.0s | **End card** — the PhotoShare logo (`client/public/logo.png`) centered on `#202124` | **"PhotoShare — private. yours."** |

**Optional swap:** "On This Day" is a great beat but the demo library has nothing
dated today — only use it if shooting on a day that has memories; otherwise keep
the Duplicate Finder beat above.

---

## Capture notes
- Record the browser (or the Windows app window) at ~**430×930**, dark theme, so the UI is already vertical.
- 60fps if possible, then **speed-ramp** the scroll (beat 1) and the folder-open zoom (beat 2) so they feel snappy.
- **Map view:** let the tiles fully load before recording (they lazy-load) — record it live on a real device/browser, not a headless capture.
- Keep motion constant; no static frame longer than ~0.5s except the end card.

## Editing
- Fast cuts synced to a **currently-trending** audio track (pick it inside each platform at post time — don't hardcode a song).
- Big, bold, high-contrast captions (white + subtle dark outline), inside the vertical safe zone (avoid top ~15% / bottom ~20%).
- First 1.5s must land — lead with the grid + hook, no intro.

## Post copy
**Caption:** Ditched Google Photos for my own server. 100% private, 100% free. 🔒 Runs on Docker or as a Windows app.

**Hashtags:** #selfhosted #homelab #googlephotos #privacy #techtok #datahoarder #homeserver #photography #opensource

## Claim only these (all true)
Self-hosted (Docker **or** native Windows app, incl. ARM64) · Google-Photos-style grid that keeps your folder structure · full-screen viewer + EXIF · **Map view** · **On This Day** memories · plays iPhone **HEIC/HEVC** in any browser · search + filters · **duplicate finder** · **storage stats** · multi-user login (admin/viewer) + guest access · **QR-connect / PWA** to phone · dark/light themes · **no cloud, no subscription**.

## Do NOT claim (not real)
AI or face recognition · automatic cloud sync/backup · photo editing · public internet share links.

---

*Reference frames for beats 1–5 were captured live from the demo library during
planning (grid, Family folder, Map, Duplicate Finder, Storage Stats). Recapture
as motion for the final cut — stills can't show the scroll/zoom.*
