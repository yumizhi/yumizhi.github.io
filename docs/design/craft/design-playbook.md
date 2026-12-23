# Portfolio Design, Typography, Narrative & Motion Playbook

This playbook persists hard-won design, motion, visual-economy, and technical-narrative rules for Yihan Meng's academic & systems portfolio. **Read this document alongside [motion-direction.md](./motion-direction.md) before modifying UI controls, navigation, cards, figures, animations, or CV/project copy** so context compaction or new sessions never regress craft decisions.

---

## 1. Surface Transparency & Anti-Skeuomorphism ("通透感 · 去拟物套框")

1. **No HTML `<select>`-style grey boxes on quiet reading chrome**:
   - Secondary switchers and disclosures sitting inside reading rails or toolbars (e.g., `.work-picker-menu` `TIDE ⌄`, `.resource-category-disclosure summary`, compact `#site-search-trigger`) MUST rest **flush, borderless, and transparent** (`background: transparent; border: 0; box-shadow: none; width: fit-content`), revealing a whisper-soft translucent wash (`oklch(0.208 0.014 315 / 0.048)` light / `oklch(0.955 0.008 315 / 0.07)` dark) only on `:hover` or `[aria-expanded="true"]`.
   - Never stretch a short label (`TIDE`) and its chevron (`⌄`) across a wide opaque `#faf9fb` bordered box.
2. **No recessed trench shadows or box-inside-a-box badges**:
   - Segmented tracks (`.site-segments`, `.inline-segments`, `.citation-format-tabs`, `.pill-switch`) use a clean, flat micro-tint (`#f5f4f7` light / `#17161e` dark) with **no heavy `inset 0 1px 2px` trench shadow** (`box-shadow: none`), keeping a painted track color on `[data-glass-host]` only so `GlassLens` can refract the capsule edge.
   - Active sidebar rows use a **pure flat borderless wash** (`oklch(0.208 0.014 315 / 0.055)` light / `oklch(0.955 0.008 315 / 0.075)` dark, `box-shadow: none`). Never put a shadowed pill badge *inside* an active pill row.
3. **Single-plane project & figure showcases (never box-on-box)**:
   - Never wrap a light UI screenshot or white-ground diagram inside an outer `#f6f4f7` grey bordered mat box with a second inner border (`box-on-box`).
   - Multi-device spreads (`personal-agent`) float directly on the page canvas (`background: transparent; outline: none; box-shadow: none`), letting each device plane carry its own subtle hairline and elevation shadow.
   - Full-bleed white-ground screenshots (`originmark`, `epub-toolkit`, `/projects/` posters) share a **single** crisp outer plane (`#ffffff` light / `--paper-plate-mat` dark, one `1px` subtle outline, zero inner `img` outline).

---

## 2. Sidebar Architecture (`@dobroslav_dev` Accord Principles — Without AI-Slop Cards)

1. **Three-zone editorial hierarchy on desktop (`>= 73rem`)**:
   - **Identity row**: Editorial serif signature (`Yihan Meng` in `Newsreader Variable`; `蒙一涵` in `620` Apple-China Heiti) paired with a flush `32×32` `#site-search-trigger` icon button (`🔍`).
   - **Grouped navigation + mixed typography**: Primary destinations (`Home`, `Research`, `Projects`) separated from secondary destinations (`Writing`, `Resources`, `CV`) by a tracked uppercase `JetBrains Mono Variable` micro-header (`ARCHIVE` / `归档`, `0.65rem`, `letter-spacing: 0.085em`).
   - **Flat tabular counts**: Right-aligned `JetBrains Mono Variable` (`tabular-nums`) counts via CSS `::after { content: attr(data-count) / ""; }` (preserving WCAG 2.5.3 `label-content-name-mismatch` compliance) with zero badge box chrome.
   - **Flush utility dock**: Clean bottom row (`🌐 中文` + Appearance trigger) directly beneath the navigation list.
2. **HARD BAN on AI-slop sidebar status cards**:
   - **Never** add colored/pulsing status-dot bio cards (e.g. `• NJU · CS Ph.D. / NeurIPS ’26 · TIDE →`), promotional callout boxes, or duplicate biography snippets inside `.site-header`. The owner explicitly rejected this pattern ("我讨厌这个") — navigation chrome must stay restrained and never duplicate page content.

---

## 3. Apple Fluid Motion, Liquid Glass & Tactile Micro-Bursts

1. **Never rush `GlassPopup` morph springs with `'quick'` (`3.4×` speed)**:
   - Upstream `GlassPopup` `'quick'` multiplies morph time by `3.4×` (~140ms abrupt snap). Menus (`useMaterialMenu` for `.work-picker-menu`, `.appearance-menu`, `.pdf-action-menu`) MUST run at the engine's authentic `'default'` Cupertino spring tempo (~420–480ms fluid stretch, refraction, and settle), with matching `285ms cubic-bezier(0.22, 1, 0.36, 1)` CSS fallback on `:is(.appearance-menu, .work-menu)`.
