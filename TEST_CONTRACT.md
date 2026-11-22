# Test Contract

This document defines everything the automated autograder test suite ([Professor](https://github.com/Hack4Impact-UMD/professor)) depends on. If
your app satisfies this contract, the suite will run correctly regardless of how you
structure your components, style them, or manage state. **It is vitally important that you adhere to this contract to achieve a good score.** The contract specifies:

1. **`data-testid` attributes**: for app-specific UI (the aircraft list, detail page, etc.).
2. **ARIA roles + accessible names**: for standard semantic elements (headings, links).
3. **Visible text**: for fixed copy and messages.

Put the `data-testid`s listed below on whatever element you choose, and render the required text. For example:
```html
<div data-testid="hello">
</div>
```

---

## 1. Routes

| Path | Page | Notes |
|------|------|-------|
| `/` | Nearby flights | Gets the browser's location, then lists nearby aircraft. |
| `/aircraft/:hex` | Aircraft detail | `hex` is the aircraft's ICAO hex (adsb.lol's `hex` field) as a **path segment**. Must be directly linkable and survive a reload (e.g. `/aircraft/a1c935`). |

Clicking an aircraft on `/` must navigate to `/aircraft/{hex}`.

---

## 2. `data-testid` contract

### Nearby flights (`/`)

| `data-testid` | Put it on | Requirements |
|---------------|-----------|--------------|
| `location-loading` | Indicator shown while waiting for the browser's location | Present only while the location is pending. |
| `location-error` | Message shown when location is unavailable or denied | Present only in that state. Text must contain **`Allow location access`**. |
| `aircraft-loading` | Indicator shown while the nearby-aircraft request is in flight | Gone once the request settles. |
| `aircraft-error` | Message shown when the nearby-aircraft request fails | Text must contain **`Couldn't load nearby aircraft`**. |
| `aircraft-empty` | Message shown when the request succeeds with zero aircraft | Present only in that state. |
| `aircraft-list` | Container wrapping both sections below | Present only when there is at least one aircraft. |
| `airborne-list` | The **In the air** section (inside `aircraft-list`) | Holds every aircraft whose `alt_baro` is **not** `"ground"`. Text contains `In the air`. Rendered **before** `ground-list`. **Not in the DOM** when it would be empty. |
| `ground-list` | The **On the ground** section (inside `aircraft-list`) | Holds every aircraft whose `alt_baro` is `"ground"`. Text contains `On the ground`. **Not in the DOM** when it would be empty. |
| `aircraft-item` | Each aircraft (one per aircraft, inside its section) | Must contain the aircraft's **label**, **altitude**, **speed**, and **distance** as text (formats in §4). Clicking it navigates to `/aircraft/{hex}`. For an emergency squawk (§4), **this element's own background must be red**: the suite reads its computed `background-color`. |
| `emergency-tag` | A tag inside an emergency `aircraft-item` | Text contains the squawk code **and** its meaning (§4), e.g. `7700 · Emergency` (any letter case). **Absent** on every other row. |

### Aircraft detail (`/aircraft/:hex`)

| `data-testid` | Put it on | Requirements |
|---------------|-----------|--------------|
| `aircraft-detail-loading` | Indicator shown while the aircraft request is in flight | Gone once it settles. |
| `aircraft-detail-error` | Message shown when the aircraft request fails | Text must contain **`Couldn't load this aircraft`**. |
| `aircraft-not-found` | Message shown when the request succeeds but `ac` is empty | Text must contain **`Aircraft not found`**. |
| `aircraft-detail` | Wrapper for a successfully loaded aircraft | Present only on success. Contains everything below. |
| `detail-callsign` | The aircraft's label | Text **equals** the label (§4). |
| `detail-registration` | Registration | Contains `r`. |
| `detail-type` | Aircraft type | Contains `t`. |
| `detail-altitude` | Altitude | Contains the formatted altitude (§4). |
| `detail-speed` | Ground speed | Contains the formatted speed (§4). |
| `detail-squawk` | Squawk code | Contains `squawk`. |
| `route` | Route section, when a route is known | Present only when a route was found. |
| `route-origin` | Origin airport (inside `route`) | Contains the airport's `iata` code **and** `location` (city). |
| `route-stop` | Each intermediate airport of a multi-leg route (inside `route`), one per stop | Contains the airport's `iata` code **and** `location` (city). Absent on a single-leg route. |
| `route-destination` | Destination airport (inside `route`) | Contains the airport's `iata` code **and** `location` (city). |
| `route-unknown` | Message shown when there's no route | Shown when the aircraft has no callsign, or the route lookup returns 404. |
| `photos-loading` | Indicator shown while the photos request is in flight | Gone once it settles. |
| `photo` | Each photo — **must be an `<img>`** | One per image in the JetAPI response. `src` is that image's `Thumbnail` or `Image` URL. |
| `photo-credit` | Each photo's credit (one per photo, same order) | Contains that image's `Photographer`. |
| `no-photos` | Message shown when there are no photos | Shown when the aircraft has no registration, JetAPI returns 404, or `Images` is empty. |

> Missing attribute values (no `r`, no `t`, …) may render as any placeholder,
> e.g. `—`.

---

## 3. Semantic (role/text) contract

| What | How the suite finds it | Requirement |
|------|------------------------|-------------|
| Home title | `heading`, level 1 (`<h1>`) on `/` | Text: **`Nearby Flights`** |
| Back link (detail page) | `link`, name `Back to nearby flights` | Links to `/`. Visible text (`← Back to nearby flights`) or an icon-only link with `aria-label="Back to nearby flights"` both work. |
| Attribution links (footer, home page) | `link`, name `adsb.lol` / name starting with `JetAPI` | `href` = `https://adsb.lol` / `https://www.jetapi.dev` |
| Page `<title>` | document title | **`Flight Tracker · Hack4Impact-UMD`** |

---

## 4. Value / format contracts

- **Aircraft label** (`aircraft-item`, `detail-callsign`), in order of preference:
  1. `flight` with surrounding whitespace trimmed (adsb.lol pads callsigns with spaces: `"AAL2180 "` → `AAL2180`);
  2. otherwise the registration `r`;
  3. otherwise `hex` in **uppercase** (`a1c935` → `A1C935`).

  A `flight` that is blank after trimming counts as missing.
- **Altitude** (`alt_baro`): the string `"ground"` → **`Ground`**; a number →
  thousands-separated with ` ft`, e.g. `35000` → **`35,000 ft`**.
- **Speed** (`gs`, knots): rounded to a whole number with ` kt`, e.g. `451.6` → **`452 kt`**.
- **Distance** (`dst`, nautical miles): one decimal place with ` nm`, e.g. `3.05` → **`3.1 nm`**.
- **Sections and sort order:** split the aircraft into `airborne-list` then
  `ground-list` (§2). Sort **each** section by `dst`, **closest first**. The API
  does not sort for you. Only `alt_baro === "ground"` counts as on the ground: a
  numeric `0` or a missing altitude is airborne.
- **Emergency squawks:** the following codes are emergencies. Each must show
  its associated  meaning:

  | `squawk` | Meaning (tag text) |
  | --- | --- |
  | `7500` | `Hijack` |
  | `7600` | `Radio failure` |
  | `7700` | `Emergency` |

  Every other code (`1200`, `7777`, …) is ordinary. An emergency row is red (`red-600`) with
  an `emergency-tag` wherever it is, including in `ground-list`.
- **Route:** origin is the **first** entry of `_airports`, destination the **last**.
  Some flight numbers fly several legs (e.g. `CLT-ALB-CLT`). **Every** airport in
  between is an intermediate stop, shown as a `route-stop` in order. Origin,
  stops, and destination must appear in route order in the DOM.

---

## 5. External API contract

The suite mocks the network by **intercepting requests to these exact URL
shapes** and replaying saved fixtures. **Call the APIs through
these paths, never their real hosts.**

| Purpose | Method + URL the app must request | Intercept glob used by tests |
|---------|-----------------------------------|------------------------------|
| Nearby aircraft | `GET /api/adsb/v2/point/{lat}/{lon}/25` | `**/api/adsb/v2/point/**` |
| One aircraft | `GET /api/adsb/v2/hex/{hex}` | `**/api/adsb/v2/hex/**` |
| Photos | `GET /api/jetapi/api?reg={r}&only_jp=true` (add `photos=N` if you like) | `**/api/jetapi/api**` |
| Route | `GET /api/routes/{first 2 chars of callsign}/{callsign}.json` (proxies `https://vrs-standing-data.adsb.lol/routes/...`) | `**/api/routes/**` |
| Photo images | whatever `Thumbnail` / `Image` URL JetAPI returns (`https://cdn.jetphotos.com/...`) | `**://cdn.jetphotos.com/**` |

- `{lat}`/`{lon}` are the browser's coordinates **rounded to 4 decimal places**
  (e.g. `38.980712` → `38.9807`). The radius is **25** nautical miles.
- `only_jp=true` matters. Without it, JetAPI wraps the result in a different
  shape and is much slower. With it, the response is `{ "Reg": "...", "Images": [...] }`.
- The route `{callsign}` is the **trimmed** `flight` value, e.g.
  `/api/routes/RP/RPA5630.json`.

---

## 6. Behavioral contracts

**Nearby flights (`/`)**

- Ask for the location with the browser Geolocation API
  (`navigator.geolocation`). The tests grant or deny it, or leave it pending.
- Make **no** nearby-aircraft request until a location is known, and none at all
  if location is denied.
- Show `location-loading` → `aircraft-loading` → then exactly one of
  `aircraft-list`, `aircraft-empty`, or `aircraft-error`.
- Refreshing the list **once every 5 minutes**.

**Aircraft detail (`/aircraft/:hex`)**

- Read `hex` from the URL and load the aircraft from adsb.lol, even on a cold load.
  - no registration (`r`) → **no** JetAPI request, show `no-photos`;
  - no callsign → **no** route request, show `route-unknown`.
- A failed or empty photos/route lookup must not break the rest of the page.

**Timing**

- Error states must appear within **10 seconds** of the failing response. If you
  retry failed requests, keep it to a single quick retry, and don't retry 4xx
  responses.

---

## 7. Quick self-check

Before submitting, verify that your app produces each `data-testid` in §2, the exact
strings in §3–§4, and calls the endpoints in §5. When you submit, the **`Test IDs`** suite gives you a quick check that every required `data-testid` in §2 is reachable. If it
fails, the rest of the suite won't be able to find your UI, so fix that first.

Make sure to run `pnpm build` to verify that the app builds correctly with **no errors**. Build configuration files (`vite.config.ts` and `tsconfig.*`) will be replaced at build time when run on the autograder. Do not modify these files, so that your local build environment matches the autograder's.

## 8. Technical Notes

Your assessment will be automatically graded by [Professor](https://github.com/Hack4Impact-UMD/professor)

* Professor runs your assessment in an isolated grading container with a minimal Debian Linux environment.
* Professor builds a production version of your assessment (`tsc -b && vite build`) and runs Playwright tests against it in a headless Chromium browser.
* Professor uses the `pnpm` package manager.
* Professor replaces build config files with trusted files sourced from our test repo to ensure a consistent, safe build environment.
* Professor ignores pre/post install `package.json` scripts.

You can submit as many times as you want before the application deadline, subject to a rate limit.
