# Motion direction for the portfolio

A reader should be able to follow the selected work from a directory into its article, open a figure, and return to the same reading position. The Site Shell, page grid, footer and global tools establish the frame. The selected work or control supplies the visual cue. The home portrait and biography form one composition. Returning to Home displays both at their restored position.

## Storyboards

| Interaction | Lead and support | Entry, hold and exit | Interruption and stationary elements |
| --- | --- | --- | --- |
| Primary navigation and Home | The visible opening in the outgoing column establishes the origin. Home's portrait and biography supply a single destination. | Expand the new paper from that measured region. Retain the old page around it until it is covered. Returning to a known row contracts the foreground paper onto that row. The global Home link opens the portrait and introduction together because the profile has no matching article title. The ordinary exchange takes 300ms. | The site navigation and utilities stay live. Reduce motion skips the movement. |
| Catalogue and work | A selected row supplies a real rectangle. The destination supplies its opening, scale and reading bounds. A decoded matching plate travels independently. | Use a two-dimensional clip and a uniform transform to place the destination opening at the selected row. Expand into the article over 375ms. Align the leading edge so the first word stays visible. The reverse motion returns to the source after restoring scroll. | An absent or cropped plate leaves the local paper exchange intact. Global links, search results and picker commands never become flying titles. |
| Adjacent works and chapter navigation | Keep the reading tools outside the captured column so the reader can select another work mid-animation. | Change the paper around the visible reading header. The chapter list reveals its own content, and the departing rail retracts independently. | Browser history captures the old viewport for the synchronous router restore. A rapid reverse can begin at the current paper transform and clip. |
| Figure expansion | The selected image leads. Its aperture and corner radius travel with it. The dialog backdrop provides contrast. | Capture the visible image bounds. A typical opening takes up to 355ms and a close up to 250ms. Matching proportions use one uniform scale. A different viewport shape interpolates the frame with the image contained inside it. | Reverse the running timeline when endpoints still match. Remeasure the painted frame when they change. Restoring keyboard focus may show the source button's focus outline while the figure is returning. |
| Screenshot gallery | The outgoing and arriving screenshots share a moving edge within a fixed aperture. | Decode first. Move the two surfaces together for a nominal 285ms step. Keep the existing view visible while its replacement loads. | Sample the visible sheets on another press. A late decode can complete only its own selection. Controls and the reading column remain fixed. |
| Local controls | The pressed segment or menu trigger leads. The tooltip, citation or popup stays attached to its anchor. | Use the resolved trigger side and transform origin. Small popups enter over 160ms and exit over 120ms. During a drag, position and width follow the pointer directly. Release settles to the chosen segment. | Escape returns focus. Closing a menu interrupts its entrance. Theme and language updates preserve the reading position. Reduced motion presents the requested state immediately. |

Decoration stays with the existing cover material and image previews. Free-standing route decorations would compete with the work under inspection.

## Implementation boundaries

`PublicationNavigation` owns route intent, entry history, scroll restoration, focus and route animation. Ordinary directory routes use the page surface. Work switches use the content beside the reading tools. A shared work flight supplies its own inert, pointer-transparent visual layer and cleans it up on completion, reversal or unmount. The figure viewer and screenshot gallery each own their local transformations.

Next.js 16.4.6 and React 19.3 support named View Transitions with the existing static export. Directory and reader surfaces have distinct identities. The real reader toolbar is a sibling of the captured article. Browser-initiated history restores synchronously in this router. Its separate visual layer is inert, clipped to the viewport and kept in a closed shadow root so the copied IDs cannot affect links, focus or the accessibility tree. Browsers without native View Transitions use this path for links as well.

## Sources applied in this pass

Emil Kowalski's Skills were read from revision `f2a50de0df80919bea4a498af1c7d2b38bce5ebf`. The audit and removal guides identified the 320ms selector-based entrance as the subtraction prototype. Choreography and animation recipes informed the single lead and the timing of the reading surface. Gestures and Apple design guidance informed direct tracking and reversal. The performance and review checklists were used on the moving figure and on slow playback. Learn Taste informed the repository instructions for future changes. The audit skill's plan-only workflow was narrowed to the audit step because this brief explicitly requests implementation. [Versioned source and companion checklists](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills)

Zachary Zhang’s card expansion and Apple's discussion of fluid interfaces informed image identity and interruption. The LeiBox card/pack control demonstrates how a collection can change its arrangement while preserving its members. DialKit's replay and Paper’s preset controls informed the comparison method and the choice to confine material effects to the artwork. [Card expansion](https://zacharyzhang.com/motion/play.html#card-expand) · [Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/) · [LeiBox](https://github.com/leishifu666/LeiBox) · [DialKit](https://github.com/joshpuckett/dialkit) · [Paper Shaders](https://shaders.paper.design/)

## Reproducing the comparison

The release before this pass was `c264023`. The review compared a dissolve, an opaque push and a stationary aperture on real pages before selecting the source-driven expansion. The dissolve superimposed two sets of glyphs. The push communicated direction but lost the identity of the selected work. The stationary aperture had no geometric connection to the selection. The chosen version maps the opening of the target article to the actual source rectangle. The expanding or contracting face stays opaque. A measurable change of scale and of both aperture dimensions is required.

Serve the static export and run the comparison outside the public directory:

```sh
node scripts/route-motion-review.mjs http://127.0.0.1:57454 ../outputs/route-motion-review/current anchored
```

Use `push` and `aperture` to compare alternatives. Only the recorder sets these overrides. Check ordinary navigation, Home, a selected paper, adjacent works, the chapter rail, native history and a reversal during the opening. Inspect a real shared plate on Research → SASBO as well as a nonmatching pair on Research → TIDE. Keep normal and quarter-speed films. The recorder and comparison do not add an interface to the published site.

The anchored card in [Zachary Zhang’s demonstration](https://zacharyzhang.com/motion/play.html#card-expand) keeps a selected tile visually associated with its expanded surface. LeiBox’s [collection layout implementation](https://github.com/leishifu666/LeiBox/blob/main/src/lib/motion-core/collection-layout-morph.mjs) preserves its items across layouts and retargets their geometry. The portfolio adapts these ideas to a reading column, a real source row and differently wrapped titles.
