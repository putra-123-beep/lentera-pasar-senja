// The painted look of Pasar Senja, drawn fresh on the canvas every frame: a dusk sky,
// rooftop silhouettes, strings of coloured paper lanterns, the tea stall, the batik
// stall, a sate cart, a gamelan set, the Grand Lantern and, inside, the workshop.
// Nothing is an image file; every shape is a path, a gradient or a seeded speckle.
import { GROUND_Y, PALETTE, SCENE_H } from './config.js';
import { createRandom } from './random.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A paper lantern: ribbed body, caps, tassel, and a warm glow when it is lit. */
export function drawLanternShape(ctx, cx, cy, w, h, body, lit, glow) {
  if (lit) {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 1.1);
    g.addColorStop(0, glow);
    g.addColorStop(1, 'rgba(245,185,66,0)');
    ctx.fillStyle = g;
    ellipse(ctx, cx, cy, w * 1.1, h * 1.1);
  }
  ctx.fillStyle = '#7a2d12';
  ctx.fillRect(cx - w * 0.18, cy - h / 2 - 6, w * 0.36, 8);
  ctx.fillRect(cx - w * 0.14, cy + h / 2 - 2, w * 0.28, 6);
  const grad = ctx.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy);
  grad.addColorStop(0, shade(body, -30));
  grad.addColorStop(0.5, lit ? '#ffd97a' : body);
  grad.addColorStop(1, shade(body, -30));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,10,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, (w / 2) * Math.abs(i) / 2.4, h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + h / 2 + 4);
  ctx.lineTo(cx, cy + h / 2 + 18);
  ctx.stroke();
  ctx.fillStyle = '#f5b942';
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy + h / 2 + 18);
  ctx.lineTo(cx + 4, cy + h / 2 + 18);
  ctx.lineTo(cx, cy + h / 2 + 30);
  ctx.closePath();
  ctx.fill();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `rgb(${r},${g},${b})`;
}

/** Precompute the seeded sky: stars and fireflies that never move between runs. */
export function createArt(seed) {
  const rng = createRandom(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rng.range(0, 1280), y: rng.range(0, 190), r: rng.range(0.6, 1.8), p: rng.range(0, Math.PI * 2) });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i += 1) {
    fireflies.push({ x: rng.range(40, 1240), y: rng.range(230, 330), p: rng.range(0, Math.PI * 2), s: rng.range(0.4, 1) });
  }
  const cobbles = [];
  for (let i = 0; i < 70; i += 1) {
    cobbles.push({ x: rng.range(0, 1280), y: rng.range(258, 350), rx: rng.range(8, 22), ry: rng.range(3, 6) });
  }
  return { stars, fireflies, cobbles };
}

function drawSky(ctx, art, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.45, PALETTE.skyMid);
  g.addColorStop(0.75, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, SCENE_H);
  for (const s of art.stars) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + s.p));
    ctx.fillStyle = `rgba(255,244,214,${a.toFixed(2)})`;
    ellipse(ctx, s.x, s.y, s.r, s.r);
  }
  // The setting sun, low and orange behind the rooftops.
  const sun = ctx.createRadialGradient(185, 238, 6, 185, 238, 90);
  sun.addColorStop(0, 'rgba(255,214,120,0.95)');
  sun.addColorStop(0.5, 'rgba(255,150,60,0.55)');
  sun.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = sun;
  ellipse(ctx, 185, 238, 90, 90);
  ctx.fillStyle = '#ffcf7d';
  ellipse(ctx, 185, 240, 34, 34);
}

