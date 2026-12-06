// Pointer and keyboard input, translated into canvas pixels. The mouse is the whole
// game: moving it asks what answers back (the tooltip and the pointer cursor), and
// clicking sends Sari walking. Keys are only shortcuts: M for sound, Escape to put
// an item back in the satchel, 1-3 to pick one up.
import { H, W } from './config.js';

export function createInput(canvas, world, audio) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  function onMove(event) {
    const point = toCanvas(event);
    world.hoverAt(point.x, point.y);
    canvas.style.cursor = world.state.hover ? 'pointer' : 'default';
  }

  function onDown(event) {
    audio.wake();
    const point = toCanvas(event);
    const sounds = world.clickAt(point.x, point.y);
    for (const name of sounds) audio[name]();
  }

  function onKey(event) {
    if (event.key === 'm' || event.key === 'M') {
      audio.wake();
      world.state.muted = audio.toggleMute();
    } else if (event.key === 'Escape') {
      world.state.selected = null;
    } else if (event.key >= '1' && event.key <= '3') {
      const index = Number(event.key) - 1;
      const id = world.state.inventory[index];
      if (id) world.state.selected = world.state.selected === id ? null : id;
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('keydown', onKey);

  return {
    destroy() {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    },
  };
}
