# Sunpetal Acres

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/thetogel121/gardening-akun1/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/thetogel121/gardening-akun1/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Kebun cerah di lereng bukit. Tanam, siram, panen, putar tanaman ikut
musim, dan bangun sprinkler + greenhouse. Semua art digambar prosedural
di canvas, semua suara dibuat WebAudio — offline penuh, tanpa file luar.

## Cara main

- Jalan keliling kebun, bedengan terdekat jadi yang terpilih (kotak kuning).
- Tanam benih terpilih, siram biar tumbuh cepat, panen saat tanaman
  berkilau dan bertuliskan PANEN.
- Air dan pupuk di tanah terbawa antar hari. Tanaman favorit musim tumbuh
  1.5x lebih cepat — rotasi itu untung.
- Sisa panen jadi kompos: 3 sisa = 1 pupuk (C), pupuk mempercepat tumbuh (V).
- Sprinkler menyiram otomatis tiap pagi, greenhouse melindungi dan
  mempercepat 1 bedengan.
- Tidur (N) atau tunggu matahari terbenam untuk ganti hari. Tiap musim
  8 hari: Spring → Summer → Autumn.

## Kontrol

| Tombol | Aksi |
|---|---|
| WASD / panah | Gerak |
| E | Tanam (atau pasang bangunan di mode bangun) |
| Space / F | Siram |
| Q | Panen |
| 1–5 | Pilih benih |
| P | Beli 3 benih terpilih |
| J | Jual semua panen |
| C | Buat pupuk kompos |
| V | Pakai pupuk di bedengan terpilih |
| N | Tidur, hari berikutnya |
| Tab / B | Mode bangun on/off |
| 6 / 7 | Pilih sprinkler / greenhouse di mode bangun |
| Enter / klik | Mulai / jeda |
| Klik bedengan | Tanam / siram / panen sesuai kondisinya |
| Klik kartu benih / tombol | Pilih benih / aksi tombol |

## Tanaman

Selada (cepat, murah) • Wortel • Tomat • Bunga Matahari • Labu
(lambat, mahal). Jadwal payoff beda-beda, cek kartu benih di bawah layar.

## Jalankan lokal

```
node serve.ts
```

Lalu buka alamat lokal yang dicetak serve.ts di browser desktop.
Scene screenshot deterministik ada di SHOTS.md.

## Struktur

- `game/src/config.js` — angka, tanaman, musim, palet
- `game/src/rng.js` — random ber-seed
- `game/src/simulation.js` — aturan tanam/siram/panen/hari/musim/bangun
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — suara WebAudio prosedural
- `game/src/render.js` — semua gambar canvas + HUD
- `game/src/shots.js` — staging screenshot deterministik
- `game/src/main.js` — boot + loop
- `main.ts` — hand-in ke output + dossier.json
- `serve.ts` — server lokal
