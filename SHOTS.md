# SHOTS.md — Staging screenshot deterministik

Semua scene memakai seed tetap `20261201` (bisa diubah dengan `&seed=N`).
Staging di `game/src/shots.js` tidak menempel gambar: ia membuat state
segar dari seed, lalu menjalankan fungsi simulasi yang sama dengan game
(`plantPlot`, `waterPlot`, `advanceDay`, `buildOnPlot`) sampai ke keadaan
yang difoto. Seed yang sama selalu memberi frame yang sama.

| Query | Isi frame |
|---|---|
| `?shot=start` | Pagi hari 1 Spring. Kebun rapi, 3 kecambah selada, bedengan lain kosong siap tanam, pemain di tengah kebun memegang watering can, HUD lengkap. |
| `?shot=day` | Siang hari. 12 bedengan penuh tanaman di tahap beda-beda: kecambah, muda, dewasa, dan siap panen. Inventaris panen terisi, koin bertambah, air bedengan terlihat. |
| `?shot=night` | Malam hari ke-4. Bulan + lentera menyala, semua tanaman dewasa siap panen dan berkilau, HUD lengkap tetap terbaca. |
| `?shot=build` | Mode bangun aktif di musim Summer hari 9. Greenhouse di 2 bedengan, sprinkler di 3 bedengan, bak kompos + pupuk terlihat, banner mode bangun di atas kebun, kalender musim menunjukkan Summer. |

Tanpa `?shot`, game berjalan normal dari state awal hari 1 Spring dan
bisa dimainkan penuh. Scene di atas hanya memajukan simulasi, bukan
mengubah aturan main.

Cara foto (oleh parent, bukan builder): jalankan server lokal, buka
tiap query di atas di browser desktop, tunggu `window.__shotReady`,
lalu ambil screenshot canvas 960x600.
