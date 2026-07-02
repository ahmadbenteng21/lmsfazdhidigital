# Design Document — LearnHub LMS

## Overview

LearnHub adalah aplikasi Next.js full-stack yang menggabungkan frontend dan backend dalam satu codebase. Menggunakan **App Router** untuk routing, **Server Components** untuk SSR, dan **Server Actions** untuk mutation. Database dikelola dengan **Prisma ORM** ke **PostgreSQL**. Autentikasi menggunakan **NextAuth.js v5**. Pembayaran diproses melalui **Stripe**. Video di-hosting di **Mux** (atau UploadThing untuk MVP hemat).

Design ini menutup semua requirement dari `requirements.md` dan mengikuti prinsip yang tertulis di `.kiro/steering/`.

---

## Arsitektur Sistem

### High-Level Diagram

```
┌───────────────────────────────────────────────────────────┐
│                         Browser                            │
│  (Server Components + Client Components hydrated)          │
└───────────────────────┬───────────────────────────────────┘
                        │ HTTPS
                        ▼
┌───────────────────────────────────────────────────────────┐
│                Next.js App (Vercel Edge/Node)              │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │   Pages     │  │ Server       │  │  Route Handlers   │ │
│  │ (RSC/CSR)   │  │ Actions      │  │  (webhooks/API)   │ │
│  └──────┬──────┘  └──────┬───────┘  └──────┬───────────┘ │
│         └────────────────┼──────────────────┘             │
│                          ▼                                 │
│                  ┌───────────────┐                        │
│                  │  Prisma ORM   │                        │
│                  └───────┬───────┘                        │
└──────────────────────────┼───────────────────────────────┘
                           │
              ┌────────────┼────────────┬─────────────┐
              ▼            ▼            ▼             ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐
        │Postgres  │ │  Stripe  │ │   Mux    │ │UploadThing│
        │ (Neon)   │ │  API     │ │  Video   │ │  Assets   │
        └──────────┘ └──────────┘ └──────────┘ └───────────┘
                          │
                          ▼
                    ┌──────────┐
                    │ Webhooks │───► /api/webhooks/stripe
                    └──────────┘
```

### Layering

1. **Presentation Layer** — Server & Client Components di `src/app` & `src/components`
2. **Application Layer** — Server Actions & Route Handlers di `src/server/actions` & `src/app/api`
3. **Domain Layer** — Business logic & validation di `src/lib/validations` & helper functions
4. **Data Access Layer** — Prisma queries di `src/server/queries`
5. **Infrastructure Layer** — External services (Stripe, Mux, Resend) di `src/lib/*`

### Rendering Strategy

| Halaman | Strategy | Alasan |
|---------|----------|--------|
| Landing page | SSG + ISR (revalidate 1h) | Content jarang berubah, SEO |
| Course listing | SSR | Filter/search dinamis |
| Course detail | SSR + ISR (revalidate 5m) | SEO penting, konten stabil |
| Dashboard (student/instructor/admin) | SSR (dynamic) | Data personal |
| Learning player | SSR (dynamic) | Konten personal, progress |
| Checkout | Client-heavy | Interaksi form kompleks |

---

## Database Schema (Prisma)

Berikut schema utama. File asli akan berada di `prisma/schema.prisma`.

