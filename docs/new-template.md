# Save a video type as a template

Only after the user says they like the video and wants it saved.

1. Copy the smallest useful part into `templates/NAME/`: `project.json`, `film.mjs`, `sound.mjs`, and `story.mjs` for 2D. Make it 6 to 10 seconds, with a comment on each part to change.
2. In `project.json` write `__ID__` where the video's id belongs in paths, and use a small preset (`wide-fast` or `fast`).
3. Move code that other videos can use into `engine/`. Never copy private files, Mixamo files or songs into a template.
4. Test: `npm run video:new -- try-it "Try" --template NAME`, then `video:check` and `video:sheet`. Remove `videos/try-it` and `exports/try-it` afterwards.
5. Add one row to the table in `AGENTS.md`. Run `npm test`.
