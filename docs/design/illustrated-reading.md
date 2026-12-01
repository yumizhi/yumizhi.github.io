# Illustrated reading edition

## Reading sequence

The diffusion note develops one idea through a visible example, an explanation and a derivation. Each research article opens with its poster and abstract. The sections that follow introduce the problem, develop the method and return to the figures to interpret what the reader can observe. The original publication remains available for the experimental evaluation.

Project articles cover the system as a whole. Each starts with the work a person can do, then introduces the records, components and operating boundaries that make that work possible. An individual subsection can follow a file or an invocation through a particular mechanism.

## Implementation stages

1. Trace each system from the workspace to its stored outputs. For OriginMark, follow the project, media, job, runtime, signed release and delivery manifest. For EPUB Toolkit, follow selection, reading order, archive planning, references and reconstruction. For Personal Agent, follow authoring, knowledge revisions, deployment, execution, approval and delivery.
2. Select a diagram for the relationship under discussion. Use a branching system map for compute routing, a sequence diagram for process communication, a split-and-join drawing for asset ownership and a state diagram for recovery. For the watermark coefficient example, motion represents the change applied to the coefficient.
3. Place large diagrams in the reading column with compact layouts for narrow screens. Use a shared figure reader to enlarge a diagram, move between views of the same project and return to the original paragraph. Keep a direct link to each vector original.
4. Verify both languages, short and long labels, keyboard focus, reduced motion, light and dark appearance, print and exported links.

## Design references

The C4 model distinguishes system boundaries from the component view. Separating those levels gives the reader a reason to open a more detailed diagram. [C4 diagrams](https://c4model.com/diagrams)

Apple’s material guidance places controls in a visual layer over content. The figure reader uses a glass close control and a restrained surface behind its view selector. [Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/)

The reader uses the existing shadcn/ui dialog and the project's coss UI segmented control. Focus handling belongs to the dialog primitive. Motion moves the selection indicator between the related figures. [shadcn/ui dialog source](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/dialog.tsx) · [Motion transitions](https://motion.dev/docs/react-transitions)

## Diagram layout

The architecture assets have 620- and 360-unit layouts in each language. Run `node scripts/render-architecture.mjs` to regenerate them. OriginMark uses two aligned engine columns in both layouts. The queue edge carries a job ID. Separate arrows show an object key going out and image bytes returning. A single result path rejoins at the ledger. The node fills and labels carry the same roles in dark mode and the SVG includes its own print palette.

Use 1.5-unit strokes for message paths and 1.8-unit curves for the EPUB resource paths. The worker activation in the Personal Agent sequence is ten units wide. Its checkpoint is a four-unit dot. These marks encode different relationships and remain legible as a static figure.

The figure reader uses the site's shadcn-style Radix dialog and coss segmented control. The selection spring uses stiffness 380, damping 32 and mass 0.65. The selection snaps to its target when the reader requests reduced motion.
