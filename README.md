# Video studio

Make videos from code: 2D stories and fights, 3D scenes, and more types as they are added. You describe the video, an AI builds it from a template, and your computer draws every frame. No paid services are needed to draw or export.

![Three of the templates](docs/templates.jpg)

## Set up once

You need [Node 22 or newer](https://nodejs.org), Google Chrome and [FFmpeg](https://ffmpeg.org).

```bash
npm ci
```

```bash
npm run setup
```

`setup` tells you if something is missing. Made and tested on a Mac with Apple Silicon. Windows and Linux have not been tested.

**2D videos with people** also need recorded human moves. They are free, but Adobe does not allow sharing them here, so you download your own: [how to add moves](library/moves/README.md). The 3D and glass ad templates work right away.

## Make a video

**With an AI:** open this folder in your AI tool and say what you want, for example:

> Make a 20-second wide video. A girl runs to her grandfather at sunset and they hold hands. Happy, soft music.

The AI reads [AGENTS.md](AGENTS.md), picks a template, shows you pictures and a short test, and makes the full video after your yes.

**By hand:**

```bash
npm run video:new -- my-video "My title" --template cinematic-3d
npm run video:preview -- my-video
npm run video:check -- my-video
npm run video:export -- my-video --preset landscape
```

| Template | For |
| --- | --- |
| `fight-2d` | stickman fights and action |
| `story-2d` | people, feelings, walking, meeting |
| `sword-2d` | sword fights and drama |
| `promo-glass` | ads with chats, phone screens and big words |
| `cinematic-3d` | real-looking places and vehicles |

## Folders

| Folder | What is inside |
| --- | --- |
| `videos` | One folder for each video. Two examples are included. Your own stay on your computer |
| `templates` | Small working videos to start from |
| `library` | Recorded human moves |
| `engine` | Shared tools: 2D, 3D, camera, light, sound, export |
| `assets` | Shared 3D models, and [where everything came from](assets/licenses/README.md) |
| `blender` | Scripts that make the 3D models |
| `scripts`, `tests` | The commands above, and automatic checks. Run `npm test` after changing shared tools |
| `docs` | Guides: [2D](docs/2d.md), [swords](docs/swords.md), [glass ads](docs/glass.md), [3D](docs/3d.md), [sound](docs/sound.md), [export](docs/exporting.md), [new templates](docs/new-template.md) |
| `exports` | Drafts and tests, made when you export |
| `final-videos` | Finished videos only |

## Examples

`videos/lantern` is a five-second 3D product shot. `videos/last-red-tree` is a complete 30-second 2D film with its own drawn people. Make its sound first:

```bash
node videos/last-red-tree/audio/compose.mjs
```

```bash
npm run video:preview -- last-red-tree
```

## Licence

[MIT](LICENSE). You may use, change and share everything in this repository, also for business. Keep the copyright notice. Mixamo moves and any music you add have their own terms.