function drawRooftops(ctx) {
  ctx.fillStyle = '#2c1c4e';
  ctx.beginPath();
  ctx.moveTo(0, 252);
  ctx.lineTo(0, 218);
  ctx.lineTo(90, 196);
  ctx.lineTo(180, 218);
  ctx.lineTo(260, 200);
  ctx.lineTo(340, 222);
  ctx.lineTo(430, 198);
  ctx.lineTo(520, 220);
  ctx.lineTo(620, 202);
  ctx.lineTo(720, 222);
  ctx.lineTo(820, 200);
  ctx.lineTo(920, 220);
  ctx.lineTo(1020, 198);
  ctx.lineTo(1120, 220);
  ctx.lineTo(1280, 202);
  ctx.lineTo(1280, 252);
  ctx.closePath();
  ctx.fill();
  // A small dome and minaret far down the street, for the skyline.
  ctx.fillStyle = '#241740';
  ctx.beginPath();
  ctx.arc(1180, 200, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1152, 200, 56, 20);
  ctx.fillRect(1216, 158, 8, 62);
  ctx.beginPath();
  ctx.arc(1220, 156, 7, Math.PI, 0);
  ctx.fill();
  // Warm windows waking up along the street.
  ctx.fillStyle = 'rgba(255,200,110,0.85)';
  for (const [x, y] of [[120, 224], [300, 226], [470, 222], [660, 226], [880, 224], [1010, 226]]) {
    ctx.fillRect(x, y, 10, 12);
  }
}

function drawLanternStrings(ctx, t, lit) {
  const colours = ['#e74c3c', '#f5b942', '#1f7a72', '#e67e22', '#c0392b', '#2e86c1'];
  for (let row = 0; row < 2; row += 1) {
    const y0 = 34 + row * 34;
    const sag = 26 + row * 10;
    ctx.strokeStyle = 'rgba(20,10,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(640, y0 + sag * 2, 1280, y0 + (row === 0 ? 18 : 4));
    ctx.stroke();
    for (let i = 0; i < 14; i += 1) {
      const u = (i + 0.5) / 14;
      const x = u * 1280;
      const y = y0 + sag * 2 * 2 * u * (1 - u) + (row === 0 ? 18 : 4) * u;
      const sway = Math.sin(t * 0.9 + i * 1.3 + row) * 2;
      drawLanternShape(ctx, x + sway, y + 16, 15, 20, colours[(i + row * 3) % colours.length], lit, 'rgba(245,185,66,0.5)');
    }
  }
}

function drawGround(ctx, art, t, lit) {
  const g = ctx.createLinearGradient(0, 250, 0, SCENE_H);
  g.addColorStop(0, PALETTE.groundEdge);
  g.addColorStop(1, PALETTE.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 250, 1280, SCENE_H - 250);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (const c of art.cobbles) ellipse(ctx, c.x, c.y, c.rx, c.ry);
  ctx.fillStyle = 'rgba(255,190,100,0.10)';
  ctx.fillRect(0, 250, 1280, 3);
  for (const f of art.fireflies) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * f.s + f.p));
    ctx.fillStyle = `rgba(255,220,130,${a.toFixed(2)})`;
    ellipse(ctx, f.x + Math.sin(t * 0.5 + f.p) * 12, f.y + Math.cos(t * 0.7 + f.p) * 5, 2.2, 2.2);
  }
  if (lit) {
    const glow = ctx.createRadialGradient(840, 300, 10, 840, 300, 320);
    glow.addColorStop(0, 'rgba(255,200,110,0.28)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(520, 240, 640, 112);
  }
}

function drawTeaStall(ctx, t) {
  // Posts and striped awning.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(62, 168, 10, 160);
  ctx.fillRect(322, 168, 10, 160);
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.teal : PALETTE.cream;
    ctx.fillRect(58 + i * 34, 140, 34, 30);
  }
  ctx.fillStyle = PALETTE.tealDark;
  ctx.fillRect(58, 168, 274, 6);
  // Painted sign: TEH POCI.
  ctx.fillStyle = '#f7e8c8';
  roundRect(ctx, 120, 178, 150, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#7a2d12';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEH  POCI', 195, 197);
  // Counter with jars and a steaming teapot.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(58, 282, 274, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(66, 296, 258, 34);
  ctx.fillStyle = '#d98a3d';
  ellipse(ctx, 100, 272, 14, 12);
  ctx.fillStyle = '#2e86c1';
  ellipse(ctx, 140, 272, 14, 12);
  ctx.fillStyle = '#8e44ad';
  ellipse(ctx, 290, 272, 14, 12);
  // Teapot with a curl of steam.
  ctx.fillStyle = '#3d3d5c';
  ellipse(ctx, 235, 268, 16, 12);
  ctx.fillRect(229, 250, 12, 8);
  ctx.strokeStyle = 'rgba(247,232,200,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(235, 246);
  ctx.quadraticCurveTo(228 + Math.sin(t * 2) * 3, 232, 235, 220);
  ctx.stroke();
  // Glasses of tea on the counter.
  ctx.fillStyle = 'rgba(230,126,34,0.9)';
  ctx.fillRect(258, 268, 10, 14);
  ctx.fillRect(276, 268, 10, 14);
}

