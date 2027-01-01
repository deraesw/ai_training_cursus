---
title: "Context Engineering"
order: 7
topics:
  - "Context Engineering"
  - "AI-Assisted Development"
  - "Software Architecture"
  - "Technical Leadership"
date: "2026-12-25"
---

## Key takeaway

Context engineering is the deliberate design, selection, organization and maintenance of the information available to an AI system. In software engineering, it enables agents to discover relevant knowledge, follow architectural constraints and implement features with progressively less supervision. The objective is not to maximize context volume or delegate every decision, but to provide reliable, sufficient context while preserving human ownership of requirements, architecture and quality.

## Concepts and theory

### Prompt engineering versus context engineering

Prompt engineering focuses on communicating the task: what the AI should do, how it should respond and what outcome is expected. Context engineering focuses on the information needed to perform that task correctly, including why constraints exist, which decisions are approved and how correctness can be verified.

A precise prompt cannot compensate for missing business rules or contradictory architectural guidance. Conversely, a well-organized repository can reduce the need for extensive task-specific prompts because an agent can discover relevant information independently.

### Layers of context

The following six-layer model is a practical way to organize engineering knowledge rather than a standardized taxonomy.

| Layer | Examples |
| --- | --- |
| Organizational | Security policies, engineering standards, approval boundaries |
| Project | Technology stack, repository structure, build commands |
| Architectural | Module boundaries, state management, dependency rules, ADRs |
| Domain | Business rules, terminology, invariants, customer requirements |
| Task | Feature specification, acceptance criteria, scope, reference files |
| Execution | Current changes, test results, errors, remaining work |

Persistent context is reusable across tasks, such as repository instructions and domain documentation. Dynamic context changes during a task, such as debugging discoveries, updated requirements and implementation progress. Persistent context should be maintained deliberately; dynamic context should be consolidated when necessary for continuity.

### Context quality and failure modes

Context quality depends on relevance, accuracy, freshness, authority and sufficiency. More information does not necessarily improve any of these dimensions.

| Failure mode | Description | Typical response |
| --- | --- | --- |
| Context starvation | Essential information is missing | Discover dependencies and clarify requirements |
| Context overload | Excessive or irrelevant information obscures the task | Narrow the scope and retrieve information progressively |
| Context contamination | Incorrect, contradictory or unapproved information influences decisions | Resolve conflicts and distinguish authoritative sources |
| Context drift | A session increasingly relies on outdated assumptions or loses track of approved decisions | Consolidate verified context or restart with a handover |

Context debt is the accumulated maintenance burden and implementation risk caused by poorly organized, redundant, inaccurate or obsolete context. Adding a permanent instruction after every AI mistake can create a self-reinforcing cycle of increasing complexity and confusion.

### Progressive context discovery

Start with the objective, applicable constraints and a useful entry point. Let the agent inspect repository instructions, relevant implementations, dependencies and tests as needed. Expand context when discoveries justify it.

Discovery autonomy and implementation autonomy are separate. An agent can be authorized to investigate broadly while being required to obtain approval before changing architecture, business rules, dependencies or persistence mechanisms.

A large context window is a capability, not a target. Excessive input may increase processing time, cost and exposure to contradictory information while leaving less capacity for subsequent investigation. Progressive discovery is particularly useful in mature repositories with consistent conventions and discoverable documentation.

### Context governance and source authority

Freshness, authority and applicability are independent. A recent pull request proposal is not necessarily more authoritative than an accepted Architectural Decision Record (ADR). Existing code describes implemented behaviour but does not necessarily establish the approved direction for new work.

A proposed hierarchy for architectural information is:

| Source | Role |
| --- | --- |
| Approved architectural decisions | Establish technical direction |
| Repository and module instructions | Communicate applicable constraints |
| Maintained architecture documentation | Explain structure and rationale |
| Approved reference implementations | Demonstrate intended patterns |
| Existing code | Provide evidence of current behaviour |
| Pull request discussions | Provide historical context and proposals |
| AI recommendations | Offer unverified alternatives |

The team should define its own authority rules. Conflicts between authoritative sources should be surfaced rather than silently resolved by the agent.

ADRs can distinguish proposed, experimental, accepted, rejected and superseded decisions. New architectural patterns should be evaluated against real problems and adopted within a defined scope rather than becoming defaults merely because they are new. For example, a reducer can calculate complex state transitions while StateFlow exposes the resulting state; the two are not mutually exclusive.

