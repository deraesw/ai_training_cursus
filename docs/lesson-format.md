# Lesson format

## Export prompt

Use this prompt in the conversation you want to summarize. Supply the program position if you know it.

> Summarize this conversation as one Markdown lesson for my AI Engineering knowledge base. Focus on the concepts, theory, technical explanations, and decision criteria. Preserve the original meaning, including important assumptions and limitations. Include examples that explain the theory.
>
> Omit training sections, exercises, quiz and practice questions, my answers, and feedback on individual responses. If a training discussion introduced a general principle, explain the principle on its own. Keep explanatory questions, decision checklists, and unresolved technical questions when they help the reader understand the topic.
>
> Start with YAML front matter containing a quoted title. Include topics as a list, the conversation date as a quoted `YYYY-MM-DD` string, and the lesson's program position as an integer when known. Omit unknown optional fields. Reuse existing topic labels and their capitalization when available.
>
> Start the body with `## Key takeaway` and a concise summary. Choose the relevant optional sections and keep their relative order — `## Concepts and theory`, `## Decision criteria`, `## Technical examples`, `## Limitations`. For exploratory discussions, add a descriptive heading such as `## Open questions` when useful. Use `###` for subsections and GitHub Flavored Markdown for tables. Link to known lessons by relative Markdown filename. Return only the Markdown file contents.

## File conventions

Save one UTF-8 Markdown file per conversation directly in `content/lessons/`.
Use a short, descriptive, lowercase filename with hyphens between words and a `.md` extension.
Keep the filename stable after import. The filename stem (the name without `.md`) identifies the page even if its title changes.

Every Markdown file directly in this directory is a lesson. Adding a file is enough for discovery.

## Metadata

Start the file with YAML front matter between two lines containing only `---`.

| Field | Requirement | Meaning |
| --- | --- | --- |
| `title` | Required | Nonempty, human-readable title. |
| `order` | Optional | Positive integer giving the lesson's position in the program, starting at 1. |
| `topics` | Optional | List of distinct subject labels. Reuse the existing spelling and capitalization for each subject. |
| `date` | Optional | Conversation date as a quoted `YYYY-MM-DD` string. |

The program sequence follows ascending `order`. Gaps are allowed so lessons can be imported independently.
Use distinct positions. Place lessons without an order after the numbered lessons, alphabetically by title.
Break ties between identical titles by sorting filenames in ascending order.

## Body

The title supplies the page heading. Start the body with the required `## Key takeaway` section and explain the central idea in a few sentences.
Use `###` for subsections and increase heading levels one step at a time.

Choose the optional sections that fit the conversation. Keep their relative order.

- **Concepts and theory** — definitions, mechanisms, and relationships.
- **Decision criteria** — when to apply a technique and which trade-offs matter.
- **Technical examples** — illustrations of the concepts, including code where helpful.
- **Limitations** — assumptions, boundary conditions, and common pitfalls.

For a formal lesson, use the sections that explain the subject and its application.
For an exploratory conversation, summarize what the discussion established and where uncertainty remains.
Add descriptive level-two sections when needed, such as `## Open questions` for unresolved decisions.
Omit empty sections.

Exclude training material, including exercises, practice questions, answers, and individual feedback.
Explanatory questions, decision checklists, and unresolved technical questions belong in the lesson when they clarify the subject.

Use standard Markdown for paragraphs, lists, links, blockquotes, and fenced code blocks.
Use GitHub Flavored Markdown (GFM) for tables, with a header row, a delimiter row, and consistent column counts.
Label fenced blocks with the language when known. Use `text` for example prompts and plain text.

## Cross-references

Use relative Markdown links to existing lessons, such as `[Prompt engineering](prompt-engineering.md)`.
To link to a section, append its heading anchor, as in `[Decision criteria](prompt-engineering.md#decision-criteria)`.
Use descriptive, distinct headings within each lesson and check the target before linking.

Generate anchors for body headings in document order.
Use the visible heading text, trim surrounding whitespace, and convert it to lowercase.
Keep letters, digits, underscores, hyphens, and whitespace. Replace each run of whitespace with one hyphen.
Use `section` if the result is empty.
If the anchor is already used, append the first available suffix starting with `-1`, then `-2`, and so on.
For example, two headings named **Examples** get `examples` and `examples-1`.

## Future website

Discover lessons from their filenames and use the ordering rules above for navigation.
Group lessons by their canonical topic labels. Resolve relative lesson links to the corresponding pages and preserve section anchors.
Render GFM tables with horizontal scrolling when they exceed the available width.

Index titles, topics, and the full body, including headings, table cells, inline code, and fenced blocks.
Support case-insensitive search while preserving exact identifiers such as `DeckViewModel` and `canAddCard` in the index and results.

## Template

Replace the placeholders and remove unused optional fields and sections before saving.

```markdown
---
title: "<lesson title>"
order: <program position>
topics:
  - "<topic>"
date: "<YYYY-MM-DD>"
---

## Key takeaway

<central idea>

## Concepts and theory

<explanation>

## Decision criteria

<conditions and trade-offs>

## Technical examples

<illustrations>

## Limitations

<assumptions and boundaries>
```
