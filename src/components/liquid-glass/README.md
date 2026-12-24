# Liquid Glass UI

The renderer comes from [Bilal Abdullah Gürşen’s component registry](https://liquidglass.onemorethink.dev/r/liquid-glass.json). The [upstream project](https://github.com/bilalgursen/liquid-glass) distributes it under MIT. The static export includes the notice at /liquid-glass-LICENSE.txt.

## Controls and motion

The registry snapshot for [Tab Bar](https://liquidglass.onemorethink.dev/docs/tab-bar), [Select](https://liquidglass.onemorethink.dev/docs/select), [Button Group](https://liquidglass.onemorethink.dev/docs/button-group) and [Sweep](https://liquidglass.onemorethink.dev/docs/sweep) was reviewed on 24 December 2026. The engine, GlassSurface, GlassAdapt, GlassButton, GlassSelect, tab bar motion, GlassGather and both Distortion Waves files match that snapshot. GlassLayer restores the CSS surface when its host becomes hidden. GlassCard, GlassInput and GlassTabs retain their earlier versions.

- The horizontal rail, search trigger and compact reader rail share v4.0.2 `hybrid` floating glass with generous horizontal canvas `slack` (`96 px`) and `followGlass` frame-by-frame tracking so mobile scroll-to-shrink (`data-chrome="compact"`), search morphs and sheet slides never reallocate WebGL textures or lag behind CSS geometry. `GlassTabBar` pairs `hybrid` bar glass with the v4.0.2 `frosted` `tabFace` lens (`px`-scaled, skipping transparent compact labels) over native links and icon + short-word slots; the More sheet remains a button and only a drag takes over navigation.
- Compact viewports (`<= 37rem`) use `GlassSelect` (`surface="hybrid"`) for resource categories while desktop retains `FilterTabs`. `GlassPopup` drives the `grow` menu controller for the work and appearance menus, keeps the return visible on Escape and signals completion to the host menu. Sheets use `surface="frosted"`, and the citation popover uses `SURFACE_CARD` optics.
- In-flow catalogue and article metadata actions (`PDF`, `Code`, `Poster PDF`, `Cite`, resource links) remain flat architectural controls on the paper canvas rather than floating glass droplets; opening `Cite` presents the floating `SURFACE_CARD` frosted popover.
- Successful clipboard writes drive `sweepPage` in single-snapshot `inPlace: true` mode (skipping `startViewTransition` and screen-border hairlines) with a translucent crystal-amethyst/pearl-water refractive wave, paired with a soft `hurrah` micro-burst and localized CSS ring fallback.

GlassSearch retains the upstream droplet physics, command controller, completion and result rendering. Local edits support multiword portfolio queries, dialog dismissal on Escape, shorter viewports, long titles and spring retargeting during typing. The mobile preferences use GlassTabs with radio semantics alongside smooth radial theme and optical bilingual transitions. Directory filters retain their toggle buttons, drag handling and GlassLens. Lightbox figure and PDF modal headers use flat architectural controls matched to their header row height rather than nested glass pills. Citation download and copy have separate buttons. The inline citation and popover share a grid sized by the longest format at the current width.

The comparison labels use GlassCard over the original image. The citation card uses the documented bezel mode to limit displacement over lines of text. The sheet optics in runtime.ts adapt the radial profile from GlassCard. The two UI SDK packages are pinned to the registry versions. Their Apache 2.0 license ships at /ui-sdk-LICENSE.txt.

The local runtime entry and hooks load those modules together on demand. The existing controls own labels, keyboard behaviour and navigation. The track resolves its tint against the page colour because the renderer samples the nearest painted ancestor. An unresolved translucent ink colour produces a dark lens on white paper.

## December 24 registry hashes before adaptation

```
beeeb83fdb04e202d2fefb368f3be6272c4118016dae7e0c04d51346022f10f2  engine.ts
3d3215210240fc97001a93583b370498cc899140b2c6443a14e069a6d4e1b8c4  dom-snapshot.ts
ff4f2f8bf7509cd57b1f1d738be654cc9479c37b80f14831a3ac0045f9b4f828  glass-layer.tsx
041a906cc855bdc4af64aa8320c2a4b7730fbbf9e69ab93cfb554a581c71f3a5  glass-surface.tsx
5aa75231396e131ece8e565b25dc4db3a5c2c50a58abfa182795c1b4d48517c3  glass-adapt.ts
da4c70723c1917c87935075ce330c54d6cd9224b2ef037515cf5ab67225599b4  glass-lens.tsx
4e450f1cfed8beec81f4ed8ddfb65d91bcdc9d682f23d0d7e9313a3f640b917b  glass-popup.tsx
f23ea0d428e5795762a3732a5bcd8ffb4aebb95bcc3cfecbf46b31794d81af45  glass-button.tsx
1846fceddad8f7f674e740488e05e3c142f02d5c50b423277954660d6e44d9e1  glass-button-group.tsx
646e5c44bb04884b665d771b477c496f2d8ead91ed1952652cae0533ec3cff65  glass-select.tsx
bfbb3de823e073ebd9a84647e3d106dcd5472049b7c15f57ca56360b363c4145  glass-tab-bar.tsx
bee25ebbcf567b4dc642a88bb39466cb083cd46033c631ee297789a91465acb6  glass-tab-bar-motion.ts
47d82f9336810bb4c31b4dee2985d27beb5ce6a2541fa0a71918df856bb6f814  glass-sweep.ts
edd81807cebf0e7422392226e14784997fb8acaf5a51d9c07189b0ff5d1fe319  glass-gather.ts
fc3783318dd216818719805ee6663a3c7fb0ded32fbbc8614b108ce2ea6d1404  glass-wave-model.ts
4c567237f388a1d98f3a87770bfd8a4d185019f3297986403b791a7269e87f18  glass-wave-renderer.ts
```

## Earlier registry hashes before adaptation

```
0916056573e6857833f7a98a24b94fec05415ce051176f62d8fb8ba129c0e561  glass-input.tsx
e430146734e680e55fa38eaae2b621b3d5ee2ba9b16271a0050f97d75c334c3d  glass-search.tsx
7ba4a146011ac0da044b31cbe6da80366640d0376b788e57e22cc113d38a812d  glass-tabs.tsx
83cd1eb12d5e887bcd04331e3adc87a2d1ad0526c87276af31f4fa17269a3259  glass-card.tsx
```