### Persistent context architecture

Treat context as an engineering asset. Apply separation of concerns, modularity, single responsibility and avoidance of duplication to documentation as well as code.

Keep root instructions concise and use them as an entry point. Place specialized guidance at the narrowest appropriate scope, with dedicated documents for architectural rationale, domain rules, testing and historical decisions. Distinguish approved reference implementations from legacy code that must remain compatible but should not be copied into new features.

Documentation communicates intent; automated checks enforce machine-verifiable constraints. Formatting, dependency restrictions and business invariants are often better protected by lint, build configuration, architecture tests or unit tests than by natural-language instructions alone.

Documentation maintenance should be distributed: feature authors update affected knowledge, module maintainers verify local guidance, reviewers check relevant changes, and technical leads approve significant architectural decisions. AI can discover inconsistencies and draft updates, but humans remain responsible for accuracy.

### Context continuity and recovery

Long sessions may accumulate rejected designs, outdated requirements and repeated investigations. Duration alone is not a reliable indicator of drift. Repeated incorrect assumptions, scope expansion and inconsistent recommendations are stronger signals.

Preserve engineering knowledge rather than complete conversation history. A structured handover should contain current requirements, approved decisions, implementation status, verification results, remaining tasks, repository state and important rejected approaches with their rationale.

Because the original agent may already be unreliable, verify its handover against approved requirements, Git status and diff, decision records and actual test results. A fresh session should inspect the current repository rather than blindly trusting the summary.

For complex work, establish requirements, design, implementation, verification and delivery checkpoints. Maintained specifications, plans and task records can make sessions replaceable execution environments instead of permanent knowledge stores.

### Tacit business knowledge

Distinguish four kinds of knowledge:

| Kind | Meaning |
| --- | --- |
| Observed behaviour | What the implementation currently does |
| Inferred intent | A plausible but unverified explanation |
| Confirmed historical intent | A rationale supported by historical evidence |
| Approved current requirement | Behaviour validated by responsible stakeholders |

AI can investigate code, tests, Git history, tickets and pull requests to reconstruct evidence. It cannot reliably turn inferred intent into approved requirements. Record uncertainty explicitly and seek stakeholder validation, especially for compliance-sensitive behaviour.

Characterization tests capture observed legacy behaviour without claiming that it is correct. They can help prevent unintended changes while business intent is investigated. Progressive migration can isolate new implementations from poorly understood legacy behaviour, but should include conditions for eventual migration or retirement.

### Team-wide context engineering

Standardize the engineering contract rather than every developer's AI workflow. Shared architectural constraints, security boundaries, verification expectations, documentation responsibilities and accountability can coexist with individual choices about prompting, models, session management and delegation.

Introduce practices progressively: discover existing approaches, share lessons, experiment on real tasks, consolidate validated practices into shared resources, evaluate outcomes and refine. Convert recurring explanations and review findings into reusable context or automated checks where appropriate. This moves some quality control upstream without removing developer responsibility or human review.

## Decision criteria

### Choosing a context strategy

| Environment or task | Recommended approach |
| --- | --- |
| Legacy repository with inconsistent patterns | Curated starting context, explicit architectural direction and compatibility constraints |
| Mature repository with a narrow, low-risk task | Minimal initial context and progressive discovery |
| Contradictory documentation | Resolve task-relevant conflicts before implementation |
| High-risk migration or synchronization | Expanded discovery, human validation and verification checkpoints |
| Long session with repeated outdated assumptions | Verified handover and fresh session |
| Unclear business intent | Evidence discovery, stakeholder clarification and conservative scope |

For legacy code, distinguish instructions not to read a file, not to use it as a reference and not to modify it. Reading legacy dependencies may be necessary even when their patterns must not be replicated.

Allocate context according to risk. Compose styling and routine DTO mapping may need little investigation; cache invalidation, coroutine synchronization, production database migrations and architectural refactoring generally require deeper context and stronger review.

### Delegation readiness

Before authorizing autonomous implementation, assess:

- Is the objective and expected behaviour sufficiently clear?
- Are architectural guidance and relevant references discoverable?
- Are business rules, approval boundaries and verification requirements explicit?
- Is the task independent of unresolved requirements or dependencies?
- Is the implementation reasonably reversible?
- Can correctness be independently verified?
- Is the residual risk acceptable, and is the available context current and consistent?

