# Requirements Document — LearnHub LMS

## Introduction

LearnHub adalah platform marketplace kursus online ala Udemy yang memungkinkan instruktur membuat dan menjual kursus digital, serta siswa membeli dan mengikuti kursus tersebut. Dokumen ini mendefinisikan requirements fungsional untuk MVP (Minimum Viable Product).

Requirements ditulis dalam format **EARS** (Easy Approach to Requirements Syntax) untuk memastikan setiap acceptance criteria dapat diuji dan diverifikasi.

---

## Requirement 1: User Authentication & Authorization

**User Story:**
Sebagai pengunjung, saya ingin dapat mendaftar dan masuk ke platform dengan aman, sehingga saya dapat mengakses fitur sesuai dengan role saya.

### Acceptance Criteria

1. WHEN pengunjung mengisi form registrasi dengan email, password, dan nama yang valid THEN sistem SHALL membuat akun baru dengan role default `STUDENT`.
2. WHEN pengunjung mendaftar dengan email yang sudah terdaftar THEN sistem SHALL menampilkan pesan error "Email sudah digunakan".
3. WHEN pengunjung mengisi password kurang dari 8 karakter THEN sistem SHALL menolak registrasi dan menampilkan pesan validasi.
4. WHEN user login dengan kredensial benar THEN sistem SHALL membuat session dan mengarahkan ke dashboard sesuai role.
5. WHEN user login dengan kredensial salah THEN sistem SHALL menampilkan pesan "Email atau password salah" tanpa membocorkan detail.
6. WHERE user memilih "Sign in with Google" THE sistem SHALL mengautentikasi via Google OAuth dan membuat akun otomatis jika belum ada.
7. WHEN user meminta upgrade menjadi Instructor THEN sistem SHALL mengubah role user menjadi `INSTRUCTOR` setelah menyetujui terms.
8. WHILE user tidak login THE sistem SHALL memblokir akses ke halaman `/dashboard`, `/my-learning`, `/instructor/*`, dan `/admin/*`.
9. WHERE user mengakses halaman `/admin/*` tanpa role `ADMIN` THE sistem SHALL menampilkan halaman 403 Forbidden.

---

## Requirement 2: Course Discovery & Browsing

**User Story:**
Sebagai pengunjung atau siswa, saya ingin dapat menjelajahi dan mencari kursus, sehingga saya dapat menemukan kursus yang sesuai dengan minat saya.

### Acceptance Criteria

1. WHEN pengunjung membuka halaman utama THEN sistem SHALL menampilkan hero section, kursus featured, kategori populer, dan kursus terbaru.
2. WHEN pengunjung membuka halaman `/courses` THEN sistem SHALL menampilkan daftar kursus yang sudah `PUBLISHED` dengan pagination.
3. WHEN pengunjung mengetik kata kunci di search bar THEN sistem SHALL mencari berdasarkan judul, deskripsi, dan tag kursus.
4. WHEN pengunjung memilih filter (kategori, level, harga, rating) THEN sistem SHALL memperbarui daftar kursus sesuai filter.
5. WHEN pengunjung memilih opsi sort (populer, terbaru, rating tertinggi, harga) THEN sistem SHALL mengurutkan daftar sesuai pilihan.
6. WHEN pengunjung klik pada card kursus THEN sistem SHALL mengarahkan ke halaman detail kursus.
7. WHEN pengunjung membuka halaman detail kursus THEN sistem SHALL menampilkan: judul, thumbnail, video preview (jika ada), deskripsi, curriculum, instruktur, rating & reviews, harga, dan tombol "Enroll" / "Add to Cart".
8. WHERE kursus dalam status `DRAFT` atau `PENDING_REVIEW` THE sistem SHALL menyembunyikannya dari public listing.

---

## Requirement 3: Course Creation (Instructor)

**User Story:**
Sebagai instruktur, saya ingin dapat membuat, mengelola, dan mempublikasikan kursus, sehingga saya dapat menjual konten pembelajaran saya.

### Acceptance Criteria

1. WHEN instructor klik "Create Course" THEN sistem SHALL membuat kursus baru dengan status `DRAFT` dan mengarahkan ke halaman course builder.
2. WHEN instructor mengedit informasi dasar (judul, subtitle, deskripsi, kategori, level, bahasa) THEN sistem SHALL menyimpan perubahan.
3. WHEN instructor upload thumbnail kursus THEN sistem SHALL memvalidasi format (JPG/PNG) dan ukuran (max 2MB) sebelum menyimpan.
4. WHEN instructor menambah `Section` baru THEN sistem SHALL menyimpan section dengan urutan otomatis.
5. WHEN instructor menambah `Lecture` ke dalam section THEN sistem SHALL memungkinkan input judul, deskripsi, dan tipe konten (video/text/quiz).
6. WHEN instructor upload video lecture THEN sistem SHALL mengirim video ke provider (Mux/UploadThing) dan menyimpan URL/playback ID.
7. WHEN instructor menandai lecture sebagai "Free Preview" THEN sistem SHALL memungkinkan lecture tersebut ditonton tanpa enrollment.
8. WHEN instructor set harga kursus THEN sistem SHALL memvalidasi harga (0 untuk free atau minimum yang ditentukan).
9. WHEN instructor klik "Submit for Review" THEN sistem SHALL mengubah status kursus dari `DRAFT` menjadi `PENDING_REVIEW` dan mengirim notifikasi ke admin.
10. WHERE kursus belum memiliki minimum 1 section dengan 1 lecture, thumbnail, deskripsi, dan harga THE sistem SHALL memblokir submission dan menampilkan checklist yang belum lengkap.
11. WHEN instructor menghapus kursus yang belum pernah ada enrollment THEN sistem SHALL menghapus kursus dan semua asetnya.
12. WHEN instructor mencoba menghapus kursus yang sudah punya enrollment THEN sistem SHALL menolak dan menyarankan untuk `ARCHIVE`.

