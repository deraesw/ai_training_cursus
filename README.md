# AI Engineering Knowledge Base

Personal study notes for becoming a better AI-augmented senior software developer.
Each lesson summarizes the concepts and theory from one ChatGPT conversation.

## Set up the local site

Use Node.js 26 LTS with npm. The tested version is 26.15.1, recorded in [site/.nvmrc](site/.nvmrc). Run these commands from the repository root. For a first installation, connect to the internet and install the locked dependencies and Playwright's Chromium browser.

```sh
npm --prefix site ci
npm --prefix site run test:install
```

Both commands should exit with status 0. If Chromium fails to launch, repeat the browser installation and run the tests from a terminal permitted to start browser processes and listen on loopback. After setup, the site works offline.

## Validate and build

```sh
npm --prefix site run validate
npm --prefix site run build
```

Validation checks the entire collection, even before the first build, and leaves `dist/` untouched. Look for `errors: 0`. Warnings such as an unclosed fence identify a file to review and allow generation to proceed.

The build repeats validation and publishes the pages, navigation, topic choices and `search.json` together in `dist/`. Look for `Published site to` and the page and topic counts. A validation error exits with a nonzero status and preserves the last successful site. Correct the reported file and rerun both commands.

Run one build at a time. If publication is interrupted, rerun the build to recover the previous site. If recovery fails, keep the backup named in the error. With no build running and `dist/` missing, rename that backup to `dist/`.

## Preview and test

```sh
npm --prefix site run preview
```

Open [the local program](http://127.0.0.1:8080/) while the server runs. Use this address so the browser can load the search index. If port 8080 is busy, stop the existing preview first. After a rebuild, reload the page. If a request fails during publication, reload once the build finishes.

Press **Ctrl+C** in the preview terminal to stop it. With the preview stopped, run the suite.

```sh
npm --prefix site test
```

The tests use temporary lessons and output. Chromium tests start their own loopback servers and block external requests. Look for `fail 0` and exit status 0. A failed check names the test and exits with a nonzero status. Keep generated files and test reports out of Git.

## Add, update or remove a lesson

1. Use the [export prompt and Markdown contract](docs/lesson-format.md) to summarize the conversation. Exclude training exercises, questions, answers, and feedback on individual responses.
2. Save the export as a UTF-8 Markdown file in `content/lessons/` with a stable, descriptive filename.
3. Check the title and, when known, set `order` to the lesson's position in the program.

The build discovers the file automatically. Reuse exact topic labels and choose a distinct position when known.

**Update** the existing file to keep its page address stable. Before changing headings or **removing** a lesson, search the other lessons for its filename and section links. For example, run `rg -n -F 'prompt-engineering.md' content/lessons/`. Update or remove incoming references that would break.

Validate, build and preview. Check the page and navigation, select the relevant topic and search for the title, topic and a distinctive body phrase. Confirm removed pages and obsolete values disappear wherever they are no longer used.

The [repository instructions](AGENTS.md) describe how to handle lesson sources and generated files.

## Manual acceptance checks

### Safari and VoiceOver

1. At normal zoom on a wide screen, count characters including spaces on several full lines of prose across the lessons. Exclude short paragraph endings. The average should be roughly 65–75 characters. Check prose, links, Kotlin and SQL in Light and Dark, then select System and change the device appearance.
2. Use the keyboard to reach navigation, search, topic and theme choices, contents and copy buttons. Check visible focus, sticky desktop navigation and the visual and spoken current lesson. With VoiceOver, check the Table of contents name and nested subsections. Follow a link and verify the heading is visible.
3. At 360 pixels wide, check that prose fits. Open and close **Lessons** with the keyboard, listen for expanded and collapsed states, and follow a lesson link. Check the current lesson again. Scroll the team review table and long code lines to their ends without moving the page sideways.
4. In *Learning with AI*, activate **Copy code** for the SharedFlow example with the keyboard. Listen for “Copied.” Paste into a plain text editor to check indentation, line breaks and `MutableSharedFlow<UiEvent>`. To simulate denial, run the following in Safari's Web Inspector console, return to the page and activate the button again. Listen for “Copy failed” and verify manual selection. Reload to restore clipboard access.

```js
navigator.clipboard.writeText = async () => { throw new Error('Denied'); };
```

### Clean checkout and offline rehearsal

1. In a disposable checkout, complete setup, disconnect internet access, then validate, build and preview. Open a lesson and follow its references. Select **Verification** for positions 5 and 6, then search for `deckviewmodel` and check for `DeckViewModel` in position 6.
2. Stop the preview and run the tests. In the disposable copy only, add `content/lessons/rehearsal.md` with the following contents.

```markdown
---
title: "Rehearsal"
---

## Summary

Temporary example.
```

3. Run validation and build separately. Both should report the missing first `## Key takeaway` in `rehearsal.md` and exit with status 1. Check that the previous site still works. Replace `## Summary` with `## Key takeaway`, validate and rebuild. Verify the new page and search for `Temporary example`. Stop the preview and discard the copy.
