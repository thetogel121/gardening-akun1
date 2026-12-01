// The real rules of Sunpetal Acres: planting, watering, growth, days and
// seasons, compost, sprinklers and greenhouses. The renderer only reads
// this state; the staging shots step these same functions forward.
import {
  BED_GAP_X, BED_GAP_Y, BED_H, BED_W, COMPOST_NEED, CROPS, CROP_BY_ID, DAYS_PER_SEASON,
  GARDEN_X, GARDEN_Y, GREENHOUSE_COST, GRID_COLS, GRID_ROWS, SEASONS, SPRINKLER_COST,
  START_COINS, START_SEEDS,
} from './config.js';
import { createSeededRandom, rangeRandom } from './rng.js';

export function bedRect(col, row) {
  return {
    x: GARDEN_X + col * (BED_W + BED_GAP_X),
    y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function createState(seed) {
  const random = createSeededRandom(seed);
  const plots = [];
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      plots.push({
        col, row, crop: null, growth: 0, moisture: 55, fertility: 0,
        greenhouse: false, sprinkler: false, ready: false, sparkle: 0,
      });
    }
  }
  return {
    seed,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    day: 1,
    seasonIndex: 0,
    timeOfDay: 0.18,
    plots,
    selectedPlot: 5,
    selectedCrop: 'lettuce',
    buildMode: false,
    buildChoice: 'sprinkler',
    compostScraps: 2,
    fertilizer: 1,
    compostBins: 1,
    message: 'Selamat datang di Sunpetal Acres! Tanam, siram, panen.',
    messageTime: 0,
    particles: [],
    dayFlash: 0,
    totalHarvested: 0,
    clouds: Array.from({ length: 4 }, (_, i) => ({ x: random() * 900, y: 8 + i * 9, speed: 3 + random() * 4, size: 26 + random() * 22 })),
    butterflies: Array.from({ length: 3 }, () => ({ x: rangeRandom(random, 120, 840), y: rangeRandom(random, 110, 340), phase: random() * 6.28 })),
    player: { x: 480, y: 300, face: 1, walking: 0, watering: 0 },
    sound: null,
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex % SEASONS.length];
}

export function seasonDay(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

export function growthStage(plot) {
  if (!plot.crop) return 0;
  if (plot.ready) return 4;
  if (plot.growth >= 0.66) return 3;
  if (plot.growth >= 0.33) return 2;
  return 1;
}

export function growthRate(state, plot) {
  const crop = CROP_BY_ID[plot.crop];
  if (!crop) return 0;
  let rate = 1 / crop.days;
  if (plot.moisture > 35) rate *= 1.0;
  else if (plot.moisture > 10) rate *= 0.55;
  else rate *= 0.2;
  if (seasonOf(state).fav === plot.crop) rate *= 1.5;
  if (plot.fertility > 0) rate *= 1.35;
  if (plot.greenhouse) rate *= 1.15;
  return rate;
}

function say(state, text, sound) {
  state.message = text;
  state.messageTime = 4;
  state.sound = sound || null;
}

function burst(state, x, y, colour, count) {
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 40,
      vy: -30 - Math.random() * 50, life: 0.6 + Math.random() * 0.4, colour,
    });
  }
}

export function plantPlot(state, index) {
  const plot = state.plots[index];
  const crop = CROP_BY_ID[state.selectedCrop];
  if (plot.crop) { say(state, 'Bedengan ini sudah ditanami.', 'deny'); return false; }
  if (state.seeds[crop.id] <= 0) { say(state, `Benih ${crop.name} habis. Tekan B untuk beli.`, 'deny'); return false; }
  if (state.coins < crop.seedCost) { say(state, 'Koin kurang untuk menanam.', 'deny'); return false; }
  state.seeds[crop.id] -= 1;
  state.coins -= crop.seedCost;
  plot.crop = crop.id;
  plot.growth = 0.02;
  plot.ready = false;
  plot.moisture = Math.max(plot.moisture, 45);
  const rect = bedRect(plot.col, plot.row);
  burst(state, rect.x + rect.w / 2, rect.y + rect.h / 2, '#7ed957', 8);
  say(state, `${crop.name} ditanam. Siram agar cepat tumbuh!`, 'plant');
  return true;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  plot.moisture = 100;
  state.player.watering = 0.5;
  const rect = bedRect(plot.col, plot.row);
  burst(state, rect.x + rect.w / 2, rect.y + 18, '#38bdf8', 12);
  say(state, plot.crop ? 'Disiram! Tanaman senang.' : 'Tanah dibasahi, siap ditanam.', 'water');
  return true;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop || !plot.ready) { say(state, 'Belum ada yang siap panen di sini.', 'deny'); return false; }
  const crop = CROP_BY_ID[plot.crop];
  state.harvest[crop.id] += 1;
  state.totalHarvested += 1;
  state.compostScraps += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.ready = false;
  plot.moisture = 40;
  const rect = bedRect(plot.col, plot.row);
  burst(state, rect.x + rect.w / 2, rect.y + rect.h / 2, '#ffd60a', 14);
  say(state, `${crop.name} dipanen! Sisa panen jadi kompos (+1). Tekan S untuk jual.`, 'harvest');
  return true;
}