---

## Requirement 4: Shopping Cart & Checkout

**User Story:**
Sebagai siswa, saya ingin dapat menambahkan kursus ke keranjang dan melakukan pembayaran, sehingga saya dapat membeli beberapa kursus sekaligus.

### Acceptance Criteria

1. WHEN siswa klik "Add to Cart" pada kursus berbayar THEN sistem SHALL menambahkan kursus ke cart user tersebut.
2. WHEN siswa menambahkan kursus yang sudah di-enroll THEN sistem SHALL menampilkan pesan "Kamu sudah memiliki kursus ini" dan tidak menambahkannya.
3. WHEN siswa membuka halaman `/cart` THEN sistem SHALL menampilkan daftar kursus, subtotal, dan tombol checkout.
4. WHEN siswa klik "Checkout" THEN sistem SHALL membuat Stripe Checkout Session dan meng-redirect ke halaman pembayaran Stripe.
5. WHEN pembayaran berhasil (Stripe webhook `checkout.session.completed`) THEN sistem SHALL:
   - Membuat record `Enrollment` untuk setiap kursus.
   - Membuat record `Order` dan `OrderItem`.
   - Mengosongkan cart siswa.
   - Mengirim email konfirmasi.
6. WHEN pembayaran gagal atau dibatalkan THEN sistem SHALL mempertahankan isi cart dan tidak membuat enrollment.
7. WHERE siswa klik "Enroll" pada kursus gratis (harga = 0) THE sistem SHALL langsung membuat enrollment tanpa proses pembayaran.
8. WHEN siswa menghapus kursus dari cart THEN sistem SHALL menghapus item cart tersebut secara langsung.

---

## Requirement 5: Learning Experience

**User Story:**
Sebagai siswa yang sudah enroll, saya ingin dapat menonton video, membaca materi, dan melacak progres saya, sehingga saya dapat menyelesaikan kursus dengan efektif.

### Acceptance Criteria

1. WHEN siswa membuka halaman `/my-learning` THEN sistem SHALL menampilkan daftar kursus yang di-enroll dengan progress bar.
2. WHEN siswa membuka lecture player THEN sistem SHALL menampilkan video player, daftar curriculum di sidebar, dan tab (Overview, Q&A, Notes).
3. WHEN siswa menyelesaikan menonton video (>= 90% durasi) THEN sistem SHALL menandai lecture sebagai `COMPLETED` secara otomatis.
4. WHEN siswa klik checkbox "Mark as Complete" secara manual THEN sistem SHALL menandai lecture sebagai `COMPLETED`.
5. WHEN semua lecture dalam course selesai THEN sistem SHALL menandai `Enrollment.completedAt` dan meng-generate sertifikat.
6. WHEN siswa membuat catatan pada lecture THEN sistem SHALL menyimpan note dengan timestamp video.
7. WHEN siswa mengajukan pertanyaan di Q&A THEN sistem SHALL menyimpan pertanyaan dan menampilkannya ke instruktur & siswa lain.
8. WHEN instruktur atau siswa lain menjawab Q&A THEN sistem SHALL menyimpan jawaban dan memberi notifikasi ke penanya.
9. WHERE siswa tidak enroll pada kursus (kecuali lecture free preview) THE sistem SHALL memblokir akses ke lecture player.

---

## Requirement 6: Reviews & Ratings

**User Story:**
Sebagai siswa yang telah membeli kursus, saya ingin dapat memberi rating dan review, sehingga siswa lain dapat menilai kualitas kursus.

### Acceptance Criteria

1. WHERE siswa sudah enroll pada kursus THE sistem SHALL menampilkan tombol "Leave a Review" di halaman kursus.
2. WHEN siswa memberikan rating (1-5) dan komentar THEN sistem SHALL menyimpan review dan menghitung ulang rata-rata rating kursus.
3. WHEN siswa mengedit review sendiri THEN sistem SHALL memperbarui review dan rata-rata rating.
4. WHEN siswa menghapus review sendiri THEN sistem SHALL menghapus review dan menghitung ulang rata-rata rating.
5. WHERE siswa belum enroll THE sistem SHALL menyembunyikan tombol review dan menolak API request pembuatan review.
6. WHEN reviewer menampilkan review di halaman course THEN sistem SHALL menampilkan review dengan pagination (10 per halaman) dan filter rating.

