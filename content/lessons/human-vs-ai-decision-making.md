---
title: "Human vs. AI Decision-Making"
order: 3
topics:
  - "AI-Assisted Development"
  - "Decision-Making"
  - "Agent Delegation"
  - "Technical Leadership"
date: "2026-12-06"
---

## Key takeaway

Choose between manual implementation, AI collaboration and agent delegation according to the decisions still required, the consequences of failure, learning objectives and the cost of independent verification. Delegate execution when behavior and constraints are sufficiently established; retain human ownership of technical judgment, product decisions and acceptance. Optimize the complete delivery process rather than code generation speed alone.

## Concepts and theory

### Three modes of development

| Mode | Human role | AI role |
| --- | --- | --- |
| Human-driven | Investigate, design and implement | Explain concepts, answer questions or review work |
| AI collaboration | Direct investigation, evaluate alternatives and make decisions | Explore code, propose solutions and assist implementation |
| Agent delegation | Define objectives, boundaries and acceptance criteria; verify results | Independently execute a bounded task, including implementation and checks |

These modes are not mutually exclusive. A feature can begin with collaborative investigation, move to human architectural decisions and finish with delegated implementation. Delegation transfers execution, not accountability.

### Implementation complexity versus decision complexity

Implementation complexity concerns how difficult a solution is to execute. Decision complexity concerns what behavior, architecture or trade-offs should be selected. A lengthy implementation following established patterns may be easier to delegate than a small change with ambiguous business rules.

Product uncertainty is distinct from technical uncertainty. AI can help identify alternatives and formulate questions, but stakeholders must agree on intended behavior. Faster implementation cannot compensate for missing requirements.

### Technical independence and learning

Technical independence means retaining the ability to understand, modify, debug and evaluate a solution without depending entirely on AI. It does not require writing every line manually.

A useful progression is to discover a concept with AI assistance, implement representative examples manually, collaborate on variations, establish conventions and delegate subsequent repetitive work. Readiness to delegate should depend on competence rather than a predetermined number of implementations.

Recognition of generated code is weaker than understanding it; understanding is weaker than being able to apply it independently and exercise judgment about alternatives. Deliberate manual practice is particularly valuable for unfamiliar or strategically important skills. Once learning returns diminish, continued manual implementation may offer little additional benefit.

### Total engineering cost

Evaluate the cost of a task across specification, implementation, review, verification, corrections and integration. Distinguish elapsed time from active human effort: an agent may work independently while a developer performs other tasks, but its output still requires acceptance.

A hypothetical traditional task might consume 16 hours of author effort and two hours of senior review. An AI-assisted version might consume three hours of author effort, four hours of senior review and three hours of rework. Total effort falls from 18 to 10 hours, but senior review workload doubles. With stronger author verification, an illustrative alternative is five hours of author effort, two hours of review and one hour of rework. These figures illustrate workload distribution, not measured productivity.

At team level, weekly review demand can be approximated as the number of submitting developers multiplied by PRs per developer and average review time. Five developers submitting two PRs each at two hours per review require 20 review hours per week. If review capacity is already exhausted, increasing generation speed may increase the backlog rather than delivery throughput.

Useful measures include implementation time, review time, rework, lead time to merge, escaped defects, maintainability and developer understanding. Saved time can also be reinvested in reliability, recovery planning or learning rather than additional feature output.

### Evidence-driven verification

AI explanations and proposed fixes are hypotheses until supported by evidence. Passing tests are useful only insofar as they verify relevant expected behavior. Tests generated from the same mistaken assumptions as the implementation can reinforce an incorrect solution.

Define important invariants and acceptance criteria independently of implementation. Delegate test construction where appropriate, but review the expected outcomes, failure cases and assertions. A second AI review can provide another perspective without replacing independent evidence or human acceptance.

For intermittent defects, distinguish observation, hypothesis, prediction, controlled experiment, evidence, solution and regression verification. Logging improves visibility; deterministic tests reproduce known failures; stress tests explore additional interleavings; production monitoring detects unexpected behavior after release. These techniques complement rather than replace one another.

### Scalable technical leadership

The author of a pull request should be its first reviewer, regardless of whether AI wrote the code. Authors should understand significant behavior, architectural choices, failure modes and limitations, rather than merely report passing CI. Reviewers independently challenge those decisions and investigate overlooked risks.

Mentoring can be adapted to experience: junior developers may need guided walkthroughs, intermediate developers should independently validate established patterns and escalate unfamiliar decisions, and senior developers should define constraints and evaluate trade-offs. These are suggested expectations, not rigid job-level definitions.

Discuss unfamiliar or high-risk designs before generating large implementations. Capture recurring decisions in repository instructions such as `AGENTS.md`, architecture guidelines, reference implementations, tests and automated checks. This converts individual judgment into reusable constraints and reduces repetitive review. Distribute verification responsibilities instead of making a technical lead the sole quality gate.

## Decision criteria

### Choosing the initial mode

