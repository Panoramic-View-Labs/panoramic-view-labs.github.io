---
layout: default
title: Zero-SDK & Collector OTTL Cookbook
description: Adopt Panoramic View using stock OpenTelemetry and standard libraries alone, with no custom PVL packages required.
---

<section class="hero">
  <p class="eyebrow">100% Concepts · 0% Package Lock-In</p>
  <h1>Zero-SDK &amp; Collector OTTL Cookbook</h1>
  <p class="lede">
    You do not need any <code>panoramic-*</code> library to adopt Panoramic View. Attach plain OpenTelemetry resource or span attributes at the source (or enrich existing spans at the <strong>OTel Collector</strong> edge with OTTL) and project directly into PostgreSQL or the portable browser viewer.
  </p>
  <div class="cta-row">
    <a class="btn primary" href="https://github.com/panoramicviewlabs/spec/tree/main/examples/zero-sdk" target="_blank" rel="noopener">Browse Verified Runnable Snippets</a>
    <a class="btn" href="{{ '/semconv/' | relative_url }}">Full Semconv Reference</a>
    <a class="btn" href="{{ '/viewer/' | relative_url }}">Open Live Evidence Viewer</a>
  </div>
</section>

<h2>Minimum Attribute Contract</h2>

<table>
  <thead>
    <tr><th>OTLP Attribute</th><th>Purpose</th><th>Example</th></tr>
  </thead>
  <tbody>
    <tr><td><code>panoramic.journey.id</code></td><td>Durable business workflow identity across async hops</td><td><code>j-order-9841</code></td></tr>
    <tr><td><code>panoramic.run.id</code></td><td>Execution attempt key (falls back to <code>traceId</code>)</td><td><code>run-attempt-1</code></td></tr>
    <tr><td><code>panoramic.cohort</code></td><td>Isolate synthetic/chaos probes from prod baselines</td><td><code>operational</code> | <code>control</code></td></tr>
    <tr><td><code>panoramic.boundary.role</code></td><td>Mark explicit seam closure</td><td><code>ingress</code> | <code>handoff</code> | <code>egress</code> | <code>error</code></td></tr>
    <tr><td><code>panoramic.boundary.pair_id</code></td><td>Connect opening and closing markers across queues</td><td><code>pair-order-9841</code></td></tr>
    <tr><td><code>panoramic.gate.id</code> / <code>disposition</code></td><td>Track work vs. waiting time at approval gates</td><td><code>risk_check</code> / <code>continued</code></td></tr>
  </tbody>
</table>

<h2>Collector-Edge Enrichment (Zero App Changes via OTTL)</h2>

<p>Validated against <code>otelcol-contrib v0.165.0 validate</code> (<a href="https://github.com/panoramicviewlabs/spec/blob/main/examples/zero-sdk/otel-collector-edge.yaml"><code>examples/zero-sdk/otel-collector-edge.yaml</code></a>):</p>

<pre><code>processors:
  transform/panoramic_edge:
    error_mode: ignore
    trace_statements:
      - context: span
        statements:
          - set(attributes["panoramic.cohort"], "operational") where attributes["panoramic.cohort"] == nil
          - set(attributes["panoramic.cohort"], "control") where resource.attributes["deployment.environment.name"] == "canary" or attributes["synthetic.probe"] == true
          - set(attributes["panoramic.boundary.role"], "ingress") where attributes["http.route"] != nil and attributes["panoramic.boundary.role"] == nil
          - set(attributes["panoramic.outcome"], "error") where status.code == STATUS_CODE_ERROR and attributes["panoramic.outcome"] == nil</code></pre>

<h2>Tail-Based Collector Sampling (Keep Rare Drops, Sample Happy Paths)</h2>

<p>Head sampling drops rare silent failures at random. Validated against <code>otelcol-contrib v0.165.0 validate</code> (<a href="https://github.com/panoramicviewlabs/spec/blob/main/examples/zero-sdk/otel-collector-tail.yaml"><code>examples/zero-sdk/otel-collector-tail.yaml</code></a>), the collector retains <code>100%</code> of <code>control</code> cohort runs, error outcomes, and boundary error markers while down-sampling steady happy paths:</p>

