// Sunpetal Acres: every tunable number, crop, season and colour in one place.
// Nothing here loads anything; it is plain data the simulation and renderer share.
export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 600;
export const STEP = 1 / 60;
export const DAY_LENGTH = 80;
export const DAYS_PER_SEASON = 8;
export const SEED_DEFAULT = 20261201;

export const SEASONS = [
  { name: 'Spring', short: 'SPR', skyTop: '#ffd98a', skyBottom: '#fff3c4', hill: '#8fce62', fav: 'lettuce' },
  { name: 'Summer', short: 'SUM', skyTop: '#ffb347', skyBottom: '#ffe9a8', hill: '#6fbf4a', fav: 'tomato' },
  { name: 'Autumn', short: 'AUT', skyTop: '#f2a65a', skyBottom: '#ffe0b0', hill: '#a8b04a', fav: 'pumpkin' },
];

// Payoff ladder: fast and cheap at the top, slow and dear at the bottom.
// cost = coins to plant one seed, days = days of good care to ripen, sell = coins per harvest.
export const CROPS = [
  { id: 'lettuce', name: 'Selada', seedCost: 4, buyCost: 3, days: 1, sell: 9, leaf: '#4caf3c', fruit: '#7ed957', fav: 'Spring' },
  { id: 'carrot', name: 'Wortel', seedCost: 6, buyCost: 5, days: 2, sell: 16, leaf: '#2f9e44', fruit: '#ff7f2a', fav: 'Autumn' },
  { id: 'tomato', name: 'Tomat', seedCost: 8, buyCost: 6, days: 2, sell: 22, leaf: '#2e8b3a', fruit: '#e63946', fav: 'Summer' },
  { id: 'sunflower', name: 'Bunga Matahari', seedCost: 10, buyCost: 8, days: 3, sell: 32, leaf: '#3a9e4f', fruit: '#ffd60a', fav: 'Summer' },
  { id: 'pumpkin', name: 'Labu', seedCost: 14, buyCost: 11, days: 4, sell: 48, leaf: '#2f7d32', fruit: '#f4841c', fav: 'Autumn' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const BED_W = 198;
export const BED_H = 96;
export const BED_GAP_X = 14;
export const BED_GAP_Y = 12;
export const GARDEN_X = 36;
export const GARDEN_Y = 78;

export const START_COINS = 42;
export const START_SEEDS = { lettuce: 6, carrot: 4, tomato: 4, sunflower: 3, pumpkin: 2 };
export const SPRINKLER_COST = 25;
export const GREENHOUSE_COST = 40;
export const COMPOST_NEED = 3;

export const PALETTE = {
  soil: '#8a5a33',
  soilDark: '#6f4525',
  soilLight: '#a4713f',
  path: '#e8c98a',
  fence: '#a16207',
  wood: '#92400e',
  hud: '#fff8e1',
  hudEdge: '#b45309',
  ink: '#3f2d12',
  water: '#38bdf8',
  night: '#1e2a52',
};