export function buySeeds(state) {
  const crop = CROP_BY_ID[state.selectedCrop];
  if (state.coins < crop.buyCost * 3) { say(state, 'Koin kurang untuk beli benih.', 'deny'); return false; }
  state.coins -= crop.buyCost * 3;
  state.seeds[crop.id] += 3;
  say(state, `Beli 3 benih ${crop.name}.`, 'buy');
  return true;
}

export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const crop of CROPS) {
    earned += state.harvest[crop.id] * crop.sell;
    count += state.harvest[crop.id];
    state.harvest[crop.id] = 0;
  }
  if (count === 0) { say(state, 'Keranjang panen masih kosong.', 'deny'); return false; }
  state.coins += earned;
  say(state, `Terjual ${count} panen, +${earned} koin!`, 'sell');
  return true;
}

export function makeCompost(state) {
  if (state.compostScraps < COMPOST_NEED) { say(state, `Butuh ${COMPOST_NEED} sisa panen untuk 1 pupuk kompos.`, 'deny'); return false; }
  state.compostScraps -= COMPOST_NEED;
  state.fertilizer += 1;
  say(state, 'Kompos jadi! 1 pupuk siap dipakai (V).', 'compost');
  return true;
}

export function applyFertilizer(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) { say(state, 'Pupuk hanya untuk bedengan yang ditanami.', 'deny'); return false; }
  if (state.fertilizer <= 0) { say(state, 'Pupuk habis. Buat dari kompos (C).', 'deny'); return false; }
  state.fertilizer -= 1;
  plot.fertility = 2;
  plot.growth = Math.min(0.98, plot.growth + 0.25);
  say(state, 'Pupuk kompos dipakai: tumbuh lebih cepat!', 'compost');
  return true;
}

export function buildOnPlot(state, index, kind) {
  const plot = state.plots[index];
  const cost = kind === 'greenhouse' ? GREENHOUSE_COST : SPRINKLER_COST;
  if (kind === 'greenhouse' && plot.greenhouse) { say(state, 'Bedengan ini sudah punya greenhouse.', 'deny'); return false; }
  if (kind === 'sprinkler' && plot.sprinkler) { say(state, 'Sprinkler sudah terpasang di sini.', 'deny'); return false; }
  if (state.coins < cost) { say(state, 'Koin kurang untuk membangun.', 'deny'); return false; }
  state.coins -= cost;
  if (kind === 'greenhouse') plot.greenhouse = true;
  else plot.sprinkler = true;
  say(state, kind === 'greenhouse' ? 'Greenhouse dibangun: lindungi tanaman!' : 'Sprinkler terpasang: siram otomatis tiap pagi!', 'build');
  return true;
}

export function advanceDay(state) {
  for (const plot of state.plots) {
    if (plot.sprinkler) plot.moisture = 100;
    if (plot.crop && !plot.ready) {
      plot.growth += growthRate(state, plot);
      if (plot.growth >= 1) { plot.growth = 1; plot.ready = true; }
    }
    if (plot.fertility > 0) plot.fertility -= 1;
    plot.moisture = Math.max(0, plot.moisture - (plot.greenhouse ? 18 : 32));
  }
  state.day += 1;
  if ((state.day - 1) % DAYS_PER_SEASON === 0 && state.day > 1) {
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    say(state, `Musim baru: ${seasonOf(state).name}! Favorit: ${CROP_BY_ID[seasonOf(state).fav].name}.`, 'season');
  } else {
    say(state, `Hari ${state.day} dimulai. Tanaman tumbuh semalam.`, 'season');
  }
  state.timeOfDay = 0.18;
  state.dayFlash = 0.6;
}

export function tickDaylight(state, dt) {
  state.timeOfDay += dt / 80;
  if (state.timeOfDay >= 1) advanceDay(state);
  if (state.messageTime > 0) state.messageTime -= dt;
  if (state.dayFlash > 0) state.dayFlash -= dt;
  for (const plot of state.plots) {
    if (plot.ready) plot.sparkle += dt;
    // Slow visible growth while the sun is up and the bed is wet.
    if (plot.crop && !plot.ready && plot.moisture > 30) {
      plot.growth = Math.min(0.99, plot.growth + growthRate(state, plot) * dt / 240);
    }
    plot.moisture = Math.max(0, plot.moisture - dt * 0.35);
  }
  for (const cloud of state.clouds) {
    cloud.x += cloud.speed * dt;
    if (cloud.x > 980) cloud.x = -90;
  }
  for (const fly of state.butterflies) {
    fly.phase += dt * 2;
    fly.x += Math.sin(fly.phase) * 12 * dt;
    fly.y += Math.cos(fly.phase * 0.7) * 8 * dt;
  }
  state.particles = state.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 90 * dt;
    return p.life > 0;
  });
  if (state.player.watering > 0) state.player.watering -= dt;
}