| Factor | Favors greater autonomy | Favors human involvement |
| --- | --- | --- |
| Requirements | Clear behavior and acceptance criteria | Ambiguous or conflicting requirements |
| Technical decisions | Established conventions and contracts | New architecture or unresolved trade-offs |
| Risk | Limited, reversible consequences | Data loss, difficult recovery or broad impact |
| Learning | Familiar, repetitive implementation | Unfamiliar technology or high learning value |
| Verifiability | Independent, inexpensive checks | Difficult reproduction or expensive review |
| Cost | Net savings after review and rework | Supervision costs exceed execution savings |

Prefer human-driven learning when independent competence is a primary objective. Prefer collaboration when uncertainty or risk requires active judgment. Prefer delegation when the task is bounded, decisions are established and results can be verified economically. High risk does not prohibit delegated implementation, but demands stronger controls and acceptance evidence.

### A practical decision workflow

1. **Understand:** establish the problem, expected behavior, constraints and missing information.
2. **Decide:** identify product and architectural decisions that require human ownership. Define verification criteria before high-risk implementation.
3. **Delegate:** assign bounded execution tasks with reference patterns, scope and escalation rules. Calibrate on a representative task before scaling repetitive work.
4. **Verify:** inspect critical behavior, run relevant checks and assess residual risks against the agreed criteria.
5. **Learn:** capture reusable conventions, improve tests and adjust future autonomy based on observed review and rework costs.

Reassess the mode as work progresses. Collaboration can become delegation once uncertainty is resolved; delegated work can return to collaboration when unexpected decisions arise.

### Delegation boundaries

An agent should know both what it may change and when to stop. A representative instruction is:

```text
Follow existing architectural and testing conventions.
Implement DTOs, mappers, repository implementations, dependency
registration and routine tests within the assigned scope.

Stop and request clarification if:
- The API contract is ambiguous or no established pattern applies.
- A public domain contract must change.
- A new dependency or out-of-scope change is necessary.
- Existing tests must be weakened or removed.

Do not silently introduce architectural conventions.
Report unresolved decisions and verification results.
```

Instructions reduce ambiguity but do not guarantee compliance. Permissions, automated checks and review remain necessary.

### Review readiness

Before requesting peer review, an author should be able to confirm that:

- The complete diff has been self-reviewed, including generated code.
- Important behavior, decisions and trade-offs can be explained.
- Existing conventions are followed or deviations justified.
- Expected behavior and relevant failure cases have been verified.
- Unrelated changes and unnecessary abstractions have been removed.
- Known assumptions, limitations and risks are documented.
- The change is organized for efficient independent review.

Use risk-based review to concentrate attention on critical logic, persistence, synchronization and new architecture. Split large changes into coherent, independently safe increments with relevant tests; retain an overall design and integration checks. Smaller PRs are not automatically cheaper if fragmentation obscures interactions.

### Delivery commitments under uncertainty

Separate implementation effort from requirement clarification, architecture, verification and coordination. When critical product behavior is undefined, clarify it before committing to full scope. If uncertainty cannot be resolved within the deadline, negotiate a safe minimum scope rather than silently selecting behavior or weakening essential checks.

Estimate net savings rather than raw generation speed. For example, an illustrative eight-day workload consisting of 3.5 days of delegable tasks and 4.5 days of collaborative tasks becomes five days with respective net savings of 60% and 20%. Adding half a day of coordination yields 5.5 days; existing leadership duties further reduce available capacity. This sequential model excludes parallel work and assistance and is not a forecast.

Communicate options, consequences and conditions for delivery to stakeholders. Document accepted limitations and follow-up work; serious data-loss risks should be treated as release blockers rather than routine technical debt.

## Technical examples

### Incremental refactoring of a legacy ViewModel

A large Android ViewModel may combine UI state, filtering, sorting, repository calls, coroutine jobs, navigation and business rules. Start with AI-assisted mapping of responsibilities and observable behavior, then select architectural boundaries and split the refactoring into bounded tasks.

Use targeted characterization tests to protect existing observable behavior before extraction, rather than attempting exhaustive coverage of the old internal structure. For example, a ViewModel test can verify that selecting a rarity filter updates the visible cards. After extracting a `CardFilter`, add focused tests for its rules while retaining the ViewModel test for orchestration. This avoids tying all regression protection to implementation details that will change.

Delegate individual extractions, verify each increment and reuse the responsibility map as context. The cost of initial tests should be weighed against regression risk and rework, not just token consumption.

### Learning a Compose API

When adopting an unfamiliar Compose styling API, use AI to explain its concepts and compare it with familiar modifiers. Implement representative screens manually, consult documentation and experiment with variations. Increase delegation when able to explain the API, implement it, adapt it, debug problems and evaluate generated changes. For learning tasks, ask AI for hints or explanations before complete solutions. The exact API and its behavior should be checked against the project version.

### Repetitive Kotlin Multiplatform endpoints

