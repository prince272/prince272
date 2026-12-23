# Performance checks and artwork

Run `npm run check` before each release. The checks budget 170 KiB of gzip-compressed first-load JS for modern browsers on the homepage, 36 KiB for the preloaded font and 64 KiB for a phone's primary AVIF art, foreground illustration, cloud layer, mask and largest small portrait. These are guardrails for the initial load. Measure actual transfer separately on the deployed site.

For a reproducible mobile comparison, load the same public URL in fresh, signed-out browser contexts at 390 × 844 CSS px and DPR 2. Use 4× CPU slowdown, 150 ms latency and 1,600/750 kbps down/up. Compare the median of at least three cold loads and record the range. Check FCP, LCP, layout shifts and the network waterfall. Verify warm-cache reuse on a second navigation and test the motion toggle, keyboard, menu and contact action.

## Preserve the artwork

The laptop illustration is a transparent foreground layer above the animated water. Keep the 400 and 640 px square exports aligned and preserve alpha in both AVIF and WebP. Phones use the 400 px export. Check the laptop against the phone dock and keep the lighthouse, birds, portrait and text clear in both themes.

In `public/images/`, keep each coast and cloud AVIF at the exact dimensions and crop of its WebP fallback. The phone artwork is 780 × 543, the desktop sizes are 1500 × 600 and 1983 × 793, and the moving cloud texture is 1100 × 500. Update the preloads in `app/page.tsx` if the mobile paths change. Preserve the fixed sky mask and the geometry in `components/coast.ts`. Keep the hero portrait at 64, 128 and 192 px for 1×, 2× and 3× screens. Browser image cache entries can stay fresh for one hour and revalidate in the background for another day. Use new filenames for urgent artwork changes. The CV always revalidates.

## Inter

The site serves an Inter variable Latin subset from `app/fonts/`. The original license is alongside the font. The subset includes the current copy, Latin-1 accents and punctuation. If new copy needs additional scripts, combining marks or characters, expand coverage and verify the result before shipping.

To reproduce the current file from the locked Fontsource package, use FontTools 4.69.1 and Brotli 1.2.1 in an isolated environment. From the repository root run

```sh
python -m fontTools.subset node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2 --flavor=woff2 --output-file=app/fonts/inter-latin.woff2 '--unicodes=U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+2215,U+FEFF,U+FFFD' '--layout-scripts=DFLT,latn' '--layout-features=ccmp,locl,kern,liga,clig,calt,mark,mkmk,rlig,rclt' '--name-IDs=0,1,2,3,4,5,6,13,14,16,17,25' --notdef-outline --hinting
```

Preserve the source copyright and license with each update. Check text wrapping and layout shifts at 320, 390 and 1440 CSS px in both themes.
