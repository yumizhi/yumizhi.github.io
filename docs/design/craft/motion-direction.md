# Motion direction for the portfolio

A reader should be able to follow the selected work from a directory into its article, open a figure, and return to the same reading position. The Site Shell, page grid, footer and global tools establish the frame. The selected work or control supplies the visual cue. The home portrait and biography form one composition. Returning to Home displays both at their restored position.

## Storyboards

| Interaction | Lead and support | Entry, hold and exit | Interruption and stationary elements |
| --- | --- | --- | --- |
| Primary navigation | The selected navigation indicator identifies the destination. The page content changes together. | The route commits at its reading position. Other primary pages settle from 88% to full opacity in 160ms. Returning Home displays its resting composition immediately. | The subsequent page owns the handoff. The shell, background, margins and utilities stay in place. |
| Catalogue to an article and back | A visible, decoded image may carry the work's identity. A matching short name can lead when the image is unavailable. | Capture the source before navigation. Restore the catalogue position before measuring a return target. Move one object for up to 340ms. Check asset identity, crop, aspect ratio and both title layouts. Both title endpoints must fit within the destination heading band. A directory title far down the screen would travel through the introduction. Display a rewrapped heading directly. | Capture an in-flight object on reversal. A navigation label, menu command or search result supplies a destination and a focus target. Only the underlying work can supply shared pixels. |
| Adjacent works and the work picker | The article header and body share one reading surface. The new chapter list supports the new work. | Soften the outgoing reading surface on intent. On commit, update the work and settle the new surface at full contrast within 160ms. The outgoing surface regains full contrast if navigation is delayed. | A subsequent selection starts from the current opacity. The rail, picker frame and page grid stay at their resting coordinates throughout. The same work-switch logic handles history traversal. |
| Figure expansion | The selected image leads. Its aperture and corner radius travel with it. The dialog backdrop provides contrast. | Capture the visible image bounds. A typical opening takes up to 355ms and a close up to 250ms. Matching proportions use one uniform scale. A different viewport shape interpolates the frame with the image contained inside it. | Reverse the running timeline when endpoints still match. Remeasure the painted frame when they change. Restoring keyboard focus may show the source button's focus outline while the figure is returning. |
| Screenshot gallery | The outgoing and arriving screenshots share a moving edge within a fixed aperture. | Decode first. Move the two surfaces together for a nominal 285ms step. Keep the existing view visible while its replacement loads. | Sample the visible sheets on another press. A late decode can complete only its own selection. Controls and the reading column remain fixed. |
| Local controls | The pressed segment or menu trigger leads. The tooltip, citation or popup stays attached to its anchor. | Use the resolved trigger side and transform origin. Small popups enter over 160ms and exit over 120ms. During a drag, position and width follow the pointer directly. Release settles to the chosen segment. | Escape returns focus. Closing a menu interrupts its entrance. Theme and language updates preserve the reading position. Reduced motion presents the requested state immediately. |

Decoration stays with the existing cover material and image previews. Free-standing route decorations would compete with the work under inspection.

## Implementation boundaries

`PublicationNavigation` owns route intent, entry history, scroll restoration, focus and route animation. Ordinary directory routes use the page surface. Work switches use the content beside the reading tools. A shared work flight supplies its own inert, pointer-transparent visual layer and cleans it up on completion, reversal or unmount. The figure viewer and screenshot gallery each own their local transformations.

The installed Next.js 16.4.6 App Router guide documents React View Transitions without additional framework configuration. The comparison did not establish a need to introduce a second transition coordinator. This pass retains the existing static export, Next links and history mechanism. Timing for the touched controls, route handoff, gallery and figure flight lives in `src/lib/motion.ts`; CSS control tokens are supplied by the server-rendered root layout.

## Sources applied in this pass

Emil Kowalski's Skills were read from revision `f2a50de0df80919bea4a498af1c7d2b38bce5ebf`. The audit and removal guides identified the 320ms selector-based entrance as the subtraction prototype. Choreography and animation recipes informed the single lead and the timing of the reading surface. Gestures and Apple design guidance informed direct tracking and reversal. The performance and review checklists were used on the moving figure and on slow playback. Learn Taste informed the repository instructions for future changes. The audit skill's plan-only workflow was narrowed to the audit step because this brief explicitly requests implementation. [Versioned source and companion checklists](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills)

Zachary Zhang’s card expansion and Apple's discussion of fluid interfaces informed image identity and interruption. The LeiBox card/pack control demonstrates how a collection can change its arrangement while preserving its members. DialKit's replay and Paper’s preset controls informed the comparison method and the choice to confine material effects to the artwork. [Card expansion](https://zacharyzhang.com/motion/play.html#card-expand) · [Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/) · [LeiBox](https://github.com/leishifu666/LeiBox) · [DialKit](https://github.com/joshpuckett/dialkit) · [Paper Shaders](https://shaders.paper.design/)

## Reproducing the comparison

Serve the exported baseline and candidate from separate ports. A uses release `a5b320d`. B uses the same bytes with the old batch entrance disabled by the browser harness. C uses the candidate export. The switch lives entirely in the capture script.

```sh
node scripts/motion-compare.mjs http://127.0.0.1:60355 /tmp/portfolio-motion A
node scripts/motion-compare.mjs http://127.0.0.1:60355 /tmp/portfolio-motion B
node scripts/motion-compare.mjs http://127.0.0.1:60352 /tmp/portfolio-motion C
```

The local review bundle is in `../outputs/motion-direction/`. Its recordings, frame data and reference interaction notes accompany the regression results. Future reviews should capture the source, the committed route, the middle of the flight and a rapid return at matching viewport sizes. Compare normal playback and slowed playback, including the readability of text during the exchange. A transient change of local opacity is expected. A missing destination, a blank frame, a moving shell or a ghost left behind is a regression.
