# Motion direction for the portfolio

> Companion guide: read [Design, Typography, Narrative & Motion Playbook](./design-playbook.md) alongside this document before changing navigation, UI controls, cards, inline figures, or copy.

A reader should be able to follow the selected work from a directory into its article, open a figure, and return to the same reading position. The Site Shell, page grid, footer and global tools establish the frame. The selected work or control supplies the visual cue. The home portrait and biography form one composition. Returning to Home displays both at their restored position.

## Navigation

[Apple’s matched navigation example](https://developer.apple.com/videos/play/wwdc2024/10145/) links a transition to an identifiable source. On this site that source can be a navigation selection, a paper image or an open picker. The text column stays at reading size throughout.

| Action | What moves | What stays available |
| --- | --- | --- |
| Change sections or return Home | The shell and navigation stay stationary while the arriving surface settles directionally by ±15 px in 285 ms (`cubic-bezier(0.22, 1, 0.36, 1)`) with opaque text and a subtle ±7 px directory follow-through. Home's portrait and introduction move together. | Route changes reset compact mobile chrome at the top of a new page while preserving deep-scroll state. |
| Use horizontal navigation | The selection lens follows a press and a drag, settling on release. Below `73rem`, downward reading drives `--chrome-p` via `useChromeSpring` on the 120 Hz WebGL engine loop (`omega: 15.2, zeta: 0.54` shrink / `omega: 14.0, zeta: 0.52` expand), giving the capsule and Search droplet ~13–15% elastic overshoot, rebound and volume-conserving `stretchGlass` gel deformation. | Scroll hysteresis prevents boundary chatter. Underlying links, More menu and keyboard actions remain available; the Mac sidebar retains its original arrangement. |
| Open a paper from Research | A matching, loaded preview moves to the measured poster bounds in 225 ms. The return trip takes 175 ms. A different cover, such as TIDE, uses a brief title mark when visible. | The article is immediately readable. Its poster space is reserved while the image travels. Scrolling interrupts the movement. |
| Return to a list | The site Back link restores the original entry before looking for its image. Native history restores directly. | The original filter, position and keyboard target belong to that history entry. |
| Switch works on a phone | The open work sheet (`surface="frosted"`, 285 ms rise / 195 ms settle with `followGlass` tracking) survives the route commit and closes over the new article. | The new title, artwork and contents belong to the same work. |
| Filter or switch Research views | Directory cards and rows glide via `useFluidListMotion` FLIP (310 ms) and 26 ms staggered opaque settle when toggling `List ↔ Grid` or topic/category filters. | Filter controls, URL state and keyboard focus stay interactive throughout. |
| Follow a section link | A continuous S-curve scroll (`cubic-bezier(0.26, 0, 0.16, 1)`, 200–520 ms) glides across short and distant jumps while the contents marker tracks scroll position directly on each animation frame. | The toolbar and contents stay put. Wheel, touch or keyboard input interrupts immediately; the real fragment, focus and history entry belong to the destination. |
| Use paper and file actions | Primary artifacts (`PDF`) lead; secondary artifacts (`Code`, `Poster PDF`) use flat hairlines; `Cite` and card metadata actions rest as quiet borderless ghost links across desktop and mobile. | PDF, code, poster and download links keep their URLs and full labels without floating glass orbs on the paper canvas. |
| Copy a citation, address or file link | An in-place WebGL2 refractive water-distortion wave (`sweepPage` with `inPlace: true` and a translucent crystal-amethyst/pearl-water palette, zero border hairline, zero view-transition snapshot freeze) ripples from the control alongside a soft 10-spark `hurrah` micro-burst. | The live page stays interactive and interrupts on input; inline checkmark, localized optical ring and toast feedback remain available when motion, WebGL or transparency is reduced. |
| Change language or appearance | Switching light/dark expands a 120 fps radial circle (`460 ms cubic-bezier(0.22, 1, 0.36, 1)`) from the tapped control; switching English/中文 runs a `245 ms` optical cross-bloom while the current paragraph anchors the reading position and the drawer's `GlassLens` pill slides live on top. | Underlying controls stay immediately interactive (`pointer-events: none` on the view-transition overlay); reduced motion applies changes instantaneously. |

The route controller owns history, focus and the temporary image. It never copies a page. Reduced motion bypasses spatial effects. The figure viewer and screenshot gallery keep their own interruption and reversal logic.

## Review

Serve the static export and run the recorder outside the public directory.

```sh
node scripts/route-motion-review.mjs http://127.0.0.1:60616 ../outputs/route-motion-review
```

Each viewport produces a film and frame measurements. Set REDUCED_MOTION=1 for the accessibility pass. The optional final argument names a recording. The route tests also hold the pointer over SASBO and Sparse before opening each paper, measure the image in both directions and check TIDE separately.

## Earlier design references

Emil Kowalski's Skills were read from revision `f2a50de0df80919bea4a498af1c7d2b38bce5ebf`. The audit and removal guides identified the 320ms selector-based entrance as the subtraction prototype. Choreography and animation recipes informed the single lead and the timing of the reading surface. Gestures and Apple design guidance informed direct tracking and reversal. The performance and review checklists were used on the moving figure and on slow playback. Learn Taste informed the repository instructions for future changes. The audit skill's plan-only workflow was narrowed to the audit step because this brief explicitly requests implementation. [Versioned source and companion checklists](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills)

Zachary Zhang’s card expansion and Apple's discussion of fluid interfaces informed image identity and interruption. The LeiBox card/pack control demonstrates how a collection can change its arrangement while preserving its members. DialKit's replay and Paper’s preset controls informed the comparison method and the choice to confine material effects to the artwork. [Card expansion](https://zacharyzhang.com/motion/play.html#card-expand) · [Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/) · [LeiBox](https://github.com/leishifu666/LeiBox) · [DialKit](https://github.com/joshpuckett/dialkit) · [Paper Shaders](https://shaders.paper.design/)
