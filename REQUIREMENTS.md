# Project Requirements

This document describes the functionality requirements for the assessment.
[`TEST_CONTRACT.md`](./TEST_CONTRACT.md) contains the technical spec details checked by the autograder (ex: test ids, text, formats, URLs).

- [1. Pages](#1-pages)
  - [Nearby flights (`/`)](#nearby-flights-)
  - [Aircraft detail (`/aircraft/:hex`)](#aircraft-detail-aircrafthex)
- [2. APIs](#2-apis)
  - [adsb.lol](#adsblol-live-aircraft-and-routes)
  - [JetAPI](#jetapi-aircraft-photos)
- [3. Design spec](#3-design-spec)
- [4. How you're graded](#5-how-youre-graded)

---

## 1. Pages

The screenshots below are from our reference solution, rendered with sample
data. Aim to match the layout and feel closely. You don't need a pixel-perfect copy. To view each image in greater detail, right click and select "open image in new tab".

### Nearby flights (`/`)

| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/home-desktop.png" alt="Nearby flights page on desktop" width="560"> | <img src="docs/screenshots/home-mobile.png" alt="Nearby flights page on mobile" width="220"> |

**Requirements**

1. On load, ask for the user's location with the browser
   [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API).
2. Once you have the location, fetch the aircraft within **25 nautical miles**. Split the list into **In the air** and **On the ground** sections, each with a
   count of aircraft and each sorted with the closest aircraft first. adsb.lol ill return `alt_baro: "ground"` for
   aircraft on the ground. Leave out a section that has no aircraft.
   from adsb.lol.
3. Show the aircraft as a list. Each row shows:
   - the **label**: callsign, or registration if there's no callsign, or ICAO hex
     (uppercase) if neither exists;
   - aircraft type and registration (e.g. `A320 · N663AW`);
   - **altitude** (`29,675 ft`, or `Ground`), **speed** (`404 kt`), and
     **distance** (`3.5 nm`).
4. Clicking a row opens the `/aircraft/{hex}` page.
6. **Emergency squawks:** [Squawk codes](https://en.wikipedia.org/wiki/List_of_transponder_codes) can correspond to different emergency situations. If an aircraft's `squawk` is `7500` (hijack), `7600`
   (radio failure), or `7700` (general emergency), make its whole row red, and
   add a tag naming the code and its meaning, e.g. `7700 · EMERGENCY`. Emergency squawks are rare in real life, so you may need to use mock data to test this.
7. Refresh the list with the latest data every **5 minutes**
8. Handle every state loading/error state:
   - waiting for location;
   - location denied or unsupported (explain how to fix it);
   - loading aircraft;
   - no aircraft nearby;
   - the request failed.

#### States

| Waiting for location | Location denied |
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

**Requirements**

1. Read `hex` from the URL and load that aircraft from adsb.lol. The page must
   work when opened directly or refreshed, not only when reached from the list.
2. Implemenet a hero component at the top. It should include the first photo returned by JetAPI as its background, with
   the **label**, **type**, and **registration** over it. A dark gradient from
   the bottom keeps the text readable on any photo. Credit the photographer in the top right.
   With no photo, the box is plain dark with the same text.
3. **Route band:** directly under the hero, with no gap, in the same dark colour
   the gradient ends on. It shows each airport's code (use IATA by default, falling back to ICAO when IATA isn't available),
   city, and full name, joined by connector lines.
   - **Multi-leg routes:** some flights fly several legs (e.g.
     `CLT → ALB → CLT`). Show **every** airport in order.
   - With no callsign, or no known route, show "Route unknown".
   - Take a look at CSS grid to implement this layout.
4. **Stats grid:**
   - callsign, registration, type, altitude, ground speed, heading, squawk,
     ICAO hex, position;
   - show missing values as `—`.
5. **Photos:**
   - one per image from JetAPI. Letterbox each photo inside
     a 3:2 frame (no overflow)
   - each photo has its photographer credit
   - each photo links to its JetPhotos page
   - with no registration or no photos, show "No photos available"
6. A **back button** (left chevron) in the header returns to the list.
7. Handle every loading/error state:
   - loading
   - the aircraft isn't tracked any more ("Aircraft not found")
   - the request failed
   - photos and route each loading or failing independently, without breaking
     the rest of the page

#### States

| Loading aircraft | Request failed |
| --- | --- |
| <img src="docs/screenshots/states/detail-loading.png" alt="Spinner with Loading aircraft" width="420"> | <img src="docs/screenshots/states/detail-error.png" alt="Red message: could not load this aircraft" width="420"> |
| **Aircraft not found** (`ac` is empty) | |
| <img src="docs/screenshots/states/detail-not-found.png" alt="Message: aircraft not found" width="420"> | |

Once the aircraft has loaded, the photos and route load on their own. Each
section shows its own placeholder, and the rest of the page is usable meanwhile:

| Photos and route still loading | No callsign or registration |
| --- | --- |
| <img src="docs/screenshots/states/detail-sections-loading.png" alt="Detail page with a dark pulsing hero, Loading route, and grey photo placeholders" width="420"> | <img src="docs/screenshots/states/detail-no-route-no-photos.png" alt="Detail page with a plain dark hero, Route unknown, and No photos available" width="420"> |

- **Photos loading:** the hero is a dark, pulsing block with the text already
  on it, and the gallery shows three grey 3:2 placeholders.
- **Route loading:** the band reads "Loading route...".
- **No registration / no photos:** the hero stays plain dark, and the gallery
  becomes a dashed box reading "No photos available for this aircraft."
- **No callsign / unknown route:** the band reads "Route unknown for this flight."
- Missing stats show `—`. The label falls back to the uppercase ICAO hex.

---

## 2. APIs

### adsb.lol: live aircraft and routes

Docs: <https://api.adsb.lol/docs>.

| Purpose | Request (from your app) | Real URL |
| --- | --- | --- |
| Aircraft near a point | `GET /api/adsb/v2/point/{lat}/{lon}/25` | `https://api.adsb.lol/v2/point/...` |
| One aircraft | `GET /api/adsb/v2/hex/{hex}` | `https://api.adsb.lol/v2/hex/...` |
| Route for a callsign | `GET /api/routes/{first 2 chars of callsign}/{callsign}.json` | `https://vrs-standing-data.adsb.lol/routes/...` |

- Round `lat`/`lon` to **4 decimal places**.
- Both aircraft endpoints return `{ "ac": Aircraft[], ... }`. The point query
  is **not sorted**, and `ac` is empty when nothing matches.
- A route lookup returns **404** for an unknown callsign.

**Aircraft fields you'll use**

| Field | Type | Notes |
| --- | --- | --- |
| `hex` | string | ICAO transponder address, lowercase. Use it in the detail URL. |
| `flight` | string? | Callsign, **space-padded** (`"AAL2180 "`), so trim it. May be missing or blank. |
| `r` | string? | Registration / tail number (`N663AW`). |
| `t` | string? | ICAO type code (`A320`). |
| `alt_baro` | number \| `"ground"` | Feet, or the string `"ground"`. |
| `gs` | number? | Ground speed, knots. |
| `track` / `true_heading` | number? | Degrees. |
| `squawk` | string? | Transponder code, e.g. `"7700"`. |
| `lat`, `lon` | number? | Position. |
| `dst` | number? | Distance from the query point, nautical miles (point query only). |

**Route response:** you'll use `_airports`, an ordered array of
`{ iata, icao, name, location, ... }`. The origin is the first entry, the
destination the last, and anything between is an intermediate stop.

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

### JetAPI: aircraft photos

Docs: <https://www.jetapi.dev/documentation>. JetAPI scrapes JetPhotos, so
requests can take a second or two.

| Purpose | Request (from your app) | Real URL |
| --- | --- | --- |
| Photos for a registration | `GET /api/jetapi/api?reg={r}&photos=6&only_jp=true` | `https://www.jetapi.dev/api?...` |

- **Always pass `only_jp=true`.** It's faster, and it gives the shape below.
  Without it, the response is wrapped differently.
- A **404** means JetAPI has no photos for that registration.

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

Layout, colors, and sizing specs are provided below. Use the screenshots above as visual reference. You don't need to match the screenshots 100%, but make your best effort to be as close as possible.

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
| Emergency row | `red-600` | `#e7000b` |

### Typography

- **Sans-serif:** Use Tailwind's default sans-serif font.
- **Page title:** `text-3xl`.
- **Hero callsign:** `text-4xl`.
- **Airport codes:** `text-3xl`.
- **Numbers:** use tabular figures (`tabular-nums`) so columns of numbers line up.

### Layout

- **Content column:** centred with `max-w-3xl` max width.
- **Mobile Breakpoint:** `sm` and below uses the mobile layout (640px).
- **Hero:** about `h-64` tall on mobile and `h-80` from `sm` up.

---

## 5. How you're graded

1. **Autograder** (functionality): Playwright tests run against your production
   build, with geolocation and every API mocked. They find your UI only through
   what [`TEST_CONTRACT.md`](./TEST_CONTRACT.md) lists, so follow it exactly.
   Some tests are public; start with the **Test IDs** suite.
2. **Manual review** (quality):
   - how closely you match this design visually;
   - responsiveness;
   - loading, empty, and error handling;
   - typing;
   - code quality and readability.
