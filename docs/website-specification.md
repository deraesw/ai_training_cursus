# Local AI Engineering knowledge base

## Purpose and scope

The site supports one learner following the AI Engineering program. The learner can read lessons in sequence, browse a subject across lessons, search for an explanation or code identifier, and follow references to related material.

The [lesson contract](lesson-format.md) defines valid content. The [repository instructions](../AGENTS.md) govern source handling and project layout. This draft specifies the reader experience and generation behavior. The acceptance criteria describe checks for a future implementation.

The first release is a local, read-only static site. Reading, filtering, and searching must work offline from the generated files served locally. Editing and importing lessons remain part of the existing Markdown workflow. Accounts, progress tracking, training features, and public publishing are outside scope.

## 1. Generate the site from lessons

Discover every `.md` file directly in `content/lessons/` on each generation. Use its filename stem as the stable page identity. Generate the lesson pages, navigation, topic choices, and search index from the same set of sources. Keep website logic in `site/` and generated files in `dist/` outside Git.

Preserve the author's wording, examples, and metadata. A change to a title updates its display and search entry while preserving the page address. Regeneration must also remove stale entries and pages for deleted lessons.

### Acceptance criteria

- With the current repository, generation produces three lesson pages. It ignores `.gitkeep` and Markdown files in subdirectories.
- In a temporary copy, add a valid lesson with a unique title, topic, and body phrase. After regeneration, its page appears in navigation, its topic is selectable, and all three values are searchable without a registry edit.
- Change the fixture's title, topic, and body phrase and regenerate. The address stays stable. The new values appear in navigation, filtering, and search. The old values disappear if no other lesson uses them.
- Remove the fixture and regenerate. Its page, navigation entry, and search results disappear.
- With internet access disabled, the locally served site supports all reading and discovery tasks. Generation leaves the source files untouched.

## 2. Browse the program and filter by topic

Open on a list of all lessons. Show each full title and any supplied program position, topics, and conversation date. Keep the lesson list accessible from every page. Provide previous and next lesson links in the full program sequence, omitting the unavailable direction at each end.

Use ascending numerical `order` with gaps preserved. Follow numbered lessons with unnumbered lessons sorted alphabetically by title. For identical titles within that group, sort by ascending filename. Omit missing metadata from the display.

Offer one topic filter at a time, with an option to show all lessons. Derive the choices from the exact labels in the sources. Keep the program sequence within the filtered list. A reader can select a topic from a lesson page to browse that subject.

Keep lesson navigation visible while reading on desktop. On mobile, provide a collapsible lesson menu with a labeled toggle that exposes its expanded state to assistive technology. Wherever the current lesson appears in navigation, distinguish it visually and identify it programmatically.

### Acceptance criteria

- The initial list shows **3 Human vs. AI Decision-Making**, **5 Learning with AI**, and **6 Prompt Engineering for AI-Assisted Software Development** in that order. No placeholder entries fill the gaps.
- The next link from position 3 opens position 5. The previous link from position 6 opens position 5.
- Selecting `AI-Assisted Development` shows all three lessons. Selecting `Verification` shows positions 5 and 6. Selecting `Technical Leadership` shows positions 3 and 5. Selecting `Engineering Leadership` shows position 6.
- With temporary unnumbered lessons titled *Alpha*, *Alpha*, and *Beta*, all three follow the numbered lessons. The two *Alpha* pages appear in filename order and remain individually accessible.
- A lesson with only a title and valid body appears in the full list and search. It has no topic membership or empty metadata labels.
- On desktop, scrolling through a long lesson keeps lesson navigation visible. On mobile, a keyboard user can open and close the menu and follow a lesson link. The toggle announces its state, and the current lesson is identifiable visually and with a screen reader in both layouts.

## 3. Read a lesson and follow references

Use the metadata title as the single page heading. Render the body in source order, starting with **Key takeaway**. Preserve the heading hierarchy and include custom sections. Provide a table of contents linking to the lesson's level-two and level-three headings.

Give the table of contents an accessible name and reflect the nesting of subsections under their parent sections. Keep the destination heading visible after a reader activates a link.

Offer **System**, **Light**, and **Dark** themes. Default to System and follow changes to the device theme while System is selected. Remember the reader's choice locally across visits. If local storage is unavailable, allow theme changes for the current visit.

Use generous line spacing and limit prose to roughly 65–75 characters per line on wide screens. Let the reading width adapt to smaller screens.

Render paragraphs, emphasis, lists, nested lists, links, blockquotes, inline code, fenced blocks, and GFM tables. Preserve code indentation, line breaks, and literal characters. Keep wide tables and long code lines readable with horizontal scrolling within the affected block.

Highlight Kotlin and SQL syntax offline in both light and dark themes. Display `text` and unknown languages as plain text. Give each fenced block a keyboard-accessible control that copies only the displayed block content to the clipboard, preserving indentation and line breaks. Announce success or failure accessibly and allow manual text selection.

