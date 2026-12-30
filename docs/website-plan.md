# Technical plan for the AI Engineering Knowledge Base

Approved for the first release. Implementation requires separate authorization.

The [website specification](website-specification.md) governs functional requirements and acceptance criteria. The [lesson contract](lesson-format.md) defines valid source content. The [repository instructions](../AGENTS.md), [README](../README.md), and [lesson generation prompt](lesson-generation-prompt.md) govern the authoring workflow and repository layout.

## 1. Architecture decision

Use a small JavaScript build script with Node.js, `yaml`, `markdown-it`, and Highlight.js. Generate static HTML, CSS, and a single local search index. Use browser JavaScript for search, filtering, themes, navigation controls, and copying code.

The site needs one consistent interpretation of each lesson across validation, rendering, navigation, heading links, and search. A documentation framework would supply a layout, but its search, routing, and validation conventions would still require substantial customization.

At planning time, the three lessons total 74,625 bytes. They contain positions 3, 5, and 6, two relative links in *Learning with AI*, 23 table delimiters, and 14 opening code fences. At this scale a full rebuild and an in-browser text scan are proportionate. These are source observations. Generated behavior remains to be verified.

### Technology comparison

| Approach | Markdown, YAML, links, and validation | Offline search | Presentation, testing, and maintenance |
|---|---|---|---|
| **Custom Node.js build** | Use `yaml` and `markdown-it` for parsing. Enforce the contract, generate anchors, resolve links, and validate the complete collection in project code. | Scan a single ordered JSON index for literal phrases, punctuation, and exact topic filters. Preserve original spelling. | Own two layouts and a small interaction layer. Three direct content dependencies plus preview and test tools. Test the build directly with Node and the generated site with Playwright. |
| **Eleventy** | Supports YAML, `markdown-it`, and collections. Disable lesson template preprocessing, constrain discovery, and customize validation, anchors, and link resolution. | Add the same custom index and browser search. | Layouts and collections reduce page-generation work. The project still owns responsive design, theme controls, and browser tests. Adds generator configuration to maintain. |
| **VitePress** | Built-in YAML front matter, Markdown, configurable heading anchors, and navigation. Collection-wide checks and exact anchor rules need custom code. | Local fuzzy search needs customization for literal identifiers, topic filtering, one result per lesson, and program order. | Responsive documentation and themes provide a strong starting point. Customizing the reader and search adds Vue, Vite, and theme integration to maintain and test. |
| **MkDocs** | Supports YAML, Markdown extensions, and configurable link and anchor validation. Default discovery includes nested documents and additional extensions. Exact discovery, metadata rules, and heading behavior require customization. | Local Lunr search needs custom handling for phrase matching, excerpts, filtering, and result order. | Built-in themes and Python tooling help with documentation sites. Theme overrides, Python extensions, and browser JavaScript add maintenance across two languages. |

Eleventy is the closest alternative if the project grows into several kinds of pages with shared templates and collections. The first release has a program list and a lesson layout. A small build keeps the rules together and makes generation easy to test with temporary directories.

