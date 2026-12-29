# Video studio: read this first

This folder makes videos of any type from code. Read this page, then only the one guide you need. Do not read old films or all of `engine/`: that wastes tokens and is not needed.

## Make a video

0. **First time on this computer?** Run `npm run setup`. The 2D templates need recorded moves: [library/moves](library/moves/README.md).
1. **Understand.** Length, shape (wide, tall, square), type, mood, music, voices. Ask only what you cannot guess. Agree the plan before building, and show still pictures before any video.
2. **Choose a template.** `npm run video:new -- my-id "Title" --template NAME`

   | Template | For | Then read |
   | --- | --- | --- |
   | `fight-2d` | stickman fights, action, sport | [docs/2d.md](docs/2d.md) |
   | `story-2d` | people, feelings, walking, meeting | [docs/2d.md](docs/2d.md) |
   | `sword-2d` | sword fights, tears and drama by a lake or in a town | [docs/swords.md](docs/swords.md) |
   | `promo-glass` | ads for apps and services: chats, phone screens, big words | [docs/glass.md](docs/glass.md) |
   | `cinematic-3d` | real-looking places, vehicles, products | [docs/3d.md](docs/3d.md) |

   Nothing fits? Start from the nearest one. All work goes in `videos/my-id/`.
3. **Build it** by editing `story.mjs` or `film.mjs`, `project.json` and `sound.mjs`. Run `node videos/my-id/sound.mjs` after changing the action. Sound and music: [docs/sound.md](docs/sound.md).
4. **Check.** `npm run video:check -- my-id` names each mistake and its second. Fix every FIX line.
5. **Look.** `npm run video:sheet -- my-id 0.5,2,3.4` makes one picture of those moments. Open it and really look. Look at every contact, every cut and the last second.
6. **Show the user** the pictures and a short test (`npm run video:export -- my-id --seconds 3`). Wait for their yes before the full video.
7. **Full video.** `npm run video:export -- my-id --preset landscape --out exports/my-id/Title-v1.mp4`, then `npm run video:check -- my-id exports/my-id/Title-v1.mp4`.
8. **When the user says it is final,** copy it to `final-videos/` and add a row to `final-videos/LIST.md` (create it if missing). If it was a new type of video, ask: "Do you want to save this as a template?" See [docs/new-template.md](docs/new-template.md).

## Rules learned from the user

- People move like humans. Use the recorded moves in [library/moves](library/moves/README.md), never invented joint angles. No two people walk alike.
- Nothing floats, slides, jumps or glitches. Hands and feet really touch what they touch. Things are placed on something.
- Fighters travel and change sides. They do not stay in one place.
- 2D films look like films, not games: seen from the side, bright, the camera never circles people. Change the angle often and keep it moving gently, livelier in fights. No shot longer than about 6 seconds.
- Fights: real recorded steel, deep sound, and a last strike the body answers in the same moment.
- Each character keeps one voice and one pitch for the whole film. Feeling comes from the style, never from another voice.
- Ads: dark modern glass, slow enough to read, chats that look real.
- Footsteps and hits sound natural and come from the picture. Nearly silent just before the greatest moment.
- For goosebumps use a real music track, not synthesised music. Ask the user for one they may use.
- The length is exactly what was asked.
- Be honest: you cannot hear sound or watch motion. Say what you checked and ask the user to watch.
- The user prefers short answers in simple words.

## Safety

- Never change or delete a finished film's folder, `final-videos/`, any film marked `legacy` in its `project.json`, recordings or hand-edited Blender files. New ideas get a new folder or a new version name. Deleting always needs the user's yes to an exact list.
- Shared code in `engine/` is used by many videos. Add to it carefully, then run `npm test`.
- One render at a time. No paid services. Ask before any download or upload.
- Write the source and licence of every outside file in [assets/licenses/README.md](assets/licenses/README.md).
- New videos, songs, recordings and Mixamo files are private: `.gitignore` keeps them off GitHub. Never force them in.

## Map

`videos/` one folder per video · `templates/` starting points · `library/moves/` recorded human moves · `engine/2d` `engine/3d` `engine/glass` `engine/sound` tools · `assets/` shared 3D models and steel sounds · `docs/` guides · `exports/` drafts and tests · `final-videos/` only finished videos · `backups/` old copies, only on the owner's computer, never edit
