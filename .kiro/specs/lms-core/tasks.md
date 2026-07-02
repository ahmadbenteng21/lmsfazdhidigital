# Implementation Plan — LearnHub LMS

Tasks di bawah dipecah bertahap dan bisa dikerjakan satu per satu bersama Kiro. Setiap task berisi:
- Sub-checklist teknis konkret
- Referensi ke Requirement yang di-cover

Prinsip ordering: **fondasi → auth → data → UI → fitur → polish**.

---

## Phase 0 — Project Setup

- [ ] 0.1 Inisialisasi project Next.js
  - Buat project Next.js 14+ dengan TypeScript, Tailwind, ESLint, App Router, `src/` directory, import alias `@/*`
  - Setup Prettier + Prettier-Tailwind plugin
  - Setup Husky + lint-staged
  - Konfigurasi `.env.example`
  - _Requirements: (setup fondasi untuk semua)_

- [ ] 0.2 Setup shadcn/ui
  - Init `shadcn` CLI, pilih style default, base color slate
  - Install komponen dasar: `button, input, label, textarea, form, card, badge, avatar, dialog, sheet, dropdown-menu, select, checkbox, tabs, accordion, progress, skeleton, sonner, table`
  - Buat `<Toaster />` di root layout
  - _Requirements: (fondasi UI untuk semua fitur)_

- [ ] 0.3 Setup Prisma & PostgreSQL
  - Install `prisma`, `@prisma/client`
  - Buat Docker Compose untuk Postgres lokal (atau connect Neon)
  - Init `prisma/schema.prisma` sesuai design
  - Buat singleton `src/lib/db.ts`
  - Jalankan migration pertama `prisma migrate dev --name init`
  - Buat seeder `prisma/seed.ts` (kategori & 1 admin)
  - _Requirements: (fondasi data untuk semua)_

- [ ] 0.4 Setup struktur folder & shared utils
  - Buat folder: `src/lib`, `src/server/{actions,queries}`, `src/components/{ui,shared,forms}`, `src/types`, `src/config`
  - Buat `src/config/site.ts` (nama, deskripsi, URL, nav links)
  - Buat helper `src/lib/utils.ts` (cn, formatPrice, formatDuration, slugify)
  - _Requirements: 2, 3, 4, 5 (fondasi)_

---

## Phase 1 — Authentication

- [ ] 1.1 Setup NextAuth.js v5
  - Install `next-auth@beta`, `@auth/prisma-adapter`, `bcryptjs`
  - Buat `src/lib/auth.ts` dengan providers: Credentials + Google
  - Buat `auth.config.ts` dan handler `/api/auth/[...nextauth]/route.ts`
  - Setup callbacks untuk menambah `role`, `id` ke session
  - _Requirements: 1.4, 1.5, 1.6_

- [ ] 1.2 Halaman Register
  - Buat form dengan React Hook Form + Zod (email, name, password, confirmPassword)
  - Server Action `registerAction` di `src/server/actions/auth.ts`
  - Validasi: email unik, password >= 8 char
  - Hash password dengan bcrypt sebelum simpan
  - Auto sign-in setelah register sukses
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 1.3 Halaman Login
  - Buat form login (email, password)
  - Tombol "Sign in with Google"
  - Redirect ke `/` atau `callbackUrl` setelah sukses
  - _Requirements: 1.4, 1.5, 1.6_

- [ ] 1.4 Middleware route protection
  - Buat `middleware.ts` dengan matcher: `/dashboard`, `/my-learning`, `/instructor/:path*`, `/admin/:path*`
  - Redirect ke `/login?callbackUrl=...` jika tidak auth
  - Guard role untuk `/admin` (harus ADMIN) dan `/instructor` (harus INSTRUCTOR)
  - _Requirements: 1.8, 1.9_

- [ ] 1.5 Upgrade role & profile
  - Halaman `/become-instructor` dengan tombol accept terms
  - Server Action `upgradeToInstructor()`
  - Halaman `/profile` untuk edit nama, bio, avatar
  - _Requirements: 1.7_

- [ ] 1.6 UserNav dropdown
  - Buat `<UserNav />` di navbar: avatar + dropdown (My Learning, Wishlist, Instructor Dashboard*, Admin*, Sign Out)
  - Menu items ditampilkan sesuai role
  - _Requirements: 1.4, 1.8, 1.9_

---

## Phase 2 — Marketing & Discovery

