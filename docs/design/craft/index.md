# Research index and paper navigation

The catalogue opens as a chronological list. Year, venue, title, full byline, contribution and citation controls share one reading column. On a wide screen the margin holds the actual poster or method figure for the current publication. Grid view retains the larger covers.

## Two compositions at 1440 × 900

The paired prototypes use the same titles, papers, viewport and current selection (SASBO). In the strip prototype every row carries a 175 px thumbnail. It gives an immediate view of all three figures, but reduces the sparse-channel evidence to two very small marks. The margin prototype reserves one larger aperture. This gives the image pair room and keeps PDF and citation actions in the same locations as the selection changes. The shipped margin extends into available outer space by up to 128 px and leaves the catalogue heading aligned to the site shell. It switches off under 1040 CSS px or on a coarse primary pointer. Mobile readers can still open each complete figure in the article.

| Paper | Material in the margin |
| --- | --- |
| TIDE | NeurIPS conference poster, the same file as the opening poster in the article |
| SASBO | Method plate with the observed dog image and changed channels |
| Sparse Attack with Meta-Learning | Classifier groups and transfer-evaluation figure |

All three assets retain their original proportions. The initial figure follows the first result. The first mouse selection waits 96 ms. Adjacent selections and keyboard focus update immediately. The existing figure stays visible until its successor decodes. Escape dismisses the margin; the next deliberate selection restores it. Reduced motion removes the crossfade. The same surface is used throughout the list.

## Navigation and restoration

Links retain native URLs, modifier-click behavior and working server-rendered titles. URL parameters store search, topic and display mode. Local storage keeps the user's view preference across visits. On departure the origin history entry remembers the clicked link and its heading's vertical offset. The paper's matching entry stores the origin address. Returning via the masthead traverses the existing history entry, restoring the focus target and heading position after the list has applied its filters. Browser Back and Forward use the same source information.

The navigation controller captures the visible title before Next commits a route, then crossfades the old and new typesetting while translating their origins. Text never scales. When the visible margin and the article display the same decoded file, a separate proportional media transition connects their actual content bounds. Different or offscreen images keep their own composition. No transition waits for the router, blocks a link or captures the pointer. Direct URLs, reduced motion and missing sources use the normal destination layout.

## Verification

The dedicated browser regressions cover five successive preview changes on the three actual publications, keyboard focus, Escape, query/topic/grid restoration, clicked-link focus, the heading's settled position, forward traversal, rapid navigation across all three papers and a direct reduced-motion entry. All four passed in Chromium. A separate Chrome run followed a server-rendered title with JavaScript disabled. WebKit at 390 × 844 with touch emulation opened the Chinese dark-theme listing, followed a paper and returned. These captures test browser emulation; physical iPhone behavior was not measured.

The evidence directory beside the repository is `outputs/craft-dec02/index/`. It contains the executable paired prototype, both prototype screenshots, the first desktop viewport, keyboard-selected state, the touch and script-disabled views, a real interaction recording and machine-readable browser results. The recording script accepts `CRAFT_URL` to repeat the same route on a production export.
