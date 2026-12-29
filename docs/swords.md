# Sword films

For `sword-2d`. The bodies and the direction of every blade come from recordings, and two blades really meet at the moment you name. Drawing, lens and check are the same as in [2d.md](2d.md). Missing moves? [First time](../library/moves/README.md#swords).

Files: `story.mjs` who does what and the camera · `film.mjs` place, mood, tears · `sound.mjs`.

## People

`story.actor({id, look, x, face})`, and if wanted: `size` 1 · `blade` .66 (length in body heights) · `heavy` (wide blade) · `mask` face cloth · `hat` straw hat · `bun` · `armed:false` no sword · `pace` · `strap:false`.
Looks: `shadow dark gold` (ink), `pale ash mist snow` (white), `folk spirit`. A new person: `look:{...swordLooks.pale, band:['#2e8f8a','#1b5f60']}` from `engine/2d/swordsman.mjs`. Two people never share a look in one film.

## Moves (times are action seconds)

- `a.do(at, name, {loop, from, speed, fade, about})`. Short names are in `MOVES`: idle walk back run turn quickTurn block held jolt hurt hurtBack duck dieBack dieFront kick land kneel look roll flip. Any recorded move works too.
- `a.run(at, x, arrive)`, `a.walk(at, x, arrive)`, `a.at(time, x, from)` be at x, `a.push(from, until, dx)` a real slide, `a.stand(at)`, `a.guard(at)`, `a.lands(at, force)` body or feet hit the ground.
- `a.swing(at, name, {lead, speed})` the blade arrives at `at`. Names: slash cross round third wide high low leap slide spin thrust.
- `clash(at, a, b, {from, gap, power, push})` steel meets steel. Both must swing or `block` at that time. `who` closes the distance during `from`..`at`.
- `cut(at, a, b, {power, gap, part})` reaches the body. **Power 1.2 or more is the great cut:** the sound goes nearly silent before it. `kick(at, a, b)` · `miss(at, a, b)`.
- `slow:[[moment, speed, before, after]]` in `createSwordStory` is slow motion.

The body must answer in the same moment: `b.do(CUT+.015, 'dieBack', {from:.12, fade:.10})`, then stumble, then fall. Never later.

## Camera

Always from the side. `shot(from, on, {zoom, ground, level, offset, yaw, pitch, roll, hand})`. `on`: `'all'`, `['Ren','Oro']`, `'Ren'`, or `'Ren.head'` for a face (zoom 7 to 10). Values: a number, `[start, end]` or `[[time, value], ...]`. Everyone named always fits. Blows shake it by themselves. Keep `yaw` within 12 and `pitch` within 15: it leans, it never circles people.

## Look and feeling

`renderSwords(ctx, story, {place, mood, talk, wear, weep, behind, over, screen})`
- `place`: redLake, rainLake, dayLake, morningLake, town. Add your own in `engine/2d/places.mjs`. `underwater` there draws the world below a lake.
- `mood:(f,c)=>` calm, angry, cold, sad, fear. `weep:{Mia:3.5}` starts real tears. `talk`: from `createTalk`, see [2d.md](2d.md).
- `wear:(f,c)=>({sword:'back', hat, mask, shut, alpha})` changes a person during the film.

## Check

`video:check` names blades that pass each other and feet that slide. If a foot slides, move the `x` or the time of the `at` before it, or start `from` earlier. Look at the frame of every clash, and the frames just before, at and after the great cut.

Not included: the painted hero portrait and the one-off scenes of the Boy from the Lake films. Close-ups use the same drawn figure, enlarged.