- [ ] 2.1 Layout & Navbar
  - Buat `(marketing)/layout.tsx` dan `(main)/layout.tsx`
  - Navbar sticky: logo, search bar, categories dropdown, cart icon, wishlist icon, UserNav / Sign In
  - Footer dengan link basic
  - _Requirements: 2.1, 4.3, 9.3_

- [ ] 2.2 Landing page
  - Hero section
  - Section: Featured courses (query top 8 by rating)
  - Section: Popular categories (grid kategori)
  - Section: Latest courses
  - Section: CTA "Become Instructor"
  - _Requirements: 2.1_

- [ ] 2.3 Course listing page (`/courses`)
  - Server component fetch courses dengan filter dari searchParams
  - Sidebar filter: kategori, level, harga (free/paid), rating min, bahasa
  - Sort dropdown: populer, terbaru, rating tertinggi, harga
  - Grid `<CourseCard />` + pagination
  - Loading skeleton
  - _Requirements: 2.2, 2.4, 2.5_

- [ ] 2.4 Search
  - `/search?q=...` — full-text search di title, description, tags
  - Auto-suggest (Phase 2 lanjutan, boleh skip)
  - _Requirements: 2.3_

- [ ] 2.5 Course detail page (`/courses/[slug]`)
  - Hero: title, subtitle, rating, students, instruktur
  - Tabs: Overview, Curriculum, Instructor, Reviews
  - Sticky sidebar: preview video, price, Add to Cart / Enroll button
  - Section "What you'll learn" & "Requirements"
  - Free preview lecture playable dari sidebar
  - Metadata SEO dinamis
  - _Requirements: 2.6, 2.7_

- [ ] 2.6 Category page (`/categories/[slug]`)
  - Listing kursus per kategori
  - Reuse component dari 2.3
  - _Requirements: 2.4_

---

## Phase 3 — Course Creation (Instructor)

- [ ] 3.1 Instructor layout & guard
  - `(instructor)/layout.tsx` dengan sidebar (Dashboard, Courses, Revenue, Students)
  - Guard: role INSTRUCTOR
  - _Requirements: 7 (fondasi)_

- [ ] 3.2 List courses instruktur
  - Halaman `/instructor/courses` dengan tabel: thumbnail, judul, status, siswa, revenue, rating
  - Tombol "Create New Course"
  - _Requirements: 3.1_

- [ ] 3.3 Create course action
  - Server Action `createCourse()` — buat course DRAFT dengan judul minimum
  - Redirect ke `/instructor/courses/[id]/edit`
  - _Requirements: 3.1_

- [ ] 3.4 Course builder — Basic info
  - Form: judul, subtitle, deskripsi (rich text via `Tiptap` atau textarea sederhana), kategori, level, bahasa
  - Section "What you'll learn" & "Requirements" (dynamic list input)
  - Auto-save (debounced)
  - _Requirements: 3.2_

- [ ] 3.5 Upload thumbnail
  - Integrasi UploadThing (`@uploadthing/react`)
  - Validasi format (JPG/PNG) & ukuran max 2MB
  - Preview + tombol replace
  - _Requirements: 3.3_

- [ ] 3.6 Curriculum builder — Sections & Lectures
  - UI accordion: list sections, tombol "+ Add Section"
  - Setiap section: tombol "+ Add Lecture"
  - Modal edit lecture: judul, deskripsi, tipe (VIDEO/TEXT/QUIZ), free preview toggle
  - Reorder via drag-and-drop (`@dnd-kit`) — opsional MVP
  - _Requirements: 3.4, 3.5, 3.7_

- [ ] 3.7 Video upload untuk lecture
  - Integrasi Mux atau UploadThing untuk video
  - Progress bar upload
  - Simpan `videoUrl`, `videoAssetId`, `duration` ke Lecture
  - Loading state saat encoding
  - _Requirements: 3.6_

- [ ] 3.8 Pricing & publishing
  - Halaman settings: harga, discount, currency
  - Tombol "Submit for Review" dengan checklist validasi (thumbnail? deskripsi? min 1 section+lecture? harga?)
  - Server Action `submitForReview()` → status PENDING_REVIEW
  - _Requirements: 3.8, 3.9, 3.10_

- [ ] 3.9 Delete/Archive course
  - Tombol Delete di settings — cek enrollment count
  - Jika ada enrollment, tampilkan opsi Archive
  - _Requirements: 3.11, 3.12_

