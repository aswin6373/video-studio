# Preview, export and media tools

```bash
npm run video:preview -- my-id
npm run video:sheet -- my-id 1,3,5
npm run video:export -- my-id --seconds 3
npm run video:export -- my-id --preset landscape --out exports/my-id/Title-v1.mp4
npm run video:check -- my-id exports/my-id/Title-v1.mp4
```

- `video:preview` opens a local player. Reload after an edit, restart after adding a video. Control-C stops it. `--port 4174` if the port is busy.
- `video:sheet` makes one picture of chosen moments. `video:render` makes a silent file; `--samples 1,3,1` draws only those moments and proves that the same moment always looks the same.
- `video:export` draws the picture and mixes the sound. `--from 6 --seconds 3` takes a part.
- Files go to `exports/ID/`. An existing file is never overwritten: choose a new name.
- `--encoder auto` uses the Mac's fast encoder when possible, otherwise software. `--encoder cpu` forces software.

| Preset | Size | Frames a second | Use |
| --- | --- | --- | --- |
| wide-fast | 960 × 540 | 24 | testing wide videos |
| fast | 540 × 960 | 24 | testing tall videos |
| standard | 720 × 1280 | 30 | tall |
| vertical | 1080 × 1920 | 30 | Full HD tall |
| landscape | 1920 × 1080 | 30 | Full HD wide |
| square | 1080 × 1080 | 30 | square |

Full HD needs about 3 MB for each second. Run one export at a time.

## Media tools

```bash
npm run media -- inspect FILE.mp4
npm run media -- mix IN.mp4 NEW.mp4 videos/my-id/project.json
npm run media -- compress IN.mp4 SMALL.mp4
npm run media -- concat FIRST.mp4 NEW.mp4 SECOND.mp4 THIRD.mp4
npm run media -- frames 'folder/frame-%05d.png' NEW.mp4 30
```

`mix` keeps the picture and replaces the sound. `concat` joins clips of the same size.

## Other programs

Set `CHROME`, `FFMPEG`, `FFPROBE` or `BLENDER` to a path if a program is not found. Blender is needed only to make new 3D models: `npm run assets:generate -- village` runs `blender/scripts/village.py` and writes the models in `assets/models/`.
