// Keyboard and mouse for Sunpetal Acres.
// Move: WASD / panah. E tanam, Space/F siram, Q panen, 1-5 pilih benih,
// P beli benih, J jual panen, C kompos, V pupuk, N tidur (ganti hari),
// Tab/B mode bangun, 6 sprinkler, 7 greenhouse. Klik bedengan melakukan
// hal yang masuk akal untuk bedengan itu; klik kartu benih / tombol juga bisa.
import { CROPS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { bedRect } from './simulation.js';

export function createInput(canvas, actions) {
  const keys = new Set();
  const input = { mouseX: -1, mouseY: -1, hoverPlot: -1 };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (VIEW_WIDTH / rect.width),
      y: (event.clientY - rect.top) * (VIEW_HEIGHT / rect.height),
    };
  }

  function plotAt(x, y) {
    for (let i = 0; i < 12; i += 1) {
      const plot = i;
      const col = plot % 4;
      const row = Math.floor(plot / 4);
      const rect = bedRect(col, row);
      if (x >= rect.x - 4 && x <= rect.x + rect.w + 4 && y >= rect.y - 4 && y <= rect.y + rect.h + 4) return i;
    }
    return -1;
  }

  function seedCardAt(x, y) {
    if (y < 462 || y > 540) return -1;
    for (let i = 0; i < CROPS.length; i += 1) {
      const x0 = 24 + i * 108;
      if (x >= x0 && x <= x0 + 98) return i;
    }
    return -1;
  }

  function buttonAt(x, y) {
    const buttons = [
      { id: 'buy', x: 580, y: 520, w: 78, h: 34 },
      { id: 'sell', x: 664, y: 520, w: 78, h: 34 },
      { id: 'sleep', x: 580, y: 560, w: 162, h: 34 },
      { id: 'compost', x: 762, y: 520, w: 176, h: 34 },
      { id: 'build', x: 762, y: 560, w: 176, h: 34 },
    ];
    for (const button of buttons) {
      if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) return button.id;
    }
    return null;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    keys.add(key);
    if (key >= '1' && key <= '5') actions.selectCrop(CROPS[Number(key) - 1].id);
    else if (key === 'e') actions.plant();
    else if (key === ' ' || key === 'f') actions.water();
    else if (key === 'q') actions.harvest();
    else if (key === 'p') actions.buy();
    else if (key === 'j') actions.sell();
    else if (key === 'c') actions.compost();
    else if (key === 'v') actions.fertilise();
    else if (key === 'n') actions.sleep();
    else if (key === 'tab') { event.preventDefault(); actions.toggleBuild(); }
    else if (key === 'b') actions.toggleBuild();
    else if (key === '6') actions.buildChoice('sprinkler');
    else if (key === '7') actions.buildChoice('greenhouse');
    else if (key === 'enter') actions.confirm();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

  canvas.addEventListener('mousemove', (event) => {
    const point = toCanvas(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.hoverPlot = plotAt(point.x, point.y);
  });
  canvas.addEventListener('click', (event) => {
    const point = toCanvas(event);
    const card = seedCardAt(point.x, point.y);
    if (card >= 0) { actions.selectCrop(CROPS[card].id); return; }
    const button = buttonAt(point.x, point.y);
    if (button === 'buy') { actions.buy(); return; }
    if (button === 'sell') { actions.sell(); return; }
    if (button === 'sleep') { actions.sleep(); return; }
    if (button === 'compost') { actions.compost(); return; }
    if (button === 'build') { actions.toggleBuild(); return; }
    const plot = plotAt(point.x, point.y);
    if (plot >= 0) { actions.clickPlot(plot); return; }
    actions.confirm();
  });

  input.direction = function direction() {
    let dx = 0;
    let dy = 0;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    return { dx, dy };
  };
  input.plotAt = plotAt;
  input.buttonAt = buttonAt;
  return input;
}
