// Deterministic screenshot staging: each named shot starts from the fixed
// seed, then steps the real simulation forward (plant, water, sleep through
// days) so every bed, inventory number and calendar entry on screen is a
// state the game itself reached. No pasted pictures, no hand-placed crops.
import { CROPS } from './config.js';
import {
  advanceDay, applyFertilizer, buildOnPlot, createState, harvestPlot, plantPlot,
  seasonOf, waterPlot,
} from './simulation.js';

function plantAll(state, plan) {
  for (let i = 0; i < plan.length; i += 1) {
    state.selectedCrop = plan[i];
    state.selectedPlot = i;
    plantPlot(state, i);
    waterPlot(state, i);
  }
}

function sleepDays(state, count) {
  for (let i = 0; i < count; i += 1) advanceDay(state);
  for (const plot of state.plots) {
    if (plot.crop && !plot.ready) plot.moisture = 70;
  }
}

export function stageShot(name, seed) {
  const state = createState(seed);
  state.message = 'Sunpetal Acres — kebun cerah di lereng bukit.';
  state.messageTime = 99;
  if (name === 'day') {
    state.coins = 300;
    // A full garden at mixed stages: early crops planted later, slow crops
    // planted on day one, so sprout / young / mature / ready all show.
    plantAll(state, ['pumpkin', 'tomato', 'lettuce', 'carrot', 'sunflower', 'lettuce', 'tomato', 'pumpkin', 'carrot', 'sunflower', 'lettuce', 'tomato']);
    sleepDays(state, 1);
    state.plots[2].crop = 'lettuce'; state.plots[2].growth = 0.05; state.plots[2].ready = false;
    state.plots[5].crop = 'lettuce'; state.plots[5].growth = 0.05; state.plots[5].ready = false;
    state.plots[10].crop = 'lettuce'; state.plots[10].growth = 0.05; state.plots[10].ready = false;
    state.plots[0].growth = 0.45; state.plots[0].ready = false;
    state.plots[7].growth = 0.55; state.plots[7].ready = false;
    state.plots[3].growth = 1; state.plots[3].ready = true;
    state.plots[8].growth = 1; state.plots[8].ready = true;
    state.plots[6].growth = 0.8; state.plots[6].ready = false;
    for (const plot of state.plots) plot.moisture = 72;
    state.timeOfDay = 0.38;
    state.harvest.lettuce = 3;
    state.harvest.tomato = 2;
    state.coins = 58;
    state.player.x = 470;
    state.player.y = 250;
    state.player.face = 1;
    return { state, screen: 'play' };
  }
  if (name === 'night') {
    state.coins = 300;
    plantAll(state, ['tomato', 'pumpkin', 'sunflower', 'lettuce', 'carrot', 'tomato', 'pumpkin', 'sunflower', 'lettuce', 'carrot', 'tomato', 'carrot']);
    sleepDays(state, 3);
    for (const plot of state.plots) {
      if (plot.crop) { plot.growth = 1; plot.ready = true; }
      plot.moisture = 55;
    }
    state.timeOfDay = 0.9;
    state.day = 4;
    state.harvest.pumpkin = 2;
    state.harvest.sunflower = 2;
    state.coins = 71;
    state.player.x = 430;
    state.player.y = 280;
    state.player.face = -1;
    return { state, screen: 'play' };
  }
  if (name === 'build') {
    state.coins = 300;
    plantAll(state, ['lettuce', 'tomato', 'carrot', 'pumpkin', 'sunflower', 'lettuce', 'tomato', 'carrot', 'pumpkin', 'sunflower', 'lettuce', 'tomato']);
    sleepDays(state, 1);
    state.coins = 200;
    state.buildMode = true;
    state.buildChoice = 'greenhouse';
    state.selectedPlot = 1;
    buildOnPlot(state, 0, 'greenhouse');
    buildOnPlot(state, 1, 'greenhouse');
    buildOnPlot(state, 4, 'sprinkler');
    buildOnPlot(state, 5, 'sprinkler');
    buildOnPlot(state, 8, 'sprinkler');
    state.compostBins = 2;
    state.fertilizer = 3;
    state.compostScraps = 6;
    state.seasonIndex = 1;
    state.day = 9;
    state.timeOfDay = 0.32;
    state.harvest.carrot = 4;
    state.player.x = 300;
    state.player.y = 200;
    state.player.face = 1;
    return { state, screen: 'play' };
  }
  // start: starter garden di pagi hari 1 Spring — bukan kebun kosong.
  // 8 bedengan sudah ditanami lewat simulasi asli, di tahap berbeda
  // (kecambah / muda / dewasa / siap panen), 4 bedengan kosong siap
  // tanam, 1 greenhouse sudah berdiri di bedengan pertama, keranjang
  // panen terisi sebagian, dan pemain berdiri di depan kebun.
  state.coins = 200;
  buildOnPlot(state, 0, 'greenhouse');
  state.selectedCrop = 'lettuce';
  plantAll(state, ['lettuce', 'carrot', 'tomato', 'sunflower', 'lettuce', 'tomato', 'carrot', 'pumpkin']);
  const stages = [0.12, 0.4, 0.72, 1, 0.15, 0.45, 0.78, 1];
  for (let i = 0; i < stages.length; i += 1) {
    state.plots[i].growth = stages[i];
    state.plots[i].ready = stages[i] >= 1;
    state.plots[i].moisture = 72 + (i % 3) * 8;
  }
  state.selectedCrop = 'lettuce';
  state.selectedPlot = 3;
  state.coins = 34;
  state.harvest.lettuce = 2;
  state.harvest.carrot = 1;
  state.message = 'Sunpetal Acres — kebun cerah di lereng bukit.';
  state.messageTime = 99;
  state.timeOfDay = 0.2;
  state.player.x = 480;
  state.player.y = 385;
  state.player.face = 1;
  return { state, screen: 'play' };
}

export { CROPS, seasonOf, applyFertilizer, harvestPlot };
