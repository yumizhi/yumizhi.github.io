# Liquid Glass UI

The renderer comes from [Bilal Abdullah Gürşen’s component registry](https://liquidglass.onemorethink.dev/r/liquid-glass.json). The [upstream project](https://github.com/bilalgursen/liquid-glass) distributes it under MIT. The static export includes the notice at /liquid-glass-LICENSE.txt.

The engine, DOM sampler, GlassLayer, GlassInput, GlassCard, GlassTabs and GlassButtonGroup match the registry files byte for byte. GlassPopup exposes its morph controller, keeps the return visible on Escape and signals completion to the host menu. GlassLens recognises pressed buttons and resolves a drag against the actual translated button bounds at release. Horizontal navigation uses its moving surface below native links, with a shorter shadow. The renderer skips the second copy of the labels while the header contracts or expands.

GlassSearch retains the upstream droplet physics, command controller, completion and result rendering. Local edits support multiword portfolio queries, dialog dismissal on Escape, shorter viewports, long titles and spring retargeting during typing. The mobile preferences use GlassTabs with radio semantics. Directory filters retain their toggle buttons, drag handling and GlassLens. Figure actions share a GlassButtonGroup. Citation download and copy have separate buttons. The inline citation and popover share a grid sized by the longest format at the current width.

The comparison labels use GlassCard over the original image. The citation card uses the documented bezel mode to limit displacement over lines of text. The sheet optics in runtime.ts adapt the radial profile from GlassCard. The two UI SDK packages are pinned to the registry versions. Their Apache 2.0 license ships at /ui-sdk-LICENSE.txt.

The local runtime entry and hooks load those modules together on demand. The existing controls own labels, keyboard behaviour and navigation. The track resolves its tint against the page colour because the renderer samples the nearest painted ancestor. An unresolved translucent ink colour produces a dark lens on white paper.

## Registry file hashes before adaptation

```
039cdf773335016243c7db7e60faf7038e555878bd8b6f34295e9a280acbd680  engine.ts
842ae220581f48398dd6693b3b3a9b56f340a66170003cdedb034969cf2e2bae  dom-snapshot.ts
89b3dbe5dbbc87bffc1baf83a703c1c80d71bd48e2c1bd8107fd6b3aefad9af1  glass-layer.tsx
3ed9109233eee04bbebcd50ae99cabd53025ed794795c63af944b88cafcc2375  glass-lens.tsx
1db04df9b4b2496684cdf486b44541f04ecc0d7ef4f736709ddff2642d692e14  glass-popup.tsx
0916056573e6857833f7a98a24b94fec05415ce051176f62d8fb8ba129c0e561  glass-input.tsx
f99e019b723401232abedbfe4b38e68a14d97535a3dc7847fbda38ec632bab40  glass-button-group.tsx
e430146734e680e55fa38eaae2b621b3d5ee2ba9b16271a0050f97d75c334c3d  glass-search.tsx
7ba4a146011ac0da044b31cbe6da80366640d0376b788e57e22cc113d38a812d  glass-tabs.tsx
83cd1eb12d5e887bcd04331e3adc87a2d1ad0526c87276af31f4fa17269a3259  glass-card.tsx
```
