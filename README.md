# Hack4Impact-UMD Spring 2027 Technical Assessment

Welcome to the Hack4Impact-UMD Spring 2027 application assessment! This assessment is a way for you to demonstrate your proficiency and skills. We highly encourage you to start early and take time to ensure that your submission faithfully recreates the task.

There are three documents to read in full:

| Doc | What's in it |
| --- | --- |
| **README** (this file) | Setup, an overview of the task, grading, and submission |
| [**REQUIREMENTS**](./REQUIREMENTS.md) | Full task requirements including pages, screenshots, API background, and the design spec |
| [**TEST_CONTRACT**](./TEST_CONTRACT.md) | Exact details the autograder checks including test IDs, text, formats, and request URLs |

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
3. Ensure the repo will be created under your account, name it `FirstnameLastname-h4i-assessment-Spring2027`, and choose visibility **Private**
4. Click "Create repository"
5. Invite `Hack4ImpactUMD` as a collaborator so we can view your work
   1. Go to your repository’s settings
   2. From the settings page, go to "Collaborators"
   3. Click on "Add people"
   4. Add [Hack4ImpactUMD](https://github.com/Hack4ImpactUMD)

      Wait for the auto-complete search for the Hack4ImpactUMD account. Make sure that Hack4ImpactUMD shows up in your list of people who have access
6. Clone your new repo so that you can start working on it locally.

You will need to wait approximately 1 minute after inviting before you can submit to the [autograder](https://github.com/Hack4Impact-UMD/professor) so that our system automatically accepts the invite.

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
   It must build with **no errors**.

**Don't modify `vite.config.ts` or the `tsconfig.*` files.** The autograder replaces them with its own copies, so changes could cause build failures and will disqualify your submission.

## Your Task

Build a small **flight tracker** app that shows aircraft flying near the user and details about each flight. It has two pages:

1. **Nearby flights (`/` route)**: get the user's location with the browser's [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API) and list the aircraft within 25 nautical miles, closest first, using the [adsb.lol API](https://api.adsb.lol/docs).
2. **Aircraft detail (`/aircraft/:hex` route)**: an aircraft's details, its route (origin → destination), and photos from [JetAPI](https://www.jetapi.dev/documentation).

Both pages must handle loading, empty, and error states, including when the user denies location access. See [REQUIREMENTS](./REQUIREMENTS.md) for the full spec.

## What's provided

This starter repo has React 19, TypeScript, [Vite](https://vite.dev), [Tailwind CSS v4](https://tailwindcss.com), and [React Router](https://reactrouter.com) (`<BrowserRouter>` is set up in `src/main.tsx`). Every API you need is already proxied under the `/api/*` route (see [REQUIREMENTS](./REQUIREMENTS.md#2-apis)).

Implementation is completely up to you. We recommend you break up pages into UI components, write types to help you work with API data, and leverage libraries like TanStack Query for data fetching. You are free to use other libraries as you see fit.

## How you're graded

1. **Autograder** (basic functionality): the [autograder](https://github.com/Hack4Impact-UMD/professor) runs Playwright tests against your production build, with geolocation and every API mocked. It finds your UI only through what [TEST_CONTRACT](./TEST_CONTRACT.md) lists, so follow it exactly. Some tests are public.
2. **Manual review** (quality):
   - how closely you match the design in [REQUIREMENTS](./REQUIREMENTS.md);
   - responsiveness;
   - loading, empty, and error handling;
   - typing;
   - code quality and readability.

## Submitting

Submit your completed assessment on the application portal. It will receive a preliminary functionality score from the autograder. You may submit as many times as you want before the application deadline, subject to a rate limit.

If you have any questions, please reach out to <mailto:umd@hack4impact.org>!

Good luck! We appreciate the time and effort it takes to apply and look forward to seeing your work.
