# Belle Events Limited: website

An interactive events website for Belle Events Limited (Nyerere Avenue, Mombasa).
Built with React, Vite, GSAP ScrollTrigger and Framer Motion.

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
| `/` | A scroll-driven photo hero, services, occasions, gallery and contact. |
| `/configurator` | Event Builder: four occasions, guest slider from 20 to 600 and photo add-on cards. |
| `/decor` | Drapes, florals, arch, centrepieces and lighting, with a shareable `?drape=…` moodboard link. |
| `/sound-dj` | PA rig recommender, Web Audio genre previews, song-request and do-not-play lists. |
| `/venues` | Filterable sample venues. "Use this venue" adds it to the Event Builder and your event plan. |
| `/entertainment` | Roster with 15-second previews, date availability and Add to plan. |
| `/planning` | Editable run-of-show, plus a client portal with checklist, vendor approvals and seating. |
| `/contact` | Enquiry form that sends to WhatsApp (+254 722 353 526). |

## Before going live

* **Content:** venues (`VENUES`), entertainers (`ACTS`) and vendors in `src/data.js` are
  **sample data** and are marked as such on the site. Replace them with real partners.
* **Photos:** `public/photos/` holds free-licence Unsplash stock photos. Replace them with
  Belle Events' own event photos, keeping the same file names, and the whole site updates.
* **No prices:** the site shows no prices. Visitors build an event plan and send it on
  WhatsApp to ask for a quote.
* The event plan, song lists and timeline are saved in the visitor's browser (localStorage). No backend.

## Live site (GitHub Pages)

Every push to `main` builds the site and publishes it with GitHub Actions
(`.github/workflows/deploy.yml`). One-time setup: in the repository go to
**Settings → Pages** and set **Source** to **GitHub Actions**. The site is then at
`https://cyberemmanuel842-coder.github.io/belle-events/`.
