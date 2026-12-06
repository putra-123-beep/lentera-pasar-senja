# Pasar Senja — Sari and the Last Lantern

![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/putra-123-beep/lentera-pasar-senja/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/putra-123-beep/lentera-pasar-senja/reward.svg)

A point-and-click tale from an Indonesian night market, made for the
[Best Point and Click Game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

Dusk settles over Pasar Senja and the Grand Lantern has gone dark. Sari, a young
lantern seller in her red selendang, has until midnight to light it — or the
market fades: stalls, songs, all of it.

Walk the market with the mouse. Talk to Pak Darno at his tea stall — he
remembers everything you have done, and what he tells you changes after every
step. Lift the woven mat in the lantern workshop, open the locked chest, find
his lost cat Mochi behind the batik stall, and bring oil and a spark to the
Grand Lantern before the night runs out.

- A painted night market: tea stall, batik stall, sate cart, gamelan, strings
  of coloured lanterns, and the Grand Lantern itself.
- A story-driven puzzle chain: key under the mat, oil in the chest, the cat,
  then oil first and a spark second.
- An NPC who remembers: Pak Darno's dialogue changes after each thing you do.
- Sari walks to whatever you click; the cursor and tooltip always say what
  answers back.
- All art is drawn procedurally on canvas, all sound is synthesised with
  WebAudio — no files, no network.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Click anywhere to begin.
`M` toggles sound, `Esc` puts an item back in the satchel, `1`–`3` pick a
satchel item.

## Screenshots

The four staged shots live in `screenshots/`:

- `1-cover.jpg` — the market, Sari, three labelled hotspots, a dialogue line,
  and a satchel holding the oil tin and the flint striker.
- `2-talk.jpg` — Sari talking with Pak Darno.
- `3-puzzle.jpg` — the workshop chest, open, the oil found.
- `4-ending.jpg` — the Grand Lantern lit, the whole market glowing.

Each was staged with `?shot=cover|talk|puzzle|ending&seed=1` and taken in
headless Chromium at 1280×480.

## Layout

```
game/
  index.html
  src/
    main.js       boot and the one loop
    config.js     measurements, palette, hotspots, items
    random.js     seeded random for the sky
    audio.js      WebAudio: gamelan plucks, footsteps, pour, spark, win
    art.js        the painted market, workshop, characters, icons
    world.js      state: walking, clicks, dialogue, scenes
    dialogue.js   every line; Pak Darno remembers
    puzzles.js    the puzzle chain rules
    input.js      mouse and keyboard
    render.js     one draw call per frame
    shots.js      the four staged screenshot scenes
main.ts           hands the entry in (copies game/ + screenshots/, writes dossier.json)
serve.ts          tiny static server for local play
vendor/           makefun-game.ts, the kit's dossier library, unchanged
```

## License

MIT — see `LICENSE`.
