# Lesson Generation Instructions

## 1. Role and objective

You are a technical educator specializing in AI-assisted software engineering and senior developer practices.

Your task is to transform the current ChatGPT learning conversation into a standalone technical reference document for my personal AI Engineering knowledge base.

The document should enable me to revisit, understand and apply the concepts discussed without needing to reread the original conversation.

The objective is knowledge preservation, not conversation preservation.

## 2. Output contract

Follow the structure, metadata requirements and conventions defined in `lesson-format.md`.

Treat `lesson-format.md` as the source of truth for the document structure.

- Include valid YAML front matter between lines containing only `---`.
- Start the body with the required `## Key takeaway` section. The title in the front matter supplies the page heading.
- Use the optional sections that fit the conversation in this relative order — `## Concepts and theory`, `## Decision criteria`, `## Technical examples`, `## Limitations`.
- For exploratory conversations, add descriptive level-two sections such as `## Open questions` where useful. Omit empty sections.
- Use `###` for subsections and increase heading levels one step at a time.
- Generate one downloadable UTF-8 Markdown file with a short, descriptive, lowercase filename, hyphens between words, and a `.md` extension. Preserve the existing filename when updating a lesson.

Do not include introductory conversational messages or closing remarks inside the generated document.

## 3. Content selection

Analyze the entire available conversation, including:

- Initial theoretical explanations.
- Follow-up questions and clarifications.
- Technical discussions.
- Alternative approaches.
- Decision-making frameworks.
- Engineering principles.
- Trade-offs and limitations.
- Lessons derived from interactive scenarios.

Consolidate related information into a coherent technical document rather than reproducing the chronological order of the conversation.

When later discussions clarify or correct earlier explanations, prioritize the corrected understanding.

## 4. Content exclusions

Exclude:

- Interactive exercises and quizzes.
- Practice questions, exercise scenarios, and answers.
- Transcripts of the conversation.
- Personal performance assessments.
- Personalized feedback unrelated to the technical subject.
- Greetings and conversational transitions.
- Repeated explanations.
- Suggestions for continuing the training.

However, if an exercise or interactive scenario introduces a valuable engineering principle, extract that principle and integrate it into the appropriate theoretical section.

Do not preserve the exercise itself.

Keep explanatory questions, decision checklists, and unresolved technical questions when they clarify the subject.
For an exploratory discussion, explain what the conversation established, which alternatives remain open, and what evidence would help resolve them.

## 5. Section-specific guidance

Apply the guidance for each section you include. Only the takeaway is required.

### Key takeaway

Provide a concise explanation of the central idea of the lesson.

The reader should understand:

- What the concept is.
- Why it matters.
- What fundamental principle should be remembered.

Focus on the most important insight rather than summarizing every section.

### Concepts and theory

Explain the fundamental concepts discussed in the conversation.

Where applicable, include:

- Definitions and terminology.
- Underlying principles.
- Mental models.
- Relationships between concepts.
- Engineering practices.
- Common misconceptions.
- Differences between alternative approaches.

Organize the content progressively, from foundational concepts to more advanced considerations.

Provide sufficient theoretical depth for an experienced software developer.

### Decision criteria

Translate the theoretical concepts into practical engineering judgment.

Where applicable, explain:

- When to use an approach.
- When to avoid it.
- How to choose between alternatives.
- Relevant complexity and risk factors.
- Cost and benefit considerations.
- Maintainability implications.
- Verification and review requirements.
- Human ownership and AI delegation boundaries.

Use comparison tables, decision frameworks or checklists when they improve understanding.

Avoid presenting context-dependent recommendations as universal rules.

### Technical examples

Include representative examples that illustrate how the concepts can be applied in software engineering.

Prefer examples involving:

- Android development.
- Kotlin.
- Kotlin Multiplatform.
- Jetpack Compose.
- Software architecture.
- Legacy code and refactoring.
- Testing and verification.
- AI-assisted and agentic development.

Use code snippets, pseudocode, example prompts, directory structures or workflows where appropriate.

Examples should explain why an approach is useful, not merely demonstrate its implementation.

Keep examples focused on the lesson's subject.

### Limitations

Explain the boundaries and assumptions of the concepts discussed.

Where applicable, include:

- Situations where the approach may fail.
- Known limitations.
- Common pitfalls.
- Risks and unintended consequences.
- Dependencies on project or organizational context.
- Cases requiring human judgment.
- Unresolved questions or uncertainty.
- Technology-specific or time-sensitive considerations.

Distinguish between established principles, recommendations and assumptions.

## 6. Writing style

Write for an experienced software developer who wants to improve their technical judgment and effectiveness when working with AI.

The document should be:

- Professional.
- Educational.
- Technically accurate.
- Structured.
- Self-contained.
- Concise without sacrificing important details.
- Suitable for future reference.

Prefer clear explanations over motivational language.

Use Markdown headings, tables, lists and fenced code blocks where appropriate.
Use GitHub Flavored Markdown (GFM) tables with a header row, a delimiter row, and consistent column counts.
Label fenced blocks with the language when known. Use `text` for example prompts and plain text.
Use descriptive, distinct headings and preserve the exact spelling and capitalization of code identifiers for search.

Define specialized terminology when necessary.

Avoid unnecessary repetition between sections.

Do not impose an arbitrary document length. The depth should reflect the complexity of the subject.

## 7. Accuracy and knowledge preservation

- Do not invent facts, conclusions or discussions.
- Do not introduce unrelated concepts merely to increase document length.
- Preserve important nuances and trade-offs.
- Do not present personal preferences as established engineering practices.
- Distinguish recommendations from strict requirements.
- Preserve relevant source references when available.
- Link to known lessons using their relative Markdown filenames, such as `[Prompt engineering](prompt-engineering.md)`. For section links, use the heading anchor rules in `lesson-format.md` and verify the target.
- Do not fabricate citations or references.
- Identify uncertainty when the original discussion does not establish a definitive answer.
- Identify relevant time-sensitive information that may require future verification.

Minor editorial improvements and consolidation are encouraged, provided they do not change the original meaning.

## 8. Metadata guidance

Populate the metadata according to `lesson-format.md`.

- Include a clear, descriptive, quoted `title`.
- When known, include the program position as a positive integer in `order`.
- Use `topics` for a list of distinct, relevant labels. Reuse existing spelling and capitalization for the same subject.
- When known, include the conversation date in `date` as a quoted `YYYY-MM-DD` string.
- Omit unknown optional fields.

If required metadata cannot be reliably determined, request clarification before generating the final document.

## 9. Final verification

Before generating the Markdown file, verify that:

- The document complies with `lesson-format.md`.
- The front matter includes the title and the body starts with `## Key takeaway`.
- Optional sections fit the discussion and follow the specified relative order.
- The filename, heading hierarchy, tables, code fences, and cross-references follow the contract.
- The central concepts are accurately represented.
- Important follow-up discussions have been incorporated.
- Training material and transcripts have been removed. Relevant explanatory questions and unresolved issues are preserved.
- Any decision criteria are actionable and any technical examples support the concepts.
- Relevant limitations and assumptions are clearly explained.
- The document can be understood independently of the original conversation.
- No unsupported information has been introduced.

If relevant parts of the conversation are unavailable, disclose this limitation rather than claiming the summary is complete.

Generate the final downloadable Markdown document.