```prisma
// ============================================================
// USER & AUTH
// ============================================================

enum Role {
  STUDENT
  INSTRUCTOR
  ADMIN
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  DELETED
}

model User {
  id            String     @id @default(cuid())
  email         String     @unique
  emailVerified DateTime?
  passwordHash  String?
  name          String
  image         String?
  bio           String?    @db.Text
  headline      String?    // Judul profil instruktur
  role          Role       @default(STUDENT)
  status        UserStatus @default(ACTIVE)
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt

  // Relations
  accounts       Account[]
  sessions       Session[]
  coursesCreated Course[]       @relation("InstructorCourses")
  enrollments    Enrollment[]
  cartItems      CartItem[]
  wishlistItems  WishlistItem[]
  orders         Order[]
  reviews        Review[]
  questions      Question[]
  answers        Answer[]
  notes          Note[]
  progresses     LectureProgress[]
  certificates   Certificate[]

  @@index([role])
  @@index([status])
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// ============================================================
// COURSE
// ============================================================

enum CourseStatus {
  DRAFT
  PENDING_REVIEW
  PUBLISHED
  REJECTED
  ARCHIVED
}

enum CourseLevel {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  ALL_LEVELS
}

model Category {
  id       String    @id @default(cuid())
  name     String    @unique
  slug     String    @unique
  icon     String?
  parentId String?
  parent   Category? @relation("Subcategories", fields: [parentId], references: [id])
  children Category[] @relation("Subcategories")
  courses  Course[]
}

model Course {
  id             String       @id @default(cuid())
  slug           String       @unique
  title          String
  subtitle       String?
  description    String       @db.Text
  thumbnail      String?
  previewVideoUrl String?
  price          Decimal      @default(0) @db.Decimal(10, 2)
  discountPrice  Decimal?     @db.Decimal(10, 2)
  currency       String       @default("USD")
  level          CourseLevel  @default(BEGINNER)
  language       String       @default("id")
  status         CourseStatus @default(DRAFT)
  rejectReason   String?      @db.Text
  duration       Int          @default(0) // total menit, dihitung dari lectures
  totalLectures  Int          @default(0)
  averageRating  Float        @default(0)
  totalReviews   Int          @default(0)
  totalStudents  Int          @default(0)
  requirements   String[]     // list of prerequisites
  learnings      String[]     // list "what you'll learn"
  publishedAt    DateTime?
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  instructorId String
  instructor   User   @relation("InstructorCourses", fields: [instructorId], references: [id])
  categoryId   String
  category     Category @relation(fields: [categoryId], references: [id])

  sections      Section[]
  enrollments   Enrollment[]
  cartItems     CartItem[]
  wishlistItems WishlistItem[]
  reviews       Review[]
  orderItems    OrderItem[]
  certificates  Certificate[]

  @@index([status, publishedAt])
  @@index([instructorId])
  @@index([categoryId])
  @@index([slug])
}

model Section {
  id       String @id @default(cuid())
  title    String
  order    Int
  courseId String
  course   Course @relation(fields: [courseId], references: [id], onDelete: Cascade)
  lectures Lecture[]

  @@index([courseId, order])
}

enum LectureType {
  VIDEO
  TEXT
  QUIZ
}

model Lecture {
  id          String      @id @default(cuid())
  title       String
  description String?     @db.Text
  order       Int
  type        LectureType @default(VIDEO)
  isFreePreview Boolean   @default(false)
  duration    Int         @default(0) // menit
  videoUrl    String?     // Mux playback ID atau URL
  videoAssetId String?    // Mux asset ID
  textContent String?     @db.Text // untuk tipe TEXT
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  sectionId String
  section   Section @relation(fields: [sectionId], references: [id], onDelete: Cascade)

  resources  Resource[]
  progresses LectureProgress[]
  questions  Question[]
  notes      Note[]
  quiz       Quiz?

  @@index([sectionId, order])
}

model Resource {
  id        String  @id @default(cuid())
  name      String
  url       String
  size      Int?    // bytes
  lectureId String
  lecture   Lecture @relation(fields: [lectureId], references: [id], onDelete: Cascade)
}

// ============================================================
// QUIZ (simplified for MVP)
// ============================================================

model Quiz {
  id           String        @id @default(cuid())
  lectureId    String        @unique
  lecture      Lecture       @relation(fields: [lectureId], references: [id], onDelete: Cascade)
  passingScore Int           @default(70)
  questions    QuizQuestion[]
}

model QuizQuestion {
  id       String   @id @default(cuid())
  quizId   String
  quiz     Quiz     @relation(fields: [quizId], references: [id], onDelete: Cascade)
  question String   @db.Text
  options  Json     // ["opt1","opt2","opt3","opt4"]
  answer   Int      // index correct option (0-based)
  order    Int
}

// ============================================================
// ENROLLMENT & PROGRESS
// ============================================================

model Enrollment {
  id           String    @id @default(cuid())
  userId       String
  courseId     String
  enrolledAt   DateTime  @default(now())
  completedAt  DateTime?
  progressPct  Float     @default(0)

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  course Course @relation(fields: [courseId], references: [id], onDelete: Cascade)
  progresses LectureProgress[]

  @@unique([userId, courseId])
  @@index([userId])
  @@index([courseId])
}

model LectureProgress {
  id           String   @id @default(cuid())
  enrollmentId String
  userId       String
  lectureId    String
  completed    Boolean  @default(false)
  watchedSec   Int      @default(0)
  lastWatchedAt DateTime?

  enrollment Enrollment @relation(fields: [enrollmentId], references: [id], onDelete: Cascade)
  user       User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  lecture    Lecture    @relation(fields: [lectureId], references: [id], onDelete: Cascade)

  @@unique([userId, lectureId])
  @@index([enrollmentId])
}

// ============================================================
// CART, WISHLIST, ORDER
// ============================================================

model CartItem {
  id       String @id @default(cuid())
  userId   String
  courseId String
  addedAt  DateTime @default(now())

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  course Course @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@unique([userId, courseId])
}

model WishlistItem {
  id       String @id @default(cuid())
  userId   String
  courseId String
  addedAt  DateTime @default(now())

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  course Course @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@unique([userId, courseId])
}

enum OrderStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

model Order {
  id                    String      @id @default(cuid())
  userId                String
  total                 Decimal     @db.Decimal(10, 2)
  currency              String      @default("USD")
  status                OrderStatus @default(PENDING)
  stripeSessionId       String?     @unique
  stripePaymentIntentId String?     @unique
  createdAt             DateTime    @default(now())
  paidAt                DateTime?

  user  User        @relation(fields: [userId], references: [id])
  items OrderItem[]

  @@index([userId])
}

model OrderItem {
  id       String  @id @default(cuid())
  orderId  String
  courseId String
  price    Decimal @db.Decimal(10, 2)

  order  Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)
  course Course @relation(fields: [courseId], references: [id])
}

// ============================================================
// REVIEW, Q&A, NOTE
// ============================================================

model Review {
  id        String   @id @default(cuid())
  userId    String
  courseId  String
  rating    Int      // 1-5
  comment   String   @db.Text
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  course Course @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@unique([userId, courseId])
  @@index([courseId])
}

model Question {
  id        String   @id @default(cuid())
  userId    String
  lectureId String
  title     String
  body      String   @db.Text
  createdAt DateTime @default(now())

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  lecture Lecture @relation(fields: [lectureId], references: [id], onDelete: Cascade)
  answers Answer[]

  @@index([lectureId])
}

model Answer {
  id         String   @id @default(cuid())
  userId     String
  questionId String
  body       String   @db.Text
  createdAt  DateTime @default(now())

  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  question Question @relation(fields: [questionId], references: [id], onDelete: Cascade)
}

model Note {
  id        String   @id @default(cuid())
  userId    String
  lectureId String
  content   String   @db.Text
  timestamp Int      @default(0) // detik dalam video
  createdAt DateTime @default(now())

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  lecture Lecture @relation(fields: [lectureId], references: [id], onDelete: Cascade)

  @@index([userId, lectureId])
}

// ============================================================
// CERTIFICATE
// ============================================================

model Certificate {
  id          String   @id @default(cuid())
  userId      String
  courseId    String
  serial      String   @unique // untuk verifikasi publik
  issuedAt    DateTime @default(now())

  user   User   @relation(fields: [userId], references: [id])
  course Course @relation(fields: [courseId], references: [id])

  @@unique([userId, courseId])
}
```

