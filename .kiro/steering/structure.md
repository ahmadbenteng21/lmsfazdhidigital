# Project Structure

## Root Layout
```
lms-udemy/
├── .kiro/                      # Kiro config (specs, steering)
│   ├── steering/
│   └── specs/
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── migrations/             # Auto-generated migrations
│   └── seed.ts                 # Seeder data dummy
├── public/                     # Static assets
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # Route group: login, register
│   │   ├── (marketing)/        # Route group: landing, about
│   │   ├── (main)/             # Route group: browse, cart, profile
│   │   ├── (student)/          # Route group: my-learning, dashboard
│   │   ├── (instructor)/       # Route group: instructor dashboard
│   │   ├── (admin)/            # Route group: admin panel
│   │   ├── api/                # API routes (webhooks, etc)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── shared/             # Reusable components (Navbar, Footer)
│   │   ├── course/             # Course-specific components
│   │   ├── instructor/         # Instructor-specific components
│   │   └── forms/              # Form components
│   ├── lib/
│   │   ├── db.ts               # Prisma client singleton
│   │   ├── auth.ts             # NextAuth config
│   │   ├── stripe.ts           # Stripe client
│   │   ├── utils.ts            # Helper functions
│   │   └── validations/        # Zod schemas
│   ├── server/
│   │   ├── actions/            # Server Actions
│   │   └── queries/            # Database queries
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # TypeScript type definitions
│   └── config/                 # App config (constants, site config)
├── .env.example
├── .env.local                  # (gitignored) local env vars
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Konvensi Penamaan
- **File komponen**: PascalCase (`CourseCard.tsx`)
- **File utility/hook**: kebab-case (`use-cart.ts`, `format-price.ts`)
- **Folder**: kebab-case (`course-detail/`)
- **Route folder**: kebab-case (`my-learning/`)

## Route Groups (Next.js App Router)
- `(auth)` → Halaman auth tanpa navbar utama
- `(marketing)` → Landing page publik
- `(main)` → Halaman utama dengan navbar (browse, course detail, cart)
- `(student)` → Halaman siswa yang perlu login
- `(instructor)` → Panel instruktur
- `(admin)` → Panel admin

## Prinsip Kode
1. **Server Components by default** — Client Components hanya jika butuh interaktivitas
2. **Server Actions** untuk mutation, **Route Handlers** untuk webhook & external API
3. **Type-safe end-to-end** — dari database (Prisma) sampai form (Zod)
4. **Separation of concerns** — Query logic di `server/queries`, business logic di `server/actions`
5. **Reusable UI** — Komponen umum di `components/ui` dan `components/shared`
