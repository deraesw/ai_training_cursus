---
title: "Critical Thinking and AI Bias"
order: 4
topics:
  - "Critical Thinking"
  - "AI Bias"
  - "AI-Assisted Development"
  - "Software Architecture"
  - "Technical Leadership"
date: "2026-12-29"
---

## Key takeaway

AI can expand an engineer's reasoning, but it cannot replace engineering judgment. Treat recommendations as hypotheses, challenge their assumptions, compare credible alternatives and verify consequential claims against independent evidence. Delegate execution without delegating accountability, and select solutions according to their suitability for the actual requirements rather than their popularity, apparent sophistication or AI endorsement.

## Concepts and theory

### Critical thinking and calibrated trust

Critical thinking is the disciplined evaluation of claims, evidence, assumptions and alternatives before accepting a conclusion. In AI-assisted development, it means moving beyond passive acceptance of generated explanations toward active investigation of their validity and applicability.

Calibrated trust means adjusting confidence and verification effort to the available evidence, uncertainty and consequences of being wrong. Neither unconditional trust nor automatic distrust is productive. AI can generate useful hypotheses, explain unfamiliar code, identify alternatives and assist with verification, while the engineer remains responsible for the decision.

Technical correctness is distinct from engineering suitability. A solution can be valid in isolation but inappropriate given team expertise, existing architecture, delivery constraints, maintenance costs or business requirements.

### Common biases in AI-assisted engineering

| Bias or failure mode | Mechanism | Engineering response |
| --- | --- | --- |
| Confirmation bias | Favoring information that supports an existing preference. AI may reinforce the preference expressed in a prompt. | Compare alternatives using criteria established before evaluation. |
| AI sycophancy | A model agrees with the user's position instead of adequately challenging it. | Ask for counterarguments, failure conditions and evidence that would change the recommendation. |
| Anchoring | An initial explanation continues to dominate an investigation despite new evidence. | Maintain competing hypotheses and reprioritize them as observations change. |
| Automation bias | Automated recommendations or verification results receive more trust than their evidence warrants. | Require independently inspectable evidence for consequential claims. |
| Fluency bias | A polished, confident explanation is mistaken for a correct one. | Evaluate the substance and evidence rather than presentation. |
| Training-data or popularity bias | Familiar or widely represented approaches may be favored over project-specific alternatives. | Evaluate suitability against actual constraints, not convention alone. |
| Context bias | Recommendations reflect incomplete or selectively supplied information. | Investigate missing requirements, historical decisions and environmental constraints. |
| Artificial consensus | Multiple AI outputs agree, creating an impression of independent validation. | Examine shared assumptions and seek independent evidence. |
| Personal architectural bias | Previous engineering experiences predispose a developer toward familiar patterns or defensive designs. | Establish whether the conditions that justified those patterns still apply. |

These mechanisms can reinforce one another. A developer may express a preferred architecture, receive a confident AI endorsement and then use that endorsement as justification without independently evaluating alternatives.

### Consensus versus independent evidence

Separate conversations and different models can provide useful diversity of analysis, but agreement does not establish correctness. Models may share training-data patterns, common assumptions or the same incomplete specification. Even when their reasoning differs, their conclusions can depend on unverified premises.

Inspect the criteria behind each recommendation. One model may prioritize implementation cost while another assumes requirements are satisfied. Neither establishes that a business trade-off is acceptable.

Independent verification may include authoritative technical documentation, repository inspection, targeted experiments, behavioral tests, production observations, human review and stakeholder clarification. The appropriate source depends on the claim: a test can demonstrate behavior under tested conditions, while Product must clarify acceptable user-visible outcomes.

### Evidence-driven debugging

An AI diagnosis is a hypothesis, not an established root cause. Distinguish the claim that a particular defect causes the symptoms from the separate claim that a proposed fix resolves it.

Maintain competing explanations, identify supporting and contradictory observations, and design experiments that discriminate between them. New evidence should change investigation priorities. Avoid overcorrecting by rejecting an original hypothesis solely because it came from AI.

### Engineering ownership and automated verification

The author of an AI-assisted change must understand consequential behavior, validate assumptions and provide evidence supporting the implementation. Reviewers evaluate that evidence, challenge overlooked assumptions and assess merge risk. AI-generated reviews and passing tests are useful signals, but they do not establish properties that were never adequately examined or tested.

Accountability does not mean individual blame for every defect. Reviewers, management and organizational processes also influence outcomes. The expectation is reasonable engineering judgment, not a guarantee of defect-free software.

### Invariants and defensive design

An invariant is a condition that must remain true for an implementation to behave correctly. For example, a mutable cache may require serialized access. An implicit invariant relies on callers continuing to behave in a particular way; an explicit, enforced invariant makes the constraint part of the architecture.