---

## Struktur Folder Detail (Next.js App Router)

```
src/app/
├── (marketing)/
│   ├── page.tsx                     # Landing
│   ├── about/page.tsx
│   └── layout.tsx
├── (auth)/
│   ├── login/page.tsx
│   ├── register/page.tsx
│   └── layout.tsx
├── (main)/
│   ├── layout.tsx                   # Navbar + Footer
│   ├── courses/
│   │   ├── page.tsx                 # Listing + filter
│   │   └── [slug]/page.tsx          # Course detail
│   ├── categories/[slug]/page.tsx
│   ├── cart/page.tsx
│   ├── wishlist/page.tsx
│   ├── checkout/
│   │   ├── success/page.tsx
│   │   └── cancel/page.tsx
│   └── search/page.tsx
├── (student)/
│   ├── layout.tsx                   # Auth guard
│   ├── my-learning/page.tsx
│   ├── learn/[courseSlug]/[lectureId]/page.tsx
│   └── certificates/page.tsx
├── (instructor)/
│   ├── layout.tsx                   # Auth guard + role check
│   ├── dashboard/page.tsx
│   ├── courses/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       ├── edit/page.tsx        # Course builder
│   │       ├── curriculum/page.tsx
│   │       └── settings/page.tsx
│   ├── revenue/page.tsx
│   └── students/page.tsx
├── (admin)/
│   ├── layout.tsx                   # Auth guard + role check
│   ├── dashboard/page.tsx
│   ├── courses/page.tsx             # Approval queue
│   └── users/page.tsx
├── api/
│   ├── auth/[...nextauth]/route.ts
│   ├── webhooks/
│   │   ├── stripe/route.ts
│   │   └── mux/route.ts
│   ├── uploadthing/route.ts
│   └── certificates/[id]/route.ts   # PDF generator
├── layout.tsx
├── page.tsx  (redirect ke marketing)
├── not-found.tsx
└── error.tsx
```

---

## Flow Diagram Utama

### 1. Purchase Flow
```
Student klik "Add to Cart"
   ↓
Server Action: addToCart(courseId)
   ↓ (validasi: not enrolled, not in cart)
Cart terupdate → redirect ke /cart
   ↓
Student klik "Checkout"
   ↓
Server Action: createCheckoutSession()
   ↓ (buat Order status PENDING, Stripe Checkout Session)
Redirect ke Stripe Checkout
   ↓
Student bayar di Stripe
   ↓
Stripe → Webhook POST /api/webhooks/stripe
   ↓ (verifikasi signature)
Handler: checkout.session.completed
   ↓
   ├─ Update Order → PAID
   ├─ Create Enrollment untuk setiap item
   ├─ Clear CartItems user
   ├─ Send email (Resend)
   └─ Return 200 ke Stripe
   ↓
Student di-redirect ke /checkout/success
```

