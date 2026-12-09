# MAKB Snacks Hub Website

## Folder structure
```
makb-bakers/
├── index.html
├── style.css
├── script.js
└── assets/
    ├── images/
    │   ├── logo.png              (your MAKB Snacks Hub logo, square, ~200x200)
    │   ├── hero.jpg              (hero background, 1920x1080, <300 KB)
    │   ├── osmania-biscuit.jpg
    │   ├── ghee-madakku.jpg
    │   ├── achappam.jpg
    │   ├── about.jpg             (~1200x1000)
    │   ├── bakery-interior.jpg   (dark bakery interior, 1920x1080)
    │   └── cta.png               (child cut-out photo)
    └── icons/
```
Use exactly these file names (or edit the paths in index.html / style.css). Compress images with squoosh.app and use real photos you own.

## Run locally
1. Put your images in `assets/images/`.
2. Double-click `index.html`, or run `python3 -m http.server 8000` in the folder and open http://localhost:8000.

## Upload to hosting
- **cPanel/shared hosting:** File Manager → `public_html` → upload all files and the `assets` folder.
- **Free options:** Netlify Drop (drag the folder), GitHub Pages, or Cloudflare Pages.
- Point your domain to the host and enable HTTPS.

## Needs your attention
- **Images:** all supplied and in place.
- **Contact details** were read from blurry screenshots. Verify the address (`XWIG+9VW Puthanpalli, Kerala`), phone (+91 96050 88073) and email (mjaseelshanu@gmail.com) in `index.html`, and the WhatsApp number in `script.js`.
- **Social links:** Facebook and Instagram are set. Add other platforms if you have them.
- **Enquiry form:** no backend exists. Valid submissions open WhatsApp with the message. For email delivery, connect Formspree or Web3Forms in `script.js`.
- Update the `og:image` / add your domain URL for social sharing previews.
