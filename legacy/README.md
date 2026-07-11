# Legacy — PHP Version

Folder ini berisi file-file **PHP legacy** dari versi awal aplikasi sebelum dimigrasi ke React + Express.

**Tidak digunakan lagi.** Seluruh fungsionalitas sudah digantikan oleh versi modern di `client/` dan `server/`.

Daftar file:
- `auth/` — Login, register, logout (PHP)
- `css/` — Stylesheet legacy
- `js/` — JavaScript legacy
- `includes/` — Koneksi database (PHP `mysqli`)
- `index.html` — Dashboard mockup (static HTML)
- `onboarding.php`, `books.php`, `members.php`, `loans.php`, `report.php`, `settings.php` — Halaman PHP (sebagian masih stub)

> ⚠️ File-file ini tidak lagi digunakan dan mungkin mengandung **SQL injection** (raw query interpolation). Jangan gunakan di production.
