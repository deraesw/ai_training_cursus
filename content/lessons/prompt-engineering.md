---
title: "Prompt Engineering for AI-Assisted Software Development"
order: 6
topics:
  - "Prompt Engineering"
  - "AI-Assisted Development"
  - "Agentic Development"
  - "Verification"
  - "Engineering Leadership"
date: "2026-12-20"
---

## Key takeaway

Effective prompt engineering is the communication of engineering intent, context, constraints, decision ownership and verification expectations. It does not require perfect English, elaborate templates or lengthy instructions. Scale the prompting effort and agent autonomy to the uncertainty, risk and complexity of the task. Delegate implementation without delegating accountability, and evaluate success across the entire delivery process, including review and rework.

## Concepts and theory

### Prompting as engineering communication

A prompt is an interface between human intent and AI execution. Its quality depends primarily on whether the model has enough information to produce an appropriate, verifiable result, not on its grammatical sophistication or length.

Three broad levels of interaction are useful:

| Level | Purpose | Typical interaction |
| --- | --- | --- |
| Conversational | Understand a problem, API or existing implementation | Ask questions, request explanations and compare alternatives |
| Collaborative | Develop a solution while retaining active human involvement | Investigate, challenge assumptions, refine designs and implement selected parts together |
| Agentic | Delegate execution within defined boundaries | Provide objectives, constraints and verification criteria; allow the agent to investigate and implement |

Human-first development remains a valid choice when learning, maintaining expertise or when independent implementation is preferable. Agentic work can be supervised through plan approval or more autonomous when requirements and boundaries are established. These modes can be combined within one task.

### Components of an effective prompt

| Component | Purpose |
| --- | --- |
| Objective | Define the problem or desired outcome. |
| Context | Supply relevant facts, entry points, contracts and existing patterns. |
| Scope | Establish which feature or code areas are relevant. |
| Constraints | Identify what must remain unchanged and which approaches are prohibited. |
| Autonomy | Specify which decisions the agent can make and when it must escalate. |
| Acceptance criteria | Define observable behaviour that satisfies the requirements. |
| Verification | Establish how correctness will be demonstrated. |

These are mental checkpoints, not mandatory headings. For everyday use, they can be condensed into five questions: What is the goal? What context is needed? What must remain unchanged? Which decisions can be delegated? How will the result be verified?

Requirements describe what must be delivered. Acceptance criteria describe observable outcomes. A definition of done describes the engineering evidence needed before the work is considered complete, such as successful builds, relevant tests and a report of unresolved issues.

### Problem-oriented versus solution-oriented prompting

A problem-oriented prompt describes symptoms and desired outcomes, allowing AI to investigate causes and compare solutions. This is useful when the root cause is uncertain. A solution-oriented prompt specifies an implementation direction and is appropriate when the design has already been validated.

Avoid combining vague requests such as improving performance, cleaning up architecture, fixing concurrency and adding tests into a single unrestricted instruction. This can encourage disproportionate changes without resolving the original problem. Separate investigation from implementation when uncertainty is significant. Ask the agent to distinguish confirmed findings from hypotheses and explain why proposed changes are necessary.

Existing architecture should generally be preserved unless evidence justifies changing it. Treat this as a preference rather than an assumption that the architecture cannot be wrong.

### Context efficiency and persistent instructions

A coding agent with repository access can discover architecture and implementation patterns from a relevant class, module or reference feature. The prompt need not reproduce the entire codebase. However, reference implementations may contain technical debt; they are examples, not proof of correctness.

Use persistent repository instructions such as `AGENTS.md` for recurring conventions: module responsibilities, architecture, testing expectations, dependency policies and autonomy boundaries. Keep task-specific requirements in the task prompt. Avoid adding permanent rules for every isolated failure, as excessive instructions can increase complexity and create conflicts.

### English, dictation and prompt length

Linguistic precision is different from engineering precision. Modern models can often understand imperfect grammar, spelling and conversational language. Accurate technical terminology, clear objectives and unambiguous constraints matter more than polished prose. Similar prompts may nevertheless produce different results.

Dictation is useful for explaining problems, reasoning, trade-offs and feedback. Typing is often preferable for exact class names, code identifiers and technical contracts. Speech recognition may misinterpret names such as `StateFlow`, `stateIn`, Koin or Mokkery; verify the transcript where precision matters.

For complex work, AI can help transform a conversational explanation into an actionable prompt: clarify missing requirements, challenge assumptions, summarize the agreed intent, then review the resulting instructions before delegation. This extra step is unnecessary for straightforward tasks.

### Decision ownership and autonomy

AI can investigate, propose and implement, but the developer remains accountable for the outcome. Autonomy should be defined by the consequences of decisions rather than by the number of lines of code involved.

