# SKILLS.md — Master Indeks Skill Aktif (Harlen Fashion)

Dokumen ini merupakan daftar tunggal skill aktif yang telah diaudit dari 4 repositori GitHub (`obra/superpowers`, `better-auth/skills`, `JuliusBrussee/caveman`, dan `Lenzx999/skills-antigravity-ide-lenz`) agar **tidak tumpang tindih** dengan **RTK CLI** maupun antar-skill.

## 1. Aturan Penggunaan Ketat
1. **RTK CLI (`rtk`)** adalah satu-satunya kompresor output terminal/CLI (`rtk npx tsc --noEmit`, `rtk npm run build`, `rtk git status`). Proxy shell Caveman **tidak** diaktifkan.
2. **Caveman (`/caveman`)** digunakan **hanya untuk mode prose balasan singkat**. Kode, path file, perintah terminal, tabel spesifikasi, dan pesan error wajib tetap utuh 100%.
3. Seluruh pengembangan mengikuti **1 milestone per instruksi** dan **Self-Check Gate** di [TASK.md](file:///c:/Users/User/Documents/harlen-fashion/TASK.md).

## 2. Tabel Skill Terpilih (9 Skill Aktif)

| Nama Skill | Sumber Repo | Path `SKILL.md` Lokal / Global | Tugas Tunggal | Milestone Pemakaian |
|---|---|---|---|---|
| `writing-plans` | `obra/superpowers` | `C:\Users\User\.gemini\config\plugins\superpowers\skills\writing-plans\SKILL.md` | Menyusun rencana implementasi bertahap sebelum menulis kode | Milestone 1–4 |
| `systematic-debugging` | `obra/superpowers` | `C:\Users\User\.gemini\config\plugins\superpowers\skills\systematic-debugging\SKILL.md` | Mendiagnosis akar masalah bug/error sebelum mengubah kode | Milestone 1–4 |
| `verification-before-completion` | `obra/superpowers` | `C:\Users\User\.gemini\config\plugins\superpowers\skills\verification-before-completion\SKILL.md` | Mewajibkan bukti tes nyata (`tsc`, `build`, E2E) sebelum klaim selesai | Milestone 1–4 |
| `create-auth` | `better-auth/skills` | `.agent/skills/create-auth/SKILL.md` | Konfigurasi Better Auth server/client & adapter Prisma | Milestone 1, 3 |
| `best-practices` | `better-auth/skills` | `.agent/skills/best-practices/SKILL.md` | Keamanan session, cookie, RBAC `customer`/`admin`, dan proteksi API | Milestone 1, 3, 4 |
| `caveman` | `JuliusBrussee/caveman` | `C:\Users\User\.agents\skills\caveman\SKILL.md` | Gaya prose penjelasan ringkas (non-proxy) | Semua Tahap |
| `ui-ux-pro-max` | `Lenzx999/skills-antigravity-ide-lenz` | `C:\Users\User\.gemini\config\skills\ui-ux-pro-max\SKILL.md` | Desain UI/UX *Soft Coquette × Korean Feminine*, responsivitas 375px/1440px | Milestone 2, 3, 4 |
| `antislop-ui` | `Lenzx999/skills-antigravity-ide-lenz` | `C:\Users\User\.agents\skills\antislop-ui\SKILL.md` | Filter kualitas visual agar komponen bebas *AI slop* | Milestone 2, 3, 4 |
| `break-ui` | `Lenzx999/skills-antigravity-ide-lenz` | `C:\Users\User\.agents\skills\break-ui\SKILL.md` | Uji ketahanan UI terhadap *edge case* data (stok 0, nama panjang, mobile) | Milestone 2, 4 |

## 3. Skill yang Dilewati (Audit Ulang 4 Repo)
- `obra/superpowers`: `brainstorming` (dokumen sudah final), `subagent-driven-development`, `using-git-worktrees`, `dispatching-parallel-agents` (boros token untuk proyek UAS solo), `test-driven-development` / `receiving-code-review` / `requesting-code-review` (sudah tercakup di `verification-before-completion`).
- `better-auth/skills`: `twoFactor`, `organization` (di luar ruang lingkup simulasi UAS).
- `JuliusBrussee/caveman`: `caveman-compress`, `caveman-setup`, `verify-and-stop`, dan proxy shell/browse (tumpang tindih dengan `rtk` & `verification-before-completion`).
- `Lenzx999/skills-antigravity-ide-lenz`: `video-remotion/*` (15 skill), `swift-mobile/*`, `keamanan-dan-bot/*`, `kualitas-kode/ponytail*`, `animasi-interaksi/*` (tidak relevan atau berlebihan untuk MVP UAS).
