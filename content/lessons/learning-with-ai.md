---
title: "Learning with AI"
order: 5
topics:
  - "AI-Assisted Development"
  - "Technical Learning"
  - "Decision-Making"
  - "Agent Delegation"
  - "Verification"
  - "Technical Leadership"
date: "2026-12-19"
---

## Key takeaway

AI can accelerate software delivery without necessarily improving the developer's technical expertise. Use it to remove mechanical effort, explore unfamiliar ideas and accelerate feedback, while deliberately preserving the reasoning, debugging and technical judgment required to understand and maintain software. Delegate implementation without delegating accountability, and choose the depth of learning according to risk, career objectives and available energy.

## Concepts and theory

### Productivity, expertise and professional satisfaction

Productivity, technical competence and professional satisfaction are distinct outcomes. A developer may deliver more features while losing confidence in independent implementation, or become better at architectural decisions while remembering fewer API details. Neither change alone establishes whether the developer is becoming more or less capable.

- **Skill deterioration:** losing a capability that remains valuable, such as diagnosing a race condition.
- **Skill evolution:** exchanging a less valuable capability, such as memorizing API syntax, for more valuable judgment or orchestration skills.
- **Professional dissatisfaction:** becoming more productive while spending less time on enjoyable activities, such as coding, debugging and refactoring.

A transition toward AI-assisted engineering can resemble a transition from senior developer to technical lead: implementation occupies less time, while planning, review and decision-making occupy more. Increased responsibility does not automatically produce increased satisfaction.

The future balance between autonomous agents and human engineering is uncertain. Maintaining transferable technical skills while developing AI proficiency preserves strategic optionality across different tools, employers and development workflows.

### Levels of technical understanding

A clear explanation or a successful implementation does not establish mastery. Technical understanding develops through progressively more demanding capabilities.

| Level | Capability | Kotlin Flow example |
| --- | --- | --- |
| Recognition | Identify an API or concept | Recognize `SharedFlow` in code. |
| Comprehension | Explain its purpose and behavior | Explain how `SharedFlow` differs from `StateFlow`. |
| Application | Use it appropriately | Select and configure a flow for a specific requirement. |
| Analysis | Predict and diagnose behavior | Evaluate replay, buffering, collector cancellation and event delivery. |
| Mastery | Evaluate trade-offs and transfer knowledge | Compare flow-based designs, anticipate failures and explain the guarantees to others. |

AI makes recognition and comprehension accessible and can produce working implementations before a developer reaches the corresponding level of application. Expertise is demonstrated more convincingly by predicting unfamiliar behavior, adapting a solution, diagnosing failures and explaining why an approach is appropriate.

### Cognitive risks of AI-assisted learning

| Risk | Mechanism | Mitigation |
| --- | --- | --- |
| Cognitive offloading | Externalizing reasoning as well as mechanical work reduces opportunities to practise that reasoning. | Delegate repetitive implementation; retain meaningful problem analysis and verification. |
| Illusion of competence | Following a fluent explanation feels like being able to reconstruct or apply it independently. | Use active recall, prediction and explanation without assistance. |
| Loss of productive struggle | Immediate solutions remove opportunities to formulate hypotheses and investigate failures. | Spend a bounded amount of time exploring important problems before receiving a solution. |
| Knowledge fragmentation | Isolated answers do not necessarily form a coherent mental model. | Connect concepts and study how they interact across system boundaries. |
| Automation bias | Confident recommendations may receive more trust than the evidence warrants. | Ask for assumptions, failure modes and competing hypotheses; verify behavior. |
| Confirmation bias and anchoring | A conversation can become organized around the developer's original proposal instead of exploring the problem independently. | Separate exploration, critical review and validation; involve relevant colleagues. |
| Loss of independent problem-solving | Repeated delegation can reduce practice in approaching unfamiliar problems without assistance. | Retain periodic hands-on work and evaluate actual capabilities rather than AI usage frequency. |

Cognitive offloading is not inherently harmful: documentation, IDEs and automation have long removed unnecessary effort. The important distinction is between offloading work that provides little learning value and repeatedly offloading the reasoning that develops expertise.

