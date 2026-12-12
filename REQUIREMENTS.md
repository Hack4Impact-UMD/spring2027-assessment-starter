# Project Requirements

This document describes what to build and how your app should work and look. You can find exact requirements for the autograder in [`TEST_CONTRACT.md`](./TEST_CONTRACT.md).

- [1. Pages](#1-pages)
  - [Nearby flights (`/`)](#nearby-flights-)
  - [Aircraft detail (`/aircraft/:hex`)](#aircraft-detail-aircrafthex)
- [2. APIs](#2-apis)
- [3. Design spec](#3-design-spec)

---

## 1. Pages

Follow the instructions and requirements below to implement each page. See the screenshots to guide your design and implementation. Aim to match the layout and design as best as you can, but it doesn't need to be pixel-perfect. To view a reference image in more detail, right click it and select "open image in new tab".

### Nearby flights (`/`)

| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/home-desktop.png" alt="Nearby flights page on desktop" width="560"> | <img src="docs/screenshots/home-mobile.png" alt="Nearby flights page on mobile" width="220"> |

1. On load, ask for the user's location with the browser [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API).
2. Once you have it, fetch the aircraft within **25 nautical miles**. Split them into **In the air** and **On the ground** sections, each with a count and sorted closest first. If a section has no aircraft, leave it out.
3. Each row should show the following:
   - the aircraft's **label** (callsign when available, falling back to registration, then uppercase ICAO hex);
   - aircraft type and registration (e.g. `A320 · N663AW`);
   - **altitude**, **speed**, and **distance**, formatted per the contract (see §4 in the test contract doc).
4. Clicking a row opens the detail page for that aircraft at `/aircraft/{hex}`.
5. **Emergency squawks:** some [squawk codes](https://en.wikipedia.org/wiki/List_of_transponder_codes) signal an emergency (the codes and their meanings are in the contract, §4). When an aircraft is reporting an emergency squawk code, make the whole corresponding row red and add a tag naming the code and its meaning (e.g. `7700 · EMERGENCY`). Emergency squawks are rare in real life, so you may need mock data to test this (hopefully).
6. Refresh the list every **5 minutes**.
7. Handle every loading/error state:

| Waiting for location | Location denied or unsupported (explain how to fix it) |
| --- | --- |
| <img src="docs/screenshots/states/home-location-loading.png" alt="Spinner with Finding your location" width="420"> | <img src="docs/screenshots/states/home-location-error.png" alt="Red message: location access was denied" width="420"> |
| **Loading aircraft** | **Request failed** |
| <img src="docs/screenshots/states/home-loading.png" alt="Spinner with Looking for aircraft near you" width="420"> | <img src="docs/screenshots/states/home-error.png" alt="Red message: could not load nearby aircraft" width="420"> |
| **No aircraft nearby** | |
| <img src="docs/screenshots/states/home-empty.png" alt="Message: no aircraft nearby right now" width="420"> | |

### Aircraft detail (`/aircraft/:hex`)

| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/detail-desktop.png" alt="Aircraft detail page on desktop" width="560"> | <img src="docs/screenshots/detail-mobile.png" alt="Aircraft detail page on mobile" width="220"> |

1. Read the aircraft `hex` from the URL and load that aircraft's details from adsb.lol. The page must work when opened directly or refreshed, not only when reached from the list.
2. Implement a **hero component** at the top of the page. It should display the first JetAPI photo as its background, with the **aircraft label** (callsign, falling back to registration, then uppercase ICAO hex), **type**, and **registration** over it. Use a dark gradient from the bottom to keep text readable on the photo. Credit the photographer in the top right. With no photo, the box should be plain dark (no image background).
3. **Route band:** Display the flight's route directly under the hero with the same dark background colour used by the gradient. It should shows each airport's code (IATA, falling back to ICAO), city, and full name, joined by connector lines. Multi-leg routes (e.g. `CLT → ALB → CLT`) should show **every** airport in order. CSS grid works well for this layout.
4. Under the hero and route, display a **stats grid**. It should include the callsign, registration, type, altitude, ground speed, heading, squawk, ICAO hex, and position of the aircraft. Show missing values as `—`.
5. Under the stats grid, display the remaining aircraft photos (one per JetAPI image). Each should be letterboxed inside a 3:2 frame (no overflow or cropping), credited to its photographer, and linked to its JetPhotos page.
6. **Back button**: Add a left chevron icon in the header that links back to the home page list.
7. Handle every loading/error state:

| Loading aircraft | Request failed |
| --- | --- |
| <img src="docs/screenshots/states/detail-loading.png" alt="Spinner with Loading aircraft" width="420"> | <img src="docs/screenshots/states/detail-error.png" alt="Red message: could not load this aircraft" width="420"> |
| **Aircraft not found** (`ac` is empty) | |
| <img src="docs/screenshots/states/detail-not-found.png" alt="Message: aircraft not found" width="420"> | |

Once the aircraft has loaded, the photos and route should load independently. Each shows its own placeholder, and a failure in one must not break the rest of the page:

| Photos and route still loading | No callsign or registration |
| --- | --- |
| <img src="docs/screenshots/states/detail-sections-loading.png" alt="Detail page with a dark pulsing hero, Loading route, and grey photo placeholders" width="420"> | <img src="docs/screenshots/states/detail-no-route-no-photos.png" alt="Detail page with a plain dark hero, Route unknown, and No photos available" width="420"> |

- **Photos loading:** the hero is a dark block with the text already on it, and the gallery shows three grey 3:2 placeholders.
- **Route loading:** the band reads "Loading route...".
- **No registration / no photos:** the hero stays plain dark, and the gallery becomes a dashed box reading "No photos available for this aircraft."
- **No callsign / unknown route:** the band reads "Route unknown for this flight."

---

## 2. APIs

### Background

Aircraft data comes from the [ADS-B](https://en.wikipedia.org/wiki/Automatic_Dependent_Surveillance%E2%80%93Broadcast) network. Aircraft periodically broadcast their GPS position, heading, speed, altitude, and identification, which ADS-B ground receivers pick up. Aggregators like [adsb.lol](https://adsb.lol) collect and expose this data in real time. You'll also obtain aircraft photos come from [JetPhotos](https://www.jetphotos.com/), a contributor-supported aviation photo database, via JetAPI.

Each aircraft has at most 3 different identifiers. You'll need to use a different one depending on what data you need to access:

| Identifier | Field | Used for |
| --- | --- | --- |
| ICAO hex | `hex` | Looking up an aircraft on adsb.lol |
| Callsign | `flight` | Looking up its route (usually airline + flight number) |
| Registration | `r` | Looking up its photos on JetAPI |

Not every aircraft has a callsign, registration, known route, or photos. Keep this in mind when implementing and display the correct error state.

### Proxies

Each API is proxied for you under `/api/*`. **Only call the proxied paths, never the real hosts.** You can find exact request URLs in the test contract.

| API | Proxied at | Real host | Docs |
| --- | --- | --- | --- |
| adsb.lol aircraft | `/api/adsb/*` | `https://api.adsb.lol/*` | <https://api.adsb.lol/docs> |
| adsb.lol routes | `/api/routes/*` | `https://vrs-standing-data.adsb.lol/routes/*` | example: [`RP/RPA5630.json`](https://vrs-standing-data.adsb.lol/routes/RP/RPA5630.json) |
| JetAPI photos | `/api/jetapi/*` | `https://www.jetapi.dev/*` | <https://www.jetapi.dev/documentation> |

Note: without an API key, adsb.lol allows **500 requests per day per IP**. Don't poll too aggressively while developing.

### adsb.lol aircraft

Both the point and hex endpoints return `{ "ac": Aircraft[], ... }`. `ac` is empty when nothing matches, and the point query is **not sorted**.

Each aircraft object will have the following fields:

| Field | Type | Notes |
| --- | --- | --- |
| `hex` | string | ICAO transponder address, lowercase. Use it in the detail URL. |
| `flight` | string? | Callsign, **space-padded** (`"AAL2180 "`), so trim it. May be missing or blank. |
| `r` | string? | Registration / tail number (`N663AW`). |
| `t` | string? | ICAO type code (`A320`). |
| `alt_baro` | number \| `"ground"` | Feet, or the string `"ground"` for aircraft on the ground. |
| `gs` | number? | Ground speed, knots. |
| `track` / `true_heading` | number? | Degrees. |
| `squawk` | string? | Transponder code, e.g. `"7700"`. |
| `lat`, `lon` | number? | Position. |
| `dst` | number? | Distance from the query point, nautical miles (point query only). |

### adsb.lol routes

A route object will contain an `_airports` field which is the ordered list of airports. The first airport is the origin, the last the destination, and anything between is an intermediate stop. An unknown callsign returns **HTTP 404**.

```jsonc
// GET /api/routes/RP/RPA5630.json
{
  "callsign": "RPA5630",
  "_airport_codes_iata": "BOS-CLT",
  "_airports": [
    { "iata": "BOS", "icao": "KBOS", "location": "Boston", "name": "General Edward Lawrence Logan International Airport", ... },
    { "iata": "CLT", "icao": "KCLT", "location": "Charlotte", "name": "Charlotte Douglas International Airport", ... }
  ]
}
```

### JetAPI photos

JetAPI scrapes JetPhotos, so requests can take a second or two. A **404** means it has no photos for that registration.

```jsonc
// GET /api/jetapi/api?reg=N214JQ&photos=6&only_jp=true
{
  "Reg": "N214JQ",
  "Images": [
    {
      "Image": "https://cdn.jetphotos.com/full/…jpg",     // full size: use for the hero
      "Thumbnail": "https://cdn.jetphotos.com/400/…jpg",  // 400px: use for the gallery
      "Link": "https://www.jetphotos.com/photo/…",        // link each photo here
      "Photographer": "DJ Reed",
      "Location": "…", "DateTaken": "…", "Aircraft": "…", "Airline": "…"
    }
  ]
}
```

---

## 3. Design spec

Use the screenshots above as your main visual reference alongside the specs below.

### Colours

| Role | Tailwind | Hex |
| --- | --- | --- |
| Accent (header bar, route plane icon, focus rings, hover highlights) | `orange-600` | `#f54a00` |
| Accent text on white | `orange-700` | `#ca3500` |
| Page background | `zinc-50` | `#fafafa` |
| Cards and lists | `white` | `#ffffff` |
| Text | `zinc-900` | `#18181b` |
| Muted text and labels | `zinc-500` / `zinc-400` | `#71717b` / `#9f9fa9` |
| Borders and dividers | `zinc-300` / `zinc-200` | `#d4d4d8` / `#e4e4e7` |
| Hero gradient and route band | `neutral-900` | `#171717` |
| Emergency squawk row | `red-600` | `#e7000b` |

### Typography

- **Sans-serif:** Tailwind's default sans-serif font.
- **Page title font size:** `text-3xl`.
- **Hero callsign font size:** `text-4xl`.
- **Airport codes font size:** `text-3xl`.
- **Numbers:** use tabular figures (`tabular-nums`) so columns of numbers line up.

### Layout

- **Content column:** centred, `max-w-3xl`.
- **Mobile breakpoint:** below `sm` (640px) uses the mobile layout.
- **Hero:** about `h-64` tall on mobile and `h-80` from `sm` up.
