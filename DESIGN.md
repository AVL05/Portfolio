---
name: Alex Vicente Portfolio
description: Full-stack work shown as a cross-section. The name, every project and the page itself open by layers.
colors:
  background: "#e6ebe8"
  foreground: "#101614"
  interface: "#ff5a1f"
  logic: "#b8b0f6"
  data: "#114d3d"
  tests: "#ede750"
typography:
  display: "Special Gothic Expanded One"
  body: "Special Gothic, 400 to 700"
---

# Design System

## Concept

The identity is called Corte, a cross-section. Full-stack work has layers, so the design cuts through them. Each layer has one colour and one hatch everywhere: interface (persimmon, plain), logic (lilac, ruled), data (bottle green, dotted), AI (ink, dotted) and tests (citron, diagonal).

It appears three times, and only there:

1. **The name.** Four extruded slabs. They open on load, follow the pointer, separate with the scroll, and the key below isolates one of them.
2. **The projects.** Each real screenshot lies on the layers that support it and opens as it enters the screen. The screenshot stands up when its case opens.
3. **The page.** Sections go down through the layers: method on lilac, experience on green, contact on citron. Each one shows its hatched edge on top.

## Rules

- Tokens live in `app/globals.css`. `lib/design.ts` repeats the colours that JavaScript needs. Change both together.
- Colour always means a layer. Persimmon also marks the main action. Do not use it for text on the light ground, where its contrast is too low.
- Display type is for names and headings. There is no monospaced type.
- Depth is solid: side walls and hard steps. Avoid blur, glass, gradients and glows. Corners are 3 to 4 px on controls and square on slabs.
- One axonometric view for everything, defined in `lib/corte.ts`. The CSS and WebGL versions of the name read the same numbers.

## The name

The server renders it in CSS, so it needs neither JavaScript nor a GPU. `components/corte/corte-scene.ts` then replaces it with a WebGL2 version of the same view that adds shadows and hatching. It has no library, draws only when something changes, stops off screen and lowers its resolution once if the device is slow. Reduced motion, data saving, a slow software renderer or a lost context keep the CSS version.

If the name, typeface or line spacing changes, run `scripts/build-name-field.mjs` and copy the printed numbers into `lib/corte.ts`.

## Motion

- Movement separates or joins layers. Nothing fades in on scroll, and content never waits for an animation.
- Projects open with CSS scroll-driven animations. Browsers without them show the stack open.
- Cases use React view transitions. Reduced motion removes all of the above and smooth scrolling.

## Layout

- The content width is 1392 px with a fluid gutter. The header is sticky.
- At 900 px and below, grids stack and a bottom bar holds projects, experience, contact and search. It respects the safe area.
- Controls are at least 44 px high. Focus rings use the ink of the current ground.

## Social images

`scripts/build-social-images.mjs` renders `public/og/` and the icons from the running site. Run it after changing the hero, a project screenshot or its layers.
