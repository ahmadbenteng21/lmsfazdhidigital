# LearnHub — LMS ala Udemy

Marketplace kursus online yang dibangun dengan Next.js, Prisma, PostgreSQL, dan Stripe.

Dokumentasi lengkap ada di folder `.kiro/`:

- `.kiro/steering/` — konteks produk & tech stack
- `.kiro/specs/lms-core/requirements.md` — daftar fitur & acceptance criteria
- `.kiro/specs/lms-core/design.md` — arsitektur & database schema
- `.kiro/specs/lms-core/tasks.md` — breakdown pengerjaan bertahap

## 🚀 Quickstart (Lokal)

### 1. Prasyarat

- **Node.js 20+** (rekomendasi Node 22)
- **pnpm** (`npm install -g pnpm`)
- **Docker** (untuk Postgres lokal) — opsional, bisa juga pakai Neon/Supabase

### 2. Install dependencies

```bash
pnpm install
```

### 3. Setup environment variables

```bash
cp .env.example .env
```

Isi minimal:

```bash
DATABASE_URL="postgresql://learnhub:learnhub_password@localhost:5432/learnhub?schema=public"
AUTH_SECRET="$(openssl rand -base64 32)"
AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Jalankan database

**Option A — Docker (paling gampang):**

```bash
docker compose up -d
```

**Option B — Cloud (Neon/Supabase):**
Ganti `DATABASE_URL` di `.env` dengan connection string dari Neon/Supabase.

### 5. Migrasi & seed database

```bash
pnpm db:migrate
pnpm db:seed
```

Ini akan bikin table dan mengisi kategori awal + akun admin:

- Email: `admin@learnhub.com`
- Password: `Admin123!`

### 6. Jalankan dev server

```bash
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000).

## 🧭 Roadmap Pengerjaan

Ikuti `tasks.md` secara berurutan. Skema besar:

1. **Phase 0** — Setup ✅ (sudah dilakukan)
2. **Phase 1** — Authentication
3. **Phase 2** — Marketing & Discovery
4. **Phase 3** — Course Creation (Instructor)
5. **Phase 4** — Cart, Checkout, Enrollment
6. **Phase 5** — Learning Experience
7. **Phase 6** — Reviews, Wishlist, Certificate
8. **Phase 7** — Instructor Dashboard
9. **Phase 8** — Admin Panel
10. **Phase 9** — Polish & Deployment

## 🤖 Kerja dengan Kiro

Untuk setiap task, cukup buka Kiro chat dan tulis:

> "Kerjakan task 1.1 dari `.kiro/specs/lms-core/tasks.md`"

Kiro akan baca konteks dari spec + steering, lalu kerjakan task-nya. Selalu review perubahan sebelum lanjut.

## 📜 Scripts

| Command | Deskripsi |
|---------|-----------|
| `pnpm dev` | Dev server (localhost:3000) |
| `pnpm build` | Build produksi |
| `pnpm start` | Jalankan build produksi |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier format |
| `pnpm db:migrate` | Buat migrasi Prisma |
| `pnpm db:push` | Sync schema ke DB tanpa migrasi (dev only) |
| `pnpm db:studio` | Prisma Studio GUI |
| `pnpm db:seed` | Isi data awal |

## 🛠️ Tech Stack

Lihat detail lengkap di `.kiro/steering/tech.md`.

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- PostgreSQL + Prisma ORM
- NextAuth v5 (Auth.js)
- Stripe (payment)
- Mux / UploadThing (media)
- Resend (email)
- Vercel (deploy)