Documentation communicates assumptions, tickets track unresolved risks, tests detect selected violations, and architectural safeguards can prevent violations when correctly implemented. These mechanisms complement one another. A comment or follow-up ticket does not itself make an unsafe implementation safe.

Distinguish established current correctness from plausible future fragility. A verified current guarantee may justify accepting a change with a documented follow-up; an unverified current risk requires further investigation or remediation proportional to its consequences.

### Context-aware legacy refactoring

Understanding what code does is not equivalent to understanding why it exists. Apparently redundant branches, retries or delays may encode historical production constraints or undocumented customer requirements.

Software archaeology investigates the evolution of a system through Git history, commits, historical pull requests, issue trackers, regression tests, backend documentation and available production evidence. Separate discovered facts from inferred explanations and unverified conclusions.

Characterization tests capture existing observable behavior before refactoring. They may be unit or integration tests; their defining purpose is behavioral preservation rather than proving that the existing behavior is desirable.

Separate structural refactoring from behavioral changes. Extracting a retry policy is different from changing its retry conditions. Smaller, cohesive pull requests provide clearer verification boundaries and make regressions easier to isolate or revert.

### Evolutionary architecture and personal bias

Architectural patterns are tools, not goals. A simple implementation may satisfy current requirements while remaining capable of evolving. Introduce additional layers and abstractions when evidence establishes their value.

Future readiness means clear responsibilities, encapsulated state, meaningful behavioral tests, limited coupling and explicit contracts. It does not require implementing speculative abstractions or hypothetical requirements.

Experience helps identify risks but can also create a preference for solutions that addressed past problems. Evolution criteria should trigger reassessment rather than automatically introduce a previously favored architecture.

### Collective bias and technical leadership

Team-wide automation bias can appear when developers justify decisions by citing AI, implement fixes without establishing causes, or submit code they cannot adequately explain. Faster implementation may coexist with increased review, rework and maintenance costs.

The technical lead's objective is to develop a team capable of responsibly verifying its own work rather than becoming the sole verifier of generated code. Teach reasoning, alternative evaluation and risk-based verification while preserving developer autonomy.

Evaluate AI adoption across the software lifecycle. Delivery speed is valuable, but it is insufficient in isolation. Early warning signs such as rising review effort or weak implementation understanding warrant investigation; they do not prove that production quality will deteriorate.

## Decision criteria

### Critical thinking framework

| Step | Action |
| --- | --- |
| Frame | Define the problem, requirements, constraints and unknowns. |
| Explore | Identify credible alternatives before selecting a solution. |
| Challenge | Examine assumptions, contradictory evidence, failure conditions and personal preferences. |
| Verify | Establish independent evidence through tests, documentation, experiments or stakeholder clarification. |
| Decide | Balance business value, engineering suitability, risk and cost. |
| Reassess | Define observable conditions that justify revisiting the decision. |

Apply the framework proportionally. Routine, reversible changes need less formal investigation than production migrations, concurrency mechanisms or synchronization semantics.

### Risk and verification priorities

| Factor | Decision implication |
| --- | --- |
| Severity | Permanent data loss warrants more scrutiny than a recoverable display inconsistency. |
| Frequency and exposure | Consider both observed reproduction and the number of affected operations or users. |
| Recoverability | Determine whether failures can be corrected without intervention. |
| Detectability | Assess whether monitoring, tests or users can identify the failure. |
| Regression | Distinguish an existing defect from a newly introduced risk. |
| Reversibility | Difficult-to-reverse changes justify deeper upfront analysis. |
| Context uncertainty | Missing requirements or historical constraints increase investigation needs. |
| Verification cost | Prefer targeted experiments that reduce consequential uncertainty efficiently. |

A deadline should influence investigation scope and delivery negotiation, not convert an unverified assumption into a fact. Consider reduced scope, documented limitations or delayed delivery when appropriate.

### Architecture and evolution criteria

| Component | Potential reason to introduce it |
| --- | --- |
| Use cases | Business operations become complex or reused. |
| Domain models | API or persistence models diverge from business concepts. |
| Repository interfaces | A meaningful dependency boundary or implementation substitution is needed. |
| Reducer | State transitions become difficult to reason about or test. |
| State machine | Complex workflows require explicit transitions and invariants. |
| Gradle module | Dependency isolation, reuse or ownership justifies a physical boundary. |
| Cache abstraction | Cache policies become complex or shared across repositories. |

These are reassessment criteria, not mandatory thresholds. Compare the cost of adding complexity now with the cost and risk of introducing it later. Prefer simple, reversible decisions when requirements are understood and future changes remain feasible.