function drawBatikStall(ctx, state, t) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(406, 200, 8, 128);
  ctx.fillRect(540, 200, 8, 128);
  ctx.fillStyle = '#8e5a2b';
  ctx.fillRect(400, 196, 154, 10);
  const cloths = [
    { x: 414, c: '#1f4e79', m: '#f5b942' },
    { x: 452, c: '#7a2d12', m: '#f7e8c8' },
    { x: 490, c: '#1f7a72', m: '#ffd97a' },
  ];
  for (const cloth of cloths) {
    ctx.fillStyle = cloth.c;
    ctx.fillRect(cloth.x, 206, 34, 74);
    ctx.fillStyle = cloth.m;
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 2; c += 1) ellipse(ctx, cloth.x + 9 + c * 16, 220 + r * 22, 4, 4);
    }
    ctx.strokeStyle = cloth.m;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cloth.x + 2, 276);
    ctx.quadraticCurveTo(cloth.x + 17, 284, cloth.x + 32, 276);
    ctx.stroke();
  }
  // Table of folded cloths.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(404, 282, 146, 10);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(412, 292, 130, 36);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(420, 272, 40, 10);
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(466, 272, 40, 10);
  ctx.fillStyle = '#1f7a72';
  ctx.fillRect(512, 272, 28, 10);
  // Mochi the cat, hiding behind the cloth until she is found.
  if (state.flags.catKnown && !state.flags.catFound) {
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.moveTo(468, 252);
    ctx.lineTo(474, 236);
    ctx.lineTo(480, 252);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(486, 252);
    ctx.lineTo(492, 236);
    ctx.lineTo(498, 252);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(500, 320);
    ctx.quadraticCurveTo(516, 310 + Math.sin(t * 2) * 3, 512, 292);
    ctx.stroke();
  }
  if (state.flags.catFound) drawCat(ctx, 520, 330, t);
}

function drawFoodCart(ctx, t) {
  // A sate pushcart: two big wheels, a steaming pot, skewers.
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(578, 268, 118, 12);
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(586, 280, 102, 34);
  ctx.strokeStyle = '#3d3d5c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(606, 322, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(668, 322, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#3d3d5c';
  ellipse(ctx, 606, 322, 5, 5);
  ellipse(ctx, 668, 322, 5, 5);
  ctx.fillStyle = '#2c2c44';
  ellipse(ctx, 637, 260, 26, 14);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, 637, 256, 20, 8);
  ctx.strokeStyle = 'rgba(247,232,200,0.75)';
  ctx.lineWidth = 2.5;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(637 + dx, 244);
    ctx.quadraticCurveTo(637 + dx + Math.sin(t * 2.4 + dx) * 4, 228, 637 + dx, 212);
    ctx.stroke();
  }
  // Skewers fanned over the grill.
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(596 + i * 8, 262);
    ctx.lineTo(592 + i * 8, 246);
    ctx.stroke();
  }
  ctx.fillStyle = '#8e5a2b';
  ctx.fillRect(592, 244, 40, 6);
  ctx.fillStyle = '#f7e8c8';
  roundRect(ctx, 610, 286, 54, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#7a2d12';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SATE', 637, 300);
}

