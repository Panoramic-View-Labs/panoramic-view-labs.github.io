---
layout: default
title: Overview
description: Concepts-first system cartography, OpenTelemetry-inspired open semantics, formal verification, and thin multi-language adapters.
---

<section class="hero">
  <p class="eyebrow">Concepts First · Native OpenTelemetry &amp; Stdlib Second</p>
  <h1>Panoramic View Labs</h1>
  <p class="lede">
    Panoramic View maps how a complex distributed system <strong>actually</strong> behaves by placing three accounts side by side:
    what stakeholders believe it does, what source code and schemas say it does, and what runtime traces and ledgers prove it did.
  </p>
  <p>
    <strong>Panoramic View Labs</strong> (<code>PVL</code>, pronounced <em>"Pavel"</em>—also the name of our specialist system-cartography agent) grew out of enterprise production diagnosis (tracing digital workflows end to end from browser to application services to integration buses to mainframes and back again), observability education via <strong>Geekfest@OMF</strong> and the <strong>OpenTelemetry Working Group (OTel WG)</strong>, grassroots developer communities (<strong>SCMC</strong>, <strong>Obtiva Geekfest</strong>, <strong>UGtastic</strong>), and building deterministic systems with non-deterministic tools across <strong>Phalanx Duel</strong>, <strong>dehum</strong>, and media automation.
  </p>
  <div class="cta-row">
    <a class="btn primary" href="{{ '/with-vs-without/' | relative_url }}">Compare: With vs. Without</a>
    <a class="btn" href="{{ '/series/' | relative_url }}">Series: Blinkenlights</a>
    <a class="btn" href="{{ '/viewer/' | relative_url }}">Launch Live Evidence Viewer</a>
    <a class="btn" href="{{ '/experiments/' | relative_url }}">Read Practical Experiments</a>
    <a class="btn" href="{{ '/semconv/' | relative_url }}">Inspect semconv (`panoramic.*`)</a>
    <a class="btn" href="https://github.com/panoramicviewlabs/spec">Browse `spec` on GitHub</a>
  </div>
</section>

<h2>Three Accounts &amp; Four Dimensions</h2>

<div class="cards">
  <div class="card">
    <h3>X · Longitudinal Sequence</h3>
    <p>Follow the actor's journey left-to-right from ingress intent, through branches and holds, to verified terminal outcome.</p>
  </div>
  <div class="card">
    <h3>Y · Latitudinal Stack (L0–L5)</h3>
    <p>Trace every choice down through UI, middleware, binaries, storage, and compute silicon (L0 GPU to L5 OTel) and back up again.</p>
  </div>
  <div class="card">
    <h3>Z · Sovereign Domain Planes</h3>
    <p>Model distributed components like layered circuit-board planes bridged by explicit boundary pairs (<code>ingress</code> ↔ <code>egress</code> / <code>gate</code> / <code>error</code>).</p>
  </div>
  <div class="card">
    <h3>T · Time, Cost &amp; Decisions</h3>
    <p>Separate execution duration, queue wait, and handoff latency; capture business decisions as tracked assets carrying radius of impact.</p>
  </div>
</div>

<h2>Architectural Mental Model: PCB Planes, Nested State Machines, Namespaced Graphs</h2>

<p>A distributed system behaves like a multi-layer printed circuit board governed by nested state machines and structured with XML/DTD-style composability:</p>

<ul>
  <li><strong>Layers as Circuit Planes:</strong> TypeScript, Go, Ruby/Rails, Python, Shell, and PostgreSQL form explicit runtime planes connected by paired <code>panoramic.boundary.*</code> vias across shared intersection hubs.</li>
  <li><strong>Clean Nesting &amp; Orthogonal Rotation:</strong> <code>journey</code> → <code>run</code> → <code>checkpoint</code> / <code>gate</code> → child runs nest cleanly so any dataset can be rotated across journey timeline, shared resource hub, cohort calibration, or human/agent <em>Gates &amp; Waits</em> without changing emitters.</li>
  <li><strong>Schemas as Fail-Closed Contracts:</strong> Draft 2020-12 JSON Schemas, Z3 <code>.smt2</code> counterexample obligations, D2/DOT freshness checks, and append-only Postgres triggers reject silent drift at the seam.</li>
  <li><strong>The Path of <em>Wu Wei</em>:</strong> Pick any subset of concepts and keep idiomatic host conventions — <code>context.Context</code> + <code>slog</code> in Go, <code>contextvars</code> in Python, ActiveRecord in Rails, native SQL + triggers in PostgreSQL.</li>
</ul>

<h2>Observability Education &amp; OpenTelemetry Working Group Lineage</h2>