| Autonomy boundary | Typical decisions |
| --- | --- |
| Independent | Local naming, private helpers, established patterns, isolated UI changes and test implementation |
| Justify and proceed | Bounded architectural choices, additive schema changes or indexes, necessary local refactoring and significant assumptions |
| Explicit approval | New dependencies, breaking contracts, destructive migrations, shared infrastructure changes, security/privacy decisions and unresolved business requirements |
| Defer | Unrelated features, opportunistic refactoring, speculative optimization and nonessential technical debt |

This is a proposed policy, not a universal classification. A normally local change may require approval when its blast radius is large. Escalate blockers rather than silently expanding scope.

Product owns expected user behaviour and business rules; engineering owns implementation mechanisms. Decisions affecting data integrity, reliability guarantees, user experience, delivery scope or risk acceptance often require shared ownership. AI can help prepare decisions in each category but should not silently resolve undefined business requirements.

### AI as decision support

AI can do more than generate code: it can uncover missing requirements, identify acceptance criteria, challenge proposals, compare alternatives and help prepare scope negotiations.

When a proposal depends on uncertain requirements, ask the model to critically reassess it rather than merely defend its earlier recommendation. Identify missing evidence that could change the decision instead of relying on the model's stated confidence. Present alternatives in terms appropriate to the decision-maker: user-visible behaviour, business consequences, relative implementation effort, data integrity risks and delivery implications.

Identify technical investigation that can proceed while business decisions are pending, but avoid speculative implementation likely to require substantial rework.

### Verification and review

Passing tests are evidence, not proof of correctness. AI-generated tests may reproduce the implementation's assumptions or focus on mocked interactions instead of observable behaviour. Define expected behaviour independently of the generated implementation. Characterization tests preserve existing behaviour during refactoring; correctness tests establish whether behaviour satisfies requirements. The two are not interchangeable.

The agent should report what was verified, what failed, what was blocked and what was not executed. Do not treat an unexecuted build or test as successful. Human review should focus on meaningful decisions, correctness, maintainability, risk and the ability to explain the resulting code.

### Recovering from unsuccessful delegation

Poor output can result from ambiguous instructions, repository context, model limitations, task complexity, poor decomposition, inadequate verification or ineffective feedback. A good prompt improves the probability of success but does not guarantee it.

Context pollution is an informal term for accumulated conversation history that makes subsequent responses less effective. Repeated corrections may preserve flawed assumptions, introduce conflicting instructions or produce workarounds rather than simplify the design. Warning signs include recurring defects, increasing complexity, contradictions and repeated scope expansion. These signs do not prove that context is the root cause.

Distinguish three reset strategies:

- **Context reset:** start a fresh conversation while preserving requirements and existing code.
- **Implementation reset:** discard flawed generated changes while retaining useful discoveries and requirements.
- **Design reset:** return to the original problem and reconsider the underlying solution.

An independent review can assess the implementation against original requirements before being exposed to previous conclusions. This may reduce anchoring, but it does not guarantee independence or correctness. A delegation retrospective examines why the process failed, not just which code needs fixing. Reserve deeper retrospectives for recurring, expensive or high-risk failures.

### Team-level prompting practices

Consistency in delivered quality is more important than consistency in prompt style. A shared philosophy can preserve developer autonomy while establishing non-negotiable expectations: accountability, understanding submitted changes, appropriate verification, reviewability and respect for architectural boundaries.

The author of a change should be its first reviewer. AI-generated code must not transfer the author's responsibility to peers. Large PRs are not inherently wrong, but unrelated changes and poorly separated responsibilities can make review disproportionately expensive.

Junior developers need opportunities to develop implementation, debugging, testing and design skills. Progressive delegation can move from human-first work through AI-assisted implementation and collaboration to supervised and autonomous execution. Progress should depend on demonstrated competence in the relevant task, not simply seniority. Experienced developers can also benefit from selective manual practice when preserving important skills.

## Decision criteria

### Select a working mode

| Task | Recommended starting mode | Reason |
| --- | --- | --- |
| DTOs and mappers | Autonomous delegation | Familiar patterns and clear contracts; verify nullability, mappings and enum handling. |
| Isolated Compose component | Reference-based delegation | Bounded implementation with established conventions; verify behaviour and accessibility. |
| Unit test coverage | Delegation with explicit expected behaviour | Repetitive implementation, but test oracles require independent judgment. |
| New isolated feature | Plan-first delegation | Validate the direction before allowing independent implementation. |
| Room migration | Collaboration or supervised delegation | Data integrity and migration verification matter even when the SQL is simple. |
| Intermittent coroutine crash | Collaborative investigation | Understand the root cause before selecting and delegating a fix. |
| Large legacy ViewModel refactor | Investigation followed by incremental delegation | Map responsibilities, establish behavioural safeguards and split changes into reviewable units. |
| Undefined business rules | Decision support and clarification | Implementation cannot establish the correct product behaviour by itself. |

