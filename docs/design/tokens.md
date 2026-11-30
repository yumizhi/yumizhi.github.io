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
