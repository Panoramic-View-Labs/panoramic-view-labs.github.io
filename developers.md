---
layout: default
title: For Developers
description: Open specs, OpenTelemetry Collector recipes, Z3 pre-deploy proofs, and standard-library bindings across Go, TypeScript, Ruby, Python, and SQL.
image: /assets/images/og-developers.png
---

<section class="hero">
  <p class="eyebrow">Developer &amp; Architecture Hub</p>
  <h1>Concepts first. Native OpenTelemetry and standard-library bindings second.</h1>
  <p class="lede">Every Panoramic View pattern works with standard OpenTelemetry collectors and database views. Adopt only the layer you need across Go, TypeScript, Ruby, Python, shell scripts, and PostgreSQL.</p>
  <div class="cta-row">
    <a class="btn primary" href="{{ '/cookbook/' | relative_url }}">Start Zero-SDK (Cookbook)</a>
    <a class="btn" href="{{ '/viewer/?preset=comparison' | relative_url }}">Launch Live Evidence Viewer</a>
    <a class="btn" href="https://github.com/panoramicviewlabs/spec" target="_blank" rel="noopener">Read the Open Spec</a>
  </div>
</section>

<section aria-labelledby="specs-heading">
  <h2 id="specs-heading">Core Specifications &amp; Tools</h2>
  <p class="section-lead">Follow the exact thread from causal system theory to SQL contracts, collector recipes, and AI-assisted sensemaking.</p>
  <div class="cards">
    <article class="card">
      <p class="card-tag">Zero Rewrite</p>
      <h3><a href="{{ '/cookbook/' | relative_url }}">Zero-SDK Cookbook</a></h3>
      <p>Map HTTP, queue, and shell boundaries onto existing OTel Collectors with OTTL transforms and tail-based sampling, without adding SDK dependencies.</p>
    </article>
    <article class="card">
      <p class="card-tag">AI Reasoning</p>
      <h3><a href="{{ '/sensemaking/' | relative_url }}">Agent Sensemaking (Pavel)</a></h3>
      <p>Integrate coding agents (Antigravity, Codex, Claude Code, Gemini CLI, OMP) with Groma, Graphify, and 1:1 runtime pair evidence.</p>
    </article>
    <article class="card">
      <p class="card-tag">State &amp; Proof</p>
      <h3><a href="{{ '/system-as-machine/' | relative_url }}">System-as-Machine</a></h3>
      <p>Align Expected, Encoded, and Observed accounts into finite state machines backed by Z3 satisfiability checks before rollout.</p>
    </article>
    <article class="card">
      <p class="card-tag">Timing &amp; Drops</p>
      <h3><a href="{{ '/gates-and-waits/' | relative_url }}">Gates &amp; Waits</a></h3>
      <p>Classify admission barriers, intentional waits, silent drops, and timeout thresholds using causal sequence ordering.</p>
    </article>
    <article class="card">
      <p class="card-tag">Contracts</p>
      <h3><a href="{{ '/semconv/' | relative_url }}">Semantic Conventions</a></h3>
      <p>Inspect Draft 2020-12 JSON Schemas, open semantic attributes (<code>panoramic.*</code>), and SLO boundary rules.</p>
    </article>
    <article class="card">
      <p class="card-tag">Live Data</p>
      <h3><a href="{{ '/experiments/' | relative_url }}">Experiments &amp; Proof Lab</a></h3>
      <p>Inspect calibrated outputs across operational and control cohorts, Z3 verdicts, and OTLP PostgreSQL projection tables.</p>
    </article>
  </div>
</section>

<section aria-labelledby="repos-heading">
  <h2 id="repos-heading">Open-Source Polyglot Stack</h2>
  <p class="section-lead">Thin, idiomatic adapters implementing the shared contracts under Apache-2.0 / MIT licensing.</p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Repository</th>
          <th>Ecosystem</th>
          <th>Role</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><a href="https://github.com/panoramicviewlabs/spec" target="_blank" rel="noopener"><code>panoramicviewlabs/spec</code></a></td>
          <td>JSON Schema · Z3 · D2 · OTel Semconv</td>
          <td>Canonical contracts, formal invariants, Proof Lab, and Wave DAG backlog</td>
        </tr>
        <tr>
          <td><a href="https://github.com/panoramicviewlabs/panoramic-go" target="_blank" rel="noopener"><code>panoramicviewlabs/panoramic-go</code></a></td>
          <td>Go 1.24 · CLI · OTLP</td>
          <td>Core Go SDK, <code>panoramic verify</code> CLI, native OTLP ingestor, shell shim</td>
        </tr>
        <tr>
          <td><a href="https://github.com/panoramicviewlabs/panoramic-pg" target="_blank" rel="noopener"><code>panoramicviewlabs/panoramic-pg</code></a></td>
          <td>PostgreSQL 17 · SQL Views</td>
          <td>Append-only event ledger, immutability triggers, <code>v_boundary_pairs</code> calibration views</td>
        </tr>
        <tr>
          <td><a href="https://github.com/panoramicviewlabs/panoramic-ts" target="_blank" rel="noopener"><code>panoramicviewlabs/panoramic-ts</code></a></td>
          <td>TypeScript · Node.js</td>
          <td>OTel span bridge, structured JSONL emitter, portable 4D UI components</td>
        </tr>
        <tr>
          <td><a href="https://github.com/panoramicviewlabs/panoramic-rb" target="_blank" rel="noopener"><code>panoramicviewlabs/panoramic-rb</code></a></td>
          <td>Ruby · Rails</td>
          <td>Gem and Rack/Rails middleware for boundary pairing and exception framing</td>
        </tr>
        <tr>
          <td><a href="https://github.com/panoramicviewlabs/panoramic-py" target="_blank" rel="noopener"><code>panoramicviewlabs/panoramic-py</code></a></td>
          <td>Python</td>
          <td><code>contextvars</code> carrier propagation, JSONL writer, subprocess environment handoff</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section aria-labelledby="quickstart-heading">
  <h2 id="quickstart-heading">Verify Locally &amp; Install Agent Skills</h2>
  <p class="section-lead">Run the container-free Proof Lab, replay the 8 livestream rewatch chapters, or install the canonical Pavel and System Cartography skills into your coding agent.</p>
  <pre><code>git clone https://github.com/panoramicviewlabs/spec.git &amp;&amp; cd spec
make proof-lab
make livestream</code></pre>
  <pre><code># Skills CLI / skills.sh ecosystem
npx skills add panoramicviewlabs/spec

# Claude Code plugin marketplace
/plugin marketplace add panoramicviewlabs/spec
/plugin install panoramic-view@panoramicviewlabs</code></pre>
  <p><a href="{{ '/livestream/' | relative_url }}">Open the 90-Minute Livestream &amp; Rewatch Masterclass Script →</a> · <a href="{{ '/.well-known/skills/index.json' | relative_url }}">Discovery Index (<code>.well-known/skills/index.json</code>)</a></p>
</section>