Assess requirement clarity, decision complexity, implementation complexity, reversibility, verification difficulty and blast radius separately. A technically simple task can have high consequences, while repetitive work within a complex feature can be safely delegated after the key decisions are settled.

### Plan-first delegation

A useful plan explains the proposed approach, affected responsibilities, important decisions, assumptions, trade-offs and verification strategy. A list of implementation activities alone is insufficient for assessing the direction.

A typical workflow is: define requirements, delegate investigation, review the proposed plan, approve significant decisions, delegate implementation and tests, then review and verify the outcome. Explicitly tell the agent to wait for approval if implementation must not begin immediately. After approval, avoid intervening in every minor decision unless the agent exceeds its agreed boundaries.

### Handling uncertain or expanding scope

Ask whether a proposed change is necessary for the feature, a useful follow-up or an unrelated improvement. Keep enabling refactoring separate from opportunistic cleanup. A follow-up may be a separate PR but still a release requirement: for example, backup integration cannot safely be postponed beyond release if the existing backup contract promises to preserve all user data.

For new dependencies, assess necessity, licence, maintenance, security, KMP compatibility, transitive dependencies, build impact and replacement cost. For shared test utilities, distinguish isolated additions from changes that affect many tests. For schema changes and indexes, require justification based on data ownership, migration safety and actual query patterns.

### Stopping rules and recovery economics

Compare expected remaining effort and risk, not time already spent. Previous effort is a sunk cost. A simplified recovery model is:

```text
Expected AI recovery effort = independent review + retry + verification
                            + probability of failure × manual fallback effort
```

This assumes one recovery attempt and a full manual fallback; it excludes learning value and partial salvage. Use it as a reasoning aid, not a precise forecast.

A practical starting guideline is to provide targeted feedback after the first unsuccessful attempt, reassess the underlying approach after the second and stop incremental corrections after the third. Reassess immediately for critical correctness issues or increasing complexity. The number of attempts is illustrative and should depend on task risk and remaining effort.

Choose between targeted correction, independent review, context reset, implementation reset, design reset, partial salvage and manual implementation. Another attempt is more defensible when a specific cause has been identified and can be addressed.

### Measuring sustainable team productivity

Evaluate delivery, quality, review workload and sustainability together.

| Dimension | Useful indicators | Caveat |
| --- | --- | --- |
| Delivery | Cycle time, completed work, predictability | Tickets differ in complexity and value. |
| Quality | Regressions, hotfixes, reopened tickets | Defects may emerge later. |
| Review workload | Review effort, waiting time, iterations | More iterations are not necessarily worse. |
| Sustainability | Understanding, cognitive workload, satisfaction and learning | Often requires qualitative feedback. |

AI-generated lines of code and percentage of delegated tasks measure activity or adoption, not effectiveness. Prefer team-level measures over individual targets that encourage transferring work to reviewers. Review capacity can become a bottleneck even when implementation accelerates. Cognitive fatigue, automation bias, diffusion of responsibility and time pressure can contribute to superficial approvals.

## Technical examples

### Investigating duplicate network requests

A broad request to improve synchronization and clean up concurrency may invite unnecessary architecture changes. A concise investigation prompt establishes a narrower objective:

```text
We intermittently see duplicate network requests and inconsistent loading states.
Start with the repository and ViewModel entry points provided. Identify possible
causes, distinguish confirmed findings from hypotheses, and compare fixes and
verification strategies. Prefer preserving the existing architecture unless
evidence supports a change. Do not modify code yet.
```

The goal is to understand the problem before committing to a solution, rather than treating a large generated refactor as evidence of progress.

### Adding favourites to a KMP collection

```text
Add favourite/unfavourite functionality to the card detail screen, persist the
state across restarts, and allow filtering the collection by favourites.
Use the existing owned-card feature as a reference. Propose a plan and verification
strategy before implementation. Ask about unclear business rules or significant
architectural decisions; resolve routine implementation details independently.
```

The agent can discover module structure and conventions from repository instructions. Important questions include whether favourites belong to a specific printing or a card identity, whether unowned cards can be favourited, and whether backup must include favourites. A separate favourites table versus an existing entity field is a design decision to justify, not an automatic requirement. Index selection depends on the chosen schema and queries.

### Offline synchronization and product decisions

An offline editing feature may leave conflict handling, logout behaviour, server rejection and retry outcomes undefined. Rather than silently accepting defaults, compare product alternatives:

