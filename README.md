# వెంకట శ్రవణ్ ♥ వెంకట మానస — శుభ నిశ్చితార్థ ఆహ్వానం
# Sravan ♥ Manasa — Interactive Telugu Engagement Invitation

A standalone, mobile-first, touch-and-gesture interactive 6-page engagement invitation built with clean HTML, CSS, and JavaScript. No build step, no localhost dependency, and ready for instant HTTPS deployment on Netlify or GitHub Pages.

## Project Structure

```text
FINAL_INTERACTIVE_INVITATION_FINAL/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── assets/
│   ├── img/
│   │   ├── couple-artwork-1199.webp   (approved semi-realistic portrait, 1199×1312)
│   │   ├── couple-artwork-640.webp    (responsive WebP, 640×700)
│   │   ├── couple-artwork-1199.jpg    (JPEG fallback)
│   │   └── couple-cutout.webp         (transparent couple illustration cutout)
│   ├── audio/
│   │   ├── engagement-music.mp3       (Vadodora Chill Mix — Kevin MacLeod, CC BY 4.0)
│   │   └── README.txt                 (audio source & license details)
│   └── fonts/
│       ├── fonts.css                  (local @font-face declarations)
│       └── *.woff2                    (bundled Telugu & English webfonts)
├── README.md
└── TESTING_REPORT.md
```

## Features

- **Book Cover Opening & 6-Page Slideshow**: Smooth 1.2s 3D page-turn animations; pages stay completely still while reading (never auto-advances).
- **Clean Touch-First Navigation**:
  - **Mobile / Tablet**: Swipe left for next page, swipe right for previous page, or tap outer left/right edges (center reading area stays safe).
  - **Desktop**: Mouse horizontal drag/swipe, edge clicks, or keyboard (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
- **Celebratory Music Player**:
  - Compact floating heart/music-note button with clear Play/Pause state and no forced autoplay.
  - Native `<audio id="bgMusic" preload="metadata" loop>` streams `assets/audio/engagement-music.mp3` uninterrupted across page changes.
- **Exact Event & Family Details**:
  - Telugu default with instant English toggle.
  - Couple & parents (`బచ్చు వెంకట సుబ్బారావు`, `బచ్చు భాగ్యేశ్వరమ్మ` — `వారి కుమారుడు — వెంకట శ్రవణ్`; `మిట్టా సురేష్ కుమార్`, `మిట్టా శ్రీదేవి` — `వారి కుమార్తె — వెంకట మానస`).
  - Live `Asia/Kolkata` countdown to `16 December 2026, 10:00 AM IST` + `.ics` calendar download.
  - Minerva Grand, Tirupati venue card with Google Maps directions and one-tap address copy.
  - Closing screen with native **Share Invitation** (`navigator.share` with copy-link fallback) and subtle **Back to Cover** link.

## Local Testing

Run a static HTTP server from inside `FINAL_INTERACTIVE_INVITATION_FINAL/`:

```sh
python -m http.server 8080
```

Open <http://localhost:8080> on your browser or phone on the same Wi-Fi network.

## Public HTTPS Deployment — Netlify (Recommended)

All paths (`css/`, `js/`, `assets/img/`, `assets/audio/`, `assets/fonts/`) are strictly relative, with `index.html` at the root.

1. Sign in to <https://app.netlify.com/drop> (free account).
2. Drag and drop the **`FINAL_INTERACTIVE_INVITATION_FINAL`** folder (or **`FINAL_INTERACTIVE_INVITATION_FINAL.zip`**) onto the Netlify Drop box.
3. Wait a few seconds for Netlify to publish your live HTTPS URL (e.g. `https://random-name.netlify.app`).
4. Open **Site configuration → Change site name** to set a clean shareable link (for example `sravan-manasa-engagement.netlify.app`).
5. Open the published HTTPS URL on both an Android/iPhone device and a laptop, tap the floating music button to verify audio playback, test swipe navigation, and share the link via WhatsApp or QR code.

### Alternative: GitHub Pages
1. Push the contents inside `FINAL_INTERACTIVE_INVITATION_FINAL/` so `index.html` is at the repository root.
2. Enable **Settings → Pages → Deploy from a branch (`main` / `root`)**.

## Music License Attribution

**Vadodora Chill Mix** — Kevin MacLeod (`incompetech.com`)  
Licensed under Creative Commons: By Attribution 4.0 License  
<https://creativecommons.org/licenses/by/4.0/>