Framework references for [Eleventy Markdown](https://www.11ty.dev/docs/languages/markdown/), [front matter](https://www.11ty.dev/docs/data-frontmatter/), and [collections](https://www.11ty.dev/docs/collections/).

Framework references for [VitePress Markdown](https://vitepress.dev/guide/markdown), [front matter](https://vitepress.dev/guide/frontmatter), and [local search](https://vitepress.dev/reference/default-theme-search).

Framework references for [MkDocs writing conventions](https://www.mkdocs.org/user-guide/writing-your-docs/) and [configuration](https://www.mkdocs.org/user-guide/configuration/).

### Approved stack

| Component | Responsibility |
|---|---|
| **Node.js 26 LTS, npm, JavaScript modules** | Use one language for build and browser code. Use built-in filesystem, path, URL, assertion, and test APIs. Record the tested runtime version and commit the npm lockfile. [Node.js releases](https://nodejs.org/en/about/previous-releases), [Node test runner](https://nodejs.org/api/test.html) |
| **`yaml`** | Parse front matter with unique-key checking and access to scalar styles for quoted dates. [YAML documentation](https://eemeli.org/yaml/) |
| **`markdown-it`** | Parse Markdown and tables into tokens shared by structural checks, heading text, links, search, and rendering. Disable raw HTML and template interpretation. [Parser architecture](https://github.com/markdown-it/markdown-it/blob/master/docs/architecture.md), [Markdown and table support](https://www.11ty.dev/docs/languages/markdown/) |
| **Highlight.js** | Highlight Kotlin and SQL during generation using only those language definitions. Ship local styles for both themes. Escape `text` and unknown languages as plain code. [Usage](https://highlightjs.readthedocs.io/en/latest/readme.html), [Supported languages](https://highlightjs.readthedocs.io/en/latest/supported-languages.html) |
| **`http-server`** | Development-only static file server for loopback preview and browser tests. [Static server documentation](https://github.com/http-party/http-server) |
| **Playwright and `@axe-core/playwright`** | Development-only browser tests for layout, keyboard interaction, offline behavior, and automated accessibility checks. [Test server](https://playwright.dev/docs/test-webserver), [Accessibility testing](https://playwright.dev/docs/accessibility-testing) |

Use ordinary HTML, CSS, and browser JavaScript. All assets are local. The build requires no bundler, client framework, search engine, database, application server, or external service.

## 2. Architecture and data flow

```mermaid
flowchart TD
    A["Direct .md files in content/lessons/"] --> B["Read UTF-8 and parse YAML and Markdown once"]
    B --> C["Validate each lesson and assign heading anchors"]
    C --> D["Check program positions, lesson links and fragments"]
    D -->|Errors| E["Report diagnostics and retain previous dist/"]
    D -->|Valid, with or without warnings| F["Order lessons and derive topics"]
    F --> G["Render program list, lesson pages and navigation"]
    F --> H["Extract visible text and generate search index"]
    G --> I["Stage complete site with local assets"]
    H --> I
    I --> J["Check output and publish to dist/"]
    J --> K["Local static preview"]
```

### Discovery, parsing, and validation

Read only regular `.md` files directly under `content/lessons/` on every run. Use the exact filename stem as the page identity. Keep parsed metadata, Markdown tokens, heading records, and link destinations together in memory for each lesson.

Use one validation function for standalone validation and generation. Collect independent errors across the collection and report the filename, line where available, and specific problem.

- **Front matter.** Require exact `---` delimiters and a YAML mapping. Check duplicate keys, a nonblank string title, positive integer positions, distinct nonblank topic strings, and quoted `YYYY-MM-DD` dates that represent real calendar days. Check date components explicitly to catch rollover.
- **Body.** Require the first body block to be `## Key takeaway`. Reject body H1 headings and skipped heading levels. Preserve custom sections and source order.
- **Collection.** Report duplicate positions with both filenames and the conflicting value. Validate every relative lesson link and fragment after parsing all lessons, including forward references.
- **Warnings.** Detect suspected unclosed fences using the parsed fence's source range and opening marker. Limit optional checks for inconsistent table rows, empty sections, and section order to reliable cases. Warn about unknown metadata fields and unconventional filenames where they can be handled safely.

The author reviews meaning, training exclusions, and whether similar topic labels describe the same subject. Use the supplied labels and leave source files untouched.

### Heading anchors and links

Generate anchors once per lesson in document order from visible heading text. Trim surrounding whitespace and lowercase the text. Keep letters, digits, underscores, hyphens, and whitespace. Replace each whitespace run with a hyphen. Use `section` for an empty result. Append the first available suffix starting at `-1` for collisions. Track every assigned anchor, including naturally occurring names such as `examples-1`.

Use these records for rendered heading IDs, the nested H2/H3 table of contents, and fragment validation. Rewrite relative Markdown destinations to generated HTML paths while retaining fragments and author-supplied link text. Check same-page fragments against the same records.

Use `/lessons/<filename-stem>.html` for lessons and `/index.html` for the program list. Use relative internal page and asset links so the output can move between local directories.

### Navigation and presentation

Generate navigation from one ordered collection. Sort numbered lessons numerically with gaps preserved. Follow with unnumbered lessons in English alphabetical order, ignoring case and using a deterministic filename tie-breaker. Derive topic choices from exact labels. Omit missing metadata and unavailable previous or next links.

- **Program page.** Show full titles and supplied positions, topics, and dates. Provide search and a single topic selector with an all-lessons option.
- **Lesson pages.** Use the metadata title as the sole H1. Render the body in order, with raw HTML escaped as text. Provide a named, nested table of contents, previous and next links in the full sequence, and topic links to the corresponding filtered program list.
- **Navigation.** Keep a scrollable lesson list visible on desktop. On mobile, use a labeled disclosure button with `aria-expanded` and `aria-controls`. Mark the current lesson visually and with `aria-current="page"`.
- **Reading layout.** Start with a prose width of `70ch` and generous line spacing. Measure actual line lengths during review. Give tables and code blocks their own horizontal scrolling areas. Use heading scroll margins to keep destinations visible.
- **Code.** Render highlighted spans around original code text. Copy only the code element's text, preserving whitespace and literal characters. Keep the button outside that element. Announce success or failure through a live region and keep code selectable.

### Themes across visits and navigation

Default to System and follow device theme changes through CSS. Light and Dark override the system preference. Apply the selected theme on every page and remember it across visits using local storage.

If local storage is unavailable, preserve the choice across lesson navigation for the current visit using session storage. If both storage mechanisms fail, carry the choice in a URL parameter on internal page links, including navigation, topic links, and search results. Preserve existing query parameters and fragments. Update the current page when the reader switches themes. Selecting System restores automatic switching and clears any stale explicit override.

### Search and filtering

Generate `dist/search.json` with one record per lesson in program order. Each record contains the address, title, exact topic labels, and original visible body text. Extract text from Markdown tokens, including headings, table cells, inline code, and fenced blocks. Keep the original code text independent of syntax highlighting.

Use case-insensitive literal substring matching. Trim surrounding query whitespace and treat line breaks between visible text blocks as spaces. Preserve punctuation such as the dot in `Mutex.withLock`. Match titles, individual topic labels, and body text independently so a query cannot span unrelated fields.

Apply the selected topic first. Return each matching lesson once, with the original metadata value or a short excerpt around the first body match. Preserve the original spelling and capitalization, including when case conversion changes string length. Show an empty state for zero matches. Clearing the query restores the current topic's list.

On lesson pages, show results in the navigation area while keeping the lesson readable. Use the same search logic and index on both page types. Carry a selected topic in the program page URL.

### Build and output safety

Validate the complete collection before writing site output. Generate into a fresh temporary directory beside `dist/`. Check expected pages, assets, links, and index before publication. A fresh build removes deleted pages and stale entries.

Move the previous `dist/` to a temporary backup, rename the staged directory into place, and restore the backup if publication fails. Remove the backup after success. Recover an interrupted replacement on the next run. A failure should identify any retained backup and its recovery path.

Run one build at a time. The two directory renames can briefly interrupt a simultaneous preview request. Refresh the browser after successful generation.

## 3. Repository organization

```text
AiCursus/
├── AGENTS.md
├── README.md
├── .gitignore
├── content/
│   └── lessons/                    Existing Markdown sources
├── docs/
│   ├── lesson-format.md
│   ├── lesson-generation-prompt.md
│   ├── website-specification.md
│   └── website-plan.md
├── site/
│   ├── package.json                Commands and dependencies
│   ├── package-lock.json           Reproducible installation
│   ├── lessons.js                  Discovery, parsing and validation
│   ├── references.js               Heading anchors and lesson links
│   ├── build.js                    Validation and generation entry point
│   ├── render.js                   HTML layouts and Markdown rendering
│   ├── search-index.js             Visible text extraction
│   ├── assets/
│   │   ├── site.css                Layout, themes and code styles
│   │   ├── reader.js               Navigation, themes and copying
│   │   └── search.js               Search and topic filtering
│   └── tests/
│       ├── lessons.test.js         Parsing and contract checks
│       ├── build.test.js           Temporary collection and output checks
│       ├── reader.spec.js          Browser acceptance checks
│       └── playwright.config.js    Isolated browser test setup
└── dist/                           Generated and Git-ignored
    ├── index.html
    ├── lessons/
    │   └── <filename-stem>.html
    ├── search.json
    └── assets/
```

Keep content and documentation in their existing directories. Group website logic, commands, and dependencies under `site/`. The existing `.gitignore` excludes `dist/`. During implementation, also ignore `site/node_modules/`, test reports, and temporary build directories.

## 4. Build and maintenance workflow

These commands are planned for the future implementation. Run them from the repository root.

| Operation | Command or action | Expected result |
|---|---|---|
| Install | Install the documented Node.js LTS version, then run `npm --prefix site ci` | Install dependencies from the committed lockfile. |
| Set up browser tests | `npm --prefix site run test:install` | Install Playwright's Chromium browser once, or again after an incompatible upgrade. |
| Validate | `npm --prefix site run validate` | Report lesson count, warnings, and errors. Exit nonzero on errors. Works before the first build and leaves `dist/` untouched. |
| Generate | `npm --prefix site run build` | Validate automatically, publish a complete site, and report page and topic counts. A failed build retains the last successful output. |
| Preview | `npm --prefix site run preview` | Serve `dist/` at [http://127.0.0.1:8080/](http://127.0.0.1:8080/) with caching disabled. Stop with Ctrl+C. |
| Test | `npm --prefix site test` | Run Node and browser tests with a temporary site and a test-managed server. Report failures and exit nonzero on failure. |

Installation and the browser download need package access during setup. Once installed, validation, generation, preview, and tests can run offline. Document these commands and failure indicators in the README during implementation.

Add a lesson by saving the export directly under `content/lessons/`. Retain the filename when updating a lesson. Before removing one, check and resolve incoming references. After any change, validate, rebuild, and confirm the affected pages, navigation, topics, and search results. For updates and removals, check that obsolete values have disappeared.

For failures, start with the reported file and line. Duplicate positions should name both files. Broken references should include the original destination. If a corrected build appears stale, check the build's success message, refresh the preview, and confirm that it serves this checkout's `dist/`.

## 5. Testing and acceptance strategy

Use temporary source and output directories for mutations. Run a read-only regression check against the existing lessons for the agreed examples. Review sample-specific expectations deliberately when lessons change.

| Specification area | Automated verification | Manual verification |
|---|---|---|
| **1. Generation and discovery** | Confirm three initial lesson pages. Ignore nested Markdown and `.gitkeep`. Add, update, and remove a temporary lesson. Check stable addresses, new and stale navigation, topics, search results, and pages. Compare source bytes before and after. Block external requests during browser tests. | Disconnect internet access and use the locally served site for reading, filtering, and searching. |
| **2. Browsing and filtering** | Verify positions 3, 5, 6 and endpoint links. Check all four specified topic combinations. Test duplicate unnumbered *Alpha* titles, *Beta*, and a title-only lesson. Check desktop navigation during scrolling, mobile keyboard toggling, and `aria-current`. | Check current-page visibility, mobile menu usability, and screen-reader announcements. |
| **3. Reading and references** | Assert 23 tables, 14 fenced blocks, six columns and numeric alignment in the team review table, and literal `MutableSharedFlow<UiEvent>`. Verify both existing links, custom sections, nested lists, fragment targets, collision suffixes, and `section` fallback. Check heading visibility, overflow at 360 pixels, highlighting, and exact clipboard text. | Measure average prose line length on a wide screen. Review both themes, keyboard focus, table and code scrolling, nested contents, and screen-reader announcements for copy success and failure. |
| **3. Themes** | Check first visit, device changes, persistent overrides, and System restoration. Disable local storage and follow lesson links. Disable both storage mechanisms and verify navigation through topic links, search results, and links with fragments. | Check theme continuity across pages and the effect of switching back to System. |
| **4. Search** | Check `deckviewmodel`, `CANADDCARD`, `Mutex.withLock`, `Kotlin Flow example`, and `Decision criteria`. Assert original spelling, one result per lesson, program order, filtered results, and filter retention after clearing. Include title-only, topic-only, and absent phrases. | Review excerpt readability and search interaction from both page types. |
| **5. Invalid sources** | Test malformed YAML, duplicate keys, invalid field types, impossible and unquoted dates, missing or misplaced takeaway, heading jumps, duplicate and gapped positions, missing pages and fragments, and unclosed-fence warnings. Compare validation and build diagnostics. Inject rendering, staging, and publication failures and verify recovery of the old site. | Check that diagnostics make the correction clear and distinguish warnings from failures. |
| **6. Maintenance** | Run validation before any build and with existing output. Verify identical errors, untouched output, successful correction and rebuild, and tests with preview stopped. | Follow setup instructions from a clean checkout, start and stop preview, and confirm the documented success and failure signals. |

Automate Chromium checks on both page types, both themes, and the expanded mobile menu. Include keyboard navigation and automated accessibility checks. Use Safari and VoiceOver on macOS for the manual screen-reader pass. Automated scans cover only part of the accessibility requirements. [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing)

## 6. Risks and trade-offs

| Risk | Approved treatment |
|---|---|
| Search text diverges from rendered content | Extract text from the same parsed tokens used to render the page. Test visible text against search results for tables, code, links, and headings. Keep syntax highlighting out of indexing. |
| Markdown edge cases produce misleading diagnostics | Use parser tokens and source ranges. An unclosed fence is a required warning. Optional table-row checks become complex with escaped pipes or inline code. Defer those checks where detection is unreliable. |
| Full-text search grows with the collection | The browser downloads the full index and scans it per query. Measure load and interaction latency if the collection becomes substantially larger. A later index can retain the same behavior and page addresses. |
| Changing filenames or anchor rules breaks saved links | Treat route format and anchor rules as durable decisions. A title change preserves the address. A heading change can break a saved fragment even after internal references have been corrected. |
| Publication fails midway or the process is interrupted | Stage a complete build, preserve a recoverable backup, and test restoration. An uninterrupted live switch would require additional machinery. |
| Browser testing increases setup cost | Use Chromium for routine automation and a manual Safari and VoiceOver pass. Add another automated browser only if compatibility problems justify it. |
| Custom code grows into a framework | Keep two page layouts, one parsed lesson representation, one validation path, and a full rebuild. Avoid a plugin system, incremental compilation, a registry, and client-side routing. |

The approved defaults include the stack, page addresses, search semantics, English title ordering, source conventions, browser coverage, and theme continuity across navigation. The [website specification](website-specification.md) remains the acceptance authority.
