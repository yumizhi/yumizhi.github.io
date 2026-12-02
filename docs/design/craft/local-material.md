# Light around the evidence

The Research list has one fixed margin for publication evidence. The active row positions a soft accent along the preview’s one-pixel edge. The figure follows the pointer vertically by up to five pixels in either direction. Titles, hit targets and list geometry stay in place. On a project page, a wider light falls into the gutter around the existing product screenshot. The photograph or screenshot sits above the material.

The implementation uses a local radial gradient. A subtractive mask leaves only the perimeter on the publication preview. On the project stage the matte fades at the upper and lower boundaries. Its strongest stop mixes 14% of the site accent with transparency. Pointer input schedules at most one frame of work. Stopping the pointer stops the updates. Keyboard input, leaving the surface, scrolling and a visibility change clear the last offset. Touch and reduced-motion modes use the static layout.

## Reference review

- In the author's card-expansion example, two parallel project grids show how a card can retain its visual identity during enlargement. The article embeds separate examples for navigation, search and sheets. The study here keeps the picture's crop stable while its surrounding material responds. [Zachary Zhang, card expansion](https://zacharyzhang.com/motion/play.html#card-expand)
- Paper's live radial gradient exposes its center, falloff and radius independently. Changing the radius from 0.80 to 0.50 produced a different canvas capture. The site's local matte uses a single radial field with a pointer-controlled center. [Paper, Static Radial Gradient](https://shaders.paper.design/static-radial-gradient)
- In Codrops' first effect, entering a link positions a thumbnail near the cursor. Its mask and picture move in opposite directions. Leaving the link hides the preview. The hosted demo returned HTTP 403 in the browser. The authors' public repository supplied the original runnable demo. A browser run of that copy measured preview opacity 1 on hover and 0 after leaving. The portfolio confines pointer association to its existing reading margin. [Codrops, Image Reveal Hover Effects](https://github.com/codrops/ImageRevealHover/)
- Emil Kowalski's guidance at commit `cdc447ac47ade70daa931b5134a56f9ba0b26e95` separates frequent hover feedback from changes of layout. The existing feedback duration and ease-out token govern settling. The focus location resets as soon as the reader uses the keyboard. [Emil Kowalski, animation engineering](https://github.com/emilkowalski/skills/blob/cdc447ac47ade70daa931b5134a56f9ba0b26e95/skills/animate/SKILL.md)

## Browser review

Desktop Chrome exercised row hover, pointer movement, keyboard handoff, leaving a project image and live changes to reduced motion. The A/B check compared all 702 × 395 interior pixels of the displayed EPUB screenshot before and after applying the matte. They were identical. The sample excludes the outer pixel on each side where the fractional image bounds are rounded during screen capture. WebKit at a 390-pixel touch viewport used the static capture. The regression test covers pointer-to-keyboard handoff and activating reduced motion.

The workspace evidence directory `../outputs/craft-dec02/scope-correction/` includes `local-material.webm`, `margin-follow.png`, `project-material-rest.png`, `project-material-active.png` and `material-checks.json`. The `material-references/` subdirectory holds the measured source states and reference captures.