### AI interaction modes

| Mode | AI contribution | Human responsibility |
| --- | --- | --- |
| Executor | Implement well-defined, repetitive work. | Define behavior, constraints and acceptance criteria. |
| Tutor | Explain concepts, relationships and misconceptions. | Construct a mental model and verify understanding. |
| Collaborator | Explore hypotheses, alternatives and designs. | Reason about trade-offs and select a solution. |
| Challenger | Critique assumptions, complexity and weaknesses. | Defend or revise decisions based on evidence. |
| Examiner | Provide unfamiliar cases and delayed feedback. | Retrieve knowledge, predict outcomes and demonstrate understanding. |

These modes complement human-first development, AI collaboration and agent delegation, described in [Human vs. AI Decision-Making](human-vs-ai-decision-making.md). A developer can switch modes within the same task: investigate a problem manually, collaborate on its design, delegate implementation and then use AI to challenge the resulting solution.

### Techniques for transferable learning

| Technique | Mechanism | AI-assisted application |
| --- | --- | --- |
| Active recall | Retrieve knowledge rather than reread it. | Explain an API's behavior before receiving feedback. |
| Spaced repetition | Revisit a concept after an interval. | Return to difficult concepts after approximately one day, one week and one month, adjusting the intervals as needed. |
| Self-explanation and the Feynman technique | Reconstruct an explanation in clear language. | Explain the concept to AI or a colleague and receive corrections. |
| Deliberate practice | Target a weakness with focused feedback. | Practise diagnosing the specific class of problem previously missed. |
| Socratic questioning | Develop reasoning through guided questions. | Request hints rather than immediate answers. |
| Prediction | Commit to an expected outcome before observing it. | Predict coroutine cancellation or state emissions before running a test. |
| Transfer through variation | Apply a mental model to different situations. | Explore related bugs with different causes and constraints rather than memorizing one solution. |

The learning objective is not necessarily to reproduce every implementation from memory. It is to develop reliable mental models that can be applied to unfamiliar problems.

### Metacognition and debugging

Metacognition is the examination and improvement of one's own thinking processes. In debugging, it extends learning beyond fixing a problem or understanding its cause to understanding why the original investigation failed to identify it.

| Gap | Description |
| --- | --- |
| Knowledge | A necessary concept is unfamiliar. |
| Reasoning | Relevant concepts are known but not connected to the problem. |
| Mental model | The system's ownership, lifecycle or execution behavior is misunderstood. |
| Investigation | Insufficient evidence is collected or plausible hypotheses are overlooked. |
| Tooling | Logs, traces, debuggers or tests are not used effectively. |
| Assumptions | An incorrect expectation constrains the investigation. |
| Experience | A relevant failure pattern has not been encountered before. |

Different gaps require different responses. Studying coroutine cancellation again may help a knowledge gap, but it does not necessarily improve instrumentation or hypothesis elimination.

A debugging retrospective examines the evidence, signals that were missed, alternative hypotheses, reproduction conditions and available diagnostic tools. It identifies the transferable lesson from the investigation, such as checking completion order rather than invocation order in asynchronous systems.

AI can provide a useful diagnostic explanation, but that explanation does not necessarily reveal how the model internally arrived at its answer. The relevant engineering evidence is the observable behavior and the tests or observations that support the diagnosis.

### Goal-oriented learning and minimum viable expertise

Learning an entire technology and learning enough to integrate with that technology are different objectives.

- **Just-in-case learning:** build broad foundations before a concrete need arises. This helps establish a coherent mental model and identify risks that may otherwise be missed.
- **Just-in-time learning:** acquire knowledge when a technical requirement arises. This enables faster initial progress but can lead to fragmented understanding and overlooked platform assumptions.

AI makes targeted learning practical, especially when entering an adjacent domain. However, successful integration does not establish readiness to maintain or release the resulting software.