2. **Upstream Liquid Glass sanctity & LightningCSS vendor-prefix law**:
   - Never edit files in `src/components/liquid-glass/` (upstream verbatim engine & primitives; configure only through wrapper hooks like `use-material.tsx`, props, `className`, and `GlassOptics`).
   - **Always write `-webkit-backdrop-filter` BEFORE `backdrop-filter`** in every CSS file. Writing `-webkit-backdrop-filter` second causes Next.js/LightningCSS to strip the unprefixed `backdrop-filter` declaration in production builds, leaving ghost `blur(26px)` rectangles during transitions.
3. **Tactile micro-bursts (`hurrah` by `@dobroslav_dev`)**:
   - Use `hurrah` (`src/lib/micro-burst.ts`) strictly for **high-confirmation clipboard/completion moments** (copying email, copying BibTeX/APA/GB-T citations, copying resource links)—never on navigation links or passive hovers.
   - Keep bursts jewel-fine and restrained (12–16 micro 4-point sparks & dots in the site's plum/lilac/silver palette, low velocity, rapid 550ms fade, `reducedMotion: 'respect'`), paired with zero-layout-shift `.copy-label-stack` text transitions.
4. **Affective zero-shift & velocity-preserving UI motion (`flohoeller/affectui`, `motiondivision/motion`, `franciscop/ola`)**:
   - Stabilize container geometry during state swaps (`grid` stacked labels, `0fr -> 1fr` disclosure rows, fixed-height toolbar slots) so adjacent text or buttons never jump.
   - Preserve live position and velocity on gesture/menu interruption (`translate` / `scale` independent transform properties and spring engines) rather than resetting to `0`.
   - Restrict motion to real state transitions, spatial continuity, and tactile confirmation—never ambient decorative loops or SaaS status widgets.

---

## 4. Scientific Storytelling & Visual Economy (Distill / OpenAI / ZLab)

1. **Self-contained reading flow (zero PDF jump-away cut-offs)**:
   - Long-form paper and system articles must read self-containedly from top to bottom. Never insert inline `#page=N` PDF jump links or *"Derivations & proofs in the manuscript · ..."* strips inside sections or figure captions—they fracture reader attention. Full PDFs, code, and posters belong in the top `PaperActionsBar` and `Resources`.
   - Never reference unrendered labels like *"see Appendix C"* or *"in Table I"* without making the prose self-explanatory.
2. **Earn every visual (`Visual Complexity Threshold`)**:
   - Spend visual/diagram space **only** on high-dimensional, geometric, multi-actor, or interactive phenomena that prose cannot convey faster (e.g., TIDE Figure 2 & attack matrix, SASBO's synchronized `13×13` RGB-channel loupes, multi-lifeline concurrency fencing & architecture maps, empirical benchmark tables).
   - **Never draw a 720px SVG box or multi-card diagram for a 2–3 branch `if/else` condition, scalar `0/1` multiplication, or 3-sentence status list** (e.g., `u < 0.3 / u > 0.7`, `bit == 0 ? 2 : 3`, or duplicate path strings). Fold simple thresholds directly into one crisp inline sentence.

---

## 5. Bilingual Typography & Frontier Systems Narrative

1. **Bilingual typographic pairing & dense prose**:
   - EN display: `Newsreader Variable` (`opsz` + true italic). ZH display (`html[data-site-language="zh"]`): Apple-China modern Heiti (`Inter Variable`, `-apple-system`, `PingFang SC`, `Noto Sans CJK SC`, weight `600`)—never `Songti SC`.
   - Long-form prose: `16px`, `0.95em` paragraph rhythm; desktop EN `text-align: justify; hyphens: auto; hyphenate-limit-chars: 7 3 3`; ZH `text-align: start` with `@supports (text-justify: inter-character)` progressive enhancement to prevent Chromium ASCII space rivers.
2. **Frontier Research & Systems CV / Project Framing — High-Level Abstraction Only ("不暴露底层实现细节")**:
   - Frame every research and engineering contribution at the **architectural, algorithmic, and system-capability abstraction layer** (*Problem / Domain Bottleneck → Architectural Design & Mechanism → Verifiable Quality / Reliability Guarantee*), using structured `Bold Label: Architectural Contribution` bullets.
   - **Never leak low-level codebase internals onto the CV or summary cards**: no raw SQLite/DB table names (`scheduled_app_runs`), no internal state-machine enum literals (`awaiting_app`, `uncertain`), no internal manifest file paths (`META-INF/epub-merge-tool.json`), no internal variable/ID prefixes (`s0_text`), no hardcoded magic constants (`≤8 entries`), and no tool-first FFI/framework plumbing (*"Written in Rust"*, *"Integrated via PyO3"*, *"Outbox / Ray Serve"*). Keep private systems' internal schemas confidential and communicate executive-level engineering depth instead.
   - Never attach apologetic deficit labels like *"No public demo"* / *"无公开演示"* to architecture case studies.