---

## Requirement 7: Instructor Dashboard & Analytics

**User Story:**
Sebagai instruktur, saya ingin dapat melihat performa kursus dan pendapatan saya, sehingga saya dapat memahami dampak konten saya.

### Acceptance Criteria

1. WHEN instructor membuka `/instructor/dashboard` THEN sistem SHALL menampilkan: total revenue, total students, total courses, rating rata-rata.
2. WHEN instructor membuka `/instructor/courses` THEN sistem SHALL menampilkan daftar kursus milik instruktur beserta jumlah siswa, revenue, dan rating per kursus.
3. WHEN instructor membuka `/instructor/revenue` THEN sistem SHALL menampilkan chart revenue per bulan (12 bulan terakhir).
4. WHEN instructor membuka `/instructor/students` THEN sistem SHALL menampilkan daftar siswa yang enroll, dengan filter per kursus.
5. WHERE instructor mencoba melihat data instruktur lain THE sistem SHALL menolak dan mengembalikan 403 Forbidden.

---

## Requirement 8: Admin Panel

**User Story:**
Sebagai admin, saya ingin dapat mengelola platform (moderasi kursus, user management, analytics), sehingga kualitas platform terjaga.

### Acceptance Criteria

1. WHEN admin membuka `/admin/dashboard` THEN sistem SHALL menampilkan metrics: total users, total courses, total revenue, courses pending review.
2. WHEN admin membuka `/admin/courses` THEN sistem SHALL menampilkan semua kursus dengan filter status.
3. WHEN admin klik "Approve" pada kursus `PENDING_REVIEW` THEN sistem SHALL mengubah status menjadi `PUBLISHED` dan mengirim email ke instruktur.
4. WHEN admin klik "Reject" dengan alasan THEN sistem SHALL mengubah status menjadi `REJECTED`, menyimpan alasan, dan mengirim email ke instruktur.
5. WHEN admin membuka `/admin/users` THEN sistem SHALL menampilkan daftar user dengan opsi: ubah role, suspend, hapus.
6. WHEN admin men-suspend user THEN sistem SHALL memblokir login user tersebut sampai suspend dicabut.
7. WHERE user bukan `ADMIN` THE sistem SHALL memblokir seluruh akses ke `/admin/*`.

---

## Requirement 9: Wishlist

**User Story:**
Sebagai siswa, saya ingin dapat menyimpan kursus ke wishlist, sehingga saya dapat membeli kursus tersebut nanti.

### Acceptance Criteria

1. WHEN siswa klik ikon "heart" pada kursus THEN sistem SHALL menambahkan kursus ke wishlist.
2. WHEN siswa klik ikon "heart" lagi pada kursus yang sama THEN sistem SHALL menghapus kursus dari wishlist.
3. WHEN siswa membuka `/wishlist` THEN sistem SHALL menampilkan daftar kursus di wishlist.
4. WHERE user belum login THE sistem SHALL menampilkan modal login saat mencoba menambah wishlist.

---

## Requirement 10: Certificate

**User Story:**
Sebagai siswa yang telah menyelesaikan kursus, saya ingin dapat mengunduh sertifikat, sehingga saya dapat membuktikan pencapaian saya.

### Acceptance Criteria

1. WHEN siswa menyelesaikan seluruh lecture dalam kursus THEN sistem SHALL men-generate sertifikat PDF dengan nama siswa, nama kursus, nama instruktur, dan tanggal penyelesaian.
2. WHEN siswa klik "Download Certificate" THEN sistem SHALL menyediakan file PDF untuk diunduh.
3. WHEN pihak ketiga mengakses URL verifikasi sertifikat THEN sistem SHALL menampilkan status keabsahan sertifikat.

---

## Non-Functional Requirements

### Performance
- Halaman utama SHALL load dalam < 2 detik pada koneksi 4G rata-rata.
- API response time SHALL < 300ms untuk 95% request.
- Video streaming SHALL support adaptive bitrate.

### Security
- Password SHALL disimpan dengan bcrypt (min 10 rounds).
- Semua endpoint mutation SHALL dilindungi CSRF token.
- Stripe webhook SHALL diverifikasi menggunakan signing secret.
- Video content SHALL dilindungi dari download langsung (signed URLs).

### Accessibility
- Semua halaman SHALL memenuhi WCAG 2.1 Level AA.
- Semua form SHALL memiliki label dan aria-attributes.

### SEO
- Halaman course detail SHALL memiliki metadata dinamis (Open Graph, Twitter Card).
- Sitemap SHALL di-generate otomatis.
- Structured data (Schema.org) SHALL diterapkan pada halaman course.

### Scalability
- Arsitektur SHALL mendukung horizontal scaling (stateless server).
- Database query SHALL menggunakan indexing yang tepat.
