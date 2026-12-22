---
layout: default
title: Overview
description: Turn silent drops, split traces, and conflicting system accounts into a navigable map using standard OpenTelemetry attributes and fail-closed contracts.
---

<section class="hero">
  <p class="eyebrow">From Blind Firefighting to a Navigable Map</p>
  <h1>See What Your System Actually Does</h1>
  <p class="lede">
    Dashboards report <code>HTTP 200</code> while real requests quietly drop. Distributed traces snap at queue and gateway seams. Synthetic probes poison production latency averages. Stakeholders, source code, and production telemetry tell three conflicting stories.
  </p>
  <p>
    <strong>Panoramic View Labs</strong> turns those blind spots into a concrete, repeatable map: pair every ingress with an explicit outcome, propagate one durable workflow identity across languages and queues, quarantine synthetic traffic in its own cohort, and verify transitions before deployment. Take the concepts with vanilla OpenTelemetry; no custom SDK lock-in required.
  </p>
  <div class="cta-row">
    <a class="btn primary" href="{{ '/with-vs-without/' | relative_url }}">See the Delta: With vs. Without</a>
    <a class="btn" href="{{ '/cookbook/' | relative_url }}">Adopt Zero-SDK (Cookbook)</a>
    <a class="btn" href="{{ '/sensemaking/' | relative_url }}">Agent Sensemaking (Pavel)</a>
    <a class="btn" href="{{ '/viewer/' | relative_url }}">Open Live Evidence Viewer</a>
    <a class="btn" href="{{ '/series/' | relative_url }}">Video Series: Blinkenlights</a>
  </div>
</section>

<h2>Your Problem, Turned Into a Map</h2>

<div class="cards">
  <div class="card">
    <h3>1. Catch Silent Middle Drops</h3>
    <p>When middleware drops a request before error handlers fire, averages stay green. Pair outer seams (<code>ingress</code> ↔ <code>egress</code> / <code>gate</code> / <code>error</code>) with a shared <code>pair_id</code> so unclosed work lights up immediately.</p>
  </div>
  <div class="card">
    <h3>2. Keep Causal Context Across Queues</h3>
    <p>Attach one durable <code>panoramic.journey.id</code> and <code>panoramic.run.id</code> alongside W3C <code>traceparent</code> so background workers, CLI steps, retries, and SQL ledgers join on one timeline.</p>
  </div>
  <div class="card">
    <h3>3. Never Let Drills Poison Baselines</h3>
    <p>Tag load tests, synthetics, and fault injections with <code>cohort=control</code>. Production SLOs stay honest, and empty windows surface cleanly as <code>NO DATA</code> instead of fake green.</p>
  </div>
  <div class="card">
    <h3>4. Prove Before You Ship</h3>
    <p>Check state-machine transitions and boundary closure with Z3 SMT invariants (<code>panoramic verify z3</code>) and track active work vs. review wait time (<code>panoramic.gate.v1</code>).</p>
  </div>
</div>

<h2>Three Accounts of One System</h2>

<p>Confusion persists when teams mistake one lens for the whole machine. A useful system map keeps all three side by side so contradictions stay visible:</p>

<div class="cards">
  <div class="card">
    <h3>1. What People Expect</h3>
    <p>The customer journey, policy SLA, and ownership boundaries stakeholders believe the system fulfills from left (ingress intent) to right (verified outcome).</p>
  </div>
  <div class="card">
    <h3>2. What Code Enforces</h3>
    <p>Exact codepoints, state machines, database constraints, and dependency touch sets down through UI, middleware, binaries, storage, and compute.</p>
  </div>
  <div class="card">
    <h3>3. What Runtime Proves</h3>
    <p>Append-only traces, closed boundary pairs, cohort percentiles, and explicit unknowns reconciled continuously against intent.</p>
  </div>
</div>

<h2>How Teams Adopt It (Zero Lock-In Path)</h2>

<ul>
  <li><strong>Start with vanilla OpenTelemetry (<a href="{{ '/cookbook/' | relative_url }}">Cookbook</a>):</strong> Add standard <code>panoramic.*</code> attributes to existing OTLP spans or enrich traffic at the Collector edge via OTTL <code>transform</code> rules without adding a single package dependency.</li>
  <li><strong>Inspect and prove locally:</strong> Project collector traces via <code>panoramic otel-project</code> into append-only PostgreSQL views (<code>v_boundary_pairs</code>, <code>v_cohort_calibration</code>, <code>v_run_waterfall</code>) or inspect JSONL streams directly in the <a href="{{ '/viewer/' | relative_url }}">browser viewer</a>.</li>
  <li><strong>Optional thin adapters:</strong> When teams want typed helpers, adopt the idiomatic stdlib-first packages below (Go, TypeScript, Ruby/Rails, Python, or PostgreSQL) or run the 15-minute <a href="https://github.com/panoramicviewlabs/spec/tree/main/examples/proof-lab">4-Stage Proof &amp; Teaching Lab</a> (<code>make proof-lab</code>).</li>
</ul>

<h2>Repositories &amp; Contracts</h2>

<table>
  <thead>
    <tr><th>Repository</th><th>Role</th><th>Native Conventions</th></tr>
  </thead>
  <tbody>
    <tr><td><a href="https://github.com/panoramicviewlabs/spec"><code>spec</code></a></td><td>Single source of truth</td><td><code>semconv/panoramic.yaml</code>, Draft 2020-12 JSON Schemas, Zero-SDK &amp; 4-Stage Proof Labs</td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-go"><code>panoramic-go</code></a></td><td>Go SDK, CLI &amp; shell shim</td><td><code>context.Context</code> carrier, <code>panoramic emit</code> / <code>otel-project</code> / <code>ingest-pg</code> / <code>verify</code></td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-ts"><code>panoramic-ts</code></a></td><td>TypeScript core &amp; UI</td><td>Zero-dep ESM helpers, OTel bridge, JSONL sink, portable browser projections</td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-rb"><code>panoramic-rb</code></a></td><td>Ruby gem &amp; Rails adapter</td><td>Pure Ruby calibration/SLO evaluator + opt-in <code>ActiveRecordAppendOnly</code></td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-py"><code>panoramic-py</code></a></td><td>Python package</td><td>Python 3.11+ <code>contextvars</code>, subprocess env handoff, JSONL &amp; OTel helpers</td></tr>
    <tr><td><a href="https://github.com/panoramicviewlabs/panoramic-pg"><code>panoramic-pg</code></a></td><td>PostgreSQL schema contract</td><td>Append-only DDL, immutability triggers, run/pair/cohort/gate SQL analytical views</td></tr>
  </tbody>
</table>

<figure class="diagram">
  <img src="{{ '/assets/diagrams/roadmap-dag.svg' | relative_url }}" alt="Panoramic View Labs specification, language adapter, and proof-lab dependency DAG" />
  <figcaption>Open implementation dependency map tracked in <a href="https://github.com/panoramicviewlabs/spec/blob/main/docs/diagrams/roadmap-dag.d2"><code>spec/docs/diagrams/roadmap-dag.d2</code></a>.</figcaption>
</figure>

<p style="color:var(--muted); font-size:0.95rem;">
  Looking for the field studies behind these invariants? Browse the <a href="{{ '/experiments/' | relative_url }}">Field Experiments &amp; Case Studies</a> archive.
</p>
