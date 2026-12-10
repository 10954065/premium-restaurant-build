# KORA — World Kitchen & Sky Bar

![KORA home page: a rotating table of signature dishes beside the dish name, price and "View the dish"](docs/screenshots/hero.jpg)

**A fine-dining restaurant website, built by [Sunleon Router Enterprise](https://www.sunleonrouterenterprise.com/?utm_source=github&utm_medium=readme&utm_campaign=kora-demo) to show what a premium restaurant in Ghana can have online.**

KORA is a fictional restaurant in Airport City, Accra: four kitchens (China, Italy, Türkiye and Ghana) and a sky bar under one roof. The site is dressed like a classic French dining room, with Garamond type, gold hairlines, linen and bordeaux. It does what a good maître d' does: it shows the dishes and suggests a drink, takes the order ahead and books the table. It also sells a gift voucher, in English or French.

It is plain HTML, CSS and JavaScript modules, with no framework, no build step and no dependencies.

> **Demo:** names, menus and prices are made up, and nothing is sent when you book. The photos are credited Wikimedia Commons images, not KORA's food.

## What a guest can do

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/set-your-table.jpg" alt="A round table with three plates, the Ghana menu and a running bill of GH₵ 1,790">
      <p><b>Build tonight's table.</b> Pick dishes from all four kitchens, and they land on a round table the guest can drag to turn. A running bill in cedis goes with the booking as a pre-order.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/dish-dialog.jpg" alt="Lobster Jollof with its story and the sommelier's suggestion">
      <p><b>Read the story of each dish.</b> Tap a plate to see where it comes from and what the sommelier would pour with it.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/menu-book.jpg" alt="A leather-bound menu book with the China page bending as it turns">
      <p><b>Open the menu book.</b> A leather-bound carte whose pages bend as they turn. Scroll, drag a page, tap it or use the arrow keys. There is a chapter for each kitchen, desserts and the bar.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/tasting.jpg" alt="The seven-course tasting menu card">
      <p><b>Choose the tasting menu.</b> Seven courses across four kitchens for one price per guest, with an optional wine pairing.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/booking.jpg" alt="Booking form with a date, a dinner time and a seat chosen">
      <p><b>Book a table.</b> The guest picks a day, then a time grouped into lunch, afternoon and dinner from the real opening hours. Then come the seat (sky terrace, chef's counter, lounge or private room), guests, occasion and requests. A place card fills in as they go.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/booking-confirmed.jpg" alt="The Merci confirmation with a booking reference and WhatsApp button">
      <p><b>Confirm in one tap.</b> The guest gets a booking reference, a WhatsApp message to the restaurant already written, and a calendar file for their phone.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/gift.jpg" alt="Gift voucher form beside a printable KORA voucher for Ama">
      <p><b>Give an evening at KORA.</b> Choose an amount or the tasting menu for two, add names and a note, and print the voucher. It comes with its own code.</p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/french.jpg" alt="The home page in French: Jollof au homard">
      <p><b>Switch to French.</b> Every word on the site changes, including the menu, booking and voucher. French spacing and dates are used too ("le 1<sup>er</sup>", a space before <code>:</code> <code>;</code> <code>?</code> <code>!</code>). The choice is remembered.</p>
    </td>
  </tr>
</table>

### On a phone

<p>
  <img src="docs/screenshots/mobile-hero.jpg" alt="Home page on a phone" width="32%">
  <img src="docs/screenshots/mobile-table.jpg" alt="Set your own table on a phone" width="32%">
  <img src="docs/screenshots/mobile-booking.jpg" alt="Booking on a phone, with the pre-order carried over" width="32%">
</p>

## The page, top to bottom

| Section | What it does |
|---|---|
| **Welcome** | On a first visit the KORA seal fades in for a moment. Any key, tap or scroll skips it, and it never plays for people who have reduced motion turned on. |
| **Rotating table** | Eight signature plates on a table that turns with arrows, drag or keys. Shows "Open" or "Closed" from the real Accra opening hours. |
| **Set your own table** | Tabs for each kitchen. Tap + and the plate drops onto a table you can turn. The bill carries into the booking. |
| **The kitchen** | A full-width kitchen photo (or video) with rising embers, and four sharing menus with their savings. |
| **Dining at KORA** | Nine photo strips that open on hover, or on scroll and tap on phones. |
| **Sky Bar** | Scrolling down slides the cocktail cards sideways under a gold ribbon. |
| **Offers** | A slider with arrows, dots, swipe and autoplay. |
| **Menu book** | A book whose pages bend as they turn, with scroll, drag, tap, arrow keys, chapter tabs and previous/next buttons. It sizes itself to the screen: a spread on laptops and tablets, one tall page on phones. A long page sets its type a little smaller rather than cut a line off. |
| **Tasting menu** | Seven courses, GH₵ 1,200 per guest, wine pairing GH₵ 650. |
| **Fire & Flame** | Drag to wipe between the wok station and the wood-fired oven. |
| **Nights** | An endless strip of the bar's weekly nights. |
| **Booking** | The full reservation flow above. Parties of 9 or more are told the events team will call. |
| **Gift voucher** | A printable voucher. Printing prints only the voucher. |

## Run it

```bash
npm run dev      # http://localhost:5173  (ES modules need http://, not file://)
npm test         # unit tests: prices, opening hours, booking rules, references, calendar file, translations
npm run coverage
```

Add `?lang=fr` to the address to open the site in French.

## Make it a real restaurant's site

Most of what a client would change lives in three files:

- [`js/data.js`](js/data.js): name, address, phone, **WhatsApp number** (`BRAND.whatsapp`, a placeholder for now), opening hours, dishes, prices, cocktails, offers, nights, seating areas, the tasting menu and voucher amounts.
- [`js/i18n/content-fr.js`](js/i18n/content-fr.js): the French wording of that content.
- [`js/i18n/ui.js`](js/i18n/ui.js): every label, button and message, in English and French.

Then swap the photos for the restaurant's own (same file names in [`images/`](images/)) and remove their rows from `js/photo-credits.js`.

## Project layout

```
index.html            the page (one file, every section)
css/                  base tokens and type, then one file per area (hero, sections, booking, maison)
js/main.js            starts each section on its own, so one failure never blanks the page
js/sections/          one module per section: hero, turntable, booking, gift, tasting, welcome...
js/lib/               pure logic with tests: hours, money, orders, booking rules, reservation, gift codes, book sizing and page turns
js/i18n.js, js/i18n/  language choice, translations and French content
scripts/              local server, photo download, optional image generation
tests/                Node test runner, no dependencies
```

## Photos

The site ships with real photos from Wikimedia Commons, one per slot, chosen to match each dish, drink, room and night. The photographers are credited under **Photo credits** in the footer, as their licences (mostly CC BY / CC BY-SA) require. Keep that list if you reuse the photos.

So that photos from different cameras look like one set, every dish sits in the same CSS stoneware bowl on linen, and every photo gets the same warm grade. Each photo's source file, crop and zoom are in [`scripts/photo-sources.mjs`](scripts/photo-sources.mjs):

```bash
npm run photos                    # download anything missing, rewrite js/photo-credits.js
npm run photos -- dishes --force  # redo one folder after changing crops
```

If an image is missing, its slot shows a labelled placeholder.

<details>
<summary>Generating a matching photo set with AI instead</summary>

All 53 image prompts are in [`scripts/image-manifest.mjs`](scripts/image-manifest.mjs). The script uses Vercel AI Gateway (add a card in the Vercel dashboard, then create an API key) and needs `ffmpeg` on PATH:

```bash
AI_GATEWAY_API_KEY=... npm run images            # everything missing
AI_GATEWAY_API_KEY=... npm run images -- dishes  # just one folder
npm run images:list                              # dry run
```

It writes WebP files, plus small `-sm` versions of the dishes for a fast first paint. It skips files that already exist, so you can rerun it to retry failures. To change the model, set `IMAGE_MODEL=bfl/flux-3.1-image` (cheaper); for higher quality, set `IMAGE_QUALITY=high`.

</details>

## Video (optional)

Set `KITCHEN.video` or `STATIONS.left/right.video` in `js/data.js` to an `.mp4` path. Videos load only when they are near the screen and play only while visible. Phones get `name-540p.mp4` when that file exists.

## Deploy

It's a static folder, so it deploys anywhere: Vercel (`vercel deploy` from this folder, no config needed), Netlify, GitHub Pages or any web host.

---

Designed and built by **Sunleon Router Enterprise**, Accra. Want a site like this for your restaurant? [Get in touch](https://www.sunleonrouterenterprise.com/?utm_source=github&utm_medium=readme&utm_campaign=kora-demo).
