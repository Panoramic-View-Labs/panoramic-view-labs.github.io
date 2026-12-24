---
layout: default
title: Gates and Waits
description: Applying Panoramic View journey, run, and gate identities to measure human and AI software delivery workflows.
---

# Gates and Waits

> Where did the time go, and whose is it to make cheaper?

Panoramic View instruments automated machine workflows (`journey_id`, `run_id`, checkpoints, gate decisions). **Gates and Waits** applies the exact same structural identity model to the human and agent work surrounding those systems, including pull requests, review cycles, incident handoffs, and release trains.

<figure class="diagram">
  <img src="{{ '/assets/diagrams/pvl-zdots-ecosystem.svg' | relative_url }}" alt="Panoramic View Labs and zdots observability control plane uniting workflows, Gates and Waits stamps, and formal proofs" />
  <figcaption>One telemetry grammar shared across production code paths and engineering delivery workflows.</figcaption>
</figure>

## The Shared Identity Table

| Concept | Delivery / Human Meaning | Panoramic View Counterpart |
|---|---|---|
| **Work item** | Ticket, PR, or incident lifecycle join key | `journey_id` |
| **Gate** | Concrete, owned act (plan check, failing test, passing commit, review, approval, merge) | `gate_id` + `owner` |
| **Stamp** | Machine-read timestamp (`git`, CI API, clock), never guessed | `panoramic.gate.v1` observation |
| **Wait** | Elapsed time between one gate ending and the next gate starting | `handoff_latency_ms` / grey wait |
| **Run** | One concrete build, test suite, or agent session inside a gate | `run_id` |
| **Span** | Timed slice of gate work vs. queue/human wait | `duration_ms` / `wait_ms` |

## Eight Operating Rules

1. **Every timestamp comes from a tool or source log** (commit timestamp, PR API, CI check, `date -u`), never a human estimate.
2. **Every gate names an owner role.** Unowned gates accumulate orphan wait.
3. **Corrections append alongside stamps** rather than silently rewriting history.
4. **Grey wait is measurement, not blame**: it shows which handoff costs the most calendar time.
5. **Runs nest beneath the gate that triggered them** so expensive CI reruns attribute to their true cause.
6. **Rank spans by elapsed cost, then optimize the largest owner.**
7. **Stay read-only on source systems** when projecting waterfalls.
8. **Calibrate cohorts before setting targets:** percentiles and sample counts stay visible (`panoramic.slo.v1`).

## Emitting Stamps with the `panoramic` CLI

The `panoramic` Go CLI ships a built-in `gates stamp` command validated against `panoramic.gate.v1.schema.json`:

```bash
# Stamp an agent or CI gate directly from git/CI metadata
panoramic gates stamp \
  --work-item PR-412 \
  --gate ci_verification \
  --owner agent \
  --source-kind git \
  --source-ref "$(git rev-parse --short HEAD)" \
  --duration-ms 18400 \
  --wait-ms 4200 \
  --sink panoramic-evidence.jsonl
```

Load streams directly into [Live Viewer]({{ '/viewer/' | relative_url }}) or PostgreSQL (`panoramic ingest-pg`) to rank wait bottlenecks alongside machine traces. For how Gates and Waits connect DORA, DevEx, SLIs/SLOs, and OKRs without triggering Goodhart's Law or Jevons Paradox, see [NFRs, SLIs, SLOs, OKRs, DORA, and DevEx on just3ws.com](https://www.just3ws.com/2026/12/23/nfrs-slis-slos-dora-devex-goodhart-and-jevons-paradox.html).
