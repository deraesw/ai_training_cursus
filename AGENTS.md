# AI Engineering Knowledge Base

## Scope

This repository supports one personal AI Engineering learning program.
Keep changes focused on that program and the requested task.

## Lesson content

- Treat Markdown files in `content/lessons/` as the source of truth.
- Read [the lesson contract](docs/lesson-format.md) before importing, validating, or rendering lessons.
- Focus summaries on concepts, theory, and explanatory examples. Exclude training sections, practice questions, answers, and feedback on individual responses.
- Preserve the author's wording, reasoning, and examples in supplied lessons.
- Edit lesson text, metadata, or filenames only with explicit authorization.
  An import request authorizes copying the supplied material as provided.
- If an export contains training material or violates the contract, report the file and issue.
  Request a corrected export or explicit authorization to edit it before importing.

## Website and generated files

- Keep presentation and website logic in `site/`.
- Discover lessons from `content/lessons/` without a manual registry.
- Generate navigation and search data from the lesson sources.
- Write generated website files to `dist/`. Keep them out of Git.
- Keep the initial website local and static. Explain the need for any
  proposed dependency or framework before introducing it.

## Verification

- Check the requested changes against the lesson contract.
- For website changes, verify that adding or updating a lesson is reflected
  in navigation and search after regeneration.
- Use temporary fixtures for tests that require sample lesson content.
- Report validation failures and any checks you could not run.
