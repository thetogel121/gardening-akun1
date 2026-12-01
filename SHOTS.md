# SHOTS.md — Staging screenshot deterministik

Semua scene memakai seed tetap `20261201` (bisa diubah dengan `&seed=N`).
Staging di `game/src/shots.js` tidak menempel gambar: ia membuat state
segar dari seed, lalu menjalankan fungsi simulasi yang sama dengan game
(`plantPlot`, `waterPlot`, `advanceDay`, `buildOnPlot`) sampai ke keadaan
yang difoto. Seed yang sama selalu memberi frame yang sama.

| Query | Isi frame |
|---|---|
| `?shot=start` | Pagi hari 1 Spring. Starter garden: 8 bedengan berisi tanaman di tahap berbeda (kecambah, muda, dewasa, siap panen), 4 bedengan kosong siap tanam, 1 greenhouse sudah berdiri di bedengan pertama, keranjang panen terisi sebagian (Selada 2, Wortel 1), pemain di depan kebun memegang watering can besar, HUD lengkap. |
| `?shot=day` | Siang hari. 12 bedengan penuh tanaman di tahap beda-beda: kecambah, muda, dewasa, dan siap panen. Inventaris panen terisi, koin bertambah, air bedengan terlihat. |
| `?shot=night` | Malam hari ke-4. Bulan + lentera menyala, semua tanaman dewasa siap panen dan berkilau, HUD lengkap tetap terbaca. |
| `?shot=build` | Mode bangun aktif di musim Summer hari 9. Greenhouse di 2 bedengan, sprinkler di 3 bedengan, bak kompos + pupuk terlihat, banner mode bangun di atas kebun, kalender musim menunjukkan Summer. Indikator bedengan pindah ke strip jalan di bawah kebun saat mode bangun, jadi tidak pernah tertutup spanduk mode bangun. |

Tanpa `?shot`, game berjalan normal dari state awal hari 1 Spring dan
bisa dimainkan penuh. Scene di atas hanya memajukan simulasi, bukan
mengubah aturan main.

Cara foto (oleh parent, bukan builder): jalankan server lokal, buka
tiap query di atas di browser desktop, tunggu `window.__shotReady`,
lalu ambil screenshot canvas 960x600.

## Capture jujur `?capture=1`

Tambahkan `&capture=1` ke query staging, contoh
`/?shot=start&capture=1`. Hanya bila param itu ada, dan hanya bersama
`?shot=`, setelah frame staging selesai dirender dan
`window.__shotReady=true`, game menyalin piksel canvas-nya sendiri ke
canvas offscreen lebar 1280 (tinggi ikut rasio: 1280x800, dari canvas
960x600) lalu menampilkan link unduh PERSISTEN di DOM ber-id
`shot-download`, berteks "DOWNLOAD SCREENSHOT", dengan `href` berupa
data URL JPEG kualitas 0.88 yang sama dan atribut `download` berisi
nama file shot — tanpa edit, tanpa komposit, tanpa auto-klik. Link itu
tetap ada di DOM (fixed top-left, besar dan kontras, di atas canvas)
sampai diklik; JPEG-nya dibuat dari canvas sebelum link ditambah, jadi
link tidak masuk ke dalam gambar. Tanpa `?capture=1` tidak ada link
dan tidak ada unduhan; `?capture=1` tanpa `?shot=` juga tidak
menampilkan link apa pun (game normal berjalan biasa).

Nama file per shot:

| Query | File unduhan |
|---|---|
| `?shot=start&capture=1` | `sunpetal-start.jpg` |
| `?shot=day&capture=1` | `sunpetal-day.jpg` |
| `?shot=night&capture=1` | `sunpetal-night.jpg` |
| `?shot=build&capture=1` | `sunpetal-build.jpg` |

Pemain digambar di layer paling depan, setelah semua bedengan, label,
spanduk, dan HUD, jadi seluruh badan + watering can besar (badan kaleng
cyan kontras, gagang melengkung, corong + kepala corong) selalu terbaca
di semua shot. Di shot build, spanduk mode bangun (strip y 64) dan
indikator bedengan tidak saling menutup: indikator pindah ke strip
jalan y 404 saat mode bangun aktif.
