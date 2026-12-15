# Homely frontend

Homely is an estate-management frontend built with the Next.js App Router, TypeScript, Tailwind CSS and Motion for React (Framer Motion).

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The home page links to three starter dashboards:

| Role | Route |
| --- | --- |
| User | `/dashboard/user` |
| House agent | `/dashboard/agent` |
| Landlord | `/dashboard/landlord` |

Dashboard routes render on the server at request time. They are currently public placeholders. Before serving estate data, wire the Fastify session contract into the server-side data access layer and enforce authorization in Fastify for every protected resource.

## Production and PWA

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

The service worker registers on production builds over HTTPS or localhost. To check the offline fallback, open the production site online, wait for the service worker to activate, switch the browser offline and reload a dashboard route. The worker precaches the standalone offline page. Dashboard responses and API requests use the network. Offline access to estate records and queued writes are future work.

## Fastify integration

Once the API contract is available, keep the Fastify base URL in a server-side environment variable and load authenticated data from server components. Agree on session handling and role permissions with the backend before exposing the dashboards. For offline data, decide which records may be stored on a device and how they expire or are cleared on sign-out before implementing persistence.

## Client data

The root layout provides TanStack Query for client components. When Fastify endpoints are available, use Zod schemas to parse response payloads before returning them from query functions. Use `idb` in browser code to persist records approved for offline access. No records are currently approved or written to IndexedDB.

## Browser regression tests

Install Chromium once, then run the Playwright suite.

```sh
npx playwright install chromium
npm run test:e2e
```

The suite builds and starts the production app on port 4173. It checks server-rendered dashboards, dashboard navigation, manifest icons, and the offline fallback and reconnection.
