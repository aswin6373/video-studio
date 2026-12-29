# Dark glass ads

For `promo-glass`: floating messages, a phone or laptop with your own screens, big words, your name. Words and times are in `cues.mjs`, the picture in `film.mjs`.

**Before building:** agree the plan, then show still screens (`video:sheet`) and wait for a yes. Only then make the video.

## Rules

- Dark, glassy, one accent colour. Not bright toys, not flat plain screens.
- Slow enough to read: at least 2 seconds for a headline, 1 second for each new chat line. One idea on screen at a time.
- Chats look like the real app. Use invented names, never a real customer.
- Real instrumental music. The template's chord only holds its place.
- Only claim what the product really does. Ask for prices, addresses and the logo; put the logo in the video's own `assets/`, never in the template.

## Pieces (`engine/glass/index.mjs`)

- `brand({accent, accentDeep, ...})` before anything else.
- `createGlass(ctx)`: `begin()` at the start of every frame, `words(c=>...)` draws flat words on top, `ring(x, y, size, turn, alpha)`, `dim(a)`.
- `createCards(surface)`: `card(message, x, y, size, {turn, tilt, roll, alpha, depth})`, `field(messages, t, alpha)`. `createStorm(cards, messages)` gives `(t, {clear, leave})`. A message is `[name, words, initials or icon, tint]`.
- `createDevices(ctx, {phone:{size, phone:true, draw:(c,t)=>...}, laptop:{size, draw}})`, then `pose(id, t, x, y, scale, {turn, tilt, roll, at})`. Call `clear()` at the start of each frame.
- `chatList`, `chatThread`, `push(c, u, from, to)` are ready WhatsApp-style screens, 300 × 565 points.
- `headline(c, one, two, t, {x, y, size, align, exit, tag})`, `endCard(c, t, {name, second, action, address, logo})`.
- `studio.mjs` has the small parts for your own screens: box, dot, font, label, icon, avatar, plate.
- `shutter(ctx, draw, [[from, until]])` adds real motion blur in the fast moments only.

Sounds: `uiSounds(s)` from `engine/sound/ui.mjs`: `notice press whoosh drop hush`, then `mix()`.
