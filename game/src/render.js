// Every pixel of Sunpetal Acres, drawn procedurally on one canvas:
// warm hillside sky, tilled beds, recognisable plants at each stage, the
// farmer with a watering can, and a tidy HUD that leaves the beds the hero.
// The HUD is drawn on the canvas so a screenshot always shows inventory,
// the season calendar and the water/growth indicators.
import {
  BED_GAP_X, BED_GAP_Y, BED_H, BED_W, CROPS, CROP_BY_ID, DAYS_PER_SEASON, GARDEN_X, GARDEN_Y,
  GRID_COLS, PALETTE, SEASONS, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { bedRect, growthStage, seasonDay, seasonOf } from './simulation.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour;
  ctx.font = `${weight || 'bold'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function isNight(state) {
  return state.timeOfDay > 0.78 || state.timeOfDay < 0.08;
}

function drawSky(ctx, state) {
  const season = seasonOf(state);
  const night = isNight(state);
  const grad = ctx.createLinearGradient(0, 0, 0, 440);
  if (night) {
    grad.addColorStop(0, '#16204a');
    grad.addColorStop(1, '#3b4a7a');
  } else {
    grad.addColorStop(0, season.skyTop);
    grad.addColorStop(1, season.skyBottom);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, 448);
  // Sun or moon travelling across the top of the garden.
  const sunX = 60 + state.timeOfDay * 840;
  const sunY = 46 - Math.sin(state.timeOfDay * Math.PI) * 18;
  if (night) {
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(sunX, 30, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16204a';
    ctx.beginPath(); ctx.arc(sunX + 9, 26, 17, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#ffdf3d';
    ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7ae';
    ctx.beginPath(); ctx.arc(sunX, sunY, 18, 0, Math.PI * 2); ctx.fill();
  }
  // Clouds drift on the seeded positions.
  ctx.fillStyle = night ? '#4a5a8a' : '#ffffff';
  for (const cloud of state.clouds) {
    ctx.beginPath();
    ctx.ellipse(cloud.x, cloud.y, cloud.size, cloud.size * 0.42, 0, 0, Math.PI * 2);
    ctx.ellipse(cloud.x + cloud.size * 0.6, cloud.y + 4, cloud.size * 0.7, cloud.size * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills and a wooden fence behind the beds.
  ctx.fillStyle = season.hill;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.quadraticCurveTo(240, 48, 480, 86);
  ctx.quadraticCurveTo(720, 118, VIEW_WIDTH, 72);
  ctx.lineTo(VIEW_WIDTH, 448);
  ctx.lineTo(0, 448);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(0, 398, VIEW_WIDTH, 50);
  ctx.strokeStyle = PALETTE.fence;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(VIEW_WIDTH, 70); ctx.stroke();
  for (let x = 24; x < VIEW_WIDTH; x += 72) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x, 52, 7, 34);
  }
}

function drawMiniPlant(ctx, crop, stage, x, y, scale, sparkle) {
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  if (stage === 1) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-4 * s, -4 * s, 5 * s, 3 * s, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4 * s, -4 * s, 5 * s, 3 * s, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(-1 * s, -2 * s, 2 * s, 6 * s);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 4 * s); ctx.lineTo(0, -12 * s); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * 6 * s, -6 * s, 6 * s, 3.5 * s, side * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    if (crop.id === 'carrot') { ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.moveTo(0, 2 * s); ctx.lineTo(-3 * s, 8 * s); ctx.lineTo(3 * s, 8 * s); ctx.closePath(); ctx.fill(); }
  } else if (stage === 3) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.moveTo(0, 6 * s); ctx.lineTo(0, -16 * s); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * 8 * s, -8 * s, 8 * s, 4.5 * s, side * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(side * 6 * s, -15 * s, 6 * s, 3.5 * s, side * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'sunflower') {
      ctx.beginPath(); ctx.arc(0, -19 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.beginPath(); ctx.arc(0, 2 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-5 * s, -4 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(5 * s, -2 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 4) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 8 * s); ctx.lineTo(0, -18 * s); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * 9 * s, -9 * s, 9 * s, 5 * s, side * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'sunflower') {
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9 * s, -20 * s + Math.sin(a) * 9 * s, 4 * s, 2.5 * s, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.arc(0, -20 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.beginPath(); ctx.ellipse(0, 0, 11 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath(); ctx.moveTo(0, -9 * s); ctx.lineTo(0, 9 * s); ctx.stroke();
    } else if (crop.id === 'lettuce') {
      ctx.beginPath(); ctx.ellipse(0, -4 * s, 11 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a3e635';
      ctx.beginPath(); ctx.ellipse(0, -6 * s, 7 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-6 * s, -6 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6 * s, -4 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -12 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
    }
    if (sparkle > 0) {
      ctx.fillStyle = `rgba(255, 214, 10, ${0.5 + 0.4 * Math.sin(sparkle * 5)})`;
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦ PANEN ✦', 0, -32 * s);
    }
  }
  ctx.restore();
}

function drawBed(ctx, state, plot, index, hoverPlot) {
  const rect = bedRect(plot.col, plot.row);
  const wet = plot.moisture / 100;
  ctx.fillStyle = PALETTE.soilDark;
  roundRect(ctx, rect.x - 3, rect.y + 4, rect.w + 6, rect.h + 6, 12);
  ctx.fill();
  ctx.fillStyle = wet > 0.5 ? PALETTE.soil : PALETTE.soilLight;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(rect.x + (rect.w / 4) * i, rect.y + 6); ctx.lineTo(rect.x + (rect.w / 4) * i, rect.y + rect.h - 6); ctx.stroke();
  }
  if (plot.crop) {
    const crop = CROP_BY_ID[plot.crop];
    const stage = growthStage(plot);
    const spots = [
      [rect.x + 48, rect.y + 62], [rect.x + 100, rect.y + 62],
      [rect.x + 150, rect.y + 62], [rect.x + 74, rect.y + 30], [rect.x + 126, rect.y + 30],
    ];
    for (const [px, py] of spots) drawMiniPlant(ctx, crop, stage, px, py, 1, plot.sparkle);
  } else {
    text(ctx, 'kosong — tekan E', rect.x + rect.w / 2, rect.y + rect.h / 2, 12, 'rgba(255,248,225,0.85)', 'center');
  }
  // Water drops on wet beds.
  if (plot.moisture > 60) {
    ctx.fillStyle = PALETTE.water;
    ctx.beginPath(); ctx.arc(rect.x + 14, rect.y + 12, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 14, rect.y + 14, 3, 0, Math.PI * 2); ctx.fill();
  }
  if (plot.sprinkler) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(rect.x + rect.w - 16, rect.y - 14, 5, 18);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 13, rect.y - 16, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'SPRINKLER', rect.x + rect.w - 20, rect.y - 26, 9, '#0c4a6e', 'right');
  }
  if (plot.greenhouse) {
    ctx.strokeStyle = 'rgba(186,230,253,0.95)';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x + 4, rect.y + 2, rect.w - 8, rect.h - 8, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.w / 2, rect.y + 2);
    ctx.lineTo(rect.x + rect.w / 2, rect.y + rect.h - 6);
    ctx.stroke();
    text(ctx, 'GREENHOUSE', rect.x + 10, rect.y + 12, 9, '#e0f2fe', 'left');
  }
  if (index === state.selectedPlot || index === hoverPlot) {
    ctx.strokeStyle = index === state.selectedPlot ? '#facc15' : '#ffffff';
    ctx.lineWidth = index === state.selectedPlot ? 4 : 2;
    roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 13);
    ctx.stroke();
  }
}

function drawPlayer(ctx, state) {
  const p = state.player;
  const bob = p.walking > 0 ? Math.sin(p.walking * 14) * 2 : 0;
  const x = p.x;
  const y = p.y + bob;
  const f = p.face || 1;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, p.y + 30, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Legs and boots.
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(x - 11, y + 14, 9, 16);
  ctx.fillRect(x + 3, y + 14, 9, 16);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x - 12, y + 28, 11, 5);
  ctx.fillRect(x + 2, y + 28, 11, 5);
  // Body with a sunny apron, dark outline so it reads against soil.
  ctx.fillStyle = '#f59e0b';
  roundRect(ctx, x - 14, y - 8, 28, 24, 7);
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  roundRect(ctx, x - 14, y - 8, 28, 24, 7);
  ctx.stroke();
  ctx.fillStyle = '#fff8e1';
  ctx.fillRect(x - 8, y - 4, 16, 18);
  // Arm reaching out to the watering can.
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(f > 0 ? x + 10 : x - 18, y + 2, 10, 7);
  ctx.fillStyle = '#fcd9a8';
  ctx.beginPath(); ctx.arc(x + 20 * f, y + 5, 5, 0, Math.PI * 2); ctx.fill();
  // Head, smile and straw hat.
  ctx.fillStyle = '#fcd9a8';
  ctx.beginPath(); ctx.arc(x, y - 18, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y - 18, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.ellipse(x, y - 25, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.fillRect(x - 9, y - 36, 18, 11);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(x - 4, y - 19, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4, y - 19, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y - 16, 4, 0.2, Math.PI - 0.2); ctx.stroke();
  // Watering can: big, high-contrast, unmistakable — bright cyan body with
  // a dark outline, a curved handle on top, a long spout and a rose head.
  // It sits clear of the body, on the side the farmer faces.
  const canX = x + 28 * f;
  const canTop = y - 6;
  // Spout (behind the body, so the body overlaps its base).
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(canX + 10 * f, canTop + 8); ctx.lineTo(canX + 26 * f, canTop - 8); ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(canX + 10 * f, canTop + 8); ctx.lineTo(canX + 26 * f, canTop - 8); ctx.stroke();
  // Rose head at the tip of the spout.
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.arc(canX + 28 * f, canTop - 10, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#075985';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(canX + 28 * f, canTop - 10, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#075985';
  for (const [dx, dy] of [[-3, -2], [3, -2], [0, 3]]) {
    ctx.beginPath(); ctx.arc(canX + 28 * f + dx, canTop - 10 + dy, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  // Can body.
  ctx.fillStyle = '#06b6d4';
  roundRect(ctx, canX - 16, canTop, 32, 26, 5);
  ctx.fill();
  ctx.strokeStyle = '#164e63';
  ctx.lineWidth = 3;
  roundRect(ctx, canX - 16, canTop, 32, 26, 5);
  ctx.stroke();
  ctx.fillStyle = '#a5f3fc';
  ctx.fillRect(canX - 11, canTop + 5, 7, 16);
  // Filler cap and curved handle on top.
  ctx.fillStyle = '#164e63';
  ctx.fillRect(canX - 4, canTop - 5, 8, 5);
  ctx.strokeStyle = '#164e63';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(canX, canTop - 2, 12, Math.PI, 0); ctx.stroke();
  if (p.watering > 0) {
    ctx.fillStyle = '#38bdf8';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.arc(canX + 28 * f + i * 2, canTop + 2 + i * 6, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Name pill above the hat, on a dark pill so it stays readable anywhere.
  ctx.fillStyle = 'rgba(63,45,18,0.9)';
  roundRect(ctx, x - 24, y - 52, 48, 14, 7);
  ctx.fill();
  text(ctx, 'KAMU', x, y - 45, 10, '#ffffff', 'center');
}

function drawTopHud(ctx, state) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, VIEW_WIDTH, 60);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 58, VIEW_WIDTH, 3);
  text(ctx, '☀ SUNPETAL ACRES', 16, 22, 21, '#92400e', 'left');
  text(ctx, 'Lereng bukit cerah • rotasi + matahari', 16, 44, 12, '#78350f', 'left');
  text(ctx, `🪙 ${state.coins} koin`, 330, 24, 18, PALETTE.ink, 'left');
  text(ctx, `Hari ${state.day}  •  ${seasonOf(state).name}`, 330, 45, 13, '#57534e', 'left');
  // Season calendar: three season boxes plus day dots for this season.
  let calX = 500;
  for (let i = 0; i < SEASONS.length; i += 1) {
    const active = i === state.seasonIndex;
    ctx.fillStyle = active ? '#f59e0b' : '#e7e5e4';
    roundRect(ctx, calX, 10, 74, 22, 6);
    ctx.fill();
    text(ctx, SEASONS[i].name.toUpperCase(), calX + 37, 21, 11, active ? '#ffffff' : '#57534e', 'center');
    calX += 80;
  }
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    ctx.fillStyle = d <= seasonDay(state) ? '#16a34a' : '#d6d3d1';
    ctx.beginPath(); ctx.arc(506 + (d - 1) * 18, 44, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(d), 506 + (d - 1) * 18, 44, 8, '#ffffff', 'center');
  }
  text(ctx, 'KALENDER MUSIM', 740, 16, 10, '#78716c', 'left');
  // Time-of-day bar: sun travels left to right, moon at night.
  ctx.fillStyle = '#e7e5e4';
  roundRect(ctx, 740, 26, 200, 12, 6);
  ctx.fill();
  ctx.fillStyle = isNight(state) ? '#312e81' : '#f59e0b';
  roundRect(ctx, 740, 26, 200 * state.timeOfDay, 12, 6);
  ctx.fill();
  text(ctx, isNight(state) ? '🌙 MALAM' : '☀ SIANG', 740, 50, 12, PALETTE.ink, 'left');
  text(ctx, `Favorit: ${CROP_BY_ID[seasonOf(state).fav].name} tumbuh 1.5x`, 830, 50, 11, '#92400e', 'left');
}

function drawBottomHud(ctx, state) {
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 448, VIEW_WIDTH, 152);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 448, VIEW_WIDTH, 3);
  text(ctx, 'BENIH  (1-5 pilih • E tanam • P beli 3)', 24, 460, 11, '#78350f', 'left');
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const x = 24 + i * 108;
    const selected = state.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#fde68a' : '#ffffff';
    roundRect(ctx, x, 468, 98, 66, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f59e0b' : '#d6d3d1';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, 468, 98, 66, 8);
    ctx.stroke();
    drawMiniPlant(ctx, crop, 4, x + 49, 512, 0.7, 0);
    text(ctx, `${i + 1}. ${crop.name}`, x + 49, 478, 11, PALETTE.ink, 'center');
    text(ctx, `Benih: ${state.seeds[crop.id]}  •  ${crop.seedCost} koin`, x + 49, 528, 10, '#57534e', 'center');
    if (seasonOf(state).fav === crop.id) text(ctx, '★ FAVORIT MUSIM', x + 49, 542, 8, '#b45309', 'center');
    else text(ctx, `${crop.days} hari • jual ${crop.sell}`, x + 49, 542, 8, '#78716c', 'center');
  }
  // Harvest basket: two short rows so every crop name stays inside the panel.
  text(ctx, 'PANEN  (Q panen • J jual semua)', 580, 460, 11, '#78350f', 'left');
  const harvestNames = CROPS.map((crop) => `${crop.name}: ${state.harvest[crop.id]}`);
  text(ctx, harvestNames.slice(0, 3).join('   '), 580, 480, 12, PALETTE.ink, 'left');
  text(ctx, harvestNames.slice(3).join('   '), 580, 500, 12, PALETTE.ink, 'left');
  text(ctx, `Kompos: ${state.compostScraps} sisa • Pupuk: ${state.fertilizer} • Bak kompos: ${state.compostBins}`, 580, 514, 11, '#57534e', 'left');
  ctx.fillStyle = '#16a34a';
  roundRect(ctx, 580, 520, 78, 34, 7); ctx.fill();
  text(ctx, 'BELI (P)', 619, 537, 11, '#ffffff', 'center');
  ctx.fillStyle = '#ea580c';
  roundRect(ctx, 664, 520, 78, 34, 7); ctx.fill();
  text(ctx, 'JUAL (J)', 703, 537, 11, '#ffffff', 'center');
  ctx.fillStyle = '#312e81';
  roundRect(ctx, 580, 560, 162, 34, 7); ctx.fill();
  text(ctx, 'TIDUR → HARI BERIKUTNYA (N)', 661, 577, 11, '#ffffff', 'center');
  ctx.fillStyle = '#92400e';
  roundRect(ctx, 762, 520, 176, 34, 7); ctx.fill();
  text(ctx, 'BUAT KOMPOS (C)', 850, 537, 11, '#ffffff', 'center');
  ctx.fillStyle = state.buildMode ? '#b45309' : '#57534e';
  roundRect(ctx, 762, 560, 176, 34, 7); ctx.fill();
  text(ctx, state.buildMode ? 'MODE BANGUN: ON (Tab)' : 'MODE BANGUN (Tab/B)', 850, 577, 11, '#ffffff', 'center');
  // Selected plot panel on the far right, under the buttons is tight, so
  // put the plot readout as a strip above the seed cards' right end:
  // instead it lives in the message line below.
  text(ctx, state.message, 24, 592 - 8, 12, '#44403c', 'left');
}

function drawPlotReadout(ctx, state) {
  const plot = state.plots[state.selectedPlot];
  const rect = bedRect(plot.col, plot.row);
  const cropName = plot.crop ? CROP_BY_ID[plot.crop].name : 'Kosong';
  const stageNames = ['Kosong', 'Kecambah', 'Muda', 'Dewasa', 'SIAP PANEN'];
  // Never under the build banner: normally just under the top HUD (y 64),
  // but in build mode the banner owns that strip, so the readout moves to
  // the empty path strip between the beds and the bottom HUD (y 404).
  // Either way it never overlaps the banner, the beds' labels or the HUD.
  const panelY = state.buildMode ? 404 : 64;
  void rect;
  ctx.fillStyle = 'rgba(255,248,225,0.94)';
  roundRect(ctx, GARDEN_X, panelY, 560, 16, 5);
  ctx.fill();
  text(ctx, `Bedengan ${state.selectedPlot + 1}: ${cropName} • ${stageNames[growthStage(plot)]}  •  Tumbuh ${Math.round(plot.growth * 100)}%  •  Air ${Math.round(plot.moisture)}%${plot.greenhouse ? '  •  Greenhouse' : ''}${plot.sprinkler ? '  •  Sprinkler' : ''}${plot.fertility > 0 ? '  •  Pupuk aktif' : ''}`, GARDEN_X + 8, panelY + 8, 11, PALETTE.ink, 'left');
}

export function createRenderer(canvas) {
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen) {
      drawSky(ctx, state);
      // Butterflies only in daylight.
      if (!isNight(state)) {
        for (const fly of state.butterflies) {
          ctx.fillStyle = '#f472b6';
          ctx.beginPath(); ctx.ellipse(fly.x - 3, fly.y, 4, 3, -0.4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(fly.x + 3, fly.y, 4, 3, 0.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      drawPlotReadout(ctx, state);
      for (let i = 0; i < state.plots.length; i += 1) drawBed(ctx, state, state.plots[i], i, -1);
      // Compost bin in the corner of the garden, always built.
      ctx.fillStyle = '#78350f';
      roundRect(ctx, 872, 386, 62, 52, 8); ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.ellipse(903, 390, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      text(ctx, 'KOMPOS', 903, 420, 10, '#ffffff', 'center');
      // Lantern glow at night.
      if (isNight(state)) {
        ctx.fillStyle = 'rgba(253,230,138,0.85)';
        ctx.beginPath(); ctx.arc(60, 92, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(900, 92, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(20,30,70,0.28)';
        ctx.fillRect(0, 60, VIEW_WIDTH, 388);
        ctx.fillStyle = 'rgba(253,230,138,0.16)';
        ctx.beginPath(); ctx.arc(60, 92, 46, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(900, 92, 46, 0, Math.PI * 2); ctx.fill();
      }
      for (const p of state.particles) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.colour;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (state.buildMode) {
        ctx.fillStyle = 'rgba(180,83,9,0.92)';
        roundRect(ctx, 250, 64, 460, 24, 6); ctx.fill();
        text(ctx, 'MODE BANGUN: 6 Sprinkler 25 koin • 7 Greenhouse 40 koin • E pasang di bedengan terpilih', 480, 76, 12, '#ffffff', 'center');
      }
      drawTopHud(ctx, state);
      drawBottomHud(ctx, state);
      // The hint line above is drawn under the garden; redraw it visibly:
      ctx.fillStyle = 'rgba(63,45,18,0.85)';
      roundRect(ctx, 18, 424, 560, 18, 5); ctx.fill();
      text(ctx, 'WASD/panah gerak • E tanam • Space siram • Q panen • klik bedengan', 28, 433, 11, '#fffbeb', 'left');
      // Player last, on the very front layer: after every bed, label,
      // banner, HUD and hint strip, so no bed, tooltip or strip can ever
      // cover the body or the watering can. Only the title/pause overlays
      // below may cover the player, as they cover the whole screen.
      drawPlayer(ctx, state);
      if (screen === 'title') {
        ctx.fillStyle = 'rgba(30,20,8,0.55)';
        ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
        ctx.fillStyle = '#fffbeb';
        roundRect(ctx, 230, 150, 500, 260, 16); ctx.fill();
        text(ctx, '☀ SUNPETAL ACRES', 480, 190, 34, '#92400e', 'center');
        text(ctx, 'Kebun cerah di lereng bukit. Tanam, siram, panen,', 480, 228, 15, PALETTE.ink, 'center');
        text(ctx, 'putar tanaman ikut musim, bangun sprinkler & greenhouse.', 480, 250, 15, PALETTE.ink, 'center');
        text(ctx, 'WASD/panah gerak • E tanam • Space siram • Q panen', 480, 284, 13, '#57534e', 'center');
        text(ctx, '1-5 pilih benih • P beli • J jual • C kompos • N tidur', 480, 306, 13, '#57534e', 'center');
        text(ctx, 'Tekan ENTER atau klik untuk mulai', 480, 344, 16, '#b45309', 'center');
        text(ctx, 'Favorit musim tumbuh 1.5x — rotasi itu untung!', 480, 378, 13, '#16a34a', 'center');
      }
      if (screen === 'paused') {
        ctx.fillStyle = 'rgba(30,20,8,0.5)';
        ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
        text(ctx, 'JEDA — tekan Enter untuk lanjut', 480, 300, 24, '#ffffff', 'center');
      }
    },
  };
}

export { BED_GAP_X, BED_GAP_Y, BED_H, BED_W, GARDEN_X, GARDEN_Y, GRID_COLS };
