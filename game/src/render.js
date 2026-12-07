// The Last Light of Gull Rock — all drawing, on one canvas.
// Flat, storybook art in canvas 2D: storm sea, stone, warm lamplight.
// Nothing is loaded from anywhere; every pixel is drawn here.

import { CLUES, FEATS, HINT_BUTTON, ITEM_DEFS, SCENE_NAMES, TASKS, VIEW_H, VIEW_W } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_LOG = 'log';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', font = 'Georgia, serif', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size, color, lineH = 24) {
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, serif`;
  ctx.textAlign = 'left';
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}
function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawSky(ctx, time, storm = true) {
  const g = ctx.createLinearGradient(0, 0, 0, 624);
  g.addColorStop(0, '#0b1026');
  g.addColorStop(0.55, '#1b2745');
  g.addColorStop(1, '#2c3a55');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 624);
  if (storm) {
    ctx.strokeStyle = 'rgba(180,200,230,0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i += 1) {
      const x = (i * 97 + time * 40) % 1300 - 10;
      const y = (i * 53 + time * 260) % 560 + 64;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 22);
      ctx.stroke();
    }
  }
}

function drawLighthouse(ctx, x, baseY, h, lit, time) {
  // Tower
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.moveTo(x - 46, baseY);
  ctx.lineTo(x - 30, baseY - h);
  ctx.lineTo(x + 30, baseY - h);
  ctx.lineTo(x + 46, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8b48a';
  ctx.fillRect(x - 42, baseY - h * 0.62, 84, 16);
  ctx.fillRect(x - 38, baseY - h * 0.3, 76, 14);
  // Lamp room
  ctx.fillStyle = '#20242e';
  ctx.fillRect(x - 34, baseY - h - 42, 68, 44);
  ctx.fillStyle = lit ? '#ffe9a8' : '#2a2f3a';
  ctx.beginPath();
  ctx.arc(x, baseY - h - 20, 20, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const beam = ctx.createLinearGradient(x, baseY - h - 20, x - 420, baseY - h - 60);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, baseY - h - 34);
    ctx.lineTo(x - 430, baseY - h - 110);
    ctx.lineTo(x - 430, baseY - h + 30);
    ctx.lineTo(x, baseY - h - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.25)';
    ctx.beginPath();
    ctx.arc(x, baseY - h - 20, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#14171f';
  ctx.beginPath();
  ctx.moveTo(x - 40, baseY - h - 42);
  ctx.lineTo(x, baseY - h - 66);
  ctx.lineTo(x + 40, baseY - h - 42);
  ctx.closePath();
  ctx.fill();
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const u = s / 40;
  ctx.lineWidth = 2 * u;
  if (id === 'driftwood') {
    ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 7 * u;
    ctx.beginPath(); ctx.moveTo(-16 * u, 6 * u); ctx.lineTo(16 * u, -6 * u); ctx.stroke();
    ctx.strokeStyle = '#6b4f30'; ctx.beginPath(); ctx.moveTo(-10 * u, 2 * u); ctx.lineTo(10 * u, -8 * u); ctx.stroke();
  } else if (id === 'brass-key') {
    ctx.strokeStyle = '#d8b45a'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.arc(-8 * u, 0, 8 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18 * u, 0); ctx.moveTo(12 * u, 0); ctx.lineTo(12 * u, 7 * u); ctx.moveTo(17 * u, 0); ctx.lineTo(17 * u, 7 * u); ctx.stroke();
  } else if (id === 'fish') {
    ctx.fillStyle = '#b9c4cc';
    ctx.beginPath(); ctx.ellipse(0, 0, 16 * u, 7 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(14 * u, 0); ctx.lineTo(22 * u, -7 * u); ctx.lineTo(22 * u, 7 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#20242e'; ctx.beginPath(); ctx.arc(-9 * u, -2 * u, 1.8 * u, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'lantern') {
    ctx.strokeStyle = '#d8b45a'; ctx.lineWidth = 3 * u;
    ctx.strokeRect(-10 * u, -12 * u, 20 * u, 26 * u);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-7 * u, -8 * u, 14 * u, 18 * u);
    ctx.beginPath(); ctx.arc(0, -14 * u, 6 * u, Math.PI, 0); ctx.stroke();
  } else if (id === 'oil-can') {
    ctx.fillStyle = '#7d838d'; ctx.fillRect(-12 * u, -8 * u, 24 * u, 20 * u);
    ctx.beginPath(); ctx.moveTo(12 * u, -4 * u); ctx.lineTo(20 * u, -14 * u); ctx.strokeStyle = '#7d838d'; ctx.lineWidth = 4 * u; ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a33b2e'; ctx.fillRect(-13 * u, -9 * u, 26 * u, 18 * u);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-13 * u, -9 * u, 26 * u, 5 * u);
  } else if (id === 'rag') {
    ctx.fillStyle = '#c9b98a';
    ctx.beginPath(); ctx.moveTo(-14 * u, 8 * u); ctx.lineTo(-6 * u, -10 * u); ctx.lineTo(6 * u, -12 * u); ctx.lineTo(14 * u, 6 * u); ctx.lineTo(4 * u, 10 * u); ctx.closePath(); ctx.fill();
  } else if (id === 'wrench') {
    ctx.strokeStyle = '#b9c4cc'; ctx.lineWidth = 5 * u;
    ctx.beginPath(); ctx.moveTo(-14 * u, 12 * u); ctx.lineTo(10 * u, -12 * u); ctx.stroke();
    ctx.beginPath(); ctx.arc(13 * u, -14 * u, 7 * u, 0.6, Math.PI * 1.7); ctx.stroke();
  } else if (id === 'spare-wick') {
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.arc(0, 0, 11 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 5 * u, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawScene(ctx, state, time) {
  const f = state.flags;
  const lit = f.lanternLit;
  drawSky(ctx, time, state.scene === 'shore');
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 64, VIEW_W, 560);
  ctx.clip();
  if (state.scene === 'shore') {
    // Sea
    ctx.fillStyle = '#101d33';
    ctx.fillRect(0, 100, 1280, 260);
    ctx.strokeStyle = 'rgba(200,220,245,0.35)';
    ctx.lineWidth = 2;
    for (const w of state.decor.waves) {
      ctx.beginPath();
      ctx.moveTo(w.x, w.y + Math.sin(time * 1.4 + w.x) * 4);
      ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 10, w.x + w.w, w.y + Math.sin(time * 1.4 + w.x) * 4);
      ctx.stroke();
    }
    // Ship on the horizon
    ctx.fillStyle = '#05070d';
    ctx.fillRect(180, 190, 150, 14);
    ctx.fillRect(230, 150, 8, 44);
    ctx.fillRect(290, 165, 6, 30);
    // Rocks and beach
    ctx.fillStyle = '#4a4640';
    ctx.beginPath(); ctx.moveTo(0, 624); ctx.lineTo(0, 420); ctx.lineTo(180, 380); ctx.lineTo(420, 470); ctx.lineTo(700, 400); ctx.lineTo(1000, 480); ctx.lineTo(1280, 400); ctx.lineTo(1280, 624); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d564a';
    ctx.beginPath(); ctx.moveTo(0, 624); ctx.lineTo(0, 520); ctx.lineTo(1280, 520); ctx.lineTo(1280, 624); ctx.closePath(); ctx.fill();
    // Lighthouse
    drawLighthouse(ctx, 1150, 470, 300, false, time);
    // Rowboat
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath(); ctx.moveTo(130, 470); ctx.lineTo(500, 470); ctx.lineTo(460, 545); ctx.lineTo(170, 545); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6b45'; ctx.fillRect(150, 460, 330, 14);
    if (f.boatLifted) {
      ctx.save(); ctx.translate(330, 470); ctx.rotate(-0.22); ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-190, -18, 380, 26); ctx.restore();
      if (!state.inventory.includes('brass-key')) {
        ctx.fillStyle = '#d8b45a';
        ctx.beginPath(); ctx.arc(330, 505, 10, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Driftwood
    if (!state.inventory.includes('driftwood')) {
      ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(620, 545); ctx.lineTo(810, 525); ctx.stroke();
    }
    // Crate
    if (!state.inventory.includes('fish')) {
      ctx.fillStyle = '#7a5c38'; ctx.fillRect(870, 450, 180, 100);
      ctx.strokeStyle = '#5d4526'; ctx.lineWidth = 3; ctx.strokeRect(870, 450, 180, 100);
      ctx.beginPath(); ctx.moveTo(870, 500); ctx.lineTo(1050, 500); ctx.stroke();
    }
    // Gull
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath(); ctx.ellipse(state.decor.gullX, 185, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(state.decor.gullX + 22, 178, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a33d'; ctx.beginPath(); ctx.moveTo(state.decor.gullX + 30, 178); ctx.lineTo(state.decor.gullX + 42, 181); ctx.lineTo(state.decor.gullX + 30, 184); ctx.closePath(); ctx.fill();
    // Path arrow
    text(ctx, '→', 1175, 380, 44, '#e8dcc0', 'left', 'Georgia, serif', 'bold');
  } else if (state.scene === 'entry') {
    ctx.fillStyle = '#2b2620'; ctx.fillRect(0, 64, 1280, 560);
    ctx.fillStyle = '#3a332a';
    for (let y = 90; y < 624; y += 46) ctx.fillRect(0, y, 1280, 3);
    // Iron door
    ctx.fillStyle = '#1d212b'; ctx.fillRect(480, 140, 320, 420);
    ctx.strokeStyle = '#454c5c'; ctx.lineWidth = 4; ctx.strokeRect(480, 140, 320, 420);
    ctx.strokeStyle = '#454c5c'; ctx.beginPath(); ctx.moveTo(640, 140); ctx.lineTo(640, 560); ctx.stroke();
    ctx.fillStyle = '#d8b45a'; ctx.beginPath(); ctx.arc(600, 360, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = f.doorUnlocked ? '#8fd18a' : '#c05a4a';
    ctx.beginPath(); ctx.arc(600, 360, 5, 0, Math.PI * 2); ctx.fill();
    text(ctx, f.doorUnlocked ? 'OPEN' : 'LOCKED', 640, 120, 22, '#e8dcc0', 'center', 'Georgia, serif', 'bold');
    // Notice board
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(120, 180, 200, 160);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(135, 195, 170, 130);
    ctx.fillStyle = '#20242e';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(148, 210 + i * 18, 144 - i * 12, 5);
    // Lantern hook
    ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(980, 200); ctx.lineTo(980, 235); ctx.stroke();
    if (!state.inventory.includes('lantern')) drawItemIcon(ctx, 'lantern', 980, 275, 64);
    text(ctx, '← shore', 55, 380, 20, '#e8dcc0', 'left');
  } else if (state.scene === 'stairs') {
    ctx.fillStyle = '#241f1a'; ctx.fillRect(0, 64, 1280, 560);
    // Spiral stair suggestion: arcs
    ctx.strokeStyle = '#4a4034'; ctx.lineWidth = 10;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath(); ctx.arc(640, 330, 60 + i * 42, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    ctx.fillStyle = '#3a332a'; ctx.fillRect(520, 120, 240, 60);
    text(ctx, 'UP ↑', 640, 110, 22, lit ? '#ffe9a8' : '#8a8f99', 'center', 'Georgia, serif', 'bold');
    // Portrait
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(180, 150, 200, 230);
    ctx.fillStyle = '#c9b98a'; ctx.fillRect(195, 165, 170, 200);
    ctx.fillStyle = '#4a4034'; ctx.beginPath(); ctx.arc(280, 235, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.arc(280, 250, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(255, 272, 50, 26);
    ctx.fillStyle = '#2b2620'; ctx.fillRect(240, 300, 80, 55);
    text(ctx, 'KEEPER BRAM', 280, 400, 16, '#e8dcc0', 'center');
    // Cellar door
    ctx.fillStyle = '#1d212b'; ctx.fillRect(880, 300, 240, 280);
    ctx.strokeStyle = '#454c5c'; ctx.lineWidth = 4; ctx.strokeRect(880, 300, 240, 280);
    text(ctx, 'CELLAR ↓', 1000, 290, 20, '#e8dcc0', 'center', 'Georgia, serif', 'bold');
    text(ctx, '← door', 55, 380, 20, '#e8dcc0', 'left');
    if (!lit) {
      ctx.fillStyle = 'rgba(5,5,10,0.55)'; ctx.fillRect(0, 64, 1280, 560);
      text(ctx, 'It is dark. The lamp room lies above, unseen.', 640, 600, 20, '#c9c2b2', 'center');
    }
  } else if (state.scene === 'cellar') {
    if (!lit) {
      ctx.fillStyle = '#050507'; ctx.fillRect(0, 64, 1280, 560);
      // Faint silhouettes, found by feel: the drum, the shelf by the door.
      ctx.strokeStyle = 'rgba(160,170,190,0.28)'; ctx.lineWidth = 2;
      ctx.strokeRect(180, 300, 240, 260);
      ctx.strokeRect(470, 200, 560, 140);
      ctx.fillStyle = 'rgba(160,170,190,0.35)';
      ctx.beginPath(); ctx.arc(560, 270, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(770, 275, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(960, 270, 6, 0, Math.PI * 2); ctx.fill();
      text(ctx, 'Darkness. Oil-smell. Something small moving.', 640, 340, 26, '#8a8f99', 'center');
      text(ctx, 'Your hands find things by feel here — the shelf, the drum. The cat and his toolbox need real light.', 640, 380, 20, '#6b7280', 'center');
      text(ctx, '← stairs', 55, 380, 20, '#e8dcc0', 'left');
    } else {
      ctx.fillStyle = '#2b2018'; ctx.fillRect(0, 64, 1280, 560);
      const glow = ctx.createRadialGradient(640, 340, 40, 640, 340, 520);
      glow.addColorStop(0, 'rgba(255,200,110,0.28)');
      glow.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 64, 1280, 560);
      // Drum
      ctx.fillStyle = '#4a5a68'; ctx.fillRect(180, 300, 240, 260);
      ctx.fillStyle = '#5d6f7d'; ctx.fillRect(180, 300, 240, 26);
      ctx.fillStyle = '#2b3a44'; ctx.fillRect(180, 420, 240, 10);
      text(ctx, 'OIL', 300, 380, 28, '#e8dcc0', 'center', 'Georgia, serif', 'bold');
      // Shelves
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(470, 320, 560, 16); ctx.fillRect(470, 200, 560, 16);
      if (!state.inventory.includes('oil-can')) drawItemIcon(ctx, 'oil-can', 560, 270, 56);
      if (!state.inventory.includes('matches')) drawItemIcon(ctx, 'matches', 770, 275, 56);
      if (!state.inventory.includes('rag')) drawItemIcon(ctx, 'rag', 960, 270, 56);
      // Toolbox + cat
      ctx.fillStyle = '#7d2e22'; ctx.fillRect(880, 420, 240, 140);
      ctx.fillStyle = '#a33b2e'; ctx.fillRect(880, 420, 240, 26);
      if (!f.catFed) {
        ctx.fillStyle = '#d88a3d';
        ctx.beginPath(); ctx.ellipse(1000, 400, 52, 30, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(1040, 378, 20, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(1026, 362); ctx.lineTo(1030, 342); ctx.lineTo(1040, 360); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(1048, 360); ctx.lineTo(1058, 342); ctx.lineTo(1060, 364); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#20242e'; ctx.beginPath(); ctx.arc(1046, 374, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (!state.inventory.includes('wrench')) {
        drawItemIcon(ctx, 'wrench', 1000, 490, 56);
      }
      text(ctx, '← stairs', 55, 380, 20, '#e8dcc0', 'left');
    }
  } else if (state.scene === 'lamp') {
    ctx.fillStyle = '#241f1a'; ctx.fillRect(0, 64, 1280, 560);
    // Window with the storm and the ship
    ctx.fillStyle = '#0b1026'; ctx.fillRect(80, 130, 160, 140);
    ctx.fillStyle = '#101d33'; ctx.fillRect(95, 145, 130, 110);
    ctx.fillStyle = '#05070d'; ctx.fillRect(120, 215, 70, 9); ctx.fillRect(150, 195, 4, 22);
    // Tide chart
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(260, 180, 180, 140);
    ctx.fillStyle = '#20242e';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(275, 195 + i * 20, 150 - i * 18, 5);
    // Great lens
    const lx = 640; const ly = 255;
    if (f.lampLit) {
      ctx.fillStyle = 'rgba(255,233,168,0.3)';
      ctx.beginPath(); ctx.arc(lx, ly, 170, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = f.lensClean ? '#cfe4ef' : '#8a8f7a';
    ctx.beginPath(); ctx.arc(lx, ly, 115, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8b45a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(lx, ly, 115, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(lx, ly, 80, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(lx, ly, 45, 0, Math.PI * 2); ctx.stroke();
    if (f.lampLit) {
      ctx.fillStyle = '#fff6cf';
      ctx.beginPath(); ctx.arc(lx, ly, 46, 0, Math.PI * 2); ctx.fill();
    }
    // Wick housing
    ctx.fillStyle = '#3a3f4a'; ctx.fillRect(555, 385, 170, 115);
    ctx.fillStyle = f.wickInstalled ? '#e8dcc0' : '#1d212b';
    ctx.fillRect(620, 360, 40, 40);
    // Crank
    ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(270, 470, 55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(270, 470); ctx.lineTo(330, 420); ctx.stroke();
    text(ctx, f.crankFixed ? 'CRANK — FREE' : 'CRANK — JAMMED', 270, 570, 18, f.crankFixed ? '#8fd18a' : '#c05a4a', 'center', 'Georgia, serif', 'bold');
    // Logbook, lamp log, drawer
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(900, 200, 180, 140);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(915, 215, 150, 110);
    ctx.fillStyle = '#20242e';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(928, 228 + i * 20, 124 - i * 14, 5);
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(900, 380, 180, 100);
    ctx.fillStyle = '#20242e';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(915, 395 + i * 20, 150 - i * 20, 5);
    ctx.fillStyle = '#5d4526'; ctx.fillRect(900, 500, 180, 100);
    ctx.fillStyle = '#d8b45a';
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(940 + i * 50, 545, 14, 0, Math.PI * 2); ctx.fill(); }
    if (f.drawerOpened) text(ctx, '2 — 1 — 4', 990, 545, 20, '#20242e', 'center', 'Georgia, serif', 'bold');
    text(ctx, '← stairs', 55, 380, 20, '#e8dcc0', 'left');
    // Lamp checklist
    const c = { wick: !!f.wickInstalled, oil: !!f.wickOiled, lens: !!f.lensClean, crank: !!f.crankFixed };
    const items = [['Wick fitted', c.wick], ['Wick oiled', c.oil], ['Lens clean', c.lens], ['Crank free', c.crank]];
    ctx.fillStyle = 'rgba(10,10,16,0.75)';
    rr(ctx, 430, 520, 420, 84, 10); ctx.fill();
    text(ctx, 'TO LIGHT THE LAMP:', 450, 548, 15, '#c9b98a', 'left', 'Georgia, serif', 'bold');
    items.forEach(([label, done], i) => {
      const x = 450 + (i % 2) * 210;
      const y = 572 + Math.floor(i / 2) * 22;
      text(ctx, `${done ? '✓' : '○'} ${label}`, x, y, 15, done ? '#8fd18a' : '#e8dcc0', 'left');
    });
  }
  ctx.restore();
}

function drawHud(ctx, state, time) {
  ctx.fillStyle = '#10131c';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(0, 62, VIEW_W, 2);
  text(ctx, 'THE LAST LIGHT OF GULL ROCK', 20, 40, 22, '#e8dcc0', 'left', 'Georgia, serif', 'bold');
  text(ctx, SCENE_NAMES[state.scene], 560, 40, 18, '#c9b98a', 'left');
  const urgent = state.timer < 120 && !state.won;
  text(ctx, `⏱ ${fmtTime(state.timer)} to dawn`, 760, 40, 20, urgent ? '#ff9a7a' : '#e8dcc0', 'left', 'Georgia, serif', 'bold');
  // Tasks and clues, right-aligned just left of the Hint button.
  text(ctx, `Tasks ${state.tasks.length}/${TASKS.length}   ·   Clues ${state.clues.length}/${CLUES.length}`, 1135, 40, 16, '#9fb4c8', 'right');
  // Hint button: a nudge toward the next step, H key or click.
  ctx.fillStyle = '#2a2f1a';
  rr(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#d8b45a';
  ctx.lineWidth = 1.5;
  rr(ctx, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 8);
  ctx.stroke();
  text(ctx, '💡 Hint (H)', HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 24, 16, '#ffe9a8', 'center', 'Georgia, serif', 'bold');
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#10131c';
  ctx.fillRect(0, 624, VIEW_W, 96);
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(0, 624, VIEW_W, 2);
  text(ctx, 'INVENTORY — click an item, then click where to use it  ·  L: log  ·  H: hint  ·  Esc: pause', 20, 648, 14, '#8a8f99', 'left');
  const slots = 9;
  const slotW = 86;
  const startX = 20;
  for (let i = 0; i < slots; i += 1) {
    const x = startX + i * (slotW + 8);
    const y = 656;
    const item = state.inventory[i];
    ctx.fillStyle = state.selected === item ? '#3a2f1a' : '#1d212b';
    rr(ctx, x, y, slotW, 52, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === item ? '#d8b45a' : '#3a3f4a';
    ctx.lineWidth = state.selected === item ? 3 : 1.5;
    rr(ctx, x, y, slotW, 52, 8);
    ctx.stroke();
    if (item) {
      if (item === 'lantern' && state.flags.lanternLit) {
        ctx.fillStyle = 'rgba(255,233,168,0.3)';
        ctx.beginPath(); ctx.arc(x + slotW / 2, y + 19, 20, 0, Math.PI * 2); ctx.fill();
      }
      drawItemIcon(ctx, item, x + slotW / 2, y + 19, 30);
      text(ctx, ITEM_DEFS[item].name, x + slotW / 2, y + 46, 11, '#e8dcc0', 'center');
    } else {
      text(ctx, `${i + 1}`, x + slotW / 2, y + 32, 14, '#3a3f4a', 'center');
    }
  }
  // Message banner above the inventory
  ctx.fillStyle = 'rgba(10,10,16,0.82)';
  rr(ctx, 830, 656, 430, 52, 8);
  ctx.fill();
  wrap(ctx, state.message, 844, 676, 402, 13, '#e8dcc0', 17);
}

function drawHover(ctx, hover) {
  if (!hover || !hover.label) return;
  const { x, y } = hover;
  if (hover.shape) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,233,168,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    if (hover.shape.kind === 'rect') ctx.strokeRect(hover.shape.x, hover.shape.y, hover.shape.w, hover.shape.h);
    else { ctx.beginPath(); ctx.arc(hover.shape.cx, hover.shape.cy, hover.shape.r + 4, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  ctx.font = '15px Georgia, serif';
  const w = ctx.measureText(hover.label).width + 20;
  const bx = Math.min(Math.max(8, x + 14), VIEW_W - w - 8);
  const by = Math.min(Math.max(70, y - 34), 600);
  ctx.fillStyle = 'rgba(10,10,16,0.9)';
  rr(ctx, bx, by, w, 26, 6);
  ctx.fill();
  text(ctx, hover.label, bx + 10, by + 18, 15, '#ffe9a8', 'left');
}

function drawTitle(ctx, state, best, time) {
  drawSky(ctx, time, true);
  ctx.fillStyle = '#101d33';
  ctx.fillRect(0, 380, 1280, 244);
  ctx.strokeStyle = 'rgba(200,220,245,0.3)';
  ctx.lineWidth = 2;
  for (const w of state.decor.waves) {
    ctx.beginPath();
    ctx.moveTo(w.x, 580 + Math.sin(time + w.x) * 4);
    ctx.quadraticCurveTo(w.x + w.w / 2, 570, w.x + w.w, 580);
    ctx.stroke();
  }
  drawLighthouse(ctx, 1020, 560, 340, false, time);
  ctx.fillStyle = '#05070d';
  ctx.fillRect(700, 600, 150, 14);
  ctx.fillRect(750, 560, 8, 44);
  text(ctx, 'THE LAST LIGHT', 90, 220, 72, '#ffe9a8', 'left', 'Georgia, serif', 'bold');
  text(ctx, 'OF GULL ROCK', 90, 300, 72, '#e8dcc0', 'left', 'Georgia, serif', 'bold');
  text(ctx, 'A point-and-click mystery in one storm night.', 92, 350, 24, '#c9b98a', 'left');
  wrap(ctx, 'The lamp is dark, Keeper Bram is gone, and the ship Merryweather is running blind for the rocks. Search five rooms, gather nine things, solve seven tasks — and light the lamp before dawn.', 92, 392, 560, 18, '#e8dcc0', 26);
  text(ctx, '5 rooms  ·  9 items  ·  7 tasks  ·  5 clues  ·  1 ship to save', 92, 500, 18, '#9fb4c8', 'left', 'Georgia, serif', 'bold');
  text(ctx, 'CLICK or press ENTER to begin  ·  click things to examine them, take them, and use them', 92, 560, 18, '#ffe9a8', 'left', 'Georgia, serif', 'bold');
  if (best > 0) text(ctx, `Best score: ${best}`, 92, 600, 18, '#8fd18a', 'left');
}

function drawEnd(ctx, state, best, won) {
  ctx.fillStyle = won ? '#0d1a33' : '#120d0d';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (won) {
    drawLighthouse(ctx, 1050, 560, 320, true, 2.4);
    ctx.fillStyle = '#101d33';
    ctx.fillRect(0, 560, 1280, 160);
    ctx.fillStyle = '#05070d';
    ctx.fillRect(180, 600, 150, 14);
    ctx.fillRect(230, 560, 8, 44);
    text(ctx, 'THE LIGHT BURNS AGAIN', 640, 150, 52, '#ffe9a8', 'center', 'Georgia, serif', 'bold');
    text(ctx, 'The beam sweeps the storm — and the Merryweather turns for open sea.', 640, 195, 22, '#e8dcc0', 'center');
  } else {
    ctx.fillStyle = '#4a4640';
    ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 480); ctx.lineTo(300, 420); ctx.lineTo(640, 500); ctx.lineTo(1000, 430); ctx.lineTo(1280, 500); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#05070d';
    ctx.save(); ctx.translate(640, 560); ctx.rotate(0.5); ctx.fillRect(-8, -90, 16, 180); ctx.restore();
    text(ctx, 'DAWN CAME TOO LATE', 640, 150, 52, '#ff9a7a', 'center', 'Georgia, serif', 'bold');
    text(ctx, 'Out in the surf, the Merryweather\'s mast is already going down.', 640, 195, 22, '#e8dcc0', 'center');
  }
  const score = state.tasks.length * 100 + state.clues.length * 25 + state.feats.length * 50 + (won ? Math.max(0, Math.round(state.timer)) : 0);
  text(ctx, `Score ${score}   ·   Tasks ${state.tasks.length}/${TASKS.length}   ·   Clues ${state.clues.length}/${CLUES.length}`, 640, 250, 22, '#e8dcc0', 'center');
  if (best > 0) text(ctx, `Best score: ${best}`, 640, 282, 18, '#8fd18a', 'center');
  text(ctx, 'Feats earned:', 640, 330, 20, '#c9b98a', 'center', 'Georgia, serif', 'bold');
  const feats = FEATS.filter((f) => state.feats.includes(f.id));
  if (feats.length === 0) text(ctx, 'None yet — the night keeps its secrets.', 640, 362, 17, '#8a8f99', 'center');
  feats.forEach((f, i) => {
    text(ctx, `★ ${f.name} — ${f.text}`, 640, 362 + i * 28, 17, '#ffe9a8', 'center');
  });
  text(ctx, 'CLICK or press ENTER to try the night again', 640, 640, 20, '#ffe9a8', 'center', 'Georgia, serif', 'bold');
}

function drawLogPanel(ctx, state) {
  ctx.fillStyle = 'rgba(5,5,10,0.72)';
  ctx.fillRect(0, 64, VIEW_W, 560);
  ctx.fillStyle = '#141821';
  rr(ctx, 240, 110, 800, 470, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8b45a';
  ctx.lineWidth = 2;
  rr(ctx, 240, 110, 800, 470, 12);
  ctx.stroke();
  text(ctx, "WREN'S LOG — everything found so far", 640, 150, 22, '#ffe9a8', 'center', 'Georgia, serif', 'bold');
  const entries = state.log.slice(-14);
  let y = 190;
  entries.forEach((line) => {
    y = wrap(ctx, `• ${line}`, 280, y, 720, 16, '#e8dcc0', 22) + 8;
  });
  if (entries.length === 0) text(ctx, 'Nothing yet.', 640, 200, 17, '#8a8f99', 'center');
  text(ctx, 'L or Esc to close  ·  the clock is paused while you read', 640, 552, 16, '#9fb4c8', 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.scale(dpr, dpr);

  return {
    draw(state, screen, best, time, feats, hover) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (screen === SCREEN_TITLE) {
        drawTitle(ctx, state, best, time);
        return;
      }
      if (screen === SCREEN_WIN || screen === SCREEN_LOSE) {
        drawEnd(ctx, state, best, screen === SCREEN_WIN);
        return;
      }
      drawScene(ctx, state, time);
      drawHud(ctx, state, time);
      drawInventory(ctx, state);
      if (screen === SCREEN_PLAY) drawHover(ctx, hover);
      if (screen === SCREEN_LOG) drawLogPanel(ctx, state);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(5,5,10,0.7)';
        ctx.fillRect(0, 64, VIEW_W, 560);
        text(ctx, 'PAUSED', 640, 340, 48, '#ffe9a8', 'center', 'Georgia, serif', 'bold');
        text(ctx, 'Esc or P to carry on  ·  the storm waits for no keeper, but it will wait for you', 640, 385, 18, '#e8dcc0', 'center');
      }
    },
  };
}
