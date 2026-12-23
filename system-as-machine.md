---
layout: default
title: System-as-Machine
description: Inverted nested boundary graphs, change touch-sets, Before/During/After envelopes, and business decisions as tracked assets.
---

# Mapping the System as a Complicated Machine

When a complex distributed workflow misbehaves across services, queues, and storage layers, you do not need every internal implementation detail at once: you need a clean nested map anchored at its outer boundary.

<figure class="diagram">
  <img src="{{ '/assets/diagrams/panoramic-system-as-machine.svg' | relative_url }}" alt="Nested inverted graph of an outer business journey, inner decision and dependency spans, and before/after context" />
  <figcaption>Read business workflows from the outer boundary inward: outer edges define consequence, inner spans expose decision logic and dependency work.</figcaption>
</figure>

## 1. The Nested Inverted Graph

Read a workflow like an S-expression or well-formed XML tree:

```text
BEFORE: prior actor state, prior system state, policy and objective
  +-- JOURNEY / OUTER PROCESS SPAN ----------------------------------------+
  | INGRESS: actor or upstream intent enters                               |
  |   +-- decision span -----------------------------------------------+   |
  |   |   +-- dependency span --------+  +-- dependency span -------+  |   |
  |   |   | request -> effect -> ack  |  | request -> result        |  |   |
  |   |   +---------------------------+  +--------------------------+  |   |
  |   +----------------------------------------------------------------+   |
  | EGRESS: verified / held / deferred / rejected / failed                 |
  +------------------------------------------------------------------------+
AFTER: resulting state, verified receipt, downstream obligations or feedback
```

- **Inverted inspection:** Start at the broad business boundary (what the customer, operator, or partner asked for), recurse inward until every decision and dependency has an explicit owner and observable outcome, then walk outward to verify every child result explains the parent result.
- **Intersection hubs:** Shared queues, databases, quota counters, and caches act as hubs across planes (`pg://...`, `solid_queue://...`, `kafka://...`). Two unrelated code edits often collide at an intersection hub rather than adjacent source files.

## 2. Finding Unobvious Coupling via Touch Sets

For any proposed change or regression, enumerate its **touch set**:
1. Semantic codepoints and contracts touched.
2. States read or mutated (including schema version and ownership).
3. Casual identities propagated (`journey_id`, `run_id`, `correlation_id`).
4. Dependencies, queues, storage resources, quotas, or hardware strata touched.
5. Timing assumptions (order, timeout, retry, backoff, TTL).

Join two changes by shared touch-set nodes. Keep hypothesized coupling clearly separated from trace-confirmed coupling until a discriminating observation tests it.

## 3. Business Decisions as Tracked Assets

Traditional architecture documents topologies and raw millisecond latency while letting business decisions vanish into Slack threads or undocumented code branches.

```text
Total Lifecycle Time =
    Technical Runtime Latency (API / DB / Queue ms)
  + Context Loading Cost (human investigation or AI token retrieval)
  + Knowledge Attrition Rate (decay as code drifts from intent)
```

Panoramic View records high-consequence business rules and workflow contracts as **tracked catalog assets** (`panoramic.catalog.v1`) anchored to exact `(repo, path, start_line, end_line)` source coordinates alongside structured **narrative contracts** (`stated_purpose`, `promise`, `consequence_if_broken`, `acceptable_interrupts`, `dialogue_prompt`). Joining runtime events to those contracts via `panoramic.narrative.ref` exposes deterministic **narrative tension** (`aligned`, `broken_promise`, `unaccounted_delay`, `silent_drift`, `stale_narrative`) so both humans and AI agents reason in terms of system purpose as well as runtime latency.

## 4. Named Lenses Composed Without Lock-In

| Lens | Contribution to the Map | Practical Contract in PVL |
|---|---|---|
| **OpenTelemetry Spans &amp; Attributes** | Vendor-neutral wire propagation | `panoramic.*` semconv attribute registry |
| **Aspect-Oriented Join Points** | Cross-cutting measurement at ingress/egress/error without polluting business logic | `Boundary` pair helpers (`panoramic-ts`, `panoramic-rb`, `panoramic-py`, `panoramic-go`) |
| **Characterization &amp; Contracts** | Fail-closed schemas instead of guesswork | Draft 2020-12 JSON Schemas (`event`, `gate`, `catalog`, `proof`, `slo`) |
| **Append-Only Ledgers** | Immutable audit history and replay parity | `panoramic-pg` triggers + SQL views |
| **Formal Refutation** | Machine-checked model invariants | Z3 SMT-LIB2 proofs via `panoramic verify z3` |
