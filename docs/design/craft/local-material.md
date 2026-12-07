# Motion in the reading layout

The Research list keeps an image in the outer margin while the reader moves between publications. The project articles use recordings and screenshots from the actual products. A pointer moving over either surface lights the backing around the image. Reading, scrolling, touch and keyboard navigation work with the static artwork.

## Choosing a material

Three recordings use the same SASBO artwork, viewport and pointer path. The original radial highlight mostly registered as a change in brightness. A prototype with straight flutes responded more clearly, but the alternating dark bars drew the eye to the frame. The selected prototype bends the ruling across the backing. Its highlight follows the local slope, so the pointer reveals different sections of a continuous line. Increasing the pitch from 3.2 to 4.4 CSS pixels and lowering the contrast kept the fine lines legible at preview size.

A small GLSL fragment runs in Paper's WebGL2 ShaderMount. The screenshot is an ordinary image above the shader. GSAP eases the two pointer coordinates toward the latest mouse position. The shader uses a fixed clock, coalesces uniform updates into animation frames and stops drawing after the pointer settles. The renderer loads on demand, caps the drawing buffer at 320,000 pixels and clears its response when the reader scrolls or moves to the keyboard. A browser without WebGL2 uses a static ruled backing on hover. Touch and reduced-motion preferences keep the original static image.

## Images, navigation and interruptions

A wide queue and an almost square output panel in EPUB Toolkit exposed a problem with changing the size of the frame during a wipe. In an intermediate frame the output lettering stretched horizontally. The desktop gallery now keeps a fixed aperture and fits each screenshot to it with its native aspect ratio. The two surfaces travel side by side. A second selection samples the currently painted positions. Reversing direction or selecting a third view sends the sheets toward the new destination from those positions. A slow incoming image decodes before it displaces the previous one. Mobile retains the vertical space for the full capture.

The paper lightbox uses the displayed image as its starting surface. Pressing Escape during enlargement retraces its crop and bounds. A changed destination starts from the in-flight image's current geometry. The reading rail names the actual return destination and places the current work in the picker between its neighbours. The menu opens from its trigger edge and closes on a shorter timing. The chapter rail uses a larger line height and a heavier active label.

## Design references

- Emil Kowalski's discussion of repeated interactions informed the short menu dismissal and immediate pointer-to-keyboard handoff. [Animation guidance](https://github.com/emilkowalski/skills/blob/cdc447ac47ade70daa931b5134a56f9ba0b26e95/skills/animate/SKILL.md)
- Zachary Zhang's card expansion illustrates continuity of the selected object while its frame changes. The poster reversal keeps both crop and position. [App animation](https://zacharyzhang.com/blog/app-animation)
- Josh Puckett's approach to tuning an interaction informed the fixed-content comparison. Three versions of the same action can be reviewed side by side at playback speed. [Interface Craft](https://www.interfacecraft.dev/)
- In LeiBox's layout demonstration, switching between card and stack preserves the individual objects. In Paper's texture demonstration, the Creased preset varies the shading over the material. Both controls were exercised in a browser. [LeiBox collection layout](https://leibox.pantoria.cn/docs/animations/collection-layout-morph) · [Paper texture](https://shaders.paper.design/paper-texture)

The local review bundle is in `../outputs/motion-polish/` relative to the repository. Under `compare/`, `ABC.webm` and `ABC.png` compare the three materials, `switch-0-0.png` records the rejected gallery frame, and `retest-interrupt.webm` records the revised rapid reversal. The `reader/production/` directory contains desktop and mobile navigation screenshots. The draw-call measurements in `compare/report.md` describe the sampled interaction on the test machine.

## Glass controls

The [Liquid Glass UI examples](https://liquidglass.onemorethink.dev/docs) informed four interactions. The implementation uses the site's existing semantic controls, Motion springs, CSS and local SVG filters. It does not require a second rendering engine or a copy of the article behind each control.

- [Tabs](https://liquidglass.onemorethink.dev/docs/tabs) and [buttons](https://liquidglass.onemorethink.dev/docs/button). A pressed selection grows, magnifies the ink underneath and stretches along the direction of travel. Release resolves the label under the pointer. Pulling an individual button gives at most four pixels of travel per axis.
- [Menus](https://liquidglass.onemorethink.dev/docs/menu). The opening starts at the aligned edge with the trigger width. Its mouth widens before the far edge settles. Labels retain their typeset size. On phones the existing work sheet rises from the bottom.
- [Search](https://liquidglass.onemorethink.dev/docs/search). The input stays at the top as the results change height. Typing again retargets the current height. Keyboard selection and focus return remain with the existing command dialog.

The mobile bar samples the live backdrop. A rounded distance field supplies a refracting shoulder and a separate mask for the diffuse centre. Only changes in bar dimensions require a new map. The text remains outside the filter. Browsers without reliable SVG backdrop support use native blur. Increased contrast and reduced transparency use solid surfaces. The wide desktop navigation sits on blank paper, so only the selected item and utility group carry a material.
