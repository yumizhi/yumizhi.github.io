# Site shell and route continuity

The site shell lives on the persistent root layout. The viewport selects the left navigation width, contents rail width, inter-column gaps and masthead space once for every page. The same centre line anchors the 51rem directory, 44rem reading column and up-to-65rem illustration. The global rail and the contents rail clear the widest permitted artwork even when a particular article uses a narrower column. At a 1440px viewport this moves the global rail 112px to the left of its former Home position. Short and narrow screens retain the header in the top track. The compact reading controls stick below it.

Previously the article, technical figure and architecture styles set a root shell variable through descendant selectors. Mounting a new route could move the header and resize the footer before the content transition finished. Architecture document spacing could also shift the header vertically. Route styles now consume the shell's measures. Footer geometry is shared, and the architecture document can be reached from the existing overview figure caption.

A history traversal can restore scroll before React commits its destination. In browsers with per-entry Navigation API keys, the navigation component saves entry offsets, restores ordinary routes in the layout effect and leaves publication-specific return and focus restoration to the existing work transition. Session storage carries positions over a reload. A native, newly clicked fragment retains its smooth scroll and gesture interruption. Revisiting a fragment restores its focus as well as its position. Browsers without entry keys retain native scrolling.

## Reproducing the recordings

Start a static export preview. With Chrome and Playwright's video encoder installed, run the capture script once for each build in its own output directory.

```sh
node scripts/continuity-capture.mjs http://127.0.0.1:3000 /tmp/portfolio-current
node scripts/continuity-capture.mjs http://127.0.0.1:3001 /tmp/portfolio-baseline --baseline
```

A trailing list of widths limits a run. The default is 390, 1024, 1100, 1280, 1440 and 1920 pixels. The mobile recording is a 390 × 844 touch-enabled browser context. Desktop recordings use a 900px viewport height. The script accepts the executable path in `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

Each viewport produces a real WebM, requestAnimationFrame samples, navigation marks and a summary. Failing routes or movements of more than one CSS pixel in persistent chrome produce a nonzero exit status. Desktop contents rails can change height with the number of sections. Footers can move vertically with the content. Indicator checks sample the visible geometry between links, and exclude the unpainted initial indicator. Baseline mode allows the missing in-article link and records the address-bar visit to the existing architecture document.

The workspace review bundle is at `../outputs/shell-continuity/review.html`. It links both films at each width, raw measurements, sampled video frames, history traces, keyboard focus checks and product-preview recordings.
