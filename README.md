# DiscoveryOS

> Turn Customer Conversations into Product Decisions.

DiscoveryOS is a production-ready, full-stack AI SaaS for Product Managers. Upload customer research — interviews, surveys, support tickets — and let AI extract insights, pain points, themes, segments, and roadmap items automatically.

---

## 🌐 Live URL

**https://cfada9fb-d8e7-450b-b582-19a1f127145d-00-1cws9qt5pl27p.pike.replit.dev**

---

## ✨ Features

- **AI Research Analysis** — Upload interviews, surveys, or tickets and get auto-extracted insights via GPT-4o-mini
- **Pain Points & Themes** — Automatically clustered and prioritized
- **Customer Segments** — Breakdown by type, sentiment, and value
- **Roadmap (Now / Next / Later)** — Evidence-backed kanban board
- **Analytics Dashboard** — Trends, sentiment scores, monthly uploads, top themes
- **AI Search** — Natural language queries across all your research
- **Reports** — Auto-generated summaries and recommendations

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS v4 |
| Backend | Express 5 + Drizzle ORM |
| Database | PostgreSQL (Replit managed) |
| Auth | Clerk |
| AI | OpenAI GPT-4o-mini |
| Routing | Wouter |
| State | TanStack Query v5 |

---

## 📁 Project Structure

```
/
├── artifacts/
│   ├── discovery-os/        # React + Vite frontend
│   └── api-server/          # Express 5 backend
├── lib/
│   ├── db/                  # Drizzle schema & migrations
│   ├── api-spec/            # OpenAPI spec (openapi.yaml)
│   ├── api-client-react/    # Generated TanStack Query hooks
│   └── api-zod/             # Generated Zod validators
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL database
- Clerk account
- OpenAI API key

### Environment Variables

```env
# Clerk Auth
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
VITE_CLERK_PUBLISHABLE_KEY=

# OpenAI
OPENAI_API_KEY=

# Session
SESSION_SECRET=

# Database (auto-configured on Replit)
DATABASE_URL=
```

### Install & Run

```bash
# Install dependencies
pnpm install

# Push DB schema
pnpm --filter @workspace/db run db:push

# Start API server
pnpm --filter @workspace/api-server run dev

# Start frontend
pnpm --filter @workspace/discovery-os run dev
```

---

## 📊 Database Schema

| Table | Purpose |
|---|---|
| `research` | Uploaded research items (interviews, surveys, tickets) |
| `insights` | AI-extracted insights with priority & frequency |
| `pain_points` | Customer pain points linked to themes & segments |
| `themes` | Clustered themes with business impact scores |
| `segments` | Customer segments with sentiment & value |
| `roadmap` | Product roadmap items (Now/Next/Later horizons) |
| `reports` | Auto-generated research summaries |

---

## 🔌 API Endpoints

| Resource | Endpoints |
|---|---|
| Research | `GET/POST /api/research`, `GET/PATCH/DELETE /api/research/:id`, `POST /api/research/:id/analyze` |
| Insights | `GET/POST /api/insights`, `GET/PATCH/DELETE /api/insights/:id` |
| Pain Points | `GET/POST /api/pain-points`, `GET/PATCH/DELETE /api/pain-points/:id` |
| Themes | `GET/POST /api/themes`, `GET/PATCH/DELETE /api/themes/:id` |
| Segments | `GET/POST /api/segments`, `GET/PATCH/DELETE /api/segments/:id` |
| Roadmap | `GET/POST /api/roadmap`, `GET/PATCH/DELETE /api/roadmap/:id` |
| Reports | `GET/POST /api/reports`, `GET/PATCH/DELETE /api/reports/:id`, `POST /api/reports/:id/generate` |
| Analytics | `GET /api/analytics/dashboard`, `/trends`, `/sentiment`, `/top-themes`, `/segments-breakdown`, `/monthly-uploads` |
| Search | `GET /api/search?q=...` |

---

## 📄 License

MIT