function drawGamelan(ctx) {
  // A low frame of bronze kettle gongs (kenong) and one big gong by the workshop.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(966, 296, 96, 10);
  ctx.fillRect(970, 306, 8, 26);
  ctx.fillRect(1050, 306, 8, 26);
  ctx.fillStyle = '#b08d3e';
  for (let i = 0; i < 3; i += 1) {
    const x = 982 + i * 28;
    ellipse(ctx, x, 292, 12, 8);
    ctx.fillStyle = '#8a6d2f';
    ellipse(ctx, x, 286, 4, 3);
    ctx.fillStyle = '#b08d3e';
  }
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1108, 300, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a6d2f';
  ellipse(ctx, 1108, 300, 20, 20);
  ctx.fillStyle = '#b08d3e';
  ellipse(ctx, 1108, 300, 7, 7);
}

function drawGrandLantern(ctx, state, t) {
  // The bamboo arch it hangs from, and the focal glow.
  ctx.strokeStyle = '#7a5a2b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(752, 336);
  ctx.quadraticCurveTo(760, 120, 840, 96);
  ctx.quadraticCurveTo(920, 120, 928, 336);
  ctx.stroke();
  ctx.strokeStyle = '#5d4420';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(760, 200);
  ctx.lineTo(920, 200);
  ctx.stroke();
  const lit = state.flags.lanternLit;
  if (lit) {
    const g = ctx.createRadialGradient(840, 150, 10, 840, 150, 190);
    g.addColorStop(0, 'rgba(255,205,110,0.55)');
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g;
    ellipse(ctx, 840, 150, 190, 190);
  }
  const sway = Math.sin(t * 0.8) * 3;
  ctx.strokeStyle = '#3a2a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(840, 96);
  ctx.lineTo(840 + sway, 108);
  ctx.stroke();
  drawLanternShape(ctx, 840 + sway, 160, 120, 150, '#c0392b', lit, 'rgba(255,205,110,0.8)');
  // Gold trim and a painted fish on its belly.
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(840 + sway, 160, 46, 58, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffd97a' : '#f5b942';
  ctx.beginPath();
  ctx.ellipse(840 + sway, 168, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(854 + sway, 168);
  ctx.lineTo(866 + sway, 160);
  ctx.lineTo(866 + sway, 176);
  ctx.closePath();
  ctx.fill();
}

function drawWorkshopFront(ctx) {
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1072, 150, 165, 186);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(1082, 160, 145, 176);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 1100; x < 1230; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 160);
    ctx.lineTo(x, 336);
    ctx.stroke();
  }
  // Warm light leaking around the door.
  ctx.fillStyle = 'rgba(255,190,100,0.85)';
  ctx.fillRect(1120, 196, 50, 140);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(1126, 202, 38, 134);
  ctx.fillStyle = '#f5b942';
  ellipse(ctx, 1158, 270, 3, 3);
  ctx.fillStyle = '#f7e8c8';
  roundRect(ctx, 1088, 168, 134, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#7a2d12';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BENGKEL LAMPION', 1155, 183);
  drawLanternShape(ctx, 1092, 210, 18, 24, '#e67e22', true, 'rgba(245,185,66,0.5)');
  drawLanternShape(ctx, 1218, 210, 18, 24, '#1f7a72', true, 'rgba(245,185,66,0.5)');
}

/** Sari: a young lantern seller, readable by her red selendang and dark bun.
 * Drawn at 1.4x so her silhouette — selendang, bun, batik skirt — still reads
 * when the frame is shrunk to a thumbnail. */