This is a decision aid, not a scoring system. A single unresolved high-risk decision may block implementation regardless of other satisfied criteria.

When requirements are incomplete, delegate discovery and independent, approved tasks while humans clarify business decisions. Classify work as ready, requiring business clarification, requiring architectural approval or blocked by dependencies. Avoid speculative implementation that silently commits to unresolved behaviour.

### Deciding whether to add persistent instructions

| Cause of recurring problem | Preferred response |
| --- | --- |
| Task-specific ambiguity | Improve the task prompt or specification |
| Missing business knowledge | Update validated domain documentation |
| Unknown architectural constraint | Update scoped architectural guidance |
| Incorrect reference implementation | Identify an approved reference |
| Formatting violation | Configure formatter or lint |
| Forbidden dependency | Use build constraints or architecture tests |
| Incorrect business behaviour | Add appropriate tests |
| Outdated guidance | Correct or remove the existing instruction |
| Isolated reasoning failure | Correct and verify the implementation |

New instructions should have reusable value, clear scope and an identified maintenance responsibility. Remove obsolete workarounds and avoid duplicating existing rules. Update task-relevant contradictory documentation before implementation; unrelated cleanup can be scheduled separately to avoid scope creep.

### Engineering economics and measurement

Optimize total engineering effort rather than token consumption alone. A conceptual cost model is:

`Total cost = preparation cost + AI cost + review cost + rework cost`

Manual context selection may save tokens but consume developer time. Persistent documentation requires initial investment but may reduce repeated preparation and review. Progressive discovery trades upfront preparation for variable exploration effort.

Evaluate team practices using delivery time, review duration and iterations, repeated architectural violations, post-release defects, rework, repeated requests for lead assistance and developer understanding of submitted code. Compare similar tasks and use the results for team improvement rather than individual rankings. Generated lines, prompt counts and delegation percentages are not sufficient measures of productivity.

## Technical examples

### Repository context structure for Kotlin Multiplatform

```text
project/
  AGENTS.md
  docs/
    architecture.md
    domain-rules.md
    testing.md
    decisions/
  core/
    database/
      AGENTS.md
    api/
      AGENTS.md
  domain/
    AGENTS.md
  presentation/
    AGENTS.md
  androidApp/
```

Root instructions describe global constraints, module boundaries, approval requirements and documentation locations. Database instructions cover Room, transactions and migrations; API instructions cover Ktor, DTOs and error handling; presentation instructions cover Compose, ViewModels and StateFlow. Detailed rationale belongs in dedicated documentation. Verify how the chosen agent discovers nested instructions and resolves precedence.

### Targeted context for a Compose sorting feature

```text
Objective: Add alphabetical, creation-date and last-modified
sorting to DeckListScreen using existing UI state.

Follow repository and module instructions. Start from the
screen and its ViewModel. Discover relevant files as needed
and reuse existing sorting components where appropriate.

No database or API changes are expected. Avoid unrelated
refactoring. Request clarification if discovery reveals
unexpected architectural changes.

Verify all sorting options, preserve filtering behaviour,
run relevant tests and report assumptions.
```

This approach avoids supplying unrelated database and architecture documents upfront. If discovery reveals pagination, persistent preferences or cross-device synchronization, expand context and reassess scope before implementing those behaviours.

### Curated context for legacy modernization

For a Compose message archive feature in a repository containing MVP, LiveData and StateFlow implementations, identify the relevant screen and shared repository, point to approved modern reference implementations, require Compose and StateFlow for new work, and preserve compatibility with existing consumers. Ask the agent to investigate dependencies and report conflicts before implementation. Avoid unrelated migration or copying legacy patterns. After verification, reusable architectural discoveries can be incorporated into scoped documentation.

### Scoped architectural guidance

```markdown
## State management

Default: ViewModel with StateFlow, immutable UI state
and unidirectional data flow.

Consider a reducer when complex state transitions,
interacting actions or isolated transition testing
justify the additional structure.

Do not introduce reducers solely for consistency when
the existing approach is sufficient.
```

An experimental ADR can record the reducer's scope and evaluation criteria: predictability, testability, readability, complexity, learning curve and maintenance cost. Until accepted, it remains a proposal or experiment rather than a global implementation requirement.

### Structured session handover

