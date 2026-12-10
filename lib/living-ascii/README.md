# Living ASCII renderer

`maps.js`, `field.js`, `ascii.js`, `post.js` and `font5x7.js` are unmodified copies from
[yusen-dev/living-ascii](https://github.com/yusen-dev/living-ascii), MIT licensed (see `LICENSE`).
The sample image, `dist/studio/living-sample.webp`, is a resized copy of its `examples/grass.png`.

`renderer.js`, `engine.js` and `player.js` are RepoShelf's browser wrapper. It replaces the upstream URL parameters and local
ffmpeg server with an in-page API and in-browser video encoding.

After changing anything here, run `npm run studio:living` and commit `dist/studio/living-engine.mjs` and `living-player.mjs`.
