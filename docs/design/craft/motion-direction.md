# Motion direction for the portfolio

> Companion guide: read [Design, Typography, Narrative & Motion Playbook](./design-playbook.md) alongside this document before changing navigation, UI controls, cards, inline figures, or copy.

A reader should be able to follow the selected work from a directory into its article, open a figure, and return to the same reading position. The Site Shell, page grid, footer and global tools establish the frame. The selected work or control supplies the visual cue. The home portrait and biography form one composition. Returning to Home displays both at their restored position.

## Navigation

[Apple’s matched navigation example](https://developer.apple.com/videos/play/wwdc2024/10145/) links a transition to an identifiable source. On this site that source can be a navigation selection, a paper image or an open picker. The text column stays at reading size throughout.

| Action | What moves | What stays available |
| --- | --- | --- |
| Change sections or return Home | The adjacent selection follows the rail. For a longer jump the old selection contracts in place and the new one opens at the destination. | The current section stays selected until the route commits. No intervening item lights up. |
| Open a paper from Research | A matching, loaded preview moves to the measured poster bounds in 225 ms. The return trip takes 175 ms. A different cover, such as TIDE, uses a brief title mark when visible. | The article is immediately readable. Its poster space is reserved while the image travels. Scrolling interrupts the movement. |
| Return to a list | The site Back link restores the original entry before looking for its image. Native history restores directly. | The original filter, position and keyboard target belong to that history entry. |
| Switch works on a phone | The open work sheet survives the route commit and closes over the new article in 130 ms. | The new title, artwork and contents belong to the same work. |
| Follow a section link | Short jumps scroll locally. A distant jump lands directly and briefly marks the heading. | Fragment history and keyboard focus continue to work. |
| Change language | The current paragraph anchors the translation while fonts and images settle. User input releases it. | The reader can resume scrolling immediately. |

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