A layered KMP project may use Ktor and Kotlinx Serialization in the API layer, DTO-to-domain mappers and repository implementations in the data layer, domain contracts and Koin registration. Established read-only endpoint patterns are good candidates for delegation, including routine tests.

Pagination and nullable nested fields need not require active supervision if existing conventions resolve their behavior. Unfamiliar polymorphic JSON or non-standard error responses may require collaborative decisions first. For polymorphism, possible conventions include sealed serialization types, explicit handling of unknown discriminators, API-layer DTOs and tests for known, unknown and malformed responses. These are design choices, not mandatory patterns.

Validate one representative endpoint before scaling the work. Correct misunderstandings in the instructions once, then delegate remaining endpoints in manageable batches and run integration checks across modules.

### Room migration and recovery

Splitting a card table into metadata and collection tables requires preserving card identifiers, normal and foil quantities, favorites and relationships. Schema validation alone cannot establish data preservation. For example, copying only rows matching `WHERE quantity > 0` may discard foil-only or favorites-only records.

Define per-card preservation invariants, uniqueness and referential integrity checks, migration paths and failure behavior. Test representative old databases and independently verify migrated values. Consider prevention, detection and recovery: transactions, consistent backups (including SQLite WAL considerations), storage and privacy constraints, and a remediation plan. Avoid destructive fallback when data must be preserved. Rolling back an application version does not necessarily roll back its database schema.

AI can assist with SQL, test fixtures and migration implementation, but humans should own preservation requirements, recovery strategy and release approval.

### Concurrent StateFlow updates and persistence

A read-modify-write operation spanning a suspension point can lose updates:

```kotlin
fun addCard(cardId: String) {
    viewModelScope.launch {
        val currentState = _uiState.value
        val quantities = currentState.quantities.toMutableMap()
        quantities[cardId] = (quantities[cardId] ?: 0) + 1
        repository.saveQuantities(quantities)
        _uiState.value = currentState.copy(quantities = quantities)
    }
}
```

Two coroutines can both read quantity 5, calculate 6 and persist 6 instead of the expected 7. Replacing the assignment with an atomic `MutableStateFlow.update` can protect the in-memory read-modify-write, but does not automatically protect repository writes, their ordering or consistency after cancellation or persistence failure. Updating UI before persistence also changes behavior.

Investigate the complete path from UI event to database, including shared state, suspension points, concurrent writers and source-of-truth assumptions. Use `runTest`, controlled fake repositories and synchronization primitives such as `CompletableDeferred` to force the suspected interleaving. Simply launching concurrent coroutines repeatedly is less reliable as a regression test.

| Possible solution | Benefit | Limitation |
| --- | --- | --- |
| `Mutex.withLock` around the operation | Small, potentially useful remediation | Only protects writers sharing that mutex |
| Atomic database increment | Avoids application-level read-modify-write | Must handle missing records, decrements and related constraints |
| Database as single source of truth, observed via Flow | Reduces competing sources of truth | Larger refactor and error-handling considerations |

An atomic database operation might resemble:

```sql
UPDATE CollectionEntity
SET quantity = quantity + 1
WHERE cardId = :cardId;
```

The appropriate solution depends on the confirmed failure and full architecture. If a temporary fix is necessary, document its limitations, add regression protection, define monitoring and track replacement work. Diagnostic logs should support investigation rather than substitute for verification.

### Offline synchronization and product decisions

Two devices can independently modify the same record while offline. Last-write-wins, server-wins and client-wins policies can discard changes; manual resolution adds UX complexity; preserving both versions requires reconciliation; field-level merging requires explicit rules. None is universally correct.

Agree on conflict behavior with Product before implementing the synchronization engine. Establish domain contracts, migration invariants and acceptance cases; delegate routine API integration, mappers and defined Compose UI behavior. Collaborate on conflict policy, migration and synchronization design, then delegate bounded components as decisions stabilize. Integration and regression test implementation can be delegated, but expected outcomes must be independently defined and reviewed.

If a deadline cannot accommodate a safe full implementation, agree on a smaller deliverable with explicit limitations rather than allowing an agent to invent conflict semantics.

## Limitations

- The decision workflow is a practical heuristic, not a standardized methodology or objective risk score. No fixed allocation of manual, collaborative and delegated work is universally appropriate.
- Productivity estimates are illustrative; actual savings depend on repository quality, agent capability, task dependencies, test infrastructure, developer expertise and review capacity.
- Agent instructions and passing CI cannot guarantee correct behavior. Generated implementations and tests can share the same mistaken assumptions.
- Familiarity with a technology improves review efficiency but does not remove the need for evidence. High-risk changes may require independent expertise, recovery planning or delayed release.
- Incremental delegation and smaller PRs introduce coordination costs; excessive decomposition can obscure system-level behavior.
- Technical examples are simplified illustrations, not verified implementations or diagnoses of a real application. API availability and platform-specific behavior require verification in the actual project.
- Human judgment remains necessary for product semantics, acceptable risk, architectural trade-offs and release decisions. AI assistance does not transfer responsibility for those outcomes.