Generate heading anchors using the [contract's cross-reference rules](lesson-format.md#cross-references), including punctuation removal and collision suffixes. Use the same anchors for the table of contents and incoming links. Resolve relative Markdown lesson links to generated pages and preserve any section fragment.

### Acceptance criteria

- The three sample pages display all 23 tables and 14 fenced blocks. The [team review table](../content/lessons/prompt-engineering.md#team-review-capacity) has six columns and preserves its numeric alignment. The [SharedFlow example](../content/lessons/learning-with-ai.md#sharedflow-api-recognition-versus-behavioral-understanding) displays `MutableSharedFlow<UiEvent>` literally.
- On a wide screen, full lines of prose average roughly 65–75 characters. At a viewport width of 360 pixels, prose fits the page. Readers can reach the final column of the team review table and the end of long code lines without scrolling the whole page horizontally.
- Both links in [Learning with AI](../content/lessons/learning-with-ai.md) open their intended lessons and retain the author's link text.
- A temporary exploratory lesson with only **Key takeaway** and **Open questions** displays both sections in its contents. A nested list retains its parent and child items. A link from another lesson to its `#open-questions` fragment opens that section.
- In a temporary lesson, place **Examples** and **Examples!** after **Key takeaway**. They produce `examples` and `examples-1` in document order. A punctuation-only heading uses `section` when that anchor is available.
- A keyboard user can reach and activate navigation, the table of contents, topic choices, search, theme choices, and copy controls with visible focus. The contents have an accessible name, show subsections under their parent sections, and bring each linked heading into view.
- On a first visit, the site follows the device theme and responds to changes. Select Light or Dark and reopen the site. The choice persists across visits and device theme changes. Selecting System restores automatic switching. With local storage unavailable, switching still works during the visit.
- Offline in each theme, Kotlin and SQL examples have readable syntax highlighting. A prompt labeled `text` and a temporary block with an unknown language display as plain text.
- Copy the multiline SharedFlow example using the keyboard. The clipboard contains the displayed code exactly, including indentation, line breaks, and literal angle brackets. A screen reader announces success. If clipboard access fails, it announces failure and the reader can still select the code manually.

## 4. Search the knowledge base

Make search available from the lesson list and lesson pages. Match the entered text case-insensitively against titles, topic labels, and the full visible body, including headings, table cells, inline code, and fenced blocks. Preserve original spelling and capitalization in the index and results.

Show each matching lesson once, in program order, with its title and a short excerpt or matching metadata value. Link each result to the lesson. When a topic is selected, limit results to that topic. Show a clear empty state when nothing matches. Clearing the query restores the current topic's list.

### Acceptance criteria

- Searching for `deckviewmodel` finds position 6 and displays `DeckViewModel` from the fenced prompt. Searching for `CANADDCARD` displays `canAddCard` with its original capitalization.
- Searching for `Mutex.withLock` finds the inline code in the position 3 table. Searching for `Kotlin Flow example` finds the table header in position 5.
- Searching for `Decision criteria` returns all three lessons once each. With `Verification` selected, the same query returns positions 5 and 6. Clearing the query keeps that filter active.
- In a temporary lesson, a phrase present only in the title and a different phrase present only in a topic each find the page. A query absent from all indexed content produces an empty state.

## 5. Handle invalid sources

Validate the complete lesson set before replacing the generated site. Report the filename and specific problem for malformed front matter, duplicate YAML keys, invalid metadata, a missing or misplaced `## Key takeaway`, skipped heading levels, and unresolved relative lesson links or fragments. For duplicate program positions, identify both files and the conflicting value. Use the same parsed headings and generated anchors for validation, rendering, and the table of contents.

Fail generation on these errors and retain the last successful output if one exists. Report a suspected unclosed fence as a warning. Where reliable detection is possible, the validator may also warn about inconsistent table rows, empty sections, and optional sections out of order. Warnings alone allow generation to proceed.

The lesson contract governs authoring. The author reviews meaning, training exclusions, and whether similar topic labels describe the same subject. Automated checks use the supplied labels and leave source files untouched.

### Acceptance criteria

- In separate temporary fixtures, malformed front matter, a duplicate `title` key, an impossible date, a missing **Key takeaway**, a section before **Key takeaway**, and a jump from a level-two to a level-four heading each produce an error identifying the affected file and issue.
- A temporary lesson with an otherwise valid body and an unclosed fence at the end produces a warning identifying the file and fence. Generation succeeds.
- Two fixtures with the same positive `order` produce a diagnostic naming both files and the position. A gap in the sequence passes validation.
- A missing target file and a missing heading on an existing target each produce a diagnostic showing the source file and unresolved destination.
- After a successful generation, introduce a fixture missing **Key takeaway**. Generation fails and the previous pages, navigation, and search remain usable together. Correct the fixture and regenerate successfully.

## 6. Maintain the local site

Document the following operations and how to recognize success or failure.

- **Install dependencies.** Describe prerequisites and setup steps for a reproducible local environment from a clean checkout.
- **Validate lessons.** Check the complete lesson set independently of generation. Report the same errors and warnings as generation and leave generated files untouched.
- **Generate the site.** Run validation automatically and regenerate pages, navigation, topic choices, and search together.
- **Preview locally.** Explain how to serve the generated files locally, open the site, and stop the preview.
- **Run automated tests.** Run the suite independently of the preview. Report failed checks and use temporary fixtures for sample lessons and source changes.
- **Add, update, or remove lessons.** Edit files directly in `content/lessons/`. Keep filenames stable for updates and resolve incoming references when removing a lesson. Validate and regenerate, then check the affected pages, navigation, topics, and search.

### Acceptance criteria

- From a clean checkout, the documented setup supports independent validation, generation, local preview, and automated tests. The preview supports offline reading and discovery and can be stopped locally.
- With a temporary invalid lesson, standalone validation reports the same error as generation. It leaves existing output untouched and works even before the first generation.
- The automated suite runs with the preview stopped. It reports failures and leaves the original lessons untouched. The temporary add, update, and removal checks in section 1 verify the full maintenance workflow.
