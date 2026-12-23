---
layout: default
title: 90-Minute Livestream & Rewatch Masterclass Script
description: Deep 10-act livestream and self-paced rewatch script demonstrating every Panoramic View concept end to end with runnable commands.
image: /assets/images/og-livestream.png
---

# Panoramic View Labs: Deep-Dive Livestream & Rewatch Masterclass Script

- **Format:** Live Technical Walkthrough + Rewatch Study Guide (~90 Minutes, 10 Acts)
- **Runnable Companion:** [`examples/livestream-rewatch/run.sh`](https://github.com/panoramicviewlabs/spec/blob/main/examples/livestream-rewatch/run.sh) (`make livestream`)
- **Portal Companion:** [https://panoramicviewlabs.github.io/learn/](https://panoramicviewlabs.github.io/learn/)
- **Speaker / Author:** Mike Hall (`mike@just3ws.com`)

> **How to use this document (live or on rewatch):**
> Every act below contains verbatim spoken narration, screen and diagram cues, exact terminal commands, expected verification outputs, and a learner **"Pause & Verify"** checkpoint. To execute any chapter interactively on your own machine while watching the replay, clone `panoramicviewlabs/spec` and run `bash examples/livestream-rewatch/run.sh --chapter <N>`.

---

## Chapter Map (YouTube & Rewatch Index)

| Timestamp | Act | Focus | Runnable Chapter |
|---|---|---|---|
| `00:00` | Act 0 | Cold Open: The HTTP 200 Lie & Split-Lens Model | Portal Hero |
| `05:00` | Act 1 | From 2009 Logs & AOP to OpenTelemetry WG to Panoramic View | Spec Tour |
| `15:00` | Act 2 | Anatomy of a 4% Silent Drop & Operational vs. Control Cohorts | `--chapter 2` |
| `27:00` | Act 3 | Semantic Conventions, Cardinality Discipline & Draft 2020-12 Contracts | `--chapter 1` |
| `38:00` | Act 4 | Zero-SDK Wedge: Plain Stdlib + OTel Collector OTTL & Tail Sampling | `--chapter 3` |
| `50:00` | Act 5 | Pre-Deploy Math Proofs: Finite State Machines in Z3 (`unsat`) | `--chapter 4` |
| `61:00` | Act 6 | Append-Only PostgreSQL Views, Gates & Waits, and Casual Sequences | `--chapter 5` |
| `72:00` | Act 7 | Local AI Datalake (`DuckDB + SQLite`) & Sub-2 KB Token Conservation | `--chapter 6` |
| `80:00` | Act 8 | Pavel AI Sensemaking (`Groma` + `Graphify` + Candidate Anchors) | `--chapter 7` |
| `86:00` | Act 9 | Learner Path, Technical Wedge (Why Now) & Wave 8 Horizon | `--chapter 8` |

---

## Preflight Checklist (Before Going Live)

1. Open three windows side by side:
   - Browser at `https://panoramicviewlabs.github.io/` (also open `/with-vs-without/`, `/viewer/?preset=comparison`, and `/learn/`).
   - Terminal inside `panoramicviewlabs/spec` with clean prompt (`PS1='$ '`).
   - Diagram viewer showing `docs/diagrams/roadmap-dag.svg` and `docs/diagrams/with-vs-without.svg`.
2. Verify toolchain cleanly off-stream:
   ```sh
   cd spec
   make validate
   bash examples/livestream-rewatch/run.sh --list
   ```

---

## Act 0 (`00:00 - 05:00`): Cold Open - Why Green Dashboards Miss 4% Silent Failures

**[Visual Cue: Open `https://panoramicviewlabs.github.io/` full-screen on the Split-Lens Hero.]**

**Spoken Script:**

"Let's start with a scene every developer and every founder recognizes immediately. It is Tuesday afternoon. Your monitoring screen looks spotless. HTTP 200 across the API gateway. CPU at 18%. Queue depth flat. P95 latency well inside budget. Error logs are silent. By every dashboard in the building, the platform is 100% healthy.

Except support tickets are creeping up. Four percent of users clicking checkout, or triggering a background media job, or submitting an onboarding step, quietly vanish. They never threw an exception cleanly at the gateway. They didn't trigger a 500. Their request crossed a boundary - maybe a browser cookie crossed 4 kilobytes and Rack silently discarded the session, or a retry stamped over an old chunk payload, or a downstream worker dropped an unlinked message - and your telemetry had zero mechanism to notice an *absence* of completion.

Look right here at the Split-Lens emblem on our homepage. On the left side: ordinary daylight vision, the familiar surface you expect. On the right side: an obsidian audio spectrogram where every artifact, interference line, and dropped frequency shows up immediately against dark noise.

Panoramic View Labs exists to give software teams that exact second lens. Not by asking you to rip out OpenTelemetry or buy a proprietary lock-in agent, and not by burying you under yet another gigabyte of logs. Instead, we start with a ridiculously simple promise: **every workflow start (`ingress`) creates an open debt (`pair_id`) that stays visibly amber until it settles into a verified completion (`egress`) or an explicit interrupt (`error` / held `gate`).**

Over the next 90 minutes - whether you are watching live or replaying chapter by chapter as a learner - we are going to run the real toolchain end to end. No mock slides. Every diagram corresponds to code you can run on your laptop in two commands."

**[Pause & Verify (Rewatch Checkpoint 0):]** Open `/with-vs-without/` and note the difference between tracking HTTP status codes vs. tracking 1:1 `boundary_pair_id` closure.

---

## Act 1 (`05:00 - 15:00`): The Origin Arc - 2009 Logs, AOP, OTel WG, and the Three Truths

**[Visual Cue: Switch to `/system-as-machine/` and the Three Accounts table on `index.md`.]**

**Spoken Script:**

"People sometimes look at state machines, Z3 solvers, and semantic schemas and assume all of this appeared overnight from theory. In reality, this grew across fifteen years of learning things the hard way across very different engineering communities - from 2009 runtime troubleshooting in Geekfest@OMF and Software Craftsmanship McHenry County (SCMC) meetups, through Aspect-Oriented Programming (AOP), into conversations around the OpenTelemetry Working Group, and finally into daily production headaches across Phalanx Duel and `zdots`.

I want to be explicit: I am not recounting this history as a victory lap. Every step taught me *where the previous mental model broke*.

In step one, around 2009, we thought the answer was better log lines and inspecting runtime behavior from structured logs. And logs *are* helpful inside a single process! Until a request crosses a thread pool, an HTTP hop, a Redis queue, and a PostgreSQL worker. Suddenly grep-based archaeology turns an afternoon outage into a two-day guessing game.

In step two, AOP taught something deeper: cross-cutting observability belongs at *join points* - method and subsystem boundaries - rather than polluting domain business logic with 40 lines of imperative instrumentation. Wait until you work in distributed microservices, though: a local AOP interceptor only sees one process in isolation. It cannot tell you whether the downstream queue consumer ever picked up the handoff.

Step three was OpenTelemetry and the OpenTelemetry Working Group. OpenTelemetry gave our industry something historic: vendor-neutral wire context propagation (`traceparent`), standard spans, and the Collector. That solved transport. What OpenTelemetry *intentionally* leaves open is domain truth: did *all expected business transitions* settle? Did synthetic smoke tests mix into production latency metrics? Did the code developers actually wrote even match the state diagram product and security approved?

That brings us to **The Three Accounts** at the heart of Panoramic View:
1. **Expected:** What did stakeholders, product contracts, and safety proofs promise would happen?
2. **Encoded:** What paths actually exist in the TypeScript, Go, Ruby, Python, and SQL code on `main` right now?
3. **Observed:** What did real production traffic execute, and did every single open boundary close?

Failures almost never happen because someone forgot `try/catch` inside a function. They live in the *drift between those three accounts*."

**[Visual Cue: Run Chapter 1 spec overview in terminal? Keep Act 1 focused on opening `semconv` next or preview `make validate` architecture.]**

**[Pause & Verify (Rewatch Checkpoint 1):]** Ask yourself in your own primary codebase: where are your Three Accounts recorded today? Are "Expected" (architecture docs) and "Encoded" (code paths) and "Observed" (monitoring) joined by any shared identifier?

---

## Act 2 (`15:00 - 27:00`): Live Demo - Catching the Silent 4% Drop & Cohort Separation

**[Visual Cue: Split screen between Terminal (`run.sh --chapter 2`) and Browser (`/viewer/?preset=comparison&cohort=operational`, then `&cohort=control`).]**

**Spoken Script:**

"Let's stop talking abstractly and watch a silent failure light up on screen.

Here is the real failure mode from Episode 2 (`With vs. Without`): a Ruby/Rack or gateway application sets session metadata in a cookie. Most users have small carts, so cookies sit around 1.2 KB and everything returns HTTP 200. Four percent of high-engagement users cross the 4,096-byte cookie limit. Middleware drops the oversized write or fails downstream *after* headers flush, while gateway monitoring sees 200 OK.

Watch what happens when we run Chapter 2 in the terminal. We emit two real runs using the `panoramic` CLI directly against Draft 2020-12 schemas:
- First, `run-case-silent-drop` in `cohort=operational`: it opens a boundary pair (`pair-case-drop`, `boundary.role = ingress`), logs an intermediate checkpoint, and **never closes the egress**.
- Second, `run-case-healed` in `cohort=operational`: opens `pair-case-healed`, hands off cleanly, and closes with `boundary.role = egress` and `outcome = ok`.
- Third, we run a synthetic probe (`run-control-cookie-guard`) explicitly tagged `cohort=control`."

**[Run Live Command (`Chapter 2`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 2
```

**Expected Output Highlight:**
- Shows JSONL emitted with strict `panoramic.event.v1` compliance.
- Summarizes pair state:
  - `pair-case-drop`: `closed=false` (1 open seam flagged amber)
  - `pair-case-healed`: `closed=true` (`outcome=ok`)
  - Control probe stays isolated under `cohort=control`.

**Spoken Script (continued):**

"Look closely at why `cohort=control` matters just as much as `open=1`. Most teams run canary probes, synthetic cron scripts, or QA load tests through the exact same trace pipeline as real customer traffic. Then two bad things happen: either synthetic traffic masks real errors (`0% error rate` because your load bot keeps hammering `/health`!), or a test harness failure pages on-call at 3 AM.

Panoramic View treats `panoramic.run.class` (`operational` vs. `control`) as a first-class invariant. Operational SLO evaluators **refuse** to borrow samples from `control`. And if `operational` has zero samples in a rolling window? We report `NO DATA` - never fake green, never inferred percentiles from a single test run. Honest `NO DATA` beats polished illusion every single time."

**[Visual Cue: Switch Browser to `/viewer/?preset=comparison&cohort=operational`, point out amber `open=1` on `run-case-silent-drop`, then flip cohort dropdown to `control` showing isolated `340ms COOKIE_4KB_OVERFLOW`.]**

**[Pause & Verify (Rewatch Checkpoint 2):]** Load `/viewer/?preset=comparison` locally in your browser and confirm `run-case-silent-drop` shows `open: 1` while `run-case-healed` shows `closed: 1`.

---

## Act 3 (`27:00 - 38:00`): Semantic Conventions, Cardinality Discipline & Draft 2020-12 Schemas

**[Visual Cue: Open `semconv/panoramic.yaml` and `/semconv/` on portal, then run `--chapter 1`.]**

**Spoken Script:**

"If every developer names trace attributes `requestId`, `req_id`, `jobUUID`, and `workflowName`, cross-service correlation dies before it starts. And worse: if someone puts `user_id` or `journey_id` onto a Prometheus metric label or OTel metric attribute, you blow up time-series cardinality by 10 million and risk leaking customer identifiers into alerting feeds.

Let's inspect how `spec/semconv/panoramic.yaml` prevents both mistakes automatically."

**[Run Live Command (`Chapter 1`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 1
```

**Expected Output Highlight:**
- Runs `scripts/validate.py`: validates `semconv/panoramic.yaml`, checks every `panoramic.identity` attribute explicitly enforces `metric_label_allowed: false`, validates all 5 Draft 2020-12 schemas (`event.v1`, `catalog.v1`, `proof.v1`, `gate.v1`, `slo.v1`), verifies valid fixtures pass and deliberately malformed fixtures (`bad_cohort`, `bad_role`, `control_cohort` SLO abuse) *fail* schema validation.

**Spoken Script (continued):**

"Notice the identity model in `panoramic.yaml`:
- **`journey_id`**: Stable business work-item lifecycle identity (for example, an entire order or media ingest asset across retries).
- **`run_id`**: One concrete execution attempt inside that journey. Re-running a failed ingest generates a *new* `run_id` under the *same* `journey_id`.
- **`correlation_id`**: Crosses asynchronous queues, subprocesses, and webhooks where a single W3C `traceparent` might split or batch. It is *explicitly not* `trace_id`.
- **`workflow_id` vs. `flow_id`**: `workflow_id` groups comparable iterations (`media.ingest`), whereas `flow_id` locks to an immutable contract version (`media.ingest.v3`) so latency calibration never muddles old v1 code with new v3 deployments.
- **`boundary.pair_id` + `boundary.role` (`ingress`, `handoff`, `egress`, `error`)**: The heart of `1:1` transition closure.

And notice generated constants: `scripts/generate.py` compiles `semconv/panoramic.yaml` into native TypeScript, Go, Ruby, Python, and Shell constants plus Markdown docs. One single source of truth."

**[Pause & Verify (Rewatch Checkpoint 3):]** Open `fixtures/invalid/panoramic.slo.v1.control_cohort.json` and note how JSON Schema physically rejects any SLO contract attempting to measure `cohort: control`.

---

## Act 4 (`38:00 - 50:00`): Zero-SDK Entry Wedge - Stdlib Only + OTel Collector OTTL

**[Visual Cue: Open `/cookbook/` and inspect `examples/zero-sdk/otel-collector-edge.yaml` and `otel-collector-tail.yaml`.]**

**Spoken Script:**

"Here is where skeptical infrastructure leads always challenge any new observability idea: *'I already have twelve microservices in Go, Node, Ruby, and Python wired into an OpenTelemetry Collector. I am NOT installing five custom SDK wrappers across every repo just to kick the tires.'*

Good. You should never have to. Remember our core motto: **Concepts first. Native OpenTelemetry and standard library bindings second.**

In `examples/zero-sdk/`, five tiny programs - a plain `curl` Bash script, Go `net/http`, Node `fetch`, Python `urllib`, and Ruby `Net::HTTP` - emit 100% vanilla OpenTelemetry JSON using zero third-party packages. We also ship two production-ready OpenTelemetry Collector configs:
1. **`otel-collector-edge.yaml`**: Uses standard OTTL (`transform` processor) to synthesize `panoramic.boundary.role` and `panoramic.run.class` cleanly at the collector edge without touching app source code.
2. **`otel-collector-tail.yaml`**: Tail-based sampling that aggressively samples mundane `operational` health chatter while guaranteeing **100% retention** for `cohort=control`, every `error` interrupt, and any trace still holding an open unclosed pair!

Let's execute all five zero-SDK emitters and project their raw OTLP spans directly into validated `panoramic.event.v1` JSONL via `panoramic otel-project`."

**[Run Live Command (`Chapter 3`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 3
```

**Expected Output Highlight:**
- If `otelcol-contrib` is installed, validates both Collector configs syntax-cleanly.
- Runs all 5 zero-SDK standard-library emitters (`bash/curl`, `go stdlib`, `node stdlib`, `python3 stdlib`, `ruby stdlib`).
- Projects 5 vanilla OTLP spans -> 5 schema-validated `panoramic.event.v1` events (`Validated zero-SDK emitters: ...`).

**Spoken Script (continued):**

"Look how low the activation barrier is here. Even if your team adopts *zero* Panoramic libraries tomorrow, running `panoramic otel-project` or loading `otel-collector-tail.yaml` on an existing OTLP stream immediately starts illuminating which workflows open without closing and preserves 100% of those silent drops before tail sampling throws them away."

**[Pause & Verify (Rewatch Checkpoint 4):]** Inspect `examples/zero-sdk/otel-collector-tail.yaml` and trace which policy rule guarantees zero dropped error/control seams under high ingestion load.

---

## Act 5 (`50:00 - 61:00`): System-as-Machine & Z3 Pre-Deploy Proofs

**[Visual Cue: Open `examples/polyglot-journey/docs/proofs/journey_fsm.smt2` and browser `/system-as-machine/`.]**

**Spoken Script:**

"Everything up to this minute checks *Observed* reality. Now let's shift left into *Expected* reality using formal math before code ever reaches production.

Look at why circuit designers and state-machine thinkers love this step: a distributed workflow is a finite state machine with transitions, guards, and error interrupts. If an engineer deletes an error branch or accidentally allows a `control` run to transition into an `operational` settlement state, unit tests often miss that exact interleaving.

In `spec` and `phalanxduel`, we model transition tables in clean SMT-LIB2 predicates and run the Z3 theorem prover via `panoramic verify z3`. We ask Z3 a simple adversarial question: *Does there exist ANY assignment of states where an open ingress can terminate cleanly without passing through an authorized transition, OR cross cohorts, OR stall silently without a timeout interrupt?*

If Z3 prints `sat`, it literally hands you a concrete counterexample bug before commit. If Z3 prints **`unsat`**, no counterexample exists under the model, and `panoramic verify z3` seals a `panoramic.proof.v1` certificate."

**[Run Live Command (`Chapter 4`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 4
```

**Expected Output Highlight:**
- Executes `panoramic verify z3 --root examples/polyglot-journey` and reports `unsat` across all asserted invariants (`0` counterexamples).

**Spoken Script (continued):**

"Think about what this means when combined with AI coding agents. Non-deterministic tools write code fast, including subtle state-machine edge bugs. Deterministic SMT math + deterministic `1:1` telemetry checks mean you get AI velocity *without* gambling production correctness."

**[Pause & Verify (Rewatch Checkpoint 5):]** Read `examples/polyglot-journey/docs/proofs/journey_fsm.smt2` and trace one assertion (`not (exists ...)`). Try intentionally negating a guard locally to observe Z3 returning `sat` + a counterexample, then revert cleanly!

---

## Act 6 (`61:00 - 72:00`): Append-Only PostgreSQL Views, Gates & Waits, and Causal Transitions

**[Visual Cue: Open `/gates-and-waits/` and diagram `with-vs-without.svg` / `roadmap-dag.svg`.]**

**Spoken Script:**

"Let's trace where telemetry lands once it crosses your collector, and how we prevent a team's metrics from turning into quiet revisions of history.

In `panoramic-pg`, telemetry loads via `panoramic ingest-pg` into PostgreSQL tables guarded by **database-level immutability triggers**. Once an observation or gate stamp lands, PostgreSQL refuses silent `UPDATE` or `DELETE` edits. Over that immutable ledger sit SQL calibration views:
- `v_run_waterfall`: chronological steps with exact execution durations separate from queue/wait intervals (we never blindly sum overlapping windows!).
- `v_boundary_pairs`: checks `ingress` to `egress`/`error` `1:1` pairing, exposing unclosed seams immediately.
- `v_cohort_calibration`: calculates empirical `p50`/`p90`/`p95`/`p99` percentiles segmented strictly by `workflow_id`, `flow_id`, and `run.class` (`operational` vs `control`).

Now here is a subtle unification most teams overlook: **human delivery work and machine runtime execute the exact same way.** Your PR review sit time, CI approval wait, staging deploy hold, and agent task handoffs *are* Gates and Waits. Using `panoramic gates stamp`, every delivery gate lands on the same identity axis (`work_item_id`, `gate_id`, `owner`, `duration_ms`, `wait_ms`, disposition: `approved`, `held`, `deferred`, `rejected`, `failed`).

Let's run the full 4-stage Proof Lab in Chapter 5 to see onboarding telemetry, zero-SDK OTLP projection, Z3 gate stamping, and multi-language continuity working together."

**[Run Live Command (`Chapter 5`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 5
```

**Expected Output Highlight:**
- Executes `examples/proof-lab/run.sh` (Stages 1 through 4):
  - Onboarding drill + `panoramic.gate.v1` stamp
  - Zero-SDK OTLP projection (`panoramic otel-project`)
  - Z3 safety check & proof stamp
  - Combined JSONL artifact schema validation across all stages.

**[Pause & Verify (Rewatch Checkpoint 6):]** Notice how Stage 3 projects vanilla OTLP JSON and validates against `panoramic.event.v1.schema.json` alongside `panoramic.gate.v1` stamps without any container runtime running.

---

## Act 7 (`72:00 - 80:00`): Local-First Datalake (`DuckDB + SQLite`), Security Boundaries & <2 KB AI Briefs

**[Visual Cue: Highlight Wave 7 (`PVL-030`..`PVL-034`) in `docs/diagrams/roadmap-dag.svg` and show live dogfooding fix context.]**

**Spoken Script:**

"Here is the pragmatic reality when you run Panoramic View on real systems handling sensitive or private workloads (like our own `zdots` local platform):

Two problems hit production AI observability teams immediately:
1. **Privacy & PHI Boundaries:** You cannot ship raw production payloads, connection strings, or session secrets to cloud inference endpoints.
2. **Token Burn:** Sending 400 kilobytes of raw JSON logs or duplicate stack traces to a frontier model for every failed job costs real money and fills context windows with garbage noise.

Look at how Wave 7 (`PVL-030` through `PVL-034`) solves this natively:
- First, **Message Hygiene & Scrubber Gates** enforce suppress-and-scrub rules before telemetry ever writes to analytics storage.
- Second, **Lossless OTLP Projection** preserves `causal_seq`, interrupt taxonomy (`timeout`, `canceled`, `upstream_rejected`, `validation_failed`, `crash`), and terminal run status without dropping unclosed spans.
- Third, **`DuckDB + SQLite` Typed Signal Datalake** compacts post-scrub observations into strongly typed Parquet partitions (`v_interrupts`, `v_unclosed_pairs`, `v_conformance_diff`).
- Fourth, **Constrained Local AI Triage** queries the DuckDB summary using small local endpoints first (deduplicating repeated failure fingerprints and classifying interrupt types) and emits an **Evidence Brief capped strictly under 2 KB** before any frontier reasoning agent ever looks at it.

Let's share a *real* dogfooding bug we caught and fixed live while building this! In `zdots`, our distributed media-ingest job splits long audio into chunks (`IngestMedia#enqueue_chunk`). On re-runs with updated workflow/flow IDs, PostgreSQL `insert_conflict(target: :fingerprint, ...)` updated `status` and `attempts` cleanly, *except it forgot to update `payload`*. So re-queued chunks silently reused stale workflow/flow JSONB IDs! That exact `1:1` mismatch between expected `flow_id` on enqueue and observed `flow_id` on `transcribe_chunk` surfaced immediately once causal carriers were audited, got a one-line fix plus a regression test in `tests/ingest_distill_and_resume.bats`, and now stays enforced permanently."

**[Run Live Command (`Chapter 6`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 6
```

**Expected Output Highlight:**
- Demonstrates Wave 7 interrupt/exception event validation (`panoramic.event.v1.interrupt-exception.json`), DuckDB/SQLite typed schema conformance readiness, and verifies serialized Evidence Brief payload stays strictly under 2,048 bytes (`<2 KB`).

**[Pause & Verify (Rewatch Checkpoint 7):]** Measure the byte size of raw trace JSON vs. a distilled Evidence Brief containing `journey_id`, `run_id`, `pair_id`, `boundary.role`, `interrupt_kind`, and `path:start_line..end_line`.

---

## Act 8 (`80:00 - 86:00`): Pavel AI Sensemaking (`Groma` + `Graphify` + Agent Skill Distribution)

**[Visual Cue: Open `/sensemaking/` and show `spec/.agents/skills/panoramic-view/SKILL.md` + `panoramic.catalog.v1`.]**

**Spoken Script:**

"All of these contracts matter ten times more the moment you pair them with coding agents (Antigravity, Claude Code, Codex CLI, Gemini CLI, Oh-My-Pi). Because every harness tends to treat an unfamiliar repo as flat text and hallucinate guesses about where telemetry belongs.

In Panoramic View Labs, **Pavel** (`PVL`) is the shared read-only sensemaking persona distributed directly as open Agent Skills (`panoramic-view` and `system-cartography`) via standard aggregator conventions:
```sh
npx skills add panoramicviewlabs/spec
# or inside Claude Code:
/plugin marketplace add panoramicviewlabs/spec
```

Here is the three-step human-and-agent loop Pavel follows:
1. **Elicit Expected Flow First:** Talk with the engineer to name the actor goal, state boundaries, and suspected silent drops.
2. **Verify Static Reality:** Query **Groma** (C4 container ownership and flows) and **Graphify** (AST `EXTRACTED` vs `INFERRED` call paths and blast radius) before grepping blindly.
3. **Couple Shared State-Transition Seams:** When `State A` commits a validated transition into `State B`, that *exact commit seam* closes `State A` and opens `ingress` to `State B`, carrying `journey_id`, `run_id`, and `correlation_id` across queues, subprocesses, and webhooks. And even when multiple egress branches exist under one goal (`journey_id`), every `boundary_pair_id` enforces `1:1` pairing (with child runs and OTel Span Links for fan-out/fan-in).

Every candidate proposed by an agent gets anchored to exact `path:start_line..end_line` locations in `panoramic.catalog.v1` (`lifecycle: "candidate"`), and audited deterministically by `panoramic verify catalog`."

**[Run Live Command (`Chapter 7`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 7
```

**Expected Output Highlight:**
- Verifies canonical skill manifests (`verify_skills.py`), aggregator catalogs (`skills.json`, `.claude-plugin/marketplace.json`), and validates `panoramic.catalog.v1.sample.json` anchors.

**[Pause & Verify (Rewatch Checkpoint 8):]** Install the skill pack into a test workspace or inspect `.agents/skills/panoramic-view/SKILL.md` to see how harness guardrails keep agents read-only on production data while deriving candidate seams.

---

## Act 9 (`86:00 - 90:00`): Why Now (Founder & Investor Thesis), Learner Path & Close

**[Visual Cue: Open `/thesis/` and `/learn/` side by side, then `roadmap-dag.svg` showing Waves 1-8.]**

**Spoken Script:**

"Let's close by answering two audiences plainly: learners trying this tonight, and technical founders or investors asking *'Why does this deserve a category now?'*

For founders and the YC-minded builders watching: **observability currently runs an inverted pyramid.** As AI-assisted development dramatically accelerates code velocity, teams generate more async workflows, agent tool calls, and webhook handoffs per week than ever before. Existing observability platforms charge per gigabyte to store noisy HTTP 200 metrics and logs, and then charge again for cloud AI assistants to hallucinate summaries over that uncurated noise. Meanwhile, the quiet 4% workflow drops keep slipping through.

Panoramic View flips that pyramid:
- **Zero-SDK Entry Wedge:** Drop into any OpenTelemetry collector today via standard OTTL and tail-sampling configs.
- **Causal 1:1 Accounting + Formal Z3 Invariants:** Catch silent state-machine leaks before deploy and orphan seams live in seconds.
- **Local-First AI Token Moat:** Compact raw trace volume into `<2 KB` structured Evidence Briefs in SQLite/DuckDB before escalating to frontier models.

And for **learners**, do not try to swallow the whole architecture in one sitting. Use the four-step track at `/learn/`:
1. **See the Drop:** Open `/with-vs-without/` and `/viewer/?preset=comparison`.
2. **Run Two Commands:** Clone `panoramicviewlabs/spec` and run `make proof-lab`.
3. **Wire One Seam Zero-SDK:** Copy one collector recipe from `/cookbook/` onto a service you already run.
4. **Add Pavel to Your Agent:** Run `npx skills add panoramicviewlabs/spec` and map *one* real workflow in your own codebase alongside the Three Accounts table.

Everything is open source under Apache-2.0 / MIT across `panoramicviewlabs`. Let's run the full validation suite one final time (`Chapter 8`) to prove every schema, fixture, generated binding, skill manifest, and package artifact passes live right now."

**[Run Live Command (`Chapter 8`):]**

```sh
bash examples/livestream-rewatch/run.sh --chapter 8
```

**Expected Output Highlight:**
- Executes `make validate` cleanly: `OK: semconv valid, 5 schemas valid, 9 valid + 6 invalid fixtures verified, codegen fresh.`

**"Thanks for watching live or replaying at your own pace. Open an issue or try `make proof-lab` - see you in Wave 8."**