<p>
  <strong>Panoramic View Labs</strong> is built for teaching and shared ownership as much as production telemetry. Before writing SDK wrappers, Mike Hall applied this lens across <strong>Software Craftsmanship McHenry County (SCMC)</strong>, <strong>Geekfest@OMF</strong> (49+ weekly lunch sessions), and the <strong>OpenTelemetry Working Group</strong> (122 invited members, 40+ active engineers across 6 lanes from Rails to mainframes, culminating in funded permanent stewardship on September 12, 2025).
</p>

<ul>
  <li><strong>Conway's Law First, Wires Second:</strong> Distributed traces across heterogeneous boundaries only work when adjacent teams have a psychologically safe forum to align on W3C <code>traceparent</code> propagation, collector-edge PII scrubbing, and shared boundary contracts.</li>
  <li><strong>Low-Ceremony Teaching Lab:</strong> Standard local OTLP collectors (<code>127.0.0.1:4318</code>), portable browser ESM projections, and container-free polyglot exercises (<code>make showcase</code> in <code>spec</code>) let teams learn OpenTelemetry + Panoramic concepts in minutes without fighting Docker fleets or vendor lock-in.</li>
</ul>

<h2>Repositories &amp; Initiative DAG</h2>

<table>
  <thead>
    <tr><th>Repository</th><th>Role</th><th>Idiomatic Conventions</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="https://github.com/panoramicviewlabs/spec"><code>spec</code></a></td><td>Single source of truth</td><td><code>semconv/panoramic.yaml</code>, Draft 2020-12 JSON Schemas, codegen, canonical skills, RFCs</td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-go"><code>panoramic-go</code></a></td><td>Go SDK, CLI &amp; shell shim</td><td><code>context.Context</code> carrier, <code>panoramic emit</code> / <code>gates stamp</code> / <code>ingest-pg</code> / <code>verify</code>, <code>shell/panoramic.sh</code></td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-ts"><code>panoramic-ts</code></a></td><td><code>@panoramicviewlabs/core</code> + UI</td><td>Zero-dep ESM helpers, OTel bridge, JSONL sink, portable browser projections</td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-rb"><code>panoramic-rb</code></a></td><td><code>panoramic_view</code> gem</td><td>Pure Ruby core (calibration percentiles, SLO evaluator) + opt-in <code>ActiveRecordAppendOnly</code></td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-py"><code>panoramic-py</code></a></td><td><code>panoramic-view</code> package</td><td>Python 3.11+ <code>contextvars</code>, subprocess env handoff, JSONL &amp; OTel helpers</td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-pg"><code>panoramic-pg</code></a></td><td>PostgreSQL schema contract</td><td>Append-only table, immutability triggers, run/pair/cohort/gate SQL analytical views</td></tr>
  </tbody>
</table>

<figure class="diagram">
  <img src="{{ '/assets/diagrams/roadmap-dag.svg' | relative_url }}" alt="Panoramic View Labs initialization and migration DAG across Wave 1 contracts, Wave 2 language adapters, Wave 3 dogfooded applications, and Wave 4 portal and native OpenTelemetry polyglot showcase" />
  <figcaption>Initiative dependency DAG tracked in <a href="https://github.com/panoramicviewlabs/spec/blob/main/docs/diagrams/roadmap-dag.d2"><code>spec/docs/diagrams/roadmap-dag.d2</code></a> — Waves 1–4 core deliverables complete across Shell, Go, TypeScript, Python, Ruby, PostgreSQL, Z3, and native OTLP projection (optional container packaging pinned).</figcaption>
</figure>

<h2>Live Dogfooded Terrains</h2>

<ul>
  <li><strong><a href="https://github.com/just3ws/media-pipeline">media-pipeline</a> &amp; <a href="https://github.com/just3ws/ztranscribe">ztranscribe</a> (<a href="https://www.just3ws.com/panoramic-view/">just3ws.com</a>):</strong> Cross-system BPMN 2.0 Call Activities, 6-layer L0–L5 health checks, Z3 formal proofs, NIST SP 800-53 controls, synthetic <code>control</code> cohort tracer vs. operational baselines, using <code>panoramic_view</code> + <code>panoramic verify z3|diagrams</code>.</li>
  <li><strong><a href="https://github.com/phalanxduel/phalanxduel">Phalanx Duel</a> (<a href="https://phalanxduel.com/panoramic-orbit/">phalanxduel.com</a>):</strong> Server-authoritative 8-phase combat state machine, SHA-256 hash-chained Postgres ledger, Go <code>duel-cli</code> on <code>panoramic-go</code>, Fastify server on <code>@panoramicviewlabs/core</code>, Z3 verification via <code>panoramic verify z3</code>, and 90-day living diagram freshness gates.</li>
  <li><strong><a href="https://github.com/just3ws/zdots">zdots</a>:</strong> Personal OS control plane emitting <code>panoramic.event.v1</code> from local media ingestion, enforcing <code>zdots-graph-audit</code> with Ruby 4 <code>Prism</code> AST reconciliation, and checking repository D2 architecture via <code>panoramic verify diagrams</code>.</li>
</ul>
