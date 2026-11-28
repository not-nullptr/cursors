# Windows cursor archive

Every stock cursor from four Windows eras, ripped from the finished installs rather than the
installer, then rasterised, animated and traced into a static grayscale site.

| Group | Media |
| --- | --- |
| `windows_95_98_2000_nt4_me` | Windows 2000 Professional SP4 |
| `windows_xp` | Windows XP Professional SP3 |
| `windows_vista_7` | Windows 7 SP1 x64 |
| `windows_8_10_11` | Windows 11 26H1 x64 |

774 cursors: 694 static, 80 animated, 423 with traced SVG. Cursor artwork is authentic; only the
interface is grayscale.

## Assets

Each cursor has a folder under `public/<group>/`:

```
<name>/
  png/<w>x<h>-<bpp>bpp.png    one per embedded variant
  svg/<w>x<h>-<bpp>bpp.svg    pre-Vista groups only
  animated/<variant>/          animated cursors
    anim.webp                  lossless animated WebP
    anim.png                   APNG
    anim.gif                   GIF
    frames/000.png ...         individual frames
    frames.zip                 the same frames as one download
```

`src/data/manifest.json` drives the site: variants, hotspots, animation frames, bounding boxes and
the SVG trace scores. The dialog downloads one file per chosen variant and format; the try-it strip
draws the cursor itself so animations can be previewed.

## Development

```bash
npm install
npm run dev
npm run build     # static output in dist/
```

Stack: Vite, React, Tailwind v4, Blode UI components, Blode Icons, Lisse corners, Geist.

## Deployment

Pushes to `main` build and publish to GitHub Pages via `.github/workflows/deploy.yml`, served on
`cursors.nullp.tr` (see `public/CNAME`).