### 2. Course Publishing Flow
```
Instructor buat course (DRAFT)
   ↓
Isi info dasar, curriculum, upload video
   ↓
Klik "Submit for Review" (validasi checklist)
   ↓
Status → PENDING_REVIEW, email admin
   ↓
Admin review di /admin/courses
   ↓
   ├─ Approve → PUBLISHED, email instruktur
   └─ Reject (with reason) → REJECTED, email instruktur
```

### 3. Learning & Progress Flow
```
Student buka /learn/[slug]/[lectureId]
   ↓
Middleware: cek enrollment
   ↓
Load lecture + progress + Q&A + notes
   ↓
Video player (Mux) mulai
   ↓
onProgress event (setiap 10 detik)
   ↓
Server Action: updateProgress(lectureId, watchedSec)
   ↓ (jika watchedSec / duration >= 0.9 → completed = true)
Update LectureProgress + hitung progressPct enrollment
   ↓
Jika semua lecture completed:
   ├─ Enrollment.completedAt = now()
   └─ Buat Certificate + email
```

---

## Komponen UI Utama

### shadcn/ui Components (yang akan diinstall)
- Button, Input, Textarea, Label, Form
- Card, Badge, Avatar
- Dialog, Sheet, Dropdown Menu
- Select, Combobox, Checkbox, Radio
- Tabs, Accordion
- Progress, Skeleton
- Toast (Sonner)
- Table, Pagination

### Custom Reusable Components
- `<CourseCard />` — untuk listing
- `<CourseCardHorizontal />` — untuk cart, wishlist
- `<PriceTag />` — format harga + discount
- `<RatingStars />` — display rating
- `<VideoPlayer />` — wrapper Mux Player
- `<Curriculum />` — accordion section+lecture
- `<CourseBuilder />` — DnD editor kurikulum
- `<CheckoutButton />` — trigger Stripe checkout
- `<EnrollButton />` — logic: enrolled? / free? / paid?
- `<UserNav />` — dropdown profile

---

## Error Handling Strategy

1. **Client-side form errors** — via React Hook Form + Zod, tampilkan inline.
2. **Server Action errors** — return `{ ok: false, message }`, tampilkan sebagai Toast.
3. **Unexpected errors** — `error.tsx` di setiap route group.
4. **API errors** — return proper HTTP status + JSON body.
5. **Payment errors** — Stripe menangani UI, kita hanya handle webhook failure.
6. **Video upload errors** — retry mechanism di client, notify user.

Semua error di server SHALL di-log via `console.error` (dev) atau service seperti Sentry (prod).

---

## Security Considerations

| Area | Mitigasi |
|------|----------|
| Password | bcrypt hash (12 rounds) via NextAuth |
| Session | HTTP-only, secure cookie via NextAuth |
| CSRF | Next.js Server Actions punya proteksi built-in |
| XSS | React auto-escape, hindari `dangerouslySetInnerHTML` untuk konten user |
| Rate limiting | Upstash Redis + middleware (Phase 2) |
| Stripe webhook | Verify signature dengan `stripe.webhooks.constructEvent` |
| Video protection | Signed URL Mux, DRM (Phase 2) |
| Auth guard | Middleware `middleware.ts` untuk route protection |
| RBAC | Helper `requireRole(role)` di server actions |
| SQL Injection | Prisma parameterized queries (aman by default) |
| File upload | Validate MIME type + size di UploadThing |

---

## Testing Strategy

- **Unit tests** (Vitest) — Utility functions, Zod schemas, business logic (Phase 2).
- **Integration tests** — Server Actions dengan database test (Phase 2).
- **E2E tests** (Playwright) — Critical paths: register → enroll → learn (Phase 3).
- **Manual QA** — MVP Phase 1 fokus manual test dari checklist.

---

## Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...

# Auth
AUTH_SECRET=<random-32-char>
AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Media
UPLOADTHING_SECRET=
UPLOADTHING_APP_ID=
MUX_TOKEN_ID=
MUX_TOKEN_SECRET=

# Email
RESEND_API_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Deployment Plan

1. **Development** — Local Next.js + Docker Postgres (atau Neon dev branch).
2. **Staging** — Vercel Preview + Neon dev branch + Stripe test mode.
3. **Production** — Vercel Prod + Neon main branch + Stripe live mode.

CI/CD via **Vercel Git Integration** (auto deploy dari `main`). Migration Prisma dijalankan otomatis di post-build script.
