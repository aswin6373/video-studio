# Where everything came from

Write every outside file here before you use it. For films you keep private, use `videos/PRIVATE-SOURCES.md`, which stays on your computer.

| Files | Origin | Rights and reuse notes |
| --- | --- | --- |
| `models/props/lantern.glb`, `models/buildings/tharavadu.glb`, `models/vehicles/stage-carriage.glb` and matching Blender sources | Made here from `blender/scripts/lantern.py`, `village.py` and `studio.py` | Project originals. No external meshes, scans, image packs or texture maps. The route lettering is drawn locally. The film does not imply transit operator sponsorship. |
| `videos/last-red-tree/` artwork and `audio/{piano,strings,magic,wind,birds,steps}.wav` | Drawn and synthesised here from `film.mjs` and its modules and `audio/compose.mjs` | Project originals. No samples, fonts, image files or external models. The supplied illustration was a visual guide for palette and composition and is not embedded. |
| Three.js and its bundled examples, including RoomEnvironment | Existing npm package `three` 0.180.0 | MIT, see `node_modules/three/LICENSE`. Room reflections come from generated geometry. |
| `engine/`, `templates/` and the sounds their `sound.mjs` makes | Written and synthesised for this project | Project originals |
| `library/moves/moves.json` (not included) | Recorded moves each person downloads from Adobe Mixamo | Mixamo's terms allow them inside finished videos. Do not share the raw files or `moves.json` |

For a new external asset, add its exact relative path, author, source page, acquisition date, license name and version, attribution requirement, proof of permission and modifications. Keep a copy of license text where available. Leave assets with unclear permissions outside new productions.