---

## Phase 4 — Cart, Checkout & Enrollment

- [ ] 4.1 Cart page & actions
  - Server Actions: `addToCart`, `removeFromCart`, `getCart`
  - Halaman `/cart` — list courses, subtotal, tombol Checkout, empty state
  - Cart icon di navbar dengan badge count
  - Cek: user tidak bisa add course yang sudah di-enroll
  - _Requirements: 4.1, 4.2, 4.3, 4.8_

- [ ] 4.2 Stripe setup
  - Buat akun Stripe test mode
  - Buat `src/lib/stripe.ts` — inisialisasi client
  - Server Action `createCheckoutSession()` — bikin Stripe Session mode payment
  - Buat Order (PENDING) sebelum redirect
  - _Requirements: 4.4_

- [ ] 4.3 Stripe webhook handler
  - Route `POST /api/webhooks/stripe`
  - Verify signature dengan `STRIPE_WEBHOOK_SECRET`
  - Handle event `checkout.session.completed`:
    - Update Order → PAID
    - Create Enrollment untuk setiap OrderItem
    - Clear CartItem user
    - Trigger email receipt (via Resend, boleh log dulu di MVP)
  - Handle `checkout.session.expired` → Order FAILED
  - _Requirements: 4.5, 4.6_

- [ ] 4.4 Halaman success & cancel
  - `/checkout/success?session_id=...` — verify order + tampilkan course yang dibeli + tombol "Go to My Learning"
  - `/checkout/cancel` — tetap ke cart
  - _Requirements: 4.5, 4.6_

- [ ] 4.5 Free enrollment
  - Tombol "Enroll for Free" di course detail (jika price = 0)
  - Server Action `enrollFree(courseId)` — langsung create Enrollment
  - _Requirements: 4.7_

---

## Phase 5 — Learning Experience

- [ ] 5.1 My Learning page
  - `/my-learning` — grid enrollment user, progress bar per course
  - Filter: In Progress / Completed
  - _Requirements: 5.1_

- [ ] 5.2 Learning player layout
  - Route `/learn/[courseSlug]/[lectureId]`
  - Layout 2 kolom: video utama + sidebar curriculum
  - Sidebar: list section+lecture dengan checkmark completion
  - _Requirements: 5.2_

- [ ] 5.3 Video player + progress
  - Integrate Mux Player (`@mux/mux-player-react`) atau HTML5 video
  - `onTimeUpdate` throttled → Server Action `updateProgress(lectureId, watchedSec)`
  - Auto-mark completed saat watched >= 90% duration
  - _Requirements: 5.3_

- [ ] 5.4 Manual mark complete
  - Checkbox di sidebar / tombol di player
  - Server Action `markLectureComplete(lectureId, completed)`
  - Recalculate `enrollment.progressPct`
  - Auto trigger completedAt saat 100%
  - _Requirements: 5.4, 5.5_

- [ ] 5.5 Notes
  - Tab "Notes" di player — list notes user untuk lecture ini
  - Tombol "Add Note" — capture timestamp video otomatis
  - CRUD notes
  - _Requirements: 5.6_

- [ ] 5.6 Q&A
  - Tab "Q&A" — list pertanyaan pada lecture
  - Form ajukan pertanyaan
  - Reply thread (Answer)
  - Badge "Instructor" untuk answer dari instruktur course
  - _Requirements: 5.7, 5.8_

- [ ] 5.7 Access control
  - Middleware/server check: pastikan user enrolled sebelum akses `/learn/*`
  - Free preview: cek `lecture.isFreePreview` → allow tanpa enrollment
  - _Requirements: 5.9_

---

## Phase 6 — Reviews, Wishlist & Certificate

- [ ] 6.1 Reviews
  - Tab "Reviews" di course detail — list + rating breakdown
  - Form "Leave a Review" (hanya untuk enrolled user)
  - Server Actions: `createReview`, `updateReview`, `deleteReview` (recalculate avg)
  - Pagination + filter rating
  - _Requirements: 6.1 – 6.6_

- [ ] 6.2 Wishlist
  - Ikon heart di CourseCard (toggle)
  - Halaman `/wishlist` — list courses
  - Server Actions: `addToWishlist`, `removeFromWishlist`
  - Login-required modal jika belum auth
  - _Requirements: 9.1 – 9.4_

