# Hack4Impact-UMD Spring 2027 Technical Assessment

Welcome to the Hack4Impact-UMD Spring 2027 application assessment! This assessment is a way for you to demonstrate your proficiency and skills. We highly encourage you start early and take time to ensure that your submission faithfully recreates the task. Please make sure to read this README, the [REQUIREMENTS](./REQUIREMENTS.md) doc, and the [TEST_CONTRACT](./TEST_CONTRACT.md) doc fully.

## Getting Started

### Prerequisites

Ensure you have the latest (or at least a recent/LTS) version of the following tools installed:

* [Git](https://git-scm.com/)
* [pnpm](https://pnpm.io/)
* [Node](https://nodejs.org/en)

### Repo setup

This starter repo is a GitHub template.

1. Click "Use this template" at the top of this repo's page
2. Select "Create a new repository"
3. Ensure the repo will be created under your account, name it `FirstnameLastname-h4i-assessment-Fall2026`, and choose visibility **Private**
4. Click "Create repository"
5. Invite `Hack4ImpactUMD` as a collaborator so we can view your work
   1. Go to your repository’s settings
   2. From the settings page,  go to "Collaborators"
   3. Click on "Add people"
   4. Add [Hack4ImpactUMD](https://github.com/Hack4ImpactUMD)
      
      Wait for the auto-complete search for the Hack4ImpactUMD account. It should look like the second screenshot. Make sure that Hack4ImpactUMD shows up in your list of people who have access
6. Clone your new repo so that you can start working on it locally.

You will need to wait approximately 1 minute before you can submit to the [autograder](https://github.com/Hack4Impact-UMD/professor) so that our system automatically accepts the invite.

### Get working

In the repo directory:

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Run the development server:**
   ```bash
   pnpm dev
   ```
   The app will be available at `http://localhost:5173`.

3. **Check the production build** before submitting:
   ```bash
   pnpm build
   ```

Don't modify `vite.config.ts` or the `tsconfig.*` files. The autograder
replaces them with its own copies. Modifying them could cause build failures and will disqualify your submission.

## Your Task

Build a small **flight tracker** app. The app will allow users to see aircraft flying near their location and lets them view details about each flight. **[`REQUIREMENTS.md`](./REQUIREMENTS.md) has the full requirements, with
screenshots, API details, and the design spec (colours, fonts, text, layout).** **[`TEST_CONTRACT.md`](./TEST_CONTRACT.md) includes technical specs for the autograder.** Make sure to read it before you start and follow it precisely to achieve a good functionality score.

To give an overview, the app should have two pages:

1. **Nearby flights (`/` route)**: use the browser's
   [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
   to get the user's location, then list the aircraft within 25 nautical miles
   using the [adsb.lol API](https://api.adsb.lol/docs). Show the closest aircraft first.
2. **Aircraft detail (`/aircraft/:hex` route)**: clicking an aircraft opens a page
   with more about it:
   - its callsign, registration, type, altitude, speed, and squawk;
   - its **route** (origin → destination airports);
   - **photos** of the aircraft from [JetAPI](https://www.jetapi.dev/documentation).

Handle **loading, no data, and error** states gracefully everywhere, including
when the user denies location access.

## What's provided

This starter repo has React 19, TypeScript, [Vite](https://vite.dev),
[Tailwind CSS v4](https://tailwindcss.com), and [React Router](https://reactrouter.com) (`<BrowserRouter>` is set
up in `src/main.tsx`).

Implementation is completely up to you. We recommend you break up pages into UI components, write types to help you work with API data, and leverage libraries like TanStack Query for data fetching. You are free to use other libraries as you see fit.

## About the APIs

### Background

You'll be sourcing aircraft flight data from the [Automatic Dependent Surveillance–Broadcast (ADS-B)](https://en.wikipedia.org/wiki/Automatic_Dependent_Surveillance%E2%80%93Broadcast) system. ADS-B provides data on an aircraft's GPS position, heading, speed, altitude, and identification. Aircraft broadcast ADS-B data periodically which is picked up by ADS-B receivers on the ground. Aggregators like [adsb.lol](https://adsb.lol) and [ADS-B Exchange](https://globe.adsbexchange.com/) collect and expose data from participating receivers.

Aircraft can be identified by a registration, the ICAO hex code associated with its ADS-B transmitter, or a callsign. Which identifier to use depends on what data you need:

* **ICAO hex**: used for querying the adsb.lol API to get detailed info on an aircraft
* **Callsign**: used for obtaining a route for an aircraft. The callsign usually includes airline and flight number information.
* **Registration**: used for obtaining aircraft photos from JetPhotos

You'll obtain aircraft photos from [JetPhotos](https://www.jetphotos.com/), a comprehensive contributor supported aviation photo database.

### Relevant Endpoints

The APIs you need are proxied through Vite under the `/api/*` route. **Do not make requests directly to the APIs real hosts.** Instead, use the relative proxied routes listed below:

| What | Endpoint | Docs |
| --- | --- | --- |
| Aircraft near a point | `GET /api/adsb/v2/point/{lat}/{lon}/{radius}` | <https://api.adsb.lol/docs> |
| One aircraft by ICAO hex | `GET /api/adsb/v2/hex/{hex}` | <https://api.adsb.lol/docs> |
| Route for a callsign | `GET /api/routes/{first 2 chars of callsign}/{callsign}.json` | (example: [`RP/RPA5630.json`](https://vrs-standing-data.adsb.lol/routes/RP/RPA5630.json)) |
| Photos for an aircraft registration | `GET /api/jetapi/api?reg={registration}&only_jp=true` | <https://www.jetapi.dev/documentation> |

Things to note:

- adsb.lol pads callsigns with spaces (`"AAL2180 "`), reports altitude as a
  number of feet **or** the string `"ground"`, and doesn't sort results.
- Not every aircraft has a callsign, registration, known route, or photos. Try to handle missing data gracefully.
- Without an API key, adsb.lol allows **500 requests per day per IP**. Don't poll
  too aggressively while developing.

## Tests / acceptance criteria

Once submitted, your project will receive a preliminary functionality score from the [autograder](https://github.com/Hack4Impact-UMD/professor).
**This score only covers basic functionality requirements**, a manual review will also score code style
and visuals. The autograder exposes a limited number of public tests that you can use to
guide your work. **You may submit as many times as you want before the application deadline, subject to a rate limit.**

## Submitting

Submit your completed assessment on the application portal. It will receive a preliminary score from the autograder.
If you have any questions, please reach out to <mailto:umd@hack4impact.org>!

Good luck! We appreciate the time and effort it takes to apply and look forward to seeing your work.
