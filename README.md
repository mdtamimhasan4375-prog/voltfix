# VoltFix Electric — Electrician Service Booking, Dhaka

Site #158 in the professional websites series. **VoltFix Electric** is an original
fictional electrician service booking brand for Dhaka, Bangladesh, with a
charcoal + electric-yellow (`#FFD400`) design, circuit/bolt motifs and heavy
uppercase display typography.

## Pages (18)

`index` (hero + live search, stats band, featured services, how-it-works,
electricians preview, care plans preview, reviews, coverage chips, FAQ teaser,
CTA) · `services` (20 services, search, category filter incl. favourites,
sort by price/rating/popularity, grid/list toggle, favourite hearts) ·
`service?id=` (detail, inclusions, reviews, related services, share link) ·
`electricians` (10 profiles, search/filter/sort, favourites, request-by-name
into booking) · `booking` (4-step wizard: service + urgency + preferred
electrician → date + time slots with fully-booked slots → add-ons with
quantities/toggles → details/address, live price summary, full validation) ·
`checkout` (promo codes `VOLTFIX20` 20%, `FIRSTFIX` 15%, `EIDLIGHT` ৳500 off
over ৳2,999; payment by bKash / Nagad / Card / Cash — method name only, never
card numbers or PINs; booking reference `VF-…` generated) · `plans` (3 care
plans + live price calculator by home size, electrical points, visit
frequency, IPS checks and yearly discount) · `areas` (20 Dhaka neighbourhoods,
coverage checker with arrival times, waitlist form) · `blog` + `article?id=`
(4 articles from "The Circuit Journal") · `about` · `contact` (validated form)
· `faq` (accordion + search) · `login` · `signup` · `forgot` (local reset via
email + mobile match) · `dashboard` (my bookings with reschedule / cancel /
mark-completed / star rating, CSV export, saved favourites, care plan, profile
edit, logout) · `404`.

## How it works

- Static HTML/CSS/JS, GitHub Pages compatible. Each HTML file is a small shell;
  `app.js` renders the page based on the filename, `style.css` holds the design
  system (dark/light theme toggle persisted in the browser).
- All data lives in `localStorage` under the `vf_` prefix: accounts, session,
  bookings, favourites, care plan, waitlist, contact messages, newsletter,
  theme and booking draft — everything survives reload.
- Passwords are stored **only** as salted, iterated hashes (`hashPw`, 4000
  rounds, per-user random salt). Plain-text passwords are never stored or sent
  anywhere. Booking/checkout work as a guest and attach to the account when
  logged in (matched by account email).
- Prices in ৳ (BDT), ৳599–19,999, realistic for Dhaka electrician services:
  emergency fault, short circuit, MCB/breaker, DB board, rewiring, ceiling
  fan, light fitting, switch/socket, IPS/inverter, generator service, AC
  power line, geyser wiring, earthing, voltage stabilizer, CCTV power wiring,
  commercial fit-out, safety inspection, smart switches, meter shifting and
  chandelier installation.
- Fully phone-responsive; every button and link is wired (no dead links),
  forms validate with inline errors, and actions confirm with toast
  notifications.

## Images

37 real photos downloaded locally into `images/` (no hotlinking) from Pexels
under the Pexels License, max ~1100px wide JPEG. See `images/SOURCES.md` for
the per-file subject, Pexels ID, source URL and license.
