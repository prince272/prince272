---
name: portfolio-imagery
description: Prepare, replace or audit Prince’s portrait, personal mark, coast illustration, project captures, social previews and profile covers. Use when exporting brand assets or checking responsive crops and permissions.
---

# Protect the subject and the proof

1. Verify permission, attribution and audience for every input. Keep a private asset list with provenance, dimensions, crop, format and placement. Preserve editable masters separately. Use the original portrait and actual project captures. The day and night coastline illustrations are the approved background.
2. Start from `public/mark.svg` for mark variations. Check the gap around the center dot at 16 and 32 pixels, in one color and on both themes. Check the favicon, app icons and `public/social.jpg` after export.
3. Use an illustration to set the scene. For evidence, show a real capture of the working result, or label a reconstruction as a demonstration. A tap example with a link to the actual merged change is useful. A fabricated app screenshot with invented usage numbers is misleading.
4. Keep optimized crops in `public/images/`. For each project, export `{slug}-640.webp` at 640 × 384, `{slug}-768.webp` at 768 × 461 and `{slug}-1200.webp` at 1200 × 720. Check `components/work.tsx` and the detail page social preview. Reserve layout space, load the main image promptly and defer offscreen assets. Use empty alt text for decoration. Describe what a meaningful capture demonstrates.
5. Inspect light, dark and narrow crops at normal and high pixel density. Check focal points, avatar overlap, text edges and halos. Strip location and device metadata. Check text behind translucent controls and remove identifiers, private details or prohibited contact information from every shared export.

Finish when the compressed images retain legible details, working previews agree with the evidence, and the relevant platform crop is verified or explicitly recorded as unavailable.
