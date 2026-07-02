# Tech Stack

## Framework Utama
- **Next.js 14+** (App Router) — Full-stack React framework
- **TypeScript** — Type safety
- **Node.js 20+** — Runtime

## Frontend
- **Tailwind CSS** — Utility-first styling
- **shadcn/ui** — Komponen UI siap pakai (accessible, customizable)
- **Lucide React** — Icon library
- **React Hook Form + Zod** — Form handling & validation
- **Zustand** — State management ringan (jika perlu)
- **TanStack Query** — Data fetching & caching

## Backend
- **Next.js API Routes / Server Actions** — API layer
- **Prisma ORM** — Database ORM dengan type safety
- **PostgreSQL** — Database utama
- **Redis** (opsional, Phase 2) — Caching & rate limiting

## Authentication
- **NextAuth.js v5 (Auth.js)** — Email/password, Google OAuth
- **bcrypt** — Password hashing

## Media & Storage
- **UploadThing** atau **Cloudinary** — File upload (thumbnail, resource)
- **Mux** atau **Cloudflare Stream** — Video hosting & streaming
  - Alternatif hemat: **Bunny Stream**

## Payment
- **Stripe** — Payment gateway (support Indonesia via Xendit alternative)
- Alternatif lokal: **Midtrans** atau **Xendit**

## Email
- **Resend** — Transactional email (welcome, receipt, notifications)
- **React Email** — Email templates

## Deployment
- **Vercel** — Hosting frontend & serverless
- **Neon** atau **Supabase** — Managed PostgreSQL (free tier)
- **UploadThing / Cloudinary** — Media storage

## Development Tools
- **pnpm** — Package manager (lebih cepat dari npm)
- **ESLint + Prettier** — Linting & formatting
- **Husky + lint-staged** — Git hooks
- **Vitest** — Unit testing (later)
- **Playwright** — E2E testing (later)

## Alasan Pemilihan
- **Next.js**: Full-stack, SEO-friendly, deploy mudah, banyak referensi
- **Prisma**: Type-safe, migration jelas, cocok untuk pemula
- **shadcn/ui**: Copy-paste komponen, mudah dikustom
- **Vercel + Neon**: Gratis untuk mulai, scale sesuai kebutuhan
