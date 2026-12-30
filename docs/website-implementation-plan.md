# Phased implementation plan for the AI Engineering Knowledge Base

The seven phases are approved. Implementation requires separate authorization.

The [technical plan](website-plan.md) sets the architecture. The [website specification](website-specification.md) governs acceptance, and the [lesson contract](lesson-format.md) governs source validation.

The validator is available after Phase 2, the locally browsable site after Phase 4, and the complete reader experience after Phase 6. Phase 7 verifies the full maintenance workflow and offline experience.

**Testing convention.** Each task includes automated acceptance checks unless marked **Manual**. Use temporary lesson collections and output directories for every mutation. Read the three existing lessons for regression checks and compare their bytes before and after generation.

## Phase 1 — Establish the build and test environment

**Depends on** approval to begin implementation.

| Task | Depends on | Acceptance criteria |
|---|---|---|
| **1.1** Set up the Node.js 26 LTS project under `site/` | — | Record the tested runtime version. A clean `npm --prefix site ci` installs the approved dependencies from the lockfile. Git ignores dependencies, test reports, temporary build directories, and `dist/`. |
| **1.2** Set up Node tests and temporary fixtures | 1.1 | A test can create, modify, and remove a temporary lesson collection and output directory. Cleanup works after a failed test. The repository lessons and `dist/` remain untouched. |

**Checkpoint.** A clean checkout can run isolated tests with the preview stopped.

## Phase 2 — Discover, parse, and validate lessons

**Depends on** Phase 1. Covers specification §§1, 5, and the standalone validation requirements in §6.

| Task | Depends on | Acceptance criteria |
|---|---|---|
| **2.1** Discover direct Markdown files and assign page identities | 1.2 | The current collection yields exactly three lessons. Ignore `.gitkeep` and nested Markdown. Changing a title preserves the filename-based address. |
| **2.2** Parse and validate YAML front matter | 2.1 | Accept a title-only lesson and valid optional metadata. Report malformed delimiters or YAML, duplicate keys, blank titles, invalid positions, duplicate or blank topics, unquoted dates, and impossible dates. Include the filename and specific issue. |
| **2.3** Parse Markdown once and validate body structure | 2.2 | Require `## Key takeaway` as the first body block. Reject body H1 headings and skipped levels. Accept custom sections. A suspected unclosed fence produces a file-specific warning. |
| **2.4** Generate heading anchors | 2.3 | Visible heading text produces the contract's anchors. Test punctuation, whitespace, `section` fallback, `examples` and `examples-1`, and collisions with an already occupied suffix. |
| **2.5** Validate collection-wide positions and links | 2.4 | Gaps pass. Duplicate positions identify both files and the value. Forward references and same-page fragments resolve. Missing pages or headings identify the source and unresolved destination. |
| **2.6** Expose standalone validation | 2.5 | `npm --prefix site run validate` works before the first build and with existing output. Errors cause a nonzero exit. Warnings alone permit success. Existing output remains byte-for-byte identical. |

**Checkpoint.** The three current lessons pass validation, and invalid fixtures produce actionable diagnostics. Rendering and search can now use the same parsed lesson records.

## Phase 3 — Generate pages, navigation, and the search index

**Depends on** Phase 2. Covers the generated content requirements in specification §§1–4.

| Task | Depends on | Acceptance criteria |
|---|---|---|
| **3.1** Order lessons and derive topics | 2.5 | Positions appear as 3, 5, 6 with no placeholders. Unnumbered *Alpha*, *Alpha*, and *Beta* follow, with the two *Alpha* pages ordered by filename. Exact topic labels remain distinct. |
| **3.2** Render Markdown and rewrite lesson links | 2.5 | Preserve body order, emphasis, lists, nested lists, blockquotes, inline code, tables, and fenced text. Escape raw HTML. Both links in *Learning with AI* retain their text and target the intended HTML pages. Preserve section fragments. |
| **3.3** Render the program list and lesson layouts | 3.1, 3.2 | Each lesson has one H1 from metadata. The list displays supplied metadata and omits missing values. Every page provides lesson navigation. Previous and next links follow the full sequence, with unavailable directions omitted. |
| **3.4** Generate the nested table of contents | 3.3 | The contents have an accessible name and nest H3 links under H2 headings. A fixture with *Key takeaway* and *Open questions* shows both. Every contents link and incoming fragment matches a rendered heading ID. |
| **3.5** Generate `search.json` from the same lesson records | 3.1, 2.3 | One record per lesson appears in program order. Titles, topics, headings, table cells, inline code, and fenced text retain original spelling. A title-only lesson is indexed without topic membership. |

**Checkpoint.** A temporary output directory contains the program list, three lesson pages, and a consistent search index. The sample pages contain **23 tables and 14 fenced blocks**, including the six-column team review table with numeric alignment and literal `MutableSharedFlow<UiEvent>`.

## Phase 4 — Make generation safe and previewable

**Depends on** Phase 3. Covers specification §§1, 5, and 6.

| Task | Depends on | Acceptance criteria |
|---|---|---|
| **4.1** Build into a fresh staging directory | 2.6, 3.4, 3.5 | `npm --prefix site run build` runs the shared validator first. Diagnostics match standalone validation. Warnings permit generation. Check the staged pages, assets, links, and index before publication. |
| **4.2** Publish complete output and recover from failures | 4.1 | After a successful build, inject validation, rendering, staging, and publication failures. The last successful pages, navigation, and index remain usable together. Test recovery after interruption between directory renames. A corrected build succeeds. |
| **4.3** Test add, update, and removal across rebuilds | 4.2 | Add a fixture with a unique title, topic, and body phrase. Update all three without changing its address. Remove it. Verify each change in generated pages, navigation, topic choices, and index, including removal of stale values. |
| **4.4** Add loopback preview and isolated browser tests | 4.2 | `npm --prefix site run preview` serves `dist/` at `http://127.0.0.1:8080/` with caching disabled and stops with `Ctrl+C`. Playwright starts and stops its own server against temporary output. Browser tests run with preview stopped. |

