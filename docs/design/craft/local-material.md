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

The site uses the [Liquid Glass UI renderer](../../../src/components/liquid-glass/README.md) on WebGL 2 devices. The initial render and accessibility alternatives keep the existing HTML controls usable without the renderer.

- GlassLens tracks selection in the catalog, citation formats, and detail controls. The mobile language and appearance choices use GlassTabs with radio semantics. The desktop navigation keeps its vertical indicator and route handoff.
- GlassPopup expands over the work selector, appearance control and PDF action buttons. Escape plays the return. The host waits for the renderer to finish before removing the panel.
- GlassSearch opens at the invoking control and expands to the available width. On an idle field the category buttons separate from its edge. Typing merges them and grows the result list. The original command dialog remains available without WebGL. Directory inputs use GlassInput and its detachable clear button.
- GlassButtonGroup shares a single surface across related actions in the figure viewer and PDF pager. GlassSwap handles changing labels and zoom symbols. Full-resolution figures stay outside the optical effects.
- Persistent navigation uses a flat selection. Narrow reading bars use the page colour so opening a sheet cannot leave its dimming layer in the toolbar. The mobile menu and work sheet use a radial profile with subdued edges. The citation uses GlassCard with a narrow bezel. This keeps background text from stretching across the card on wide displays. The labels on comparison photographs use smaller GlassCards and leave the source images unchanged. Applying button lighting to these larger surfaces produced a thick bright rim in the first phone review.

The renderer loads after hydration and shares its engine. The original controls cover unavailable WebGL, reduced motion, higher contrast, forced colours and reduced transparency. Local recordings are in `../outputs/glass-review/` and `../outputs/original-glass/` outside the published tree.

### Persistent controls and scrolling

The desktop rail sits on plain paper. Its selection stays flat and the work selector acquires glass while its menu opens. The anchor remains mounted through the return animation. Keeping an invisible anchor mounted all day would still sample the background on scroll.

On phones, forward reading contracts the navigation around the same controls. Reversing direction brings their labels back. The article title stays available in the compact picker. Keyboard focus expands the controls. Both bars reserve their original vertical space so the reading position and anchor offsets stay stable. The contents menu follows the resizing rail.

While the page moves, the compositor blurs the live backdrop. After 140 ms without scrolling the registry layer resumes sampling and reveals the refracted surface over that backdrop. Opening a sheet suspends the underlying lens to keep the dimming layer out of its sample. Reduced motion, higher contrast and unavailable WebGL retain HTML controls.

Citation download and copy use separate tinted surfaces with different emphasis. Each format occupies the same grid cell. Inactive formats contribute to layout but stay outside focus and the accessibility tree. Shorter citations leave room for the longest format at the current width.

In a three-second Chrome scroll on TIDE at 390 × 844, continuous sampling produced 1,382 monitored drawing calls. Suspending the optical layer during motion reduced this to 23. A two-second idle sample after settling recorded zero. The instrument counted drawImage, fillRect, drawArrays and drawElements. It excludes compositor work and does not measure hardware power use. Local recordings are in `../outputs/adaptive-review/`.

### Earlier browser observations

Chrome recordings cover the desktop site at 1440 px, touch emulation at 390 px and the citation, document and image controls at 1280 px. A separate 320 px check used Chinese and dark mode. The short landscape check used a 740 × 320 viewport. These runs used software WebGL and do not measure phone GPU performance.

Frame sampling exposed two integration errors. The search field initially grew in place because its origin was measured after the first style calculation. The revised opening began at the 44 px trigger and reached a width of 506 px in the desktop sample. Escape originally snapped the menu shut on the keyboard path. The revised return remained mounted for 34 sampled frames, about 540 ms in that run. The tests check intermediate states independently of frame rate.

On the mobile Research page, the WebGL draw count stayed at 10 over a 1.1 second idle sample and reached 222 after opening search. Four rapid keyboard reversals left no dialog mounted. With reduced motion enabled, the Chinese query 正交 returned TIDE with no active glass surfaces.