### Review and delegation boundaries

| Available evidence | Appropriate response |
| --- | --- |
| AI endorses implementation; sequential tests pass | Request evidence for any consequential untested assumption. |
| Current callers appear to follow an execution constraint | Determine whether the constraint is reliably enforced. |
| Current safety is demonstrably established | Consider approval, subject to remaining review findings. |
| Current unsafe access is possible | Require remediation before merging when the risk is material. |
| Current safety is established but future evolution creates a plausible risk | Consider documentation, targeted safeguards or a tracked follow-up. |

Delegate test implementation, historical investigation and bounded structural changes when appropriate. Retain responsibility for selecting verification criteria, assessing evidence and accepting results.

### Product and engineering alignment

Product defines acceptable user behavior, business acceptance criteria and delivery priorities. Engineering identifies technically viable options, estimates effort, explains failure modes and owns implementation decisions. Present user-visible consequences rather than asking nontechnical stakeholders to select an architectural pattern in isolation.

AI can decompose alternatives into tasks, dependencies, backend changes, testing needs and unknowns. Validate delivery estimates against repository conditions and actual team capacity before using them in commitments.

### Team adoption and sustainability

Introduce ownership expectations, demonstrate critical AI workflows, adapt code review practices, and add risk-based guidance where necessary. Observe outcomes before expanding mandatory processes.

| Dimension | Example indicators |
| --- | --- |
| Delivery | Lead time and cycle time. |
| Reliability | Production regressions and change failure rate. |
| Maintainability | Effort required to modify existing features. |
| Review efficiency | Review time and repeated review cycles. |
| Rework | Corrective pull requests and reopened tickets. |
| Customer experience | Defect reports and recurring incidents. |
| Technical expertise | Ability to explain, debug and maintain implementations. |
| Sustainability | Workload, cognitive load and developer satisfaction. |

Use these indicators to investigate team practices, not as simplistic individual performance targets. Consider alternative explanations such as increased feature complexity. A time-bounded trial of revised review practices can help assess whether the changes improve outcomes.

### Engineering decision checklist

- [ ] Define the actual problem and constraints.
- [ ] Separate verified facts from assumptions.
- [ ] Consider credible alternatives and challenge personal preferences.
- [ ] Investigate contradictory evidence and failure conditions.
- [ ] Verify consequential claims independently of AI.
- [ ] Understand business and technical trade-offs.
- [ ] Justify complexity against current requirements.
- [ ] Understand the consequences of being wrong.
- [ ] Establish conditions for reassessment.
- [ ] Explain and defend the decision without relying on AI authority.

## Technical examples

### Evaluating reducer-based state management

A reducer may provide predictable state transitions and focused tests for a complex deck editor, while adding unnecessary ceremony to a simple settings screen. Compare existing MVVM, targeted refactoring and reducer-based approaches using state predictability, testability, comprehension, migration effort and maintainability.

A limited reference implementation can support team learning, but avoid selecting only examples that favor the preferred pattern. Define evaluation criteria beforehand and include cases where the pattern may provide little benefit.

### Investigating stale state in a KMP application

When a Room database contains the expected value but Compose displays stale information, trace the value through the DAO Flow, repository mapping or cache, ViewModel `StateFlow`, and UI collection lifecycle. Identify the first boundary where observed behavior diverges from expected behavior.

| Hypothesis | Targeted investigation |
| --- | --- |
| Stale ViewModel state | Compare repository emissions with state updates. |
| Navigation lifecycle | Observe collection and subscription behavior during navigation. |
| Flow replay or subscription issue | Inspect emissions and state when collectors reconnect. |
| Repository race | Trace concurrent access and operation ordering. |
| Remote synchronization conflict | Compare online and offline behavior. |

These hypotheses are not diagnoses. An offline reproduction weakens some remote explanations but does not eliminate all synchronization-related causes. A reproduction rate of one in twenty attempts is an observed 5% under tested conditions, not an established production failure rate.

```text
Reevaluate the issue using all available observations without assuming the
previously identified race condition is the root cause.
For each plausible hypothesis, identify supporting and contradictory evidence,
missing information, a targeted experiment, and results that would support or
invalidate the hypothesis. Prioritize experiments by diagnostic value, cost
and risk. Do not implement a fix before sufficient evidence is established.
```

### Verifying a mutable repository cache

```kotlin
private val cache = mutableMapOf<String, Card>()

suspend fun getCard(id: String): Card {
    cache[id]?.let { return it }
    val card = api.getCard(id)
    cache[id] = card
    return card
}
```

