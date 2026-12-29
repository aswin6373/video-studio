# Recorded human moves

Use the exact name, for example `mia.do(2, 'Backflip')`. Seconds is the full clip. Travel is in body heights (+ forward). Joints are in `moves.json`: do not open it, it is 2.7 MB.

**Everyday:** Walking, Fast Run (use `goTo`) · Sprint .5 s loop · Run To Stop .9 s, +.45 · Running Turn 180 .65 s, turns round, use `{about:true}` · Injured Walk Backwards 1.65 s, -.8 · Step Backward .8 s, -.4 · Shaking Hands 2 4.4 s · Male Action Pose, one still pose · Crawling 1.8 s, +.5

**Attacks (`attack`)**

| Move | Lands with | Usual target |
| --- | --- | --- |
| Jab Cross | Lhand, then Rhand .25 s later | head |
| Hook Punch | Rhand | jaw, belly |
| Uppercut | Lhand | jaw |
| Uppercut Jab | Lhand, then Rhand .6 s later | chest, jaw |
| Punch To Elbow Combo | Lhand, then Rhand | chest |
| Roundhouse Kick | Rfoot | head |
| Martelo 2 | Lfoot, fast high kick | head |
| Flying Kick | Lfoot, jumps forward 1.2 | head |
| Meia Lua De Compasso | Rfoot, spinning, big and low | chest |
| Kicking | Lfoot | belly |
| Knee Jab | Rknee | belly |
| Leg Sweep | Rfoot | ankle |

Longer combos to play with `do`: Flying Knee Punch Combo 2.7 s, +2.2 · Knee Jabs To Uppercut 5.7 s

**Reactions (`react`):** Head Hit · Stomach Hit · Receiving An Uppercut (steps back) · Knocked Out (falls after 1.1 s) · Stunned (drops after 1 s) · Stumble Backwards (staggers, falls after 1 s)

**Defence and movement:** Right Block (up after .35 s) · Dodging 2.2 s · Esquiva 1 4.6 s, low capoeira dodge · Fighting Idle (use `guardUp`) · Backflip 2.15 s, stays in place, then `.stand(start + 2.15)`, keep 250 units of free space · Run To Flip 2.2 s · Sprinting Forward Roll 1.2 s, +3.2 · Getting Up 2.7 s, from lying on the back

## Swords

Kept in `swords.json`, for `sword-2d` only. Use the short names in [docs/swords.md](../../docs/swords.md), or a file of the pack as `'@great sword slash (3)'`. Also: Thrust Slash · Hard Landing · Kneeling Down · Crouch Idle 03 Looking Over · Unarmed Idle Looking Ver. 1.

First time: on Mixamo search **Great Sword Pack**, download it (FBX Binary, Without Skin, 60 fps) as `Great Sword Pack.zip` into `library/moves/source/`, with the five single moves above and, for the template, Sprinting Forward Roll, Running Turn 180 and Injured Walk Backwards. Run `npm run moves:add`, then `npm run moves:swords`.

## First time

The moves are not included, because Adobe's terms do not allow sharing the raw files. Adding your own is free:

1. Sign in at [mixamo.com](https://www.mixamo.com) with a free Adobe account and choose any character.
2. Search for each name below. Several moves can share a name, so pick the one that matches the description above.
3. Download with **FBX Binary, Without Skin, 60 frames per second**, and "In Place" off. Leave the file name as it is.
4. Put the files in `library/moves/source/` and run `npm run moves:add`.

| Template | Moves it needs |
| --- | --- |
| `story-2d` | Walking, Shaking Hands 2, Fighting Idle |
| `fight-2d` | those three, and Jab Cross, Right Block, Hook Punch, Stomach Hit, Roundhouse Kick, Knocked Out |

Add `Fast Run` for running. If your clip has another name, rename the file to the name in this list. Another version of a move can land at another time: if `video:check` says a blow misses, change its time in `BLOWS` in `engine/2d/story.mjs`.

## Add a move

The user downloads it from Mixamo (free Adobe account): FBX Binary, Without Skin, 60 fps, "In Place" off. Put it in `library/moves/source/`, run `npm run moves:add`, add a line above. For a new attack also add its landing time to `BLOWS` in `engine/2d/story.mjs`.

Mixamo's terms allow the moves inside videos. Do not publish the raw files, `moves.json` or `swords.json`: all are kept out of Git.
