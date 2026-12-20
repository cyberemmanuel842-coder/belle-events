# Belle Events Limited: website

An interactive events website for Belle Events Limited (Nyerere Avenue, Mombasa).
Built with React, Vite, React Three Fiber, drei, GSAP ScrollTrigger and Framer Motion.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (also listens on your LAN IP)
npm run build      # static site in dist/
npm run preview    # serves dist/ on http://localhost:4173 (and your LAN IP)
```

To show the site on another device on the same Wi-Fi, run `npm run dev` and open the
"Network" address Vite prints (for example http://192.168.1.20:5173).

`dist/` is a static site that uses hash routing (`/#/decor`), so it works on any static host
(Netlify, Vercel, cPanel, GitHub Pages) without server rewrites.

## Pages

| Route | What it does |
|---|---|
| `/` | A scroll-driven 3D hero where a wireframe venue turns into a dressed reception. |
| `/configurator` | Four presets, guest slider from 20 to 600, add-on toggles and a live quote. |
| `/decor` | Drapes, florals, arch, centrepieces and lighting, with a shareable `?drape=…` moodboard link. |
| `/sound-dj` | PA rig recommender, Web Audio genre previews, song-request and do-not-play lists. |
| `/venues` | Filterable sample venues. "Use this venue" pre-loads the configurator and quote. |
| `/entertainment` | Roster with 15-second reels, date availability, KSh rates and Add to Package. |
| `/planning` | Editable run-of-show, plus a client portal with checklist, vendor approvals and seating. |
| `/contact` | Enquiry form that sends to WhatsApp (+254 722 353 526) or email. |

## Before going live

* **Content:** venues (`VENUES`), entertainers (`ACTS`) and vendors in `src/data.js` are
  **sample data** and are marked as such on the site. Replace them with real partners.
* **Pricing:** all KSh figures in `src/data.js` and `src/lib/logic.js` are placeholders.
  Have the Belle team confirm them.
* **3D models:** every object is procedural. To use real models, add Draco or Meshopt
  compressed `.glb` files to `public/models/` and set their paths in `src/three/assets.js`.
* The quote, song lists and timeline are saved in the visitor's browser (localStorage). No backend.