The implementation does not itself enforce serialized access. Concurrent callers may access shared mutable state unsafely, and suspension during the network request can allow duplicate fetches even on a single thread. Sequential tests and AI review cannot establish the missing guarantee.

One possible safeguard is:

```kotlin
private val cache = mutableMapOf<String, Card>()
private val mutex = Mutex()

suspend fun getCard(id: String): Card =
    mutex.withLock {
        cache[id] ?: api.getCard(id).also { cache[id] = it }
    }
```

This serializes calls to `getCard` provided every other cache access uses the same protection. However, holding a global lock during network requests can delay unrelated requests. Alternatives include relying on demonstrably enforced external serialization or introducing a dedicated cache abstraction with appropriate synchronization and per-key request deduplication. Select protection according to actual concurrency requirements and cost.

### Comparing offline synchronization strategies

| Criterion | Last Write Wins | Operation-based | Version-based |
| --- | --- | --- | --- |
| Typical implementation effort | Lower | Higher | Moderate to higher |
| Conflict detection | Limited | Design-dependent | Explicit |
| Preservation of concurrent changes | Limited | Potentially high | Resolution-dependent |
| Clock dependency | Implementation-dependent | Not necessarily required | Not necessarily required |
| Testing and maintenance | Often simpler | Often more complex | Moderate to complex |

These are illustrative comparisons, not validated project estimates. Strategies can be combined; version-based conflict detection may use Last Write Wins as a resolution policy.

If two offline devices independently add two and three cards to an initial collection of ten, object-level Last Write Wins may produce thirteen when the second device wins. An operation-based design may produce fifteen if both additions are applied exactly once. The business question is whether losing one modification is acceptable. Verify the behavior with representative conflict experiments and clarify the requirement with Product.

```text
Compare the viable synchronization strategies without selecting a preferred
solution prematurely. For each, identify business assumptions, advantages,
disadvantages, user-visible failure conditions, implementation tasks,
backend dependencies, testing needs and maintenance costs.
Separate facts from assumptions, identify decisions requiring Product input,
and explain what evidence would change the assessment.
```

### Refactoring undocumented legacy behavior

A repository containing historical retry logic, backend delays and customer-specific branches should not be simplified solely because the current code appears redundant. Establish characterization tests around high-risk behavior, identify cohesive responsibilities, and extract components without changing their contracts. Investigate uncertain workarounds separately.

A useful incremental workflow is: characterization tests; mapping extraction; retry-policy extraction; compatibility-logic extraction; independently justified behavioral changes. Each change should have a defined purpose and verification boundary. Prefer cohesive classes within the existing module unless physical modularization has a demonstrated benefit.

```text
Investigate unusual legacy behavior without modifying code. Examine Git
history, commit messages, available issues, documentation and tests.
For each workaround, describe current behavior, historical evidence,
original failure conditions, remaining uncertainty and experiments that
could establish whether the workaround is still necessary.
Do not recommend removal solely because its purpose cannot be established.
```

### Keeping simple Compose architecture evolvable

```kotlin
class DeckViewModel(
    private val repository: DeckRepository
) : ViewModel() {
    private val _state = MutableStateFlow(DeckUiState())
    val state = _state.asStateFlow()

    fun onAction(action: DeckAction) {
        when (action) {
            DeckAction.Refresh -> refresh()
            DeckAction.ClearError -> clearError()
        }
    }
}
```

This illustrative excerpt omits the action implementations. Encapsulated state and an explicit action entry point can support future evolution without introducing a reducer immediately. If state transitions become complex, reassess whether a reducer or another design would provide meaningful value. The original preferred architecture is not an inevitable destination.

## Limitations

- AI agreement, confidence and polished explanations are not independent proof. Different models may still share assumptions; adversarial prompting can also generate speculative objections.
- Characterization tests can preserve existing defects. AI-generated tests and AI-generated refactoring may share the same misunderstanding, allowing all tests to pass despite a regression. Review the selected behaviors independently.
- Historical records may be missing, outdated or inconclusive. Absence of evidence that a workaround is necessary does not establish that it is unnecessary.
- Structural extraction is not automatically safe: moving mutable state, coroutine scopes, exception handling or synchronization boundaries can alter behavior.
- Architectural safeguards have costs. Unnecessary abstractions, synchronization and fragmented responsibilities can reduce maintainability rather than improve it.
- Reversibility, implementation effort and risk depend on actual coupling, consumers, deployment constraints and team capabilities. Illustrative comparisons are not project estimates.
- Team observations and metrics require interpretation. Faster delivery does not prove sustainable productivity, but increased review effort does not by itself prove AI-related deterioration either.
- No checklist, test suite or review process eliminates all uncertainty. Verification should be proportional to risk, and consequential business and engineering decisions require accountable human judgment.