export function drawSari(ctx, x, y, dir, phase, walking, scale = 1.4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 0, 22, 5);
  const swing = walking ? Math.sin(phase) * 7 : 0;
  const bob = walking ? Math.abs(Math.sin(phase)) * -2 : 0;
  // Legs.
  ctx.strokeStyle = '#2c1c2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + swing, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Long batik skirt.
  ctx.fillStyle = '#1f7a72';
  ctx.beginPath();
  ctx.moveTo(-11, -36);
  ctx.lineTo(11, -36);
  ctx.lineTo(14, -2);
  ctx.lineTo(-14, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(-11, -20, 22, 2);
  // Cream blouse and arms.
  ctx.fillStyle = '#f7e8c8';
  roundRect(ctx, -10, -58 + bob, 20, 24, 7);
  ctx.fill();
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -54 + bob);
  ctx.lineTo(-14, -38 + (walking ? swing * 0.5 : 0));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -54 + bob);
  ctx.lineTo(14, -38 - (walking ? swing * 0.5 : 0));
  ctx.stroke();
  // The red selendang, fluttering behind her.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(-6, -56 + bob);
  ctx.quadraticCurveTo(-26, -50 + bob + Math.sin(phase * 1.3) * 3, -30 - Math.sin(phase) * 4, -38 + bob);
  ctx.quadraticCurveTo(-18, -44 + bob, -4, -46 + bob);
  ctx.closePath();
  ctx.fill();
  // Head, hair bun, gold pin.
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, 2, -66 + bob, 9, 10);
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(1, -69 + bob, 10, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, -8, -74 + bob, 5, 5);
  ctx.fillStyle = '#f5b942';
  ellipse(ctx, -8, -76 + bob, 1.6, 1.6);
  ctx.restore();
}

/** Pak Darno: white hair, black peci, batik shirt, behind his tea counter. */
export function drawDarno(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, 0, 2, 26, 5);
  // Batik shirt, seen above the counter.
  ctx.fillStyle = '#7a4a22';
  roundRect(ctx, -24, -52, 48, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#f7e8c8';
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) ellipse(ctx, -14 + c * 14, -40 + r * 14, 2.5, 2.5);
  }
  // Arms resting on the counter.
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-20, -44);
  ctx.lineTo(-28, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, -44);
  ctx.lineTo(28, -8);
  ctx.stroke();
  // Head with white side hair and a black peci.
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, 0, -64, 12, 13);
  ctx.fillStyle = '#f7f7f7';
  ellipse(ctx, -11, -64, 3, 5);
  ellipse(ctx, 11, -64, 3, 5);
  ctx.fillStyle = '#17102a';
  ctx.beginPath();
  ctx.arc(0, -70, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-12, -72, 24, 5);
  // Moustache and a slow, warm nod.
  ctx.strokeStyle = '#f7f7f7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -58 + Math.sin(t * 1.2) * 0.6);
  ctx.quadraticCurveTo(0, -55, 6, -58 + Math.sin(t * 1.2) * 0.6);
  ctx.stroke();
  ctx.restore();
}

/** Mochi, the old orange tabby, sitting curled with her tail wrapped round. */
export function drawCat(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, 0, 0, 16, 4);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, 0, -10, 15, 10);
  ellipse(ctx, 8, -22, 9, 9);
  ctx.beginPath();
  ctx.moveTo(2, -28);
  ctx.lineTo(4, -36);
  ctx.lineTo(8, -29);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -29);
  ctx.lineTo(13, -36);
  ctx.lineTo(16, -28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.quadraticCurveTo(-20, -2, -14, -12);
  ctx.stroke();
  ctx.fillStyle = '#17102a';
  ellipse(ctx, 5, -24, 1.6, 1.6);
  ellipse(ctx, 11, -24, 1.6, 1.6);
  ctx.restore();
}

/** The street scene: the whole night market in one painted frame. */
export function drawStreet(ctx, art, state, t) {
  drawSky(ctx, art, t);
  drawRooftops(ctx);
  drawLanternStrings(ctx, t, state.flags.lanternLit);
  drawGround(ctx, art, t, state.flags.lanternLit);
  drawTeaStall(ctx, t);
  drawDarno(ctx, 195, 282, t);
  drawBatikStall(ctx, state, t);
  drawFoodCart(ctx, t);
  drawGamelan(ctx);
  drawWorkshopFront(ctx);
  drawGrandLantern(ctx, state, t);
}