- [ ] 6.3 Certificate
  - API route `/api/certificates/[id]` — generate PDF (via `@react-pdf/renderer`)
  - Auto-buat Certificate saat course completed
  - Halaman `/certificates` — list user certificates + tombol Download
  - Halaman public `/verify/[serial]` — verifikasi keaslian
  - _Requirements: 10.1 – 10.3_

---

## Phase 7 — Instructor Dashboard

- [ ] 7.1 Dashboard overview
  - `/instructor/dashboard` — cards: total revenue, students, courses, avg rating
  - Chart revenue 12 bulan terakhir (`recharts`)
  - _Requirements: 7.1_

- [ ] 7.2 Course analytics
  - `/instructor/courses` — tabel dengan revenue & students per course
  - Detail per course: enrollments over time, completion rate
  - _Requirements: 7.2_

- [ ] 7.3 Revenue page
  - Chart bulanan + tabel daftar order per bulan
  - _Requirements: 7.3_

- [ ] 7.4 Students list
  - `/instructor/students` — daftar unique students yang enroll di courses instruktur
  - Filter per course
  - _Requirements: 7.4, 7.5_

---

## Phase 8 — Admin Panel

- [ ] 8.1 Admin layout & guard
  - `(admin)/layout.tsx` sidebar
  - Middleware guard role ADMIN
  - _Requirements: 8.7_

- [ ] 8.2 Admin dashboard
  - Metrics: total users, courses, revenue, pending review count
  - _Requirements: 8.1_

- [ ] 8.3 Course moderation
  - `/admin/courses` — tabel semua course dengan filter status
  - Modal detail course + tombol Approve/Reject
  - Reject requires textarea reason
  - Update status, kirim email ke instruktur
  - _Requirements: 8.2, 8.3, 8.4_

- [ ] 8.4 User management
  - `/admin/users` — tabel users, filter role/status
  - Aksi: ubah role, suspend/unsuspend, delete
  - _Requirements: 8.5, 8.6_

---

## Phase 9 — Polish & Deployment

- [ ] 9.1 Email integration (Resend)
  - Setup Resend + React Email
  - Template: welcome, order receipt, course approved/rejected, certificate issued
  - _Requirements: 4.5, 8.3, 8.4, 10.1_

- [ ] 9.2 Error boundaries & loading states
  - `error.tsx`, `not-found.tsx`, `loading.tsx` di setiap route group
  - Skeleton loader konsisten
  - _Non-functional (UX)_

- [ ] 9.3 SEO
  - `generateMetadata` di course detail (title, description, OG image)
  - `robots.txt` & `sitemap.xml` dinamis
  - Structured data Course schema
  - _Non-functional (SEO)_

- [ ] 9.4 Accessibility audit
  - Semua form berlabel, focus states, kontras warna
  - Keyboard navigation di modal & dropdown
  - _Non-functional (Accessibility)_

- [ ] 9.5 Deployment
  - Push ke GitHub
  - Connect Vercel project
  - Setup Neon Postgres, run migration
  - Setup env vars di Vercel
  - Setup Stripe webhook endpoint (production URL)
  - _Non-functional (Deployment)_

- [ ] 9.6 Seed production dengan data awal
  - Kategori default
  - 1 admin user
  - (Opsional) beberapa demo course
  - _Non-functional_

---

## Estimasi Waktu (untuk pemula, part-time)

| Phase | Estimasi |
|-------|----------|
| Phase 0 | 1–2 hari |
| Phase 1 | 2–3 hari |
| Phase 2 | 3–5 hari |
| Phase 3 | 5–7 hari |
| Phase 4 | 3–4 hari |
| Phase 5 | 4–5 hari |
| Phase 6 | 3–4 hari |
| Phase 7 | 2–3 hari |
| Phase 8 | 2–3 hari |
| Phase 9 | 2–3 hari |
| **Total** | **~5–7 minggu** |

---

## Cara Kerja Bareng Kiro

Untuk setiap task:
1. Buka Kiro chat, tulis: **"Kerjakan task X.Y dari `tasks.md`"**
2. Kiro akan baca task, kerjakan, dan tanyakan konfirmasi bila ada pilihan
3. Setelah selesai, tandai checkbox di file ini (`- [x]`)
4. Test manual sebelum lanjut ke task berikutnya

Jangan skip phase — dependency antar task cukup ketat. Kalau stuck, tanyakan ke Kiro dengan konteks task-nya.
