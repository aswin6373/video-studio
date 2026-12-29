# Sound

`sound.mjs` writes WAV files into the video's `audio/` folder. `project.json` mixes them.

- `actionSound(s, story)` makes footsteps, whooshes, hits, blocks, falls and slides from the 2D story, at the right moment and side. Run `node videos/my-id/sound.mjs` again whenever the action changes. `windSound(s)` is soft wind.
- `swordSound(s, story)` from `engine/sound/steel.mjs` does the same for a sword story: steel, air, kicks, breath, near silence before the great cut. It uses real recordings when `assets/sounds/steel/` has WAV files, otherwise synthesised steel.
- `uiSounds(s)` from `engine/sound/ui.mjs` makes clicks, messages and whooshes for ads.
- `createSynth({seconds})` from `engine/sound/synth.mjs` has `piano strings brass spic bell taiko rim boom crash reverse riser`, plus `hall` (echo) and `hush(x, from, until)` for near silence before a great blow. Good for gentle beds and placeholders. The user felt no goosebumps from synthesised music.
- The template's music is timed to the template's story. When your key moments move, move the notes.
- **Real music:** put the file in `audio/`, write its source and licence in `assets/licenses/README.md`, add it to `project.json`. Choose `offset` so the track's biggest moment meets the picture's biggest moment: `offset = moment in the song - moment in the film`. Example of cutting a track to a film: `videos/red-tree-duel/audio/cut-skyline.mjs`.

One track in `project.json`: `{"file":"videos/my-id/audio/music.mp3","gain":0.7,"at":0,"offset":31.2,"length":20,"fadeIn":0.5,"fadeOut":1.5,"loop":false}`. `at` is film seconds, `gain` 1 is unchanged.

Only the sound changed? Keep the picture: `npm run media -- mix exports/my-id/v1.mp4 exports/my-id/v2.mp4 videos/my-id/project.json`.

Aim for -18 to -12 LUFS and a peak below -0.5 dB. `npm run video:check -- my-id FILE.mp4` measures both.

## Voices

Decided by the user on 28 December 2026: **English only for now, and strong feeling first**: crying, shouting, laughing, whispering, deep human conversation. Also wanted: a deep film narrator and people talking in the background. Murf Gen3 works from this computer (first test made 28 December 2026). The user has not judged the voices yet.

**Chosen to test first: Murf Gen3** (online, `POST https://api.murf.ai/v1/speech/generate`, `modelVersion: "GEN3"`, a `style` such as Sad, Angry, Furious or Terrified, WAV out). [Voices and styles](https://murf.ai/api/docs/voices-styles/voice-library). Rules:
- Free credit only. Never buy credit or a plan. It costs $0.03 per 1,000 characters after the free credit.
- The key is private. On a Mac it is in the Keychain under `murf-api-key`; elsewhere use the `MURF_API_KEY` environment variable. Never print it, ask for it in chat, or write it in a file.
- The script's words are sent to Murf. Whether free-credit voices may be used in public or business videos is not confirmed: ask Murf before publishing.
- Feelings: `en-US-ken` Sad, Sobbing, Angry, Furious, Calm · `en-UK-ruby` Sad, Angry, Calm, Whispering · `en-US-natalie` Furious, Sorrowful, Terrified. No child or old voice, no shout style.
- Make one WAV for each line and skip lines that already exist, so credit is not used twice. `[pause 0.5s]` inside the text makes a pause.

**Recording lines:** use `engine/sound/voice.mjs`, do not write a new Murf caller.
`await recordVoices(dir, {Mia:{voice:'en-UK-ruby', pitch:0}}, {'mia-1':['Mia','Come home.','Sad']})`. Voice and pitch belong to the person, so one person can never change voice. Existing lines are kept, so credit is not used twice. Then `await prepareVoices(dir)` trims them and writes `mouths.json` for moving mouths. Get the user's yes to the words before sending them.

Free tools that run on the computer, if Murf is not good enough. Ask before downloading:

| Tool | Good for | Licence on its page | Known limits |
| --- | --- | --- | --- |
| [Orpheus 3B](https://huggingface.co/canopylabs/orpheus-3b-0.1-ft) | tags for laugh, chuckle, sigh, sniffle, groan, gasp | Apache 2.0, built on Meta's Llama, so check Llama's terms too | heavier; on a Mac it runs as a smaller GGUF version |
| [Chatterbox](https://huggingface.co/ResembleAI/chatterbox-turbo) | emotion strength control; Turbo has laugh, sigh, gasp | MIT | puts a hidden watermark in the sound; Mac support not confirmed |
| [Dia 1.6B](https://huggingface.co/nari-labs/Dia-1.6B) | two people talking, laughs, sighs, gasps | Apache 2.0 | needs about 10 GB; Mac support not confirmed |
| [Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M) | calm narrator, background talk, small and quick | Apache 2.0 | weak at strong feeling |

No tool here promises real crying or shouting. For those a person recorded on a phone is best. Test Murf Gen3 first with the same six lines (cry, shout, laugh, whisper, calm talk, narrator) and let the user judge. Plan: one voice per character, one WAV per line, placed with `at`. Background talk is many quiet lines at different times, sides and distances with echo. Never copy a real person's voice without their permission. Mouths move with the voice: see `talk` in [2d.md](2d.md).
