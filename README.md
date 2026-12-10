# KORA — World Kitchen & Sky Bar (demo)

A premium one-page restaurant website built by **Sunleon Router Enterprise** as a showcase for 5-star restaurants in Ghana. KORA is a **fictional** restaurant in Airport City, Accra with four kitchens (China, Italy, Türkiye, Ghana) and a sky bar. Names, menus and prices are illustrative, and the photos are credited Wikimedia Commons images, not KORA's food.

Plain HTML, CSS and JavaScript modules. There's no framework, no build step and no dependencies.

## Run it

```bash
npm run dev      # http://localhost:5173  (ES modules need http://, not file://)
npm test         # unit tests for prices, opening hours, booking rules, content
npm run coverage
```

## Sections

| # | Section | What it does |
|---|---|---|
| 1 | **Rotating table** (hero) | Top-down round table with 8 signature plates. Arrows, dots, drag or keys spin it. Tap the front plate to open the dish with scattering garnish. Shows "Open now" from real Accra hours. |
| 2 | **Set your own table** | Tabs per kitchen. Tap + and plates drop onto the table, with a live GH₵ ticket. The order carries into the booking as a pre-order. |
| 3 | **The kitchen** | Full-width kitchen photo (or a video, if one is set) with rising embers, plus 4 feast cards with savings. |
| 4 | **Dining at KORA** | 9 expanding photo strips. Hover on laptops; on phones, scroll or tap. |
| 5 | **Sky Bar reel** | Pinned section: vertical scroll moves 8 cocktail cards sideways, the cards tilt with speed, the headline types, and a gold ribbon bends toward the pointer. |
| 6 | **Offers** | Slider with arrows, dots, swipe and autoplay. |
| 7 | **Menu book** | 3D book whose pages turn as you scroll, with chapter chips. Phones get one large page. |
| 8 | **Fire & Flame** | Drag to wipe between the wok station and the wood-fired oven. |
| 9 | **Every night has a mood** | Endless strip of bar nights. Hover or tap opens the details. |
| 10 | **Booking** | Day and time chips from opening hours, seat zones, guests, name and phone (Ghana formats), a live ticket and a "Requested" stamp. Demo only: nothing is sent. |

A floating badge and a footer call-to-action link to Sunleon's site (UTM-tagged: `utm_source=kora-demo`).

## Editing content

Everything lives in [`js/data.js`](js/data.js): brand, hours, dishes, prices, cocktails, offers, nights and seat zones. To rebrand the demo for a real client, change this file and the images. The layout reads from it.

## Images

The site ships with **real photos from Wikimedia Commons**, one per slot, chosen to match each dish, drink, room and night. The photographers are credited under **Photo credits** in the footer, as their licences (mostly CC BY / CC BY-SA) require. Keep that list if you reuse the photos.

To make photos from different cameras read as one set:
- dishes are cropped tight on the food and served inside a CSS stoneware bowl on a linen-covered table (see `.plate__img` in [`css/hero.css`](css/hero.css));
- every photo gets the same warm colour grade, and rooms and drinks get a soft vignette.

The choices (Commons file, crop focus and zoom) are in [`scripts/photo-sources.mjs`](scripts/photo-sources.mjs). To change a photo, edit its entry and run:

```bash
npm run photos                    # download anything missing, rewrite js/photo-credits.js
npm run photos -- dishes --force  # redo one folder after changing crops
```

If an image is missing, its slot shows a labelled placeholder.

**For a real client, replace these with their own photography** (same filenames), or generate a matching set with AI. All 53 prompts are in [`scripts/image-manifest.mjs`](scripts/image-manifest.mjs). To generate them:

1. In the Vercel dashboard, open **AI Gateway** and add a card. This is required even for the free credit.
2. Create an AI Gateway API key.
3. Run:

```bash
AI_GATEWAY_API_KEY=... npm run images            # everything missing
AI_GATEWAY_API_KEY=... npm run images -- dishes  # just one folder
npm run images:list                              # dry run
```

The script needs `ffmpeg` on PATH. It writes WebP, plus small `-sm` versions of the dishes for a fast first paint, and skips files that already exist, so you can rerun it to retry failures. Override the model with `IMAGE_MODEL=bfl/flux-3.1-image` (cheaper) or set `IMAGE_QUALITY=high`.

If you swap in the client's own photos, delete their rows from `js/photo-credits.js`.

## Video (optional)

Set `KITCHEN.video` or `STATIONS.left/right.video` in `js/data.js` to an `.mp4` path. Videos load only when near the screen and play only while visible. Phones get `name-540p.mp4` when that file exists.

## Deploy

It's a static folder, so it deploys anywhere. On Vercel: `vercel deploy` from this folder, no config needed.
