---
name: portfolio-glass
description: Implement or review Liquid Glass controls, light and dark palettes, theme persistence and motion on the portfolio. Use for the header, dock, sheet, action feedback or project transitions.
---

# Keep reading surfaces calm

1. Start with opaque controls and a visible focus outline in `app/globals.css`. Reuse shared color, spacing, depth, easing and timing tokens. Add a fine edge and background-aware tint to navigation and transient controls. Limit blur to the smallest useful area and enable it through feature detection.
2. Check the header over both the bright sky and darkest artwork. Use solid fills under reduced transparency, high contrast, constrained rendering or absent blur. Keep project text on a stable background. Leave system, light and dark preference handling with `next-themes`.
3. Prefer a quick press, a small directional arrow movement or a single active indicator. Interrupt the motion on a second tap. Announce copy success only after the clipboard promise resolves. Keep the address selectable after failure.
4. Try a moving lens that identifies the selected destination. Reject repeated entrance effects, decorative pills, unrelated gradients and sparkles. The HeroUI example should explain where the press landed even when motion is reduced.
5. Check focus, pressed, selected, disabled and error states where present. Test rapid taps, Back during movement, refresh in each theme, system theme changes and failed clipboard permission. Verify reduced motion removes travel and scaling.

Finish when actions remain immediate, focus and text stay legible on every scroll background, and the same links work without motion or blur.