function drawWorkshopInterior(ctx, state, t) {
  // Warm plank walls and a beam ceiling.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#5d3a1e');
  g.addColorStop(1, '#3a2412');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, SCENE_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, SCENE_H);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c1a0c';
  ctx.fillRect(0, 0, 1280, 18);
  ctx.fillStyle = 'rgba(255,190,100,0.12)';
  ctx.fillRect(0, 250, 1280, 102);
  // Street light spilling under the exit door.
  const doorGlow = ctx.createLinearGradient(58, 0, 213, 0);
  doorGlow.addColorStop(0, 'rgba(255,170,80,0)');
  doorGlow.addColorStop(0.5, 'rgba(255,170,80,0.25)');
  doorGlow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = doorGlow;
  ctx.fillRect(58, 140, 155, 196);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(58, 138, 155, 198);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(68, 148, 135, 188);
  ctx.strokeStyle = 'rgba(245,185,66,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 148, 135, 188);
  ctx.fillStyle = '#f5b942';
  ellipse(ctx, 188, 248, 4, 4);
  // Hanging lanterns, each a different market colour.
  const hanging = [
    { x: 330, c: '#e74c3c' },
    { x: 520, c: '#f5b942' },
    { x: 980, c: '#1f7a72' },
    { x: 1150, c: '#e67e22' },
  ];
  for (const h of hanging) {
    ctx.strokeStyle = '#2c1a0c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(h.x, 18);
    ctx.lineTo(h.x, 44);
    ctx.stroke();
    drawLanternShape(ctx, h.x, 72, 44, 56, h.c, true, 'rgba(245,185,66,0.45)');
  }
  // A half-finished lantern still on its string: bamboo ribs, paper half-glued.
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 18);
  ctx.lineTo(640, 40);
  ctx.stroke();
  ctx.strokeStyle = '#a9803e';
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(640, 68, 10 + Math.abs(i) * 5, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(247,232,200,0.9)';
  ctx.beginPath();
  ctx.ellipse(640, 68, 10, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tools on the wall above the bench: a hammer, a saw, a coil of rattan.
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(320, 118);
  ctx.lineTo(320, 152);
  ctx.stroke();
  ctx.fillStyle = '#5a5a6a';
  ctx.fillRect(306, 112, 28, 10);
  ctx.fillStyle = '#8a8a9a';
  ctx.beginPath();
  ctx.moveTo(360, 128);
  ctx.lineTo(404, 128);
  ctx.lineTo(404, 142);
  ctx.lineTo(360, 142);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(404, 124, 12, 20);
  ctx.strokeStyle = '#a9803e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(458, 132, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(458, 132, 8, 0, Math.PI * 2);
  ctx.stroke();
  // A shelf of paint jars and a small lantern on the far wall.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(950, 108, 290, 8);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(962, 116, 8, 14);
  ctx.fillRect(1220, 116, 8, 14);
  ctx.fillStyle = '#2e86c1';
  ellipse(ctx, 1020, 98, 10, 10);
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 1060, 98, 10, 10);
  ctx.fillStyle = '#1f7a72';
  ellipse(ctx, 1100, 98, 10, 10);
  drawLanternShape(ctx, 1200, 88, 26, 32, '#e67e22', false, '');
  // The workbench: tools, paint pots, half-finished lanterns.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(285, 286, 225, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(293, 298, 12, 38);
  ctx.fillRect(490, 298, 12, 38);
  ctx.fillStyle = '#d8c49a';
  ctx.fillRect(300, 262, 60, 6);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(300, 268, 60, 4);
  drawLanternShape(ctx, 400, 252, 34, 42, '#e67e22', false, '');
  drawLanternShape(ctx, 452, 256, 28, 36, '#2e86c1', false, '');
  ctx.fillStyle = '#8e44ad';
  ellipse(ctx, 480, 276, 8, 7);
  ctx.fillStyle = '#1f7a72';
  ellipse(ctx, 320, 276, 8, 7);
  // A paint pot with a brush in it, on the bench.
  ctx.fillStyle = '#8e44ad';
  roundRect(ctx, 362, 268, 18, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#c39bd3';
  ctx.fillRect(364, 270, 14, 4);
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(371, 270);
  ctx.lineTo(384, 244);
  ctx.stroke();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(382, 238, 6, 9);
  // The chest: brass bands, and an open lid when the key has turned.
  ctx.fillStyle = '#5d3a1a';
  roundRect(ctx, 685, 236, 215, 100, 10);
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  roundRect(ctx, 685, 236, 215, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#b08d3e';
  ctx.fillRect(720, 236, 10, 100);
  ctx.fillRect(855, 236, 10, 100);
  ctx.fillRect(780, 236, 16, 22);
  if (state.flags.chestOpen) {
    // The chest stands open: a dark hollow inside, the lid swung straight up
    // behind it (its inside face, pale wood, rimmed, brass-banded — not a
    // tilted board), clear brass hinges on the back joint, and the oil tin
    // sitting in the hollow where Sari never covers it.
    ctx.fillStyle = '#160d05';
    roundRect(ctx, 693, 240, 199, 28, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,185,66,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#8a5a30';
    roundRect(ctx, 684, 164, 216, 72, 8);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#b08d3e';
    ctx.fillRect(720, 164, 8, 72);
    ctx.fillRect(856, 164, 8, 72);
    ctx.fillStyle = '#b08d3e';
    ctx.fillRect(726, 230, 12, 12);
    ctx.fillRect(850, 230, 12, 12);
    ctx.fillStyle = '#2c1a0c';
    ellipse(ctx, 732, 236, 2.5, 2.5);
    ellipse(ctx, 856, 236, 2.5, 2.5);
    ctx.fillStyle = 'rgba(255,205,110,0.35)';
    ellipse(ctx, 792, 252, 62, 10);
    ctx.fillStyle = '#c0392b';
    roundRect(ctx, 822, 224, 36, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#8e2418';
    ctx.fillRect(822, 224, 36, 6);
    ctx.fillStyle = '#f5b942';
    ctx.fillRect(830, 234, 20, 7);
    ctx.strokeStyle = '#8e2418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(858, 230);
    ctx.lineTo(866, 222);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#2c1a0c';
    ctx.beginPath();
    ctx.arc(792, 272, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b08d3e';
    ellipse(ctx, 792, 272, 4, 4);
  }
  // The woven mat, askew once the key beneath it is gone.
  ctx.save();
  ctx.translate(800, 333);
  if (state.flags.keyFound) ctx.rotate(0.06);
  ctx.fillStyle = '#a9803e';
  roundRect(ctx, -110, -16, 220, 32, 6);
  ctx.fill();
  ctx.strokeStyle = '#7a5a2b';
  ctx.lineWidth = 2;
  for (let i = -4; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 22, -16);
    ctx.lineTo(i * 22, 16);
    ctx.stroke();
  }
  ctx.restore();
}

/** The workshop scene: warm wood, hanging lanterns, bench, chest and mat. */
export function drawWorkshop(ctx, art, state, t) {
  drawWorkshopInterior(ctx, state, t);
}

/** A satchel icon, drawn small: brass key, red oil tin, or flint striker. */
export function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'key') {
    ctx.strokeStyle = '#f5b942';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, -4, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(14, -4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(10, 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(14, 3);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#c0392b';
    roundRect(ctx, -12, -8, 24, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#8e2418';
    ctx.fillRect(-12, -8, 24, 5);
    ctx.strokeStyle = '#8e2418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -4);
    ctx.lineTo(20, -12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.quadraticCurveTo(-20, -8, -14, -14);
    ctx.stroke();
    ctx.fillStyle = '#f5b942';
    ctx.fillRect(-6, 0, 12, 6);
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#7a7a8a';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(10, -8);
    ctx.lineTo(14, -2);
    ctx.lineTo(-8, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.moveTo(14, -12);
    ctx.lineTo(17, -4);
    ctx.lineTo(24, -4);
    ctx.lineTo(19, 1);
    ctx.lineTo(21, 9);
    ctx.lineTo(14, 4);
    ctx.lineTo(9, 10);
    ctx.lineTo(11, 2);
    ctx.lineTo(4, 1);
    ctx.lineTo(10, -4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
