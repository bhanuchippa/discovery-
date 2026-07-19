---
name: DiscoveryOS Stack & Architecture
description: Full stack decisions, auth setup, AI config, and monorepo layout for DiscoveryOS
---

## Stack
- **Frontend**: React + Vite in `artifacts/discovery-os` (previewPath `/`)
- **Backend**: Express 5 + Drizzle ORM + PostgreSQL in `artifacts/api-server`
- **Auth**: Clerk (managed Replit tenant) — keys: `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`
- **AI**: Raw `openai` npm package, user's own `OPENAI_API_KEY`; models: `gpt-4o-mini` for analysis, `gpt-4o` for complex
- **Router**: wouter (not React Router)
- **Styling**: Tailwind v4 with `@tailwindcss/vite`

## Clerk Wiring Rules
- `useLocation` must be called inside WouterRouter context — wrap ClerkProvider in an inner component (`ClerkProviderWithRouter`) that sits inside WouterRouter
- CSS layer order in index.css: `@layer theme, base, clerk, components, utilities;` then import tailwindcss then @clerk/themes/shadcn.css
- vite.config: `tailwindcss({ optimize: false })` to prevent Clerk @layer reordering in prod

## DB Schema Tables
research, insights, pain_points, themes, segments, roadmap, reports — all in `lib/db/src/schema/`

## Codegen
- Run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`
- Generated hooks in `lib/api-client-react/src/generated/api.ts`
- Generated Zod schemas in `lib/api-zod/src/generated/api.ts`

**Why:** This is a complex monorepo setup; these decisions are non-obvious and must be consistent across all future changes.
