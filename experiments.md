---
layout: default
title: Practical Experiments & Field Synthesis
description: Real production experiments and case studies across just3ws.com, phalanxduel.com, media-pipeline, ztranscribe, and zdots that shaped Panoramic View Labs.
---

# Practical Experiments &amp; Field Synthesis

Panoramic View Labs was not designed top-down on a whiteboard. Every schema field, cohort separation rule, and formal proof obligation in `spec` came directly from debugging real production systems and dogfooding across incompatible runtimes.

---

## Experiment 1: Hunting the Silent 4% Application Drop

Before OpenTelemetry existed in the enterprise stack, Mike Hall traced a 4% customer funnel drop across a digital consumer lending flow spanning browser UI, Rails middleware, MuleSoft integration APIs, and mainframe origination systems.

<figure class="diagram">
  <img src="{{ '/assets/diagrams/panoramic-view-reconciliation.svg' | relative_url }}" alt="Reconciling interested-party understanding, implemented domain model, and observed runtime behavior in Panoramic View" />
  <figcaption>Reconciling three accounts of one system: interested-party mental models, implemented code, and runtime telemetry. Source: <a href="https://www.just3ws.com/panoramic-view/">just3ws.com</a>.</figcaption>
</figure>

- **Interested-party belief:** Product and leadership attributed late-stage abandonment between loan offer selection and e-signing to borrower hesitation.
- **Implemented model:** The multi-step wizard accumulated experiment flags, credit tier metadata, and applicant state directly in signed client session cookies.
- **Runtime evidence:** HTTP 200 responses masked silent request-header rejections once cookies crossed the 4 KB boundary, dropping sessions in Rack middleware before application error handlers could run.
- **Resolution &amp; Lesson:** Capturing truncated requests with rescue middleware and migrating session persistence to DynamoDB restored the missing 4%. That failure crystallized two invariants now encoded in `panoramic.event.v1`:
  1. **Pair outer boundaries (`ingress` ↔ `egress` / `error`)** so silent middle drops leave open pairs instead of disappearing.
  2. **Never trust inferred intent without runtime boundary receipts.**