**Minimum viable expertise (MVE)** is a proposed working framework, not an established industry standard. It describes the level of understanding needed to take responsibility for an implementation. The developer should be able to explain its purpose, understand its boundaries, recognize major failure modes, verify expected behavior, diagnose problems with reasonable assistance, and modify or replace it when requirements change.

The required expertise depends on complexity, criticality, unfamiliarity, frequency of change, verifiability and platform-specific guarantees rather than the number of generated lines of code.

### Independent exploration and intellectual challenge

Long AI conversations can help refine a solution while anchoring the discussion around an initial assumption. A developer's familiarity with particular patterns may also exclude alternatives from the conversation.

| Review approach | Context | Purpose |
| --- | --- | --- |
| Blind exploration | Original problem and constraints, without the proposed solution. | Discover independently framed alternatives and unfamiliar concepts. |
| Independent review | Original problem, constraints and proposed design. | Identify weaknesses, missing considerations and simpler options. |
| Adversarial review | Design and its strongest justifications. | Challenge assumptions and test the robustness of arguments. |
| Human review | Problem and relevant organizational context. | Discover ownership constraints, historical decisions, migration risks and cross-team impacts. |
| Empirical validation | Competing implementations and measurable criteria. | Resolve disagreements through observable behavior rather than persuasive explanations. |

Asking for alternatives has learning value even when none is adopted. It can expose unknown unknowns: patterns or constraints that the developer did not know to consider.

Independent conversations are not equivalent to independent expert opinions. The same model, project instructions or persistent context may produce correlated recommendations. Human reviewers also exhibit confirmation bias and conformity; presenting the problem before the preferred solution can reduce anchoring in team discussions.

### Ownership and progressive delegation

Engineering ownership can be separated into four responsibilities.

| Ownership | Responsibility | Delegation boundary |
| --- | --- | --- |
| Problem | Understand requirements and the actual problem. | AI assists with discovery; humans resolve ambiguity. |
| Decision | Select behavior, architecture and trade-offs. | AI proposes and challenges alternatives; accountable decisions remain human. |
| Implementation | Produce the code and supporting artifacts. | Can be delegated extensively when constraints are clear. |
| Verification | Establish that the solution satisfies requirements and is maintainable. | AI can execute checks and assist review; humans remain accountable for acceptance. |

AI proficiency is the ability to choose an appropriate degree of delegation, not the percentage of code generated by AI. A progression from explanation and collaboration to component-level delegation, agentic implementation and supervised multi-task autonomy allows developers to expand their capabilities without immediately surrendering technical ownership.

### Sustainable engineering and the verification bottleneck

Faster code generation does not automatically increase the capacity to understand, verify and maintain code. AI productivity gains may be consumed by increased delivery expectations, context switching and review workload rather than creating time for reflection or improvement.

This resembles a rebound effect: efficiency improvements can increase consumption of the underlying resource, in this case developer attention. When implementation outpaces review and verification, superficially successful delivery can conceal growing maintenance costs.

Possible effects include implementation fatigue, verification fatigue from reconstructing generated solutions, and decision fatigue from repeatedly evaluating alternatives. These are descriptive risks, not formal diagnoses. Repeated pressure can encourage rubber-stamping: approving changes without sufficient investigation.

The submitting developer should be the first meaningful reviewer of their changes, whether written manually or generated by AI. They should understand the code, verify acceptance criteria and tests, identify edge cases and explain important decisions. Peer review adds independent scrutiny; it should not substitute for the author's verification.

Professional development also has two dimensions: career development, directed by personal interests, and operational competence, required to maintain production systems responsibly. Employers and developers have a shared interest in maintaining the latter.

## Decision criteria

### Select the depth of learning

Slow down when one or more of the following conditions apply:

- An AI-generated implementation introduces a concept that cannot be explained.
- Incorrect behavior could damage data, reliability, security or other critical requirements.
- The same technical problem is repeatedly delegated without increased understanding.
- AI identifies a problem that the developer could not independently diagnose.
- The concept has high long-term relevance or is difficult to relearn.
- Curiosity or professional satisfaction makes hands-on exploration worthwhile.

