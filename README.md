# Trends Bird Admin Dashboard

Admin dashboard for Trends Bird's e-commerce catalog. Manages Roles, Users,
Permissions, Categories, Brands, Media, Attributes, and Products against a
separate backend API (`trendsbird-admin-api`). This app has no database of
its own — it's a pure client for that API.

## Tech stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4** with **shadcn/ui** (built on `@base-ui/react` primitives)
- **TanStack Query** for server-state (data fetching, caching, mutations)
- **react-hook-form** + **zod** for form validation (login screen)
- **recharts** for dashboard charts, **framer-motion** for motion, **next-themes** for light/dark mode
- **sonner** for toasts, **cmdk** for the command palette (⌘/Ctrl+K)

## Prerequisites

- Node.js 20+ (LTS)
- The **`trendsbird-admin-api`** backend running and reachable — this dashboard
  has no functionality without it. Start the API first.

## Setup

```bash
git clone <this-repo>
cd trendsbird-admin-dashboard
npm install
cp .env.example .env.local
```

Edit `.env.local` and point `NEXT_PUBLIC_API_URL` at your running backend, then:

```bash
npm run dev
```

The app runs on **http://localhost:3001** (fixed port, set in `package.json`).

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the `trendsbird-admin-api` backend (e.g. `http://localhost:4000`). Used for every API call and for resolving media/image URLs. |

## Screens

**Auth**
- `/login` — email/password sign-in

**Overview**
- `/` — dashboard home (KPI totals, role/stock charts)

**Catalog**
- `/products`, `/products/new`, `/products/[id]` — products, including variants and media
- `/categories`, `/categories/new`, `/categories/[id]` — category tree
- `/brands`, `/brands/new`, `/brands/[id]`
- `/attributes`, `/attributes/new`, `/attributes/[id]` — attributes and their values
- `/media` — media library (upload, browse, pick into other forms)

**Access control**
- `/users`, `/users/new`, `/users/[id]`
- `/roles`, `/roles/new`, `/roles/[id]` — permission assignment per role
- `/permissions` — permission groups

## Permission-based UI

The signed-in user's permissions (returned by the backend on login) determine
what the UI shows: navigation items, action buttons, and form fields are
hidden or disabled if the user lacks the relevant permission (see
`components/can.tsx` and `lib/use-permission.ts`).

This is a UX convenience only — **the backend is the actual enforcement
point**. Every request is re-checked server-side regardless of what the UI
displays.

## Login credentials

No credentials are hardcoded anywhere in this app. Test accounts are created
by the backend's seed script (`npm run seed` in `trendsbird-admin-api`), which
prints generated emails/passwords to the console once at seed time.

## Production build

```bash
npm run build
npm start
```

`npm start` also serves on port 3001. In production, set
`NEXT_PUBLIC_API_URL` to the deployed backend's public URL — and make sure
that backend's CORS allowlist includes this app's deployed origin.
