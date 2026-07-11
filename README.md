# BookVault

**Sistem Manajemen Perpustakaan Modern** — React 19 + Express + MySQL + Three.js

---

## ✨ Fitur

| Fitur | Keterangan |
|-------|-----------|
| **Dashboard** | Statistik real-time (total buku, anggota, peminjaman aktif, keterlambatan) + grafik 30 hari + embedded calendar |
| **Manajemen Buku** | CRUD, search, filter kategori, 3D Bookshelf (Three.js / React Three Fiber) |
| **Manajemen Anggota** | CRUD, search real-time |
| **Manajemen Peminjaman** | Pinjam, kembali, riwayat, validasi stok otomatis |
| **Laporan** | 4 jenis laporan: buku terpopuler, anggota aktif, kategori, hilang/rusak |
| **Autentikasi** | JWT (register/login), role admin & user |
| **Tampilan 3D** | Rak buku interaktif dengan orbit controls + partikel background |
| **Tema** | Dark/Light mode toggle, persist ke localStorage |
| **Desain** | Brutalist + Polymorphic UI, animasi morph/float/slide |

---

## 🧱 Tech Stack

```
Frontend       React 19 · Vite 6 · Tailwind CSS 3 · React Router 7
               Recharts · Three.js · React Three Fiber · React Three Drei
               Axios · React Hot Toast · React Icons

Backend        Node.js · Express 4 · JWT (jsonwebtoken) · bcrypt · mysql2

Database       MySQL (InnoDB, utf8mb4)
```

---

## 🚀 Quick Start

### Prasyarat

- **Node.js** >= 18
- **MySQL** >= 5.7
- **npm** >= 9

### 1. Clone & Install

```bash
git clone <repo-url>
cd bookvault

# Install semua dependencies
npm install                 # root (concurrently)
cd server && npm install    # backend
cd ../client && npm install # frontend
cd ..
```

### 2. Setup Database

```bash
# Login ke MySQL
mysql -u root -p

# Import schema
source database/schema.sql

exit
```

### 3. Konfigurasi Environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
DB_PASSWORD=password_mysql_anda
JWT_SECRET=ubah-dengan-secret-acak
```

### 4. Seed Data (opsional)

```bash
npm run seed
```

Default admin: `admin@library.com` / `admin123`

### 5. Jalankan

```bash
npm run dev
```

- **Client**: http://localhost:5173
- **Server**: http://localhost:5000

---

## 📁 Struktur Project

```
bookvault/
├── client/                        # React SPA (Vite + Tailwind)
│   └── src/
│       ├── components/
│       │   ├── Layout/            # MainLayout, Sidebar, Topbar
│       │   ├── Three/             # Bookshelf3D, GeometricBackground
│       │   └── UI/                # ThemeToggle
│       ├── contexts/              # AuthContext, ThemeContext
│       ├── pages/                 # 8 halaman (Dashboard, Books, dll)
│       └── services/              # API client (Axios instance)
├── server/                        # Express API
│   └── src/
│       ├── config/                # Koneksi MySQL (pool)
│       ├── controllers/           # Business logic (6 controller)
│       ├── middleware/            # JWT authentication
│       ├── routes/                # 6 route groups
│       ├── app.js                 # Entry point
│       └── seed.js                # Seeder database
├── database/
│   └── schema.sql                 # Skema database lengkap
├── assets/                        # Ikon & gambar (static)
├── legacy/                        # File PHP versi lama (arsip)
├── .gitignore
├── package.json                   # Root scripts (dev, build, seed)
└── README.md
```

---

## 📡 API Endpoints

Semua endpoint (kecuali auth login/register) membutuhkan header:

```
Authorization: Bearer <token>
```

### Auth

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/auth/register` | Registrasi user baru |
| POST | `/api/auth/login` | Login, mengembalikan token JWT |
| GET | `/api/auth/me` | Profile user saat ini |

### Books

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/books` | Daftar buku (`?search=`, `?category=`) |
| GET | `/api/books/:id` | Detail buku |
| POST | `/api/books` | Tambah buku |
| PUT | `/api/books/:id` | Update buku |
| DELETE | `/api/books/:id` | Hapus buku |

### Members

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/members` | Daftar anggota (`?search=`) |
| GET | `/api/members/:id` | Detail anggota |
| POST | `/api/members` | Tambah anggota |
| PUT | `/api/members/:id` | Update anggota |
| DELETE | `/api/members/:id` | Hapus anggota |

### Loans

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/loans` | Peminjaman (`?status=`) |
| GET | `/api/loans/history` | Riwayat peminjaman |
| POST | `/api/loans` | Tambah peminjaman |
| PUT | `/api/loans/:id/return` | Proses pengembalian |
| DELETE | `/api/loans/:id` | Hapus peminjaman |

### Dashboard

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/dashboard/stats` | Statistik + persentase perubahan |
| GET | `/api/dashboard/chart` | Data grafik 60 hari |

### Reports

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/reports/most-borrowed` | 10 buku terpopuler |
| GET | `/api/reports/active-members` | 10 anggota paling aktif |
| GET | `/api/reports/books-by-category` | Jumlah buku per kategori |
| GET | `/api/reports/lost-damaged` | Buku hilang/rusak |

---

## 🎨 Desain

**Konsep**: Brutalist Web Design + Polymorphic UI + 3D Elements

- Warna dominan: gelap (`#0a0a0a`) dengan aksen emas (`#f59e0b`)
- Tipografi: Space Grotesk (heading) + JetBrains Mono (body)
- Komponen: border tebal (2-4px), shadow hard, efek morph (border-radius berubah)
- 3D: Book rotating (onboarding), geometric background (dashboard), rak buku interaktif (books)
- Transisi smooth pada semua interaksi

---

## 📄 Lisensi

MIT
