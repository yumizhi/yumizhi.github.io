# Interaction references and editorial choices · December 2

Paper titles, author lines and PDF links carry the catalogue at rest. The available margin can hold research material without shortening a citation. The extra pane disappears when the viewport or pointing device cannot support it.

| Original source | Observation and decision |
| --- | --- |
| [Zachary Zhang, App Animation](https://zacharyzhang.com/blog/app-animation) | The author distinguishes page-title continuity from image expansion. For a paper, carry the actual title into the destination. For a figure, capture the currently visible image bounds on reversal and return it to its button. The article loaded in the browser. Its linked X post failed to load. |
| [Apple, Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/) | Direct input and the ability to change intent informed the interruptible figure flight. Dialog controls work while the image travels. Reduced motion opens the same final layout immediately. |
| [Pablo Stanley](https://www.pablostanley.com/) and [Pablo’s World](https://world.pablostanley.com/) | The project list exposes destinations directly. The separately navigable world keeps exploration optional. The Research list retains ordinary title and PDF links. |
| [Flora Guo](https://www.floguo.com/) | Bookshelf, Notes, Writing and Artifacts have distinct identities inside a restrained site. Keep the academic portfolio’s direct research, projects and resource entry points. |
| [Interface Craft](https://www.interfacecraft.dev/) and [Josh Puckett](https://joshpuckett.me/) | Their distinct presentation and study surfaces informed the separate prototype fixtures. Tune and compare locally. The third-party Memorables footer URL returned 404. |
| [Distill](https://distill.pub/) | A figure adjacent to its interpretation lets a reader connect a visual observation to the underlying claim. The pixel viewer identifies the paper plate being sampled and retains its coordinate across the panels. |
| [LeiBox](https://github.com/leishifu666/LeiBox) | Reviewed the Collection Layout Morph and Image Compare component metadata. Use stable publication identity in the list. Scientific samples stay pixel aligned through selection and magnification. |
| [Emil Kowalski](https://github.com/emilkowalski/skills/tree/cdc447ac47ade70daa931b5134a56f9ba0b26e95) and [DialKit](https://github.com/joshpuckett/dialkit) | Studied their public project materials. The prototypes use existing tools and real assets. No third-party skill or tuning dependency was installed. |

Browser source titles, HTTP results, reference screenshots and the two LeiBox metadata records are stored locally in `../outputs/craft-dec02/references/`. They are excluded from the publication.

## Home and navigation · December 24

| Reference | Decision |
| --- | --- |
| [Liquid Glass UI, Button](https://liquidglass.onemorethink.dev/docs/button.md) | The Play sample uses `tint={0}`. Its grid stays legible across the middle and turns at the edge. Use the clear profile at the top of the page. When photographs pass underneath, add enough tint to read the labels over both ends of the tonal range. |
| [Benjamin, tabs and search](https://x.com/BenjaminUIX/status/2135653447517016221) | Around 31–32 seconds the two outer edges stay put. The expanded bar hands its width to search. During reading, search starts at the narrower bar and grows outward. |
| [Apple, macOS Tahoe](https://www.apple.com/newsroom/2025/06/macos-tahoe-26-makes-the-mac-more-capable-productive-and-intelligent-than-ever/) | Music and Phone group navigation on a single light surface. The selection is a quiet change of tone. Safari's controls on white have fine edges and little interior shading. |
| [Apple, Build a SwiftUI app with the new design](https://developer.apple.com/videos/play/wwdc2025/323/) | The Mac sidebar picks up colour from adjacent art while leaving the whole image visible. A small mirrored sample follows the images at the reading edge. On a narrow screen, scrolling minimizes the navigation and reversing brings the labels back. |
| [Apple, Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) | Separate the optical edge from the readable centre. Check the control against type, a section rule and coloured artwork. A rule should pass behind the control once, without tracing a second inner border. |
| [Dobroslav, sidebar 7](https://x.com/dobroslav_dev/status/2133953775572595088/photo/7) | Keep the desktop name and search together, right-align counts and separate secondary links from preferences. The active row uses a light wash. |
| [Alex, refracted imagery](https://x.com/alexpursue/status/2135405099866522061) | The fluted effect changes the image itself. Keep the six published panels unobstructed and put their labels below the images. Reserve refraction for the controls that pass over them. |
| [Tab Bar](https://liquidglass.onemorethink.dev/docs/tab-bar) | Follow the finger on the horizontal `hybrid` rail using the v4.0.2 `frosted` `tabFace` lens over real page links and icon + short-word slots. |
| [Select](https://liquidglass.onemorethink.dev/docs/select) | Compact viewports (`<= 37rem`) use the `hybrid` registry select for resource categories while desktop retains the clean segmented filter tabs. The appearance and work menus use the `grow` opening directly from their triggers. |
| [Button Group](https://liquidglass.onemorethink.dev/docs/button-group) | Reserve `GlassButtonGroup` for floating figure lightbox controls; keep in-flow paper, card and resource actions (`PDF`, `Code`, `Cite`) flat on the reading surface across desktop and mobile so `Cite` remains a quiet borderless ghost action. |
| [Sweep](https://liquidglass.onemorethink.dev/docs/sweep) and [Hurrah, Aim a burst](https://hurrah.dobroslav.dev/guides/bursts) | Successful clipboard copies trigger an in-place single-snapshot WebGL2 refractive water-distortion wave (`inPlace: true`, crystal-amethyst/pearl-water palette, zero screen hairline) paired with a soft 680 ms plum/lilac micro-burst and CSS ring fallback. |

On the review Mac, Safari supported WebGL2 but returned false for both the reduced-transparency query and its nested negation. Check explicit opt-outs independently. A separate WebKit focus issue came from applying a 110 px scroll inset to the root. Only reading targets need that clearance.

The desktop material comparison is in `docs/qa/glass-20261224/mac-review/`. The latest control and navigation recordings at normal speed and 0.4× are in `docs/qa/glass-20261224/motion-review/`. The reference clips and comparison controls stay outside the export.