**Checkpoint.** The site is locally browsable. A failed generation preserves the last successful version. Phase 5 verifies that readers can discover the regenerated content through the interface.

## Phase 5 — Implement topic filtering and search

**Depends on** Phase 4. Covers specification §§2 and 4.

| Task | Depends on | Acceptance criteria |
|---|---|---|
| **5.1** Add single-topic filtering and lesson topic links | 4.4 | All lessons appear by default. `AI-Assisted Development` shows 3, 5, 6. `Verification` shows 5, 6. `Technical Leadership` shows 3, 5. `Engineering Leadership` shows 6. Selecting a topic from a lesson opens the corresponding filtered list. |
| **5.2** Implement literal, case-insensitive matching and excerpts | 3.5 | `deckviewmodel` finds `DeckViewModel` in position 6. `CANADDCARD` displays `canAddCard`. `Mutex.withLock` finds position 3 and `Kotlin Flow example` finds position 5. Title-only and topic-only phrases match. Original capitalization and punctuation survive in results. |
| **5.3** Connect search to both page types and the active filter | 5.1, 5.2 | `Decision criteria` returns each lesson once in program order. With `Verification`, it returns 5 and 6. Clearing the query keeps that filter. An absent phrase shows a clear empty state. Results link to lessons, and searching from a lesson keeps its body readable. |
| **5.4** Repeat the regeneration workflow through the browser | 4.3, 5.3 | After each fixture addition, update, or removal, verify navigation, selectable topics, and searches for the title, topic, and body phrase. Obsolete values disappear when no other lesson uses them. |

**Checkpoint.** An author can change a Markdown file, regenerate, and find the new material through both browsing and search.

## Phase 6 — Complete the reading experience

**Depends on** Phase 4 for layout and code features. Theme continuity depends on Phase 5 because it must cover dynamically generated search and topic links.

| Task | Depends on | Acceptance criteria |
|---|---|---|
| **6.1** Implement responsive reading layout and navigation | 4.4 | Desktop navigation stays visible while scrolling. At 360 pixels, prose fits and only wide tables or code blocks scroll horizontally. A keyboard user can open, close, and follow the mobile menu. The toggle exposes its state, and the current lesson is visually marked and identified with `aria-current`. |
| **6.2** Verify heading destinations and keyboard focus | 6.1, 3.4 | Every contents link brings its heading into view. Navigation, contents, topics, search, themes, and copy controls are keyboard reachable with visible focus. Recheck the complete keyboard sequence after 6.5. |
| **6.3** Implement System, Light, and Dark with navigation fallback | 5.3 | System follows device changes. Explicit choices persist across visits. With local storage unavailable, session storage preserves the choice across pages. With both unavailable, internal links carry the choice in a URL parameter while retaining topic queries and fragments. Selecting System clears the override. |
| **6.4** Add offline Kotlin and SQL highlighting | 6.3, 3.2 | Both languages are highlighted in both themes with local assets. `text` and unknown languages remain plain. Highlighting preserves the displayed code exactly. |
| **6.5** Add accessible copy controls | 6.4 | Every fenced block has a keyboard-operable control. Copying the SharedFlow example preserves indentation, newlines, and angle brackets. Success and failure update an accessible live region. Manual selection still works after failure. |

**Checkpoint.** The full reading experience works in automated browser tests. Actual line length, visual readability, and screen-reader announcements receive manual checks in Phase 7.

## Phase 7 — Verify acceptance and document maintenance

**Depends on** Phases 1–6. Covers all six specification sections.

| Task | Depends on | Acceptance criteria |
|---|---|---|
| **7.1** Run the complete automated suite | 6.5, 5.4 | `npm --prefix site test` runs with preview stopped. Chromium tests block external requests. Accessibility checks cover both page types, both themes, and the expanded mobile menu. Failures produce a nonzero exit. Original lesson bytes remain identical. |
| **7.2** Review reading and accessibility in Safari and VoiceOver | 6.5 | **Manual.** Measure wide-screen prose at roughly 65–75 characters per full line. Check mobile overflow, focus, current-page identification, menu state, contents nesting, theme readability, and spoken copy success and failure. |
| **7.3** Document the maintenance workflow in the README | 7.1 | Cover prerequisites, installation, browser setup, validation, generation, preview and shutdown, tests, lesson changes, incoming references, troubleshooting, and success or failure signals. |
| **7.4** Rehearse the workflow from a clean checkout | 7.3 | **Manual.** Follow the README from setup through preview. Disconnect internet access after installation and verify reading, filtering, and search. Stop preview and run tests. Exercise an invalid fixture and a corrected rebuild in a temporary copy. |
| **7.5** Review acceptance coverage | 7.1–7.4 | Account for every acceptance criterion in specification §§1–6. Record failures and any checks that could not run. Confirm generated output and test artifacts stay outside Git. |

## Dependency and review decisions

- **Validate before rendering.** This gives an early, independently useful command and settles heading and link behavior before pages and search depend on it.
- **Test regeneration twice.** Phase 4 checks generated files and recovery. Phase 5 checks what the reader actually sees. An accurate index alone cannot establish that filtering or search works.
- **Keep publication recovery in scope.** The approved two-rename approach can briefly interrupt a preview request. Test recovery explicitly and retain the single-build workflow.
- **Defer optional linting.** Add table-row, empty-section, and section-order warnings only where detection is reliable. The required unclosed-fence warning belongs in Phase 2.
