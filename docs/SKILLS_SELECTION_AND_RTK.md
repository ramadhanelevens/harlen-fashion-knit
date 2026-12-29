# Seleksi Skill & Panduan RTK CLI — Harlen Fashion

## 1. Status RTK CLI
- **Status Lokal**: Terpasang dan aktif (`rtk 1.3.0`).
- **Hasil `rtk gain`**: Aktif pada global scope (tercatat 116 perintah dieksekusi dengan penghematan token aktif).
- **Perintah Instalasi (Referensi Windows jika dibutuhkan di mesin lain)**:
  ```powershell
  winget install rtk-ai.rtk
  rtk init -g
  rtk --version
  rtk gain
  ```

## 2. Matriks Seleksi Skill (Ketat & Anti-Tumpang-Tindih)
Seleksi dilakukan dari 4 repositori GitHub dengan prinsip **tidak ada duplikasi fungsi** antara planning, debugging, verifikasi, autentikasi, kompresi token, dan UI/UX:

| Nama Skill | Repo | Fungsi (1 Kalimat) | Keputusan | Alasan |
|---|---|---|---|---|
| `writing-plans` | `obra/superpowers` | Menyusun rencana implementasi bertahap sebelum menulis kode. | **PILIH** | Menjaga eksekusi tetap terstruktur per milestone (Milestone 1–4). |
| `systematic-debugging` | `obra/superpowers` | Mendiagnosis bug/error dari akar masalah sebelum mengubah kode. | **PILIH** | Mencegah *trial-and-error* saat menangani error Prisma, Better Auth, atau Next.js. |
| `verification-before-completion` | `obra/superpowers` | Mewajibkan bukti verifikasi (`tsc`, `build`, QA) sebelum mengklaim selesai. | **PILIH** | Selaras dengan *Self-Check Gate* di `TASK.md`. |
| `brainstorming` | `obra/superpowers` | Eksplorasi ide dan desain awal sebelum spesifikasi dibuat. | **LEWATI** | Seluruh spesifikasi BRD, PRD, ERD, dan API sudah final di `docs/`. |
| `subagent-driven-development` / `using-git-worktrees` | `obra/superpowers` | Orkestrasi multi-subagent dan cabang git worktree paralel. | **LEWATI** | Berlebihan dan boros token untuk proyek UAS solo. |
| `create-auth` | `better-auth/better-auth` | Menyiapkan konfigurasi Better Auth dan skema database autentikasi. | **PILIH** | Dibutuhkan khusus untuk email/password, session, dan RBAC `customer`/`admin` via Prisma. |
| `best-practices` | `better-auth/better-auth` | Praktik terbaik keamanan sesi, cookie, dan proteksi route Better Auth. | **PILIH** | Menjamin proteksi `/admin/*` dan `/api/admin/*` sesuai standar resmi. |
| Plugin Auth Lanjutan (`2FA`, `passkeys`, `SSO`, `organizations`, `billing`) | `better-auth/better-auth` | Fitur autentikasi enterprise dan multi-tenant. | **LEWATI** | Di luar ruang lingkup simulasi e-commerce UAS. |
| `/caveman` (prose mode) | `JuliusBrussee/caveman` | Memadatkan prose penjelasan agar hemat token tanpa menghilangkan fakta. | **PILIH** | Dipakai hanya untuk prose singkat; kode, path, perintah, dan pesan error tetap utuh 100%. |
| Proxy / kompresi output shell & browse | `JuliusBrussee/caveman` | Meringkas output terminal dan hasil browsing. | **LEWATI** | Sudah ditangani secara native oleh **RTK CLI** (`rtk`). |
| `ui-ux-pro-max` | `Lenzx999/skills-antigravity-ide-lenz` (`skills/ui-ux-desain/ui-ux-pro-max`) | Panduan desain UI/UX web (palet, tipografi, layout responsif, komponen Tailwind, grafik). | **PILIH** | Mengisi celah desain **Soft Coquette × Korean Feminine Knitwear** dan responsivitas `375px`/`1440px`. |
| `antislop-ui` | `Lenzx999/skills-antigravity-ide-lenz` (`skills/anti-slop/antislop-ui`) | Filter kualitas visual UI agar komponen rapi, konsisten, dan bebas *AI slop*. | **PILIH** | Menjaga estetika editorial storefront & admin tetap bersih dan profesional. |
| `break-ui` | `Lenzx999/skills-antigravity-ide-lenz` (`skills/ui-ux-desain/break-ui`) | Menguji ketahanan komponen UI terhadap *edge case* data ekstrem. | **PILIH** | Membantu validasi visual kartu produk, nama panjang, stok 0, dan tabel admin. |
| Skill lainnya di `Lenzx999` (`video-remotion/*`, `swift-mobile/*`, `ponytail/*`, `keamanan-dan-bot/*`, `animasi-interaksi/*` berlebih) | `Lenzx999/skills-antigravity-ide-lenz` | Produksi video Remotion, Swift iOS, audit bot WA, refactor umum, dan animasi berlebih. | **LEWATI** | Tidak relevan dengan e-commerce Next.js/Prisma atau tumpang tindih dengan `superpowers` & `rtk`. |
