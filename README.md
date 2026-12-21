# 0xbabywhale site

- `index.html`: the finished site. Double-click to view.
- `videos/`: the clips the site plays. Upload this folder together with `index.html`
- `share.jpg`: the picture shown when the link is shared. It needs the live address in `homepage` in `package.json`
- `CNAME`: tells GitHub Pages the site's address. Do not delete it
- `src/index.html`: text, links, email, Telegram, X posts and videos (see the EDIT ME block at the top)
- `src/img/`: logos, profile picture and the Highlights covers (`w-...`). The build puts them inside `index.html`
- `src/style.css`: colours, fonts and layout
- `src/main.js`: scroll journey and page behaviour
- `src/whale.js`, `src/ocean.js`: the whale, water and fish
- `src/spin.js`: turning the hero whale by swipe or drag
- `src/wake.js`: the light, ripples and bubbles that follow the mouse or finger
- `src/life.js`: the sea animals that carry the service names, and how they swim (sizes and speeds are in the `CAST` list)

Edit files in `src`, then run `npm run build` in this folder to update `index.html`.
Do not edit the top-level `index.html` directly: the next build overwrites it.
