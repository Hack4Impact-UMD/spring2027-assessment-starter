# Test Contract

This document defines everything the autograder ([Professor](https://github.com/Hack4Impact-UMD/professor)) depends on. If
your app satisfies this contract, the autograder's test suite will run correctly regardless of how you
structure your components, style them, or manage state. It's critical that you adhere to it exactly to achieve a good score. 
This doc specifies:

1. **`data-testid` attributes**: These are used to locate specific UI components (like the aircraft list, detail page, etc.).
2. **ARIA roles + accessible names**: These are used to locate standard semantic elements (like headings and links).
3. **Visible text**: Some text must match exactly with what is specified in the design.

Ensure that each element listed below has the correct `data-testid` and contains the required text when required. For example:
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
| `airborne-list` | The **In the air** section (inside `aircraft-list`) | Holds every aircraft whose `alt_baro` is **not** `"ground"`. Text contains `In the air`. Rendered **before** `ground-list`. **Not present** when there are no airborne aircraft. |
| `ground-list` | The **On the ground** section (inside `aircraft-list`) | Holds every aircraft whose `alt_baro` is `"ground"`. Text contains `On the ground`. **Not present** when there are no ground aircraft. |
| `aircraft-item` | Each aircraft row | Must contain the aircraft's **label**, **altitude**, **speed**, and **distance** as text (formats in §4). Clicking it navigates to `/aircraft/{hex}`. For an emergency squawk (§4), **this element's own background must be red**: the suite reads its computed `background-color`. |
| `emergency-tag` | A tag inside an emergency `aircraft-item` | Text contains the squawk code **and** its meaning (§4), e.g. `7700 · Emergency` (any letter case). Should only be present on rows with an emergency squawk. |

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
| Back link (detail page) | react router `Link`, name `Back to nearby flights` | Links to `/`. Visible text (`← Back to nearby flights`) or an icon-only link with `aria-label="Back to nearby flights"` both work. |
| Attribution links in the footer and home page | react router `Link`, name `adsb.lol` / name starting with `JetAPI` | `href` = `https://adsb.lol` / `https://www.jetapi.dev` |
| Page `<title>` | document title | **`Flight Tracker · Hack4Impact-UMD`** |

---

## 4. Value / text format contracts

- **Aircraft label** (see `aircraft-item`, `detail-callsign`). The label should display one of the following in order of preference:
  1. The `flight` field with surrounding whitespace trimmed (adsb.lol pads callsigns with spaces: `"AAL2180 "` → `AAL2180`);
  2. otherwise the registration `r` field;
  3. otherwise `hex` field in **uppercase** (`a1c935` → `A1C935`).

  A `flight` that is blank after trimming counts as missing.
- **Altitude** (`alt_baro` field): the string `"ground"` should be displayed as **`Ground`**; a number should be
  thousands-separated with ` ft` at the end, e.g. `35000` → **`35,000 ft`**.
- **Speed** (`gs` field, knots): rounded to a whole number with ` kt`, e.g. `451.6` → **`452 kt`**.
- **Distance** (`dst` field, nautical miles): one decimal place with ` nm`, e.g. `3.05` → **`3.1 nm`**.
- **Sections and sort order:** split the aircraft into `airborne-list` then
  `ground-list` (§2). Sort **each** section by `dst`, **closest first**. The API
  does not sort for you. Only `alt_baro === "ground"` counts as on the ground: a
  numeric `0` or a missing altitude is airborne.
- **Emergency squawks:** the following codes are emergencies. Each must show
  its associated meaning:

  | `squawk` | Meaning (tag text) |
  | --- | --- |
  | `7500` | `Hijack` |
  | `7600` | `Radio failure` |
  | `7700` | `Emergency` |

  Every other code (`1200`, `7777`, …) is ordinary. An emergency row is red (`red-600`) with
  an `emergency-tag`.
- **Route:** origin is the **first** entry of `_airports`, destination the **last**.
  Some flight numbers fly several legs (e.g. `CLT-ALB-CLT`). **Every** airport in
  between is an intermediate stop, shown as a `route-stop` in order. Origin,
  stops, and destination must appear in route order in the DOM.

---

## 5. External API contract

The test suite mocks the APIs by **intercepting requests to these exact URL
shapes** and replaying saved fixtures. **Call the APIs through
these paths, never their real hosts.**

| Purpose | Method + URL your app must request | Intercept glob used by autograder tests |
|---------|-----------------------------------|------------------------------|
| Nearby aircraft | `GET /api/adsb/v2/point/{lat}/{lon}/25` | `**/api/adsb/v2/point/**` |
| One aircraft | `GET /api/adsb/v2/hex/{hex}` | `**/api/adsb/v2/hex/**` |
| Photos | `GET /api/jetapi/api?reg={r}&only_jp=true` (add `photos=N` if you like) | `**/api/jetapi/api**` |
| Route | `GET /api/routes/{first 2 chars of callsign}/{callsign}.json` (proxies `https://vrs-standing-data.adsb.lol/routes/...`) | `**/api/routes/**` |
| Photo images | whatever `Thumbnail` / `Image` URL JetAPI returns (`https://cdn.jetphotos.com/...`) | `**://cdn.jetphotos.com/**` |

- `{lat}`/`{lon}` are **rounded to 4 decimal places**
  (e.g. `38.980712` → `38.9807`). The radius is **25** nautical miles.
- Use `only_jp=true`. Without it, JetAPI wraps the result in a different
  shape and is much slower. With it, the response is just `{ "Reg": "...", "Images": [...] }`.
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
- Refresh the list **once every 5 minutes**.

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

Before submitting, verify that your app has each `data-testid` listed in §2, the exact
strings in §3–§4, and calls the endpoints in §5. When you submit, the **`Test IDs`** suite checks that every required `data-testid` in §2 is reachable. If it
fails, the rest of the suite won't be able to find your UI, so fix that first.

## 8. Grading environment

* Runs in an isolated container with a minimal Debian Linux environment.
* Installs with `pnpm`, ignoring pre/post install `package.json` scripts.
* Replaces `vite.config.ts` and `tsconfig.*` with its own copies, then builds for production (`tsc -b && vite build`).
* Runs Playwright tests against the build in headless Chromium.
