# Editorial design tokens

Source: `src/app/editorial-system.css`, route styles, and `src/lib/motion.ts`.

| Role | Light | Dark |
| --- | --- | --- |
| Page | `#ffffff` | `#121212` |
| Ink | `#1d1d1f` | `#f5f5f7` |
| Secondary text | `#6e6e73` | `#a1a1a6` |
| Masthead and figure surface | `#f5f5f7` | `#1c1c1e` |
| Editorial link | `#68376b` | `#d6b1da` |
| Institutional accent | `#6a005f` | `#df9cd5` |

| Element | Treatment |
| --- | --- |
| Type | System font, local Inter and Noto Sans SC fallbacks |
| Shell and reading measure | 980px and 654px |
| Side gutters | 24px, 20px up to 370px |
| Site header | 52px |
| Name | 64/68px desktop, 34–46px mobile |
| Paper title | 40/44px desktop, 27–34px mobile |
| Paper text | 17/25px desktop, 16/25px mobile |
| Research and project figures | Fit the actual aspect ratio. Larger source figures can extend to the shell width. |
| Section and filter indicators | Motion shared layout; the destination state activates immediately |
| Injection experiment | Selected marker and data update together; 460ms easing on the plot and bars |
| Screenshot preview | 260ms crossfade; 420ms shared layout for expansion |
| Reduced motion | Immediate control feedback and no shared geometry transitions |

### December 2026 reading interactions

The research index uses a shared title and, where both views actually display the same file, shared image bounds. Ordinary page text is present from the first paint. The figure viewer interpolates from its visible source rectangle and can reverse from its on-screen position. Reduced motion uses the destination immediately. An explicit language change retains the nearest visible article paragraph at the same screen offset. A system theme change preserves the colors of captured product and research images. Source selection and browser evidence are under `docs/design/craft/` and `docs/qa/craft-20261202/`.

The optional Figure 2 inspection uses a 280 ms move between the selected paper crop and the comparison aperture. The sweep takes 2.6 seconds across a full image and stops at its edge. The range control takes over immediately. The duration belongs to this reading instrument, not to the model or sampling process. See [Figure 2 reading study](craft/figure-two.md).