Learning depth should reflect criticality, complexity, reversibility, maintenance responsibility and time constraints. During urgent production incidents, safe resolution can take precedence; deeper learning can follow afterwards. Critical verification should not be deferred merely to meet a learning or delivery schedule.

### Preserve capabilities selectively

Evaluate skills by acquisition cost, recovery cost, strategic relevance and transferability across systems.

| Capability | Suggested approach |
| --- | --- |
| Architecture, requirements analysis and technical judgment | Preserve human-led reasoning and decisions. |
| Debugging, root cause analysis, code comprehension and refactoring | Preserve through regular hands-on investigation and explanation. |
| Concurrency, data integrity, platform lifecycle, security and performance | Study guarantees and failure modes; collaborate and verify proportionally to risk. |
| Testing strategy | Retain ownership of expected behavior, coverage and failure conditions. |
| Kotlin, Compose and platform integrations | Alternate manual implementation and AI collaboration based on learning objectives. |
| Straightforward DTOs, mappers, scaffolding and boilerplate | Delegate when behavior is clear and verification is straightforward. |
| Test fixtures, routine test implementations and documentation drafts | Delegate execution; retain review and acceptance. |
| API syntax and routine configuration details | Use documentation and AI freely, provided underlying semantics remain understood. |

These are suggested priorities for an Android/KMP senior developer, not a universal ranking. A mapper implementing complex business rules or a build configuration affecting release security may require substantially greater scrutiny.

Measure capabilities rather than counting AI-free hours. Useful evidence includes the ability to explain behavior without assistance, predict an unfamiliar execution path, modify generated code, investigate failure, evaluate alternatives and communicate the underlying concept to another developer.

### Learning-first development workflow

1. Understand the problem and available evidence.
2. Form an initial hypothesis or design when doing so has meaningful learning value.
3. Explore alternatives with AI, including possibilities outside familiar patterns.
4. Examine trade-offs and select an approach.
5. Define expected behavior and verification requirements.
6. Implement manually, collaboratively or through delegation.
7. Verify behavior with tests, observations and review.
8. Consolidate new knowledge through explanation, prediction or a short investigation retrospective.

The complete workflow is most valuable for complex or unfamiliar work. Straightforward implementation may only need clear instructions and proportionate verification.

### Gradually release implementation ownership

| Delegation level | Appropriate context | Human retention |
| --- | --- | --- |
| Assistance | Unfamiliar concepts or independent investigation. | Problem-solving and implementation. |
| Collaboration | Complex design, debugging or evolving requirements. | Design decisions and critical implementation details. |
| Controlled delegation | Well-defined components with existing conventions. | Requirements, architecture and acceptance. |
| Agentic development | Bounded features with clear constraints and verification criteria. | Scope, risk boundaries and review of important decisions. |
| Supervised autonomy | Related tasks with established interfaces and reliable checks. | Objectives, escalation conditions and final acceptance. |

Start with low-risk, repetitive tasks and expand autonomy as the ability to specify and verify work improves. [Prompt Engineering](prompt-engineering.md) describes how to communicate intent, constraints and acceptance criteria for such delegation.

### Balance professional and personal development

| Consideration | Professional project | Personal project |
| --- | --- | --- |
| Primary objective | Sustainable delivery and maintainability. | Learning, enjoyment and useful software. |
| Experimentation | Focus on relevant engineering problems and organizational constraints. | Freely alternate agentic experiments with manual development. |
| Learning depth | Proportional to operational responsibility and delivery constraints. | Determined by personal objectives and curiosity. |
| Time and energy | Protect verification capacity and reasonable workload. | Remain flexible; avoid turning personal projects into mandatory compensatory work. |

A lightweight learning routine could incorporate a five-to-ten-minute retrospective after difficult bugs, an occasional 20-to-30-minute concept exploration, periodic agentic experiments and a quarterly capability check. These are adjustable suggestions, not minimum quotas.

### Allocate AI productivity gains sustainably

Evaluate savings after accounting for prompting, implementation, review, verification and rework. A proposed starting allocation is 70% of genuinely saved time for further product delivery and 30% for technical debt and engineering sustainability, including testing, tooling or knowledge sharing. This is a negotiation framework, not an optimal ratio established by evidence.

