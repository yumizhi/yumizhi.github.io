# Site shell and route continuity

The persistent root layout owns the horizontal grid. Page headings, the footer and article text start on the same page edge. The page track is at most 49rem. Paragraphs can stop at 45rem, and supplied technical illustrations and the architecture overview can extend on either side to 58rem. The Home portrait occupies the leading track of its masthead. The name aligns with the text beside that portrait. The printed CV retains its sheet margins.

The tablet gutter grows before the vertical navigation appears at 51rem. At 76rem there is room for two rails, the page and a gap beside detailed artwork. Below that point the contents control uses the compact sticky toolbar. For example, a 1024px window gives the architecture overview 784px with compact contents. At 1440px the figure receives 928px, with 24px of space before the contents rail. Both navigation tracks use the artwork boundary even on pages without illustrations. The illustrations keep their existing full-size viewing controls.

Route motion follows the [interaction storyboards](motion-direction.md). The global navigation and tools remain mounted throughout. Reduced-motion users see the destination immediately.

A history traversal can restore scroll before React commits its destination. In browsers with Navigation API entry keys, the site saves entry offsets and restores ordinary routes in a layout effect. Work returns retain the originating item and keyboard focus. Session storage carries positions over a reload. Fragment jumps support interruption. Browsers without entry keys retain native scroll handling.

## Reproducing the browser audit

Serve each static export separately and keep both builds fixed during capture. Provide Playwright's video encoder and set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when using a system Chromium browser.

```sh
node scripts/continuity-capture.mjs http://127.0.0.1:3000 /tmp/portfolio-current
node scripts/continuity-capture.mjs http://127.0.0.1:3001 /tmp/portfolio-baseline --baseline
node scripts/continuity-load-probe.mjs http://127.0.0.1:3000 /tmp/portfolio-loading
```

The main capture writes a continuous WebM, route marks, per-frame rectangles and a summary for each viewport. Append individual widths to run a subset. The first painted content, route animation, title position, page bounds, active indicator, right rail and ability to restore a scrolled view are distinct observations. The sticky rail may change height between articles and the footer may move vertically as content changes.

The cold-load check uses fresh contexts and independently delays the actual portrait and Latin UI font. It requires samples from before and after decoding, and checks the title and portrait boxes, the column's horizontal edges, title visibility and scroll. These measurements begin when the document supplies a measurable element. Review the corresponding video for visible flashes between documents and use the route recordings to judge composition and motion.

Local review evidence for this pass is in `../outputs/grid-continuity/`. The prior audit’s written findings remain in `../outputs/shell-continuity/audit.md`.

## Compact reading layout

On a detail page that cannot fit the desktop rails, a single opaque toolbar carries the return link, work chooser, chapter index and site menu. Its measured height defines the scroll inset for anchors and keyboard focus, including when text spacing changes. The desktop reading grid still defines the centre of an expanded technical figure. Measure that centre against the article column so the calculation also holds when the browser reserves a scrollbar gutter.
