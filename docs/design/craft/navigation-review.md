# Publication navigation review

The review used the Research index, global search, the homepage publication links, the paper’s citation anchor and the Projects navigation item. All observations below came from the locally running site.

## Returning to the same history entry

From a catalogue URL with a query and fragment, opening SASBO and following its Cite link creates two distinct entries in the paper. The previous masthead could open a new catalogue entry and discard its fragment. The revised link retains the full source address. It traverses to the original entry using its browser navigation key or the recorded number of in-paper history entries. Reloading an in-paper fragment retains its recorded origin in history state.

Search and catalogue links now record how the reader opened the paper. A title link restores that particular link and the heading’s offset. A search selection restores the search button and the source scroll position. This distinction resolves a reproducible case where opening the same paper first from a row and then from search returned focus to the old row. The search dialog also yields focus to the paper heading after its closing animation. Modified clicks keep ordinary browser behavior.

## Intermediate frames

The first recording exposed letters from both settings crossing the byline and a second copy of the SASBO plate becoming visible before the first arrived. Long titles now change typesetting inside the destination heading. The travelling plate has sole ownership of the visible image until its geometry matches the destination. When navigation reverses mid-flight, the controller samples the moving element’s current bounds before cancelling the outgoing animations. The returning list can use up to four animation frames for a cached preview to become available while navigation and focus restoration proceed.

The final recording captures real Chromium compositor output at 1440 × 900. The forward frame shows the plate travelling from the right margin into the article. The reverse frame shows the plate returning while the list is already interactive. The trace records the position, size, elapsed animation time and pointer hit-testing of both moving layers. After Forward followed immediately by Projects, the Projects link was current and no temporary layers remained.

## Verification

| Case | Observed result |
| --- | --- |
| Filtered index, paper, Cite, masthead, Forward | Exact query/view/fragment restored on the original catalogue entry; Forward revisits the paper. |
| List title, Back, search for the same title, Back | List departure restores its title. Search departure restores the global search button. |
| Native modified click on the homepage | A separate tab opens the paper. The original tab retains its URL and history state. |
| Keyboard opening and reduced motion | The paper heading receives focus. The reduced-motion route has no temporary title or media layer. |
| Cold paper request held, immediate navigation to Projects | Projects commits before the response is released. The late paper response leaves the active route and navigation unchanged. |
| Three papers in rapid succession | Each visit restores its own title. The pointer remains available throughout navigation. |
| WebKit, 390 × 844, touch emulation, reduced motion | A tap through SASBO and its citation returns to the matching filtered URL, restores title focus and leaves no overlay. |

The seven Chromium regressions live in `tests/craft-navigation.spec.ts` and `tests/craft-publications.spec.ts`. The browser recordings, actual intermediate PNGs, captured states and the cold-request reproduction are in `outputs/craft-dec02/second/navigation/` beside the repository. The touch check used desktop WebKit emulation. Physical iPhone timing was not measured.

## Shared paper and project navigation

The six work pages use the same Back link, explicit catalogue link, work chooser, adjacent-work controls and titled footer navigation. The first and last works have one neighbour each. The project footer also replaces the earlier related-projects block. The independent architecture document retains its parent-figure anchor for direct visits.

Back follows the actual in-site entry, including a previous work, a search result, a CV link, or a filtered catalogue. A direct visit falls back to the corresponding catalogue. The same short work name can travel from its measured glyph bounds into the destination heading and reverse from its current position. Long titles use the cropped typesetting exchange. Media can travel only between matching displayed images.

Browser checks covered the six work pages, project-to-project navigation in both directions, catalogue and CV origins, keyboard focus, restored scroll, filtered history and the mobile chooser. A 390 px English viewport fits Back, the catalogue, the neighbour controls, the chooser and the 44 px contents button on one row. Recorded desktop frames, a project-switch interruption, dark Chinese mobile captures and the per-route accessibility measurements are in `outputs/craft-dec02/scope-correction/navigation/` beside the repository.
