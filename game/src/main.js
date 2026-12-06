// Boot and the one loop: input is read on every pointer event, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between three screens: title, play and won.
//
// ?seed=N fixes the sky's stars and fireflies. ?shot=cover|talk|puzzle|ending (with
// &seed=N) stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createWorld } from './world.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
// Test hook: the live playtest reads state through window.__world.
window.__world = world;
const audio = createAudio();
const renderer = createRenderer(canvas, seed);

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, world, audio);
  let accumulator = 0;
  let last = performance.now();
  let lastAnnounced = '';

  // Screen readers (and anyone watching the page's text) hear each new dialogue line.
  function announce() {
    const d = world.state.dialogue;
    const text = d ? `${d.speaker}: ${d.text}` : '';
    if (text !== lastAnnounced) {
      lastAnnounced = text;
      status.textContent = text === '' ? 'Pasar Senja. Click a stall, a door, or the Grand Lantern.' : text;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const frameDt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += frameDt;
    audio.ambient(frameDt);
    while (accumulator >= STEP) {
      const sounds = world.step(STEP);
      for (const name of sounds) {
        if (name === 'win') audio.win();
        else audio[name]();
      }
      accumulator -= STEP;
    }
    renderer.draw(world.state, world);
    announce();
  }

  status.textContent = 'Pasar Senja. Sari and the Last Lantern. Click anywhere to begin.';
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