For example, if AI saves ten net hours in a week, seven could go to product work and three to engineering improvements. The actual allocation depends on business priorities, codebase health and review capacity. Reducing workload pressure may also be a valuable use of saved time.

Track feature throughput alongside PR size, review duration, rework, regression trends, debugging time, technical debt and developer engagement. These indicators can reveal bottlenecks and support discussions about sustainable delivery; none individually establishes burnout or loss of competence.

Before submitting a PR, the author should be able to explain the generated changes, important assumptions, validation performed and known limitations. The reviewer should independently assess correctness, testing, architectural consistency and remaining risks.

## Technical examples

### Kotlin coroutine synchronization: distinguish mechanism from requirement

A mutex can serialize synchronization requests:

```kotlin
suspend fun synchronize() {
    mutex.withLock {
        performSynchronization()
    }
}
```

Mutual exclusion prevents simultaneous execution of the protected block. It does not automatically eliminate redundant requests: a waiting caller can acquire the lock after the first operation completes and execute synchronization again.

| Desired behavior | Relevant design |
| --- | --- |
| All requests must execute without overlap. | Serialize with mutual exclusion. |
| Triggers during an active operation may be discarded. | Skip while running, subject to atomic coordination. |
| Concurrent callers need the same result. | Single-flight: share one in-progress operation. |
| Pending work must eventually be processed without unnecessary duplication. | Coalesce requests according to defined semantics. |
| Independent components trigger unnecessary synchronization. | Investigate ownership and centralize or correct triggering when appropriate. |

The developer must first establish the required behavior and investigate why multiple requests are triggered. Application startup, reconnect handling, a worker, screen initialization and manual refresh may all be legitimate sources, or indicate fragmented coordination.

Useful verification includes simultaneous requests, cancellation while waiting, exception handling while the lock is held, and the behavior of multiple queued requests. Under normal structured use, `withLock` releases the acquired lock when its action exits, including by exception; waiting acquisition is cancellable. Cancellation of the protected work remains cooperative.

An illustrative AI request:

```text
Explain why mutual exclusion is appropriate for this synchronization problem.
Distinguish preventing concurrent execution from preventing redundant
sequential execution. Identify the triggering sources and alternative
coordination strategies. State the expected cancellation and exception
behavior, then propose tests that could disprove the assumptions.
```

Defining the expected behavior and test conditions is valuable learning even if AI implements the tests.

### Compose state and StateFlow

A Compose screen may fail to update when a mutable collection is changed in place inside a `StateFlow`. Rather than requesting a fix immediately, investigate whether shared mutable references and equality-based conflation prevent a meaningful new state emission.

A common corrective pattern is to produce a new immutable state instead of mutating the existing collection:

```kotlin
data class UiState(val items: List<Item>)

private val _state = MutableStateFlow(UiState(emptyList()))
val state = _state.asStateFlow()

fun add(item: Item) {
    _state.update { previous ->
        previous.copy(items = previous.items + item)
    }
}
```

For Compose observing this flow, a new unequal state can be emitted and collected, whereas a previously published mutable value changed in place can undermine equality comparisons and observation. State immutability also makes the previous and next values easier to reason about.

The learning objective is to connect mutation, value equality, flow emissions and UI observation. Verification should reflect the actual state collection and lifecycle in the application.

### SharedFlow: API recognition versus behavioral understanding

```kotlin
private val _events = MutableSharedFlow<UiEvent>(
    replay = 0,
    extraBufferCapacity = 1
)

val events = _events.asSharedFlow()

fun onSave() {
    _events.tryEmit(UiEvent.SaveCompleted)
}
```

The implementation is syntactically straightforward, but it does not guarantee delivery of an event during a lifecycle transition. With no active subscriber and zero replay, a successful `tryEmit` can mean the event is discarded. With a slow subscriber and a full buffer, the default suspending overflow behavior can cause `tryEmit` to return false.