Read the full retrospective on [just3ws.com](https://www.just3ws.com/2026/08/30/hunting-the-4-percent-defect-rails-cookie-overflow.html) or walk through the interactive <a href="{{ '/with-vs-without/' | relative_url }}">With vs. Without Panoramic View</a> comparison.

---

## Experiment 2: Multi-Plane Media Operations &amp; Control-Cohort Isolation

In `media-pipeline`, `ztranscribe`, and `zdots`, a single media publication journey spans bash acquisition scripts, background Ruby/Solid Queue workers, Metal GPU Whisper transcription (`ztranscribe`), local llama.cpp distillation, PostgreSQL ledgers, and YouTube quota gates.

### Lessons Refined in Production (Z-357 Activation)

1. **Synthetics belong in `cohort=control`:** A synthetic tracer verifies plumbing on demand (`1` run), but mixing synthetic runs into operational baselines corrupts p95 calibration. Zero operational runs means `calibration` state, never fabricated SLA targets.
2. **Boundary context must survive subprocess/queue hops:** Dropping `panoramic_journey_id` or `panoramic_run_id` across async queues (`Solid Queue`) or CLI wrappers (`bin/mp` / `zdots-ingest-media`) breaks causal joinability.
3. **6-Layer Vertical Health Stack (L0–L5):** Isolating L0 compute silicon, L1 CLI binaries, L2 model weights, L3 storage/vectors, L4 workers, and L5 OTel telemetry pinpoints *where* latency or degradation sits without crashing parent pipelines.
4. **Epistemic Hygiene (`NO DATA` vs `Error`):** An empty operational window or uncollected trace is explicitly surfaced as unknown (`NO DATA`), never painted green or collapsed into zero error rate.

Explore the system architecture on [media-pipeline](https://github.com/just3ws/media-pipeline) and [just3ws.com](https://www.just3ws.com/2026/12/06/transcribe-studio-canonical-lineage-and-panoramic-gates.html).

---

## Experiment 3: Deterministic Engine, Cryptographic Replay &amp; Living Diagrams

[Phalanx Duel](https://phalanxduel.com/) (`phalanxduel/game`) tests the opposite architectural extreme from asynchronous media workflows: a **deterministic, zero-RNG server-authoritative state machine** shared across React Web, Go (`duel-cli`), SwiftUI, and MCP AI-agent clients.

<figure class="diagram">
  <img src="{{ '/assets/diagrams/phalanx-duel-combat-cascade.svg' | relative_url }}" alt="Phalanx Duel deterministic 8-phase combat cascade and shield-weapon-clamp boundary resolution" />
  <figcaption>Deterministic combat boundary ordering and state hash verification across Phalanx Duel. Source: <a href="https://phalanxduel.com/technical-details/">phalanxduel.com</a>.</figcaption>
</figure>

### Key Practices Cross-Pollinated into PVL

- **Deterministic State + Ledger Hash Parity:** Every move executes through an 8-phase lifecycle with canonical SHA-256 turn hashes in `PostgresLedgerStore`, allowing full replay verification across WebSocket (`/ws`), HTTP, and Go CLI clients using `@panoramicviewlabs/core` and `panoramic-go`.
- **Two-Tier Living Architecture:** Instead of hand-maintained diagrams that rot within a week, Phalanx Duel enforces machine-checked wiki diagrams (pinned to `Applies to version` and a 90-day `Reconfirm by` date via `check-diagram-freshness`) alongside auto-generated Groma C4 maps and [4D Panoramic Orbit](https://phalanxduel.com/panoramic-orbit/) views. PVL generalizes this pattern into `panoramic verify diagrams`.
- **Formal Counterexample Refutation (Z3) &amp; Deterministic Engine Seam:** Presented at SCMC on September 15, 2026 (<a href="https://www.just3ws.com/2026/10/20/phalanx-duel-make-the-rules-legible-scmc-presentation-and-game-architecture.html"><em>Phalanx Duel: Make the Rules Legible</em></a>) as a study in building strictly deterministic software using non-deterministic AI tooling: probabilistic agents propose actions through explicit schema boundaries while Z3 (8/8 combat, carryover, and noninterference proofs plus a 2,355,388-case reference proof) and `panoramic verify z3` enforce deterministic correctness.

Read Parts 3 and 4 of the [Phalanx Duel engineering series](https://phalanxduel.com/articles/living-architecture-and-diagrams/).

---

## Experiment 4: Bounding Autonomous AI Agents &amp; Systems Health Rosetta Stone

When AI coding assistants modify multi-service repos without grounded structural maps, they invent non-existent APIs or bypass security gates.

<figure class="diagram">
  <img src="{{ '/assets/diagrams/panoramic-view-ai-integration.svg' | relative_url }}" alt="Five-layer Panoramic View integration for human reasoning, bounded context packets, plain-text specs, scoped AI prompts, and Z3 refutation proofs" />
  <figcaption>Five-layer human-led AI workflow: Reasoning first → Bounded context → Plain-text spec → Scoped prompt → Z3 / runtime conformance. Source: <a href="https://www.just3ws.com/2026/11/27/integrating-panoramic-view-with-ai-prompts-specs-context-and-proofs.html">just3ws.com</a>.</figcaption>
</figure>

### Cross-Domain Vocabulary &amp; Security Graph Audits

- **Lattice Work Rosetta Stone:** Bridges domain dialects (Clinical treatment/SBAR handoff, corporate OKRs, SRE SLIs/SLOs/SLAs, and Cartography) onto shared measurable nouns: *Friction Seam*, *Invariant*, *Gateway Target*, *Telemetry Measurement*, *Proof/Mitigation Action*, and *Carried Session Handoff*.
- **Pavel (`PVL`) Agent &amp; AST Security Invariant Enforcement (`zdots-graph-audit`):** Named from the spoken pronunciation of `PVL`, **Pavel** operates as the Panoramic View specialist agent on `zdots`—proposing changes inside probabilistic AI sessions while deterministic `graphify` + Ruby 4 `Prism` AST audits (`libexec/zdots-graph-ruby-edges`) enforce that every inference path hits local PHI/locality gates (`assert_local!`) and encrypted attributes traverse `current_key` before code ships.

---

## Experiment 5: Observability Education, Geekfest@OMF &amp; the OpenTelemetry Working Group

Telemetry pipelines fail as often from organizational silos and intimidating setup ceremony as from missing instrumentation. Across 17 years of peer-learning work—from co-founding **Software Craftsmanship McHenry County (SCMC)** in late 2009 (with Ryan Gerry and Jim Suchy) and learning inside **Obtiva's Tuesday Geekfest** (pioneered by Dave Hoover and Kevin Taylor) to recording the **UGtastic** oral-history archive—**making learning visible** proved decisive before scaling tooling.

<figure class="diagram">
  <img src="{{ '/assets/diagrams/geekfest-to-otel-arc.svg' | relative_url }}" alt="3-year community arc from Chicago craftsmanship roots through Geekfest@OMF and the OpenTelemetry Working Group to permanent funded stewardship" />
  <figcaption>From Obtiva Tuesday Geekfest and SCMC through 49+ Geekfest@OMF sessions and the 122-member OpenTelemetry Working Group to funded full-time stewardship (Sep 12, 2025). Source: <a href="https://www.just3ws.com/2026/11/27/geekfest-at-omf-part-4-from-brown-bag-to-community-of-practice-and-handoff.html">just3ws.com</a>.</figcaption>
</figure>

### Why Shared Learning Drives the Bare-Metal OTel Showcase

- **Zero-Ceremony Scratch Demos Beat Big-Bang Rollouts:** At **Geekfest@OMF** (49+ weekly Tuesday brown-bags from November 2022 to February 2024), distributed tracing became real when engineers watched a brand-new minimal Rails app emit live OTLP spans to port `4318` on September 12, 2023—and rehearsed the February 13, 2024 SCMC talk *"From Monitoring to Observability with OpenTelemetry"* inside the same room.
- **Representative Cross-Lane Practice (OTel WG):** Spinning out in April 2024 as OneMain Financial's first Community of Practice, the weekly **OpenTelemetry Working Group** grew to **122 invited members and 40+ active engineers across 6 lanes**, pairing on W3C `traceparent` headers, collector-edge PII scrubbing, and Rails-to-mainframe tracing under a plain-language one-page **Code of Conduct** (leave title hierarchy at the door, assume good intent, keep newcomers safe).
- **Plan Your Exit Into Sustainable Ownership:** On September 12, 2025, that grassroots working group transitioned to **two dedicated full-time roles** and **three permanent working groups**.

Every design choice in **Panoramic View Labs** honors that mission: inspectable bare-metal `panoramic otel-project` pipelines, standard `127.0.0.1:4318` OTLP feeds, plain-language mental models, and lightweight container-free polyglot workshops so any engineer can teach, trace, and verify their system in minutes without waiting on heavy infrastructure. Read Parts 1–4 of the [Geekfest@OMF field series](https://www.just3ws.com/2026/11/27/geekfest-at-omf-part-4-from-brown-bag-to-community-of-practice-and-handoff.html) and [Rolling Out OpenTelemetry in the Real World](https://www.just3ws.com/2026/08/30/rolling-out-opentelemetry-in-the-real-world/).

### 4-Stage Proof &amp; Teaching Lab (`make proof-lab` in `spec`)

To make that philosophy empirically falsifiable by any engineer or team without containers, run `make proof-lab` inside [`spec/examples/proof-lab/`](https://github.com/panoramicviewlabs/spec/tree/main/examples/proof-lab):

1. **Stage 1 — Timed First Trace (`cohort=control`)**: Emits a live `control` trace and records onboarding latency (`onboarding_first_trace`) via `panoramic.gate.v1`.
2. **Stage 2 — Silent Drop Boundary Drill**: Compares an unclosed `ingress` drop (`pair-lab-drop` → `closed=false` in `panoramic.v_boundary_pairs`) against a closed remediation (`pair-lab-fixed` → `closed=true`) plus the Z3 silent-drop theorem (`unsat`).
3. **Stage 3 — Zero-Lock-In Stock OTel Span**: Sends pure Python-stdlib OTLP JSON (`zero-sdk-otel-stdlib`, importing **no** `panoramic-*` library) and joins `ledger.post` into `panoramic.v_run_waterfall` right beside SDK steps via `panoramic otel-project`.
4. **Stage 4 — Conformance &amp; Viewer Export**: Validates all events and gate stamps against Draft 2020-12 schemas and exports the bundle playable interactively in the [Live Portable Evidence Viewer]({{ '/viewer/' | relative_url }}).
