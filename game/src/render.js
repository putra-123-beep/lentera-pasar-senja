// The renderer: one draw call paints the whole frame — the painted scene, Sari and
// Pak Darno, the hotspot glows and labels, the dialogue bar, the satchel strip and
// the tooltip. The title and ending screens are painted over the same live scene.
import { DIALOG_H, DIALOG_Y, GROUND_Y, H, INV_H, INV_Y, PALETTE, SCENE_H, W } from './config.js';
import { createArt, drawItemIcon, drawSari, drawStreet, drawWorkshop } from './art.js';
import { ITEMS } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Wrap text to fit a width; returns the lines. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas, seed) {
  // The backing store must match the logical scene, or the browser stretches a
  // 300x150 default canvas over the whole window and only a corner shows.
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const art = createArt(seed);

  function drawHotspotMarks(state) {
    const spots = state.scene === 'street'
      ? [
          { id: 'lantern', x: 745, y: 42, w: 190, h: 226, label: 'Examine the Grand Lantern' },
          { id: 'tea', x: 55, y: 138, w: 285, h: 200, label: 'Talk to Pak Darno' },
          { id: 'workshop', x: 1072, y: 158, w: 165, h: 180, label: 'Enter the lantern workshop' },
        ]
      : [
          { id: 'mat', x: 690, y: 316, w: 220, h: 34, label: 'Lift the woven mat' },
          { id: 'chest', x: 685, y: 212, w: 215, h: 118, label: state.flags.chestOpen ? 'The open chest' : 'Open the locked chest' },
          { id: 'exit', x: 58, y: 138, w: 155, h: 198, label: 'Step out to the street' },
        ];
    const wanted = state.shotHighlight === 'all'
      ? spots.map((s) => s.id)
      : state.hover && state.hover.kind === 'hotspot'
        ? [state.hover.id]
        : state.shotHighlight
          ? [state.shotHighlight]
          : [];
    for (const spot of spots) {
      if (!wanted.includes(spot.id)) continue;
      const pulse = 0.5 + 0.3 * Math.sin(state.time * 3);
      ctx.strokeStyle = `rgba(245,185,66,${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 14px Georgia, serif';
      const tw = ctx.measureText(spot.label).width;
      const lx = Math.max(8, Math.min(W - tw - 28, spot.x + spot.w / 2 - tw / 2 - 10));
      const ly = spot.y - 26;
      ctx.fillStyle = 'rgba(23,16,42,0.88)';
      roundRect(ctx, lx, ly, tw + 20, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#ffd97a';
      ctx.textAlign = 'left';
      ctx.fillText(spot.label, lx + 10, ly + 15);
    }
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.dialogBg;
    roundRect(ctx, 16, DIALOG_Y, W - 32, DIALOG_H, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const d = state.dialogue;
    if (!d) {
      ctx.fillStyle = 'rgba(247,232,200,0.55)';
      ctx.font = 'italic 15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('Click a stall, a door, or the Grand Lantern — Sari will walk over.', 32, DIALOG_Y + 36);
      return;
    }
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.speaker, 32, DIALOG_Y + 21);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = '16px Georgia, serif';
    const lines = wrapText(ctx, d.text, W - 90);
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 32, DIALOG_Y + 42 + i * 18));
    if (d.queue.length > 0) {
      ctx.fillStyle = '#ffd97a';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('▼', W - 34, DIALOG_Y + 44);
    }
  }

  function drawSatchel(state, world) {
    ctx.fillStyle = '#241a3d';
    ctx.fillRect(0, INV_Y, W, INV_H);
    ctx.fillStyle = 'rgba(245,185,66,0.25)';
    ctx.fillRect(0, INV_Y, W, 2);
    ctx.fillStyle = '#f5b942';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('SATCHEL', 16, INV_Y + 33);
    if (state.inventory.length === 0) {
      ctx.fillStyle = 'rgba(247,232,200,0.5)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText('empty — Sari carries only her red selendang', 96, INV_Y + 33);
    }
    state.inventory.forEach((id, i) => {
      const rect = world.slotRect(i);
      const selected = state.selected === id;
      ctx.fillStyle = selected ? 'rgba(245,185,66,0.35)' : 'rgba(247,232,200,0.10)';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd97a' : 'rgba(247,232,200,0.35)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.stroke();
      drawItemIcon(ctx, id, rect.x + rect.w / 2, rect.y + 17, 1);
      ctx.fillStyle = '#f7e8c8';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, rect.x + rect.w / 2, rect.y + rect.h - 5);
    });
    // Sound toggle, top right of the strip.
    ctx.fillStyle = 'rgba(247,232,200,0.10)';
    roundRect(ctx, W - 116, INV_Y + 10, 100, 36, 8);
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.muted ? '♪ muted (M)' : '♪ sound (M)', W - 66, INV_Y + 33);
  }

  function drawTooltip(state) {
    const hover = state.hover;
    if (!hover || !hover.label) return;
    ctx.font = 'bold 14px Georgia, serif';
    const tw = ctx.measureText(hover.label).width;
    let x = hover.x + 16;
    let y = hover.y - 34;
    if (x + tw + 20 > W) x = hover.x - tw - 30;
    if (y < 8) y = hover.y + 20;
    ctx.fillStyle = 'rgba(23,16,42,0.92)';
    roundRect(ctx, x, y, tw + 20, 24, 8);
    ctx.fill();
    ctx.strokeStyle = '#f5b942';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.textAlign = 'left';
    ctx.fillText(hover.label, x + 10, y + 17);
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(23,16,42,0.62)';
    ctx.fillRect(0, 0, W, SCENE_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('PASAR SENJA', W / 2, 132);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Sari and the Last Lantern', W / 2, 168);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = 'rgba(247,232,200,0.85)';
    ctx.fillText('A point-and-click tale from an Indonesian night market', W / 2, 200);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'bold 18px Georgia, serif';
    const blink = 0.6 + 0.4 * Math.sin(state.time * 2.5);
    ctx.fillStyle = `rgba(247,232,200,${blink.toFixed(2)})`;
    ctx.fillText('Click anywhere to begin', W / 2, 258);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = 'rgba(247,232,200,0.6)';
    ctx.fillText('Walk with the mouse · Talk, pick up, and use what you find · M toggles sound', W / 2, 292);
  }

  function drawWon(state) {
    ctx.fillStyle = 'rgba(255,190,90,0.16)';
    ctx.fillRect(0, 0, W, SCENE_H);
    ctx.fillStyle = 'rgba(23,16,42,0.55)';
    ctx.fillRect(0, 0, W, SCENE_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('The market glows again.', W / 2, 140);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Pasar Senja will not fade tonight — thanks to Sari, Pak Darno, and Mochi.', W / 2, 178);
    const blink = 0.6 + 0.4 * Math.sin(state.time * 2.5);
    ctx.fillStyle = `rgba(247,232,200,${blink.toFixed(2)})`;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Click to play again', W / 2, 258);
  }

  function draw(state, world) {
    ctx.clearRect(0, 0, W, H);
    if (state.scene === 'street') drawStreet(ctx, art, state, state.time);
    else drawWorkshop(ctx, art, state, state.time);
    const sari = state.sari;
    drawSari(ctx, sari.x, GROUND_Y, sari.dir, sari.phase, sari.walking);
    if (state.screen !== 'title') drawHotspotMarks(state);
    drawDialogue(state);
    drawSatchel(state, world);
    if (state.screen !== 'title') drawTooltip(state);
    if (state.screen === 'title') drawTitle(state);
    if (state.screen === 'won') drawWon(state);
  }

  return { draw };
}