Understanding the distinction between emission success and delivery is essential when deciding whether a transient navigation event, persistent state, or another mechanism such as a `Channel` is appropriate. The right choice depends on requirements for replay, lifecycle changes, missed events and ownership.

### Debugging outdated asynchronous data

An older request may finish after a newer request and overwrite its result. Understanding individual coroutine APIs is insufficient if the developer never investigates completion order and state ownership.

| Investigation technique | Evidence to obtain |
| --- | --- |
| Static analysis | Identify competing writers and their coroutine scopes. |
| Request identifiers and timestamps | Establish start and completion order. |
| Lifecycle logging | Determine which operations survive navigation or cancellation. |
| Artificial delays and controlled tests | Reproduce alternate execution orders. |
| State ownership review | Determine whether multiple components can overwrite the same state. |
| Alternative hypotheses | Distinguish concurrency faults from stale caching or other causes. |

After diagnosis, ask AI to summarize the evidence supporting the proposed cause, missed signals, untested hypotheses, useful instrumentation and the transferable reasoning pattern. Distinguish confirmed observations from plausible explanations. Similar symptoms in search, persistence and offline synchronization may require different fixes; practice should vary both execution conditions and underlying causes.

### KMP expansion to iOS

For a Kotlin Multiplatform application sharing its UI through Compose Multiplatform, becoming an independent native iOS specialist is not necessarily the initial objective. The first objective can be a minimal functional integration, followed by learning targeted at maintenance and release responsibilities.

| Area | Suggested initial priority |
| --- | --- |
| Kotlin/Native interoperability and application integration boundaries | High |
| iOS lifecycle, permissions and entitlements | High |
| Xcode builds, signing and distribution | High, particularly before release |
| Platform-specific debugging and resource management | High for reliability |
| Swift fundamentals and UIKit interoperability | Moderate, depending on native code |
| Extensive SwiftUI and native architecture | Lower if UI and business logic remain shared |

A staged approach begins with agent-assisted scaffolding, then comprehension of generated integration code, stabilization through platform-specific verification and finally ownership of maintenance. A short native implementation can have critical consequences if it handles lifecycle, camera access or credentials; line count is not a reliable indicator of the required expertise.

### Refactoring legacy Android architecture

A proposed migration to centralized state management, unidirectional data flow and reducers should not be judged only by whether AI supports the design.

First present the existing responsibilities and problems without mentioning the proposal, and request alternatives. Then evaluate the preferred architecture for unnecessary abstraction, migration risks, compatibility and testability. Consult maintainers of affected modules about undocumented constraints and previous decisions. A small proof of concept may compare the proposal with a simpler refactoring based on observable behavior, migration effort and maintenance complexity.

The process develops architectural judgment and exposes unfamiliar patterns without assuming that every proposed alternative must be adopted.

## Limitations

- AI explanations, generated examples and test results are not independently sufficient evidence of correctness or mastery. Verify important technical guarantees against appropriate documentation and observable behavior.
- A diagnosis based on static code may be plausible without establishing the actual production cause. Missing instrumentation or reproduction conditions should remain explicit.
- Independent AI conversations may share model biases and persistent context. Human reviewers may also be anchored by a lead's preferred design; agreement is not a substitute for evidence.
- There is no universally correct amount of manual coding, learning time or AI delegation. The appropriate balance varies by role, interests, risk, prior knowledge and project constraints.
- Just-in-time learning can omit foundational knowledge or unknown platform risks. Minimum viable expertise is a qualitative maintenance framework and does not guarantee release readiness.
- Passing tests only supports the behavior they cover. Tests must be evaluated for meaningful scenarios, assumptions and missing edge cases.
- Productivity improvements and organizational fatigue are context dependent. Illustrative time allocations and warning indicators are not empirical predictions, diagnostic criteria or guarantees.
- AI capabilities and the future distribution of engineering responsibilities remain uncertain. Preserve adaptability rather than assuming current adoption patterns will become permanent.
- Personal projects can support independent practice but may not reproduce production scale, organizational constraints or real operational failures. They should not be the only means of maintaining competence required at work.
