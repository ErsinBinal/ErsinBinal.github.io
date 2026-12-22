Source: Kenney Smoke Particles
URL: https://kenney.nl/assets/smoke-particles
Downloaded: 2026-05-19
License: Creative Commons Zero, CC0

Only the selected frames used by Bugy V3 / V4 and the upstream license file are kept
in this repository, and they are stored as WebP, not as the original PNG.

Re-export rule (`cwebp -q 85 -alpha_q 90 -m 6`, never upscaled):

- the six frames both loaders share (flash04, flash08, explosion00, explosion06,
  whitePuff08, blackSmoke08) are capped at 560 px: the cinema draws them at up to
  about 280 CSS px times the device pixel ratio;
- the remaining frames are capped at 192 px: Bugy V3 draws them at up to about
  86 CSS px with the pixel ratio capped at 2.

Both loaders must request the SAME URL form (`<name>.webp?v=N`); otherwise the
shared frames are downloaded and cached twice. Bump the `?v=` by hand after a
re-export — these URLs live in JS, so `publish:slice` does not see them.