```markdown
# Offline Synchronization — Handover

## Approved requirements
- Preserve local edits during conflict resolution.
- Support retry after synchronization failure.
- Maintain existing repository compatibility.

## Approved decisions
- Queue-based synchronization outside the UI layer.
- Explicit conflict resolution strategy.

## Rejected approaches
- Last-write-wins: could discard local edits.
- Unrelated repository refactoring.

## Implementation status
- Queue and local change tracking implemented.
- Conflict edge cases and concurrency verification remain.

## Repository and verification state
- Record branch, base commit and modified files.
- Record actual test commands, results and known failures.

## Next steps
- Inspect current changes against approved requirements.
- Complete conflict handling and integration tests.

## Open questions
- Retry behaviour after application termination.
```

This illustrative handover must be checked against the actual repository and approved decisions before use. Where current specification, plan and task files already contain this information, a separate handover may be unnecessary.

### Documenting uncertain legacy behaviour

```markdown
# Message Upload — Domain Rules

## Verified behaviour
- Network failures trigger retries.
- Authentication failures require reauthentication.

## Observed legacy behaviour
Pending messages may remain eligible for upload after
local deletion.

## Unverified intent
The behaviour may originate from customer compliance
requirements. The rationale has not been confirmed.

## Temporary constraint
Preserve existing behaviour until the relevant business
and compliance requirements are clarified.
```

A characterization test can protect the observed behaviour during refactoring:

```kotlin
@Test
fun `pending message remains eligible for upload after local deletion`() {
    val message = createPendingMessage()
    repository.deleteLocally(message.id)
    val pendingUploads = repository.getPendingUploads()
    assertTrue(pendingUploads.any { it.id == message.id })
}
```

The test is illustrative and does not establish a valid compliance policy. If a change might affect retention or other compliance requirements, escalate to responsible stakeholders and negotiate reduced scope or postponement when clarification is unavailable.

### Progressive delivery with incomplete requirements

For a text-based deck import feature, separate parsing from card resolution, business policy and persistence. A parser can preserve raw entries without deciding whether duplicates should be merged:

```kotlin
data class ParsedDeckEntry(
    val cardName: String,
    val quantity: Int,
    val lineNumber: Int
)

interface DeckParser {
    fun parse(content: String): DeckParseResult
}
```

The example is a partial interface; the result type and supported syntax must be defined by the implementation. Preserving source entries can support later error reporting or duplicate handling without prematurely selecting a business policy.

| Task | Readiness | Dependency |
| --- | --- | --- |
| Investigate existing architecture | Ready | None |
| Reuse file picker | Conditional | Supported file types |
| Implement basic parser | Conditional | Confirmed input syntax |
| Implement duplicate handling | Blocked | Approved duplicate policy |
| Resolve unknown or ambiguous cards | Blocked | Approved resolution policy |
| Persist invalid decks as drafts | Blocked | Draft requirements |
| Update card collection | Blocked | Collection impact decision |
| Complete integration tests | Blocked | Approved feature behaviour |

Use AI to identify missing requirements, compare options and classify task dependencies. Humans can clarify product decisions in parallel with approved independent work. Maintain the specification, plan, task status and verification results as decisions evolve. Integrate and verify the complete feature after dependent requirements are resolved.

## Limitations

- Context quality improves the conditions for reliable implementation but does not guarantee correct reasoning, compliance with instructions or successful delivery.
- Progressive discovery depends on repository quality, agent access, search capability and the discoverability of relevant instructions. It can miss hidden dependencies or consume more resources than anticipated.
- Large context windows do not eliminate overload or drift. Illustrative token and productivity comparisons are not empirical performance predictions.
- Source authority hierarchies, risk classifications, readiness criteria and adoption phases are proposed engineering heuristics, not universal standards.
- Nested instruction discovery, context limits and precedence vary by coding tool and may change; verify current tool behaviour.
- AI-generated documentation and handovers may reproduce incorrect assumptions. Human validation and independent evidence remain necessary.
- Existing behaviour and characterization tests do not establish correct business intent. Compliance-sensitive uncertainty requires stakeholder escalation rather than speculative implementation.
- Progressive migration may introduce temporary duplication; independent tasks may contain hidden dependencies. Avoid unnecessary abstraction and define migration or integration conditions.
- Automated checks enforce only what they cover. Documentation, testing and human review remain complementary.
- Governance, documentation and checkpoints have maintenance costs. Apply them proportionally to complexity, risk and team needs rather than imposing a heavyweight process on every task.