| Conflict strategy | Benefit | Risk or limitation |
| --- | --- | --- |
| Last-write-wins | Automatic resolution | Changes may be silently overwritten. |
| First accepted update wins | Predictable server ownership | Later offline changes may be rejected. |
| Field-level merging | Independent field changes may survive | Conflicting fields still need resolution. |
| Manual resolution | User controls which version survives | Additional UX and implementation complexity. |

A pending-operation table and exponential backoff algorithm are primarily engineering mechanisms. Which edits survive, what happens to pending data on logout, and what users see after rejection require business or shared decisions. Combining pending operations is a technical optimization only if the agreed semantics are preserved.

```text
Critically reassess the current synchronization plan. Explain the assumptions
behind significant decisions and identify missing requirements or evidence that
could change them. Compare alternatives in terms of user behaviour, risks,
relative effort and delivery implications. Identify safe independent work and
possible reduced-scope options. Do not invent requirements or implement yet.
```

This supports an informed Product discussion and scope negotiation. Relative effort is illustrative until server capabilities and architecture are investigated. Even a reduced scope requires safe data handling, account isolation and recovery behaviour.

### Deck duplication with plan-first delegation

```text
Starting from DeckViewModel, investigate how to implement deck duplication.
Add a FAB to the deck detail screen. Duplicate cards, quantities, sideboard and
commander information where applicable. Give the new deck a unique ID and a
name beginning with "Copy -". Display the new deck after duplication.
Ensure both decks can be edited independently and the original remains unchanged.
Ask about unclear business rules or significant architectural decisions.
Provide a plan and verification strategy. Wait for approval before implementing.
```

The key distinction is between shared catalogue data and mutable deck-specific data. Both decks may reference the same immutable card catalogue, but quantities and other mutable deck entries must be independent. Verify duplication, independent editing and navigation to the new deck. Transactionality, failure handling and repeated clicks are questions for investigation rather than assumptions about the actual repository.

### Testing observable behaviour

A generated test suite can reinforce a defect if it derives its expectations from the implementation. For example, if `currentQuantity` is the number of copies already in a deck and the limit is four, the following implementation incorrectly permits adding a fifth copy:

```kotlin
fun canAddCard(currentQuantity: Int): Boolean = currentQuantity <= 4
```

Tests should derive from the requirement: adding is allowed at three copies and rejected at four. A test that expects `canAddCard(4)` to return true would merely preserve the bug. The example assumes the function checks whether one additional copy may be added and that the applicable limit is four.

### Independent review and recovery

```text
Review this implementation against the original requirements. Identify correctness
issues, unnecessary complexity and insufficient verification. Recommend whether
to salvage, simplify or rewrite it. Do not modify code yet.
```

Provide the original requirements and relevant changes. After reviewing the findings, compare them with previous observations and decide whether to reset context, implementation or design. If recurring problems include swallowed coroutine cancellation, overlapping mutable state or mock-heavy tests, consider targeted repository guidance rather than continually expanding individual prompts.

### Team review capacity

A hypothetical comparison illustrates why implementation speed alone is insufficient:

| Workflow | Implementation | Self-review | Peer review | Rework | Total effort |
| --- | ---: | ---: | ---: | ---: | ---: |
| Traditional | 4 h | 1 h | 1 h | 0.5 h | 6.5 h |
| Poorly managed delegation | 1 h | 0.5 h | 3 h | 3 h | 7.5 h |
| Well-managed delegation | 1 h | 1 h | 0.75 h | 0.5 h | 3.25 h |

These are illustrative values, not measured benchmarks. The first AI workflow saves implementation time but increases total team effort. A simple daily review-demand estimate is the number of incoming PRs multiplied by average review time and required reviewers per PR. Compare this with available review capacity; account separately for repeated reviews and rework.

## Limitations

- Clear prompts improve the likelihood of useful output but cannot guarantee correct implementation, complete alternatives or reliable estimates.
- Prompt length should reflect task risk and available context. Excessive instructions may introduce contradictions, unnecessary constraints or preparation overhead; insufficient instructions may leave consequential decisions undefined.
- Repository access and persistent instructions are assumed in several examples. Agents differ in their ability to discover context, build projects and execute tests. Verification limitations must be reported explicitly.
- Reference code may be flawed. AI recommendations and confidence require independent evaluation, especially for concurrency, migrations, security and persistent data.
- A fresh conversation may still inherit flawed assumptions from existing generated code. Context resets are not substitutes for design or implementation resets when those are needed.
- Autonomy boundaries, stopping rules and effort comparisons are recommendations or illustrative models, not universal thresholds. Actual outcomes depend on the project, developer expertise, model and tooling.
- Productivity measurements are affected by task mix, delayed defects and organizational incentives. Avoid treating activity metrics as evidence of value or using them to rank individuals without context.
- The future role of junior developers and the optimal amount of agentic delegation remain uncertain. Preserve durable engineering principles while adapting practices through evidence and experience.