<pre><code>processors:
  tail_sampling:
    decision_wait: 5s
    policies:
      - name: retain-control-cohort
        type: string_attribute
        string_attribute: { key: panoramic.cohort, values: ["control"] }
      - name: retain-non-ok-outcomes
        type: string_attribute
        string_attribute: { key: panoramic.outcome, values: ["down", "held", "failed", "rejected", "error"] }
      - name: sample-happy-operational
        type: probabilistic
        probabilistic: { sampling_percentage: 10 }</code></pre>

<h2>Zero-Dependency Language Emitters</h2>

<p>All five examples below use standard libraries only and pass <code>make verify-cookbook</code> in <code>spec</code>:</p>

<h3>1. Shell / <code>curl</code> → OTLP HTTP JSON</h3>
<pre><code>curl -sfS -H "Content-Type: application/json" -d '{
  "resourceSpans": [{
    "resource": {"attributes": [{"key": "service.name", "value": {"stringValue": "zero-sdk-curl"}}]},
    "scopeSpans": [{"spans": [{
      "traceId": "4bf92f3577b34da6a3ce929d0e0e4736", "spanId": "00f067aa0ba902b7",
      "name": "edge.ingress", "startTimeUnixNano": "1766435000000000000", "endTimeUnixNano": "1766435000018000000",
      "attributes": [
        {"key": "panoramic.journey.id", "value": {"stringValue": "j-zero-sdk"}},
        {"key": "panoramic.cohort", "value": {"stringValue": "control"}},
        {"key": "panoramic.boundary.pair_id", "value": {"stringValue": "pair-zero-sdk"}},
        {"key": "panoramic.boundary.role", "value": {"stringValue": "ingress"}}
      ]
    }]}]
  }]
}' http://127.0.0.1:4318/v1/traces</code></pre>

<h3>2. Go (<code>encoding/json</code> + <code>net/http</code>)</h3>
<pre><code>// See spec/examples/zero-sdk/go_stdlib.go
"attributes": []any{
  map[string]any{"key": "panoramic.journey.id", "value": map[string]any{"stringValue": "j-zero-sdk"}},
  map[string]any{"key": "panoramic.workflow.id", "value": map[string]any{"stringValue": "zero_sdk.cookbook"}},
  map[string]any{"key": "panoramic.cohort", "value": map[string]any{"stringValue": "control"}},
}</code></pre>

<h3>3. Node.js / TypeScript (<code>fetch</code>)</h3>
<pre><code>// See spec/examples/zero-sdk/node_stdlib.mjs
attributes: [
  { key: "panoramic.journey.id", value: { stringValue: "j-zero-sdk" } },
  { key: "panoramic.cohort", value: { stringValue: "control" } },
  { key: "panoramic.boundary.pair_id", value: { stringValue: "pair-zero-sdk" } },
  { key: "panoramic.boundary.role", value: { stringValue: "handoff" } },
]</code></pre>

<h3>4. Python (<code>json</code> + <code>urllib.request</code>) &amp; 5. Ruby (<code>json</code> + <code>net/http</code>)</h3>
<p>Complete runnable single-file scripts live in <a href="https://github.com/panoramicviewlabs/spec/blob/main/examples/zero-sdk/python_stdlib.py"><code>python_stdlib.py</code></a> and <a href="https://github.com/panoramicviewlabs/spec/blob/main/examples/zero-sdk/ruby_stdlib.rb"><code>ruby_stdlib.rb</code></a>.</p>

<h2>Project Collector Traces Into PostgreSQL &amp; Live Viewer</h2>

<pre><code># Convert standard OTLP traces into panoramic.event.v1 JSONL or load straight into PostgreSQL
panoramic otel-project -file ~/.local/state/zsh/collector-traces.json &gt; events.jsonl
panoramic ingest-pg -otlp -file otlp_traces.json -db postgresql:///my</code></pre>
