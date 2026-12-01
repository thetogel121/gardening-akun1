// Boot and the one loop for Sunpetal Acres. Input is read every frame, the
// simulation advances in fixed steps, and the renderer paints the state.
// ?seed=N fixes the garden's random details. ?shot=start|day|night|build
// stages that scene from the fixed seed instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot. No saved progress:
// every visit starts fresh in memory, as the game is meant to be played.
// ?capture=1 (only together with ?shot=) additionally shows a persistent
// "DOWNLOAD SCREENSHOT" link in the DOM after the frame is ready; the
// link points at a JPEG copied from the staged canvas itself. Without
// ?capture=1, no link appears and the game runs normally.
import { SEED_DEFAULT, STEP } from './config.js';
import { createState, advanceDay, applyFertilizer, buildOnPlot, buySeeds, makeCompost, plantPlot, sellHarvest, tickDaylight, waterPlot, harvestPlot } from './simulation.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { playSound, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const capture = params.get('capture') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED_DEFAULT;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function runShot(name) {
  const staged = stageShot(name, seed);
  const state = staged.state;
  let painted = 0;
  function paint() {
    renderer.draw(state, staged.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotReady = true;
      if (capture) downloadStagedCanvas(name);
    }
  }
  requestAnimationFrame(paint);
}

// Honest capture: only when ?capture=1 was passed with ?shot=. Copies the
// game's own canvas pixels (no edit, no composite) onto a 1280-wide
// offscreen canvas at the same aspect ratio, turns it into a JPEG data
// URL, and leaves a persistent, visible download link in the DOM. The
// JPEG is made from the canvas before the link is added, and the link
// lives outside the canvas, so it never appears inside the picture.
// No auto-click: the browser (or a person) clicks the persistent link.
// Never runs in normal play, and adds no link to the game screen.
function downloadStagedCanvas(name) {
  const safe = ['start', 'day', 'night', 'build'].includes(name) ? name : 'start';
  const off = document.createElement('canvas');
  off.width = 1280;
  off.height = Math.round((1280 * canvas.height) / canvas.width);
  const offCtx = off.getContext('2d');
  offCtx.drawImage(canvas, 0, 0, off.width, off.height);
  const dataUrl = off.toDataURL('image/jpeg', 0.88);
  const old = document.getElementById('shot-download');
  if (old) old.remove();
  const link = document.createElement('a');
  link.id = 'shot-download';
  link.href = dataUrl;
  link.download = `sunpetal-${safe}.jpg`;
  link.textContent = 'DOWNLOAD SCREENSHOT';
  link.style.position = 'fixed';
  link.style.top = '12px';
  link.style.left = '12px';
  link.style.zIndex = '9999';
  link.style.display = 'block';
  link.style.padding = '16px 24px';
  link.style.fontFamily = 'sans-serif';
  link.style.fontSize = '22px';
  link.style.fontWeight = 'bold';
  link.style.lineHeight = '1.2';
  link.style.color = '#ffd700';
  link.style.backgroundColor = '#1a1a1a';
  link.style.border = '3px solid #ffd700';
  link.style.borderRadius = '8px';
  link.style.textDecoration = 'none';
  link.style.cursor = 'pointer';
  document.body.appendChild(link);
}

function runGame() {
  const state = createState(seed);
  const input = createInput(canvas, makeActions(state));
  let screen = 'title';
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (screen === 'play') {
      accumulator += dt;
      while (accumulator >= STEP) {
        stepWorld(STEP);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screen);
    if (state.sound) {
      playSound(state.sound);
      state.sound = null;
    }
  }

  function stepWorld(dt) {
    const dir = input.direction();
    const speed = 170;
    const player = state.player;
    if (dir.dx !== 0 || dir.dy !== 0) {
      const len = Math.hypot(dir.dx, dir.dy) || 1;
      player.x = Math.min(920, Math.max(40, player.x + (dir.dx / len) * speed * dt));
      player.y = Math.min(430, Math.max(86, player.y + (dir.dy / len) * speed * dt));
      player.walking += dt;
      if (dir.dx !== 0) player.face = dir.dx > 0 ? 1 : -1;
    } else {
      player.walking = 0;
    }
    // The nearest bed to the player is the selected one.
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < state.plots.length; i += 1) {
      const plot = state.plots[i];
      const cx = 36 + plot.col * 212 + 99;
      const cy = 78 + plot.row * 108 + 48;
      const dist = Math.hypot(player.x - cx, player.y - cy);
      if (dist < bestDist) { bestDist = dist; best = i; }
    }
    if (input.hoverPlot >= 0) state.selectedPlot = input.hoverPlot;
    else if (best >= 0) state.selectedPlot = best;
    tickDaylight(state, dt);
  }

  function makeActions(targetState) {
    return {
      selectCrop(id) { targetState.selectedCrop = id; targetState.message = `${id} dipilih.`; targetState.messageTime = 2; },
      plant() {
        unlockAudio();
        if (screen !== 'play') { screen = 'play'; announce('Bermain.'); return; }
        if (targetState.buildMode) buildOnPlot(targetState, targetState.selectedPlot, targetState.buildChoice);
        else plantPlot(targetState, targetState.selectedPlot);
      },
      water() { if (screen === 'play') { unlockAudio(); waterPlot(targetState, targetState.selectedPlot); } },
      harvest() { if (screen === 'play') { unlockAudio(); harvestPlot(targetState, targetState.selectedPlot); } },
      buy() { if (screen === 'play') buySeeds(targetState); },
      sell() { if (screen === 'play') sellHarvest(targetState); },
      compost() { if (screen === 'play') makeCompost(targetState); },
      fertilise() { if (screen === 'play') applyFertilizer(targetState, targetState.selectedPlot); },
      sleep() { if (screen === 'play') advanceDay(targetState); },
      toggleBuild() {
        if (screen !== 'play') return;
        targetState.buildMode = !targetState.buildMode;
        targetState.message = targetState.buildMode ? 'Mode bangun: 6 sprinkler, 7 greenhouse, E pasang.' : 'Mode bangun mati.';
        targetState.messageTime = 3;
      },
      buildChoice(kind) { targetState.buildChoice = kind; targetState.buildMode = true; },
      clickPlot(index) {
        unlockAudio();
        if (screen !== 'play') { screen = 'play'; return; }
        targetState.selectedPlot = index;
        const plot = targetState.plots[index];
        if (targetState.buildMode) { buildOnPlot(targetState, index, targetState.buildChoice); return; }
        if (plot.crop && plot.ready) harvestPlot(targetState, index);
        else if (plot.crop && plot.moisture < 60) waterPlot(targetState, index);
        else if (!plot.crop) plantPlot(targetState, index);
        else waterPlot(targetState, index);
      },
      confirm() {
        unlockAudio();
        if (screen === 'title') { screen = 'play'; announce('Bermain. Tanam benih pertamamu!'); }
        else if (screen === 'paused') screen = 'play';
        else screen = 'paused';
      },
    };
  }

  // One listener set only: the actions object created at the top of
  // runGame is the one input.js calls.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play') {
      screen = 'paused';
      announce('Jeda.');
    }
  });

  announce('Sunpetal Acres. Tekan Enter atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
