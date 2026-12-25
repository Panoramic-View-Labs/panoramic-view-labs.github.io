---
layout: default
title: Agent Integration & Sensemaking Guide
description: Practical guide for AI agents integrating with Pavel across harnesses to derive candidate ingress, egress, interrupt, and shared state-transition instrumentation grounded in production reality.
---

<section class="hero">
  <p class="eyebrow">Named Agent Integration · Human-Led Sensemaking</p>
  <h1>Integrating Agents With Pavel for System Sensemaking</h1>
  <p class="lede">
    AI agents can explore discrete workflows alongside a human engineer, surface hidden gaps between expectation and production telemetry, and derive concrete <code>ingress</code>, <code>egress</code>, interrupt, and state-transition candidates without inventing disconnected abstractions.
  </p>
  <div class="cta-row">
    <a class="btn primary" href="https://github.com/panoramicviewlabs/spec/blob/main/docs/agent-sensemaking-guide.md" target="_blank" rel="noopener">Canonical Spec Guide</a>
    <a class="btn" href="{{ '/cookbook/' | relative_url }}">Zero-SDK Cookbook</a>
    <a class="btn" href="{{ '/with-vs-without/' | relative_url }}">With vs. Without</a>
  </div>
</section>

<h2>1. Install &amp; Connect Any Named Agent to Pavel</h2>

<p>Install the canonical skills directly from GitHub or HTTP discovery into your coding agent harness:</p>

<pre><code># Agent Skills CLI (skills.sh)
npx skills add panoramicviewlabs/spec

# Claude Code plugin marketplace
/plugin marketplace add panoramicviewlabs/spec
/plugin install panoramic-view@panoramicviewlabs</code></pre>

<p>Agents running under <strong>Antigravity (<code>agy</code>)</strong>, <strong>Codex CLI (<code>codex</code>)</strong>, <strong>Claude Code (<code>claude</code>)</strong>, <strong>Gemini CLI (<code>gm</code>)</strong>, or <strong>Oh-My-Pi (<code>zomp</code>)</strong> share one operational contract (<a href="{{ '/.well-known/skills/index.json' | relative_url }}">skills discovery index</a>):</p>

<ul>
  <li><strong>Shared Role Skill (<code>.agents/skills/panoramic-view/SKILL.md</code>):</strong> Defines <strong>Pavel</strong>'s read-only guardrails, cohort rules, and candidate derivation protocol cleanly across harnesses.</li>
  <li><strong>Schemas &amp; Semconv (<code>panoramicviewlabs/spec</code>):</strong> Binds recommendations to Draft 2020-12 contracts (<code>panoramic.event.v1</code>, <code>panoramic.catalog.v1</code>, <code>panoramic.gate.v1</code>, <code>panoramic.proof.v1</code>).</li>
  <li><strong>Feedback &amp; Recommendations (<code>zdots-ctx</code> / <code>ctx-mcp</code> / <code>zdots-issue</code>):</strong> Hydrates prior lessons, files friction tagged by <code>--reporter</code>, and inspects <code>zdots-ctx recommend</code> alongside <code>~/.config/adots/handoffs/</code>.</li>
</ul>

<h2>2. Sensemaking Discrete Workflows: Finding Candidate Seams</h2>

<ol>
  <li><strong>Start with conversation and stated narrative:</strong> Capture or load the workflow's <code>narrative</code> contract (<code>stated_purpose</code>, <code>promise</code>, <code>consequence_if_broken</code>, <code>acceptable_interrupts</code> in <code>panoramic.catalog.v1</code>) so the reason the process exists is explicit before inspecting runtime mechanics.</li>
  <li><strong>Inspect implemented reality via Groma and Graphify:</strong> Run <code>groma scan --plain</code>, <code>groma lint --plain</code>, and <code>groma find</code> to locate C4 containers, Conway ownership boundaries, and flows; run <code>graphify query --dfs</code>, <code>graphify path</code>, and <code>graphify affected</code> on <code>graphify-out/graph.json</code> to verify real AST call paths (<code>EXTRACTED</code> vs. <code>INFERRED</code>) and blast radius alongside live OTLP spans (<code>panoramic otel-project</code>, linked via <code>panoramic.narrative.ref</code>).</li>
  <li><strong>Evaluate stated narrative vs. observed tension:</strong> Compare what the process says it exists to guarantee against runtime reality (<code>panoramic.narrative.tension</code>: <code>aligned</code>, <code>broken_promise</code>, <code>unaccounted_delay</code>, <code>silent_drift</code>, <code>stale_narrative</code>) so human and agent can discuss whether the code broke its promise or the narrative itself drifted.</li>
  <li><strong>Target the shared state-transition seam:</strong> When a process transitions from <code>State A</code> to <code>State B</code>, the validated state change is both the closure of <code>State A</code> and the <strong><code>ingress</code> to <code>State B</code></strong>. Carrying <code>journey_id</code>, <code>run_id</code>, and <code>correlation_id</code> across that shared commit seam prevents failures between states from vanishing.</li>
  <li><strong>Classify interrupts and errors explicitly:</strong> Model early cancellations, timeouts, dead-letters, and human hold gates with <code>boundary.role = "error"</code> or <code>gate.disposition</code> (<code>held</code>, <code>deferred</code>, <code>rejected</code>, <code>failed</code>).</li>
</ol>

<h2>3. One Ingress Per Egress in a Pair (Distributed Goal Invariant)</h2>

<div class="cards" style="grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
  <div class="card">
    <h3>Multiple Paths Share <code>journey_id</code></h3>
    <p>A real process can accept multiple distinct ingresses (web, webhook, CLI backfill) and terminate at multiple egresses or interrupts aligned to the same business goal. Share <code>panoramic.journey.id</code> across the lifecycle, while issuing a dedicated <code>pair_id</code> per resolved ingress-to-egress instance.</p>
  </div>
  <div class="card">
    <h3>Strict <code>1:1</code> Default Per <code>pair_id</code></h3>
    <p><code>panoramic.v_boundary_pairs</code> evaluates seam closure per <code>boundary_pair_id</code> (one <code>ingress</code> paired to one <code>egress</code> or <code>error</code>). For distributed egress decisions, keep one outer <code>1:1</code> pair around the goal and spawn nested child runs (<code>parent_run_id</code>, shared <code>correlation_id</code>, child <code>pair_id</code> per branch), using <strong>OTel Span Links</strong> when <code>N:1</code> batching or quorum joins occur.</p>
  </div>
</div>

<h2>4. Anchoring Recommendations &amp; Classic Extensions</h2>

<ul>
  <li>Pin every candidate boundary or gate to verified <code>path:start_line..end_line</code> anchors via <code>panoramic.catalog.v1</code> (<code>lifecycle: "candidate"</code>) and check parity with <code>panoramic verify catalog</code>; draft architectural flows in <code>groma</code> (<code>groma draft</code> -&gt; <code>groma accept</code>).</li>
  <li>Validate state-transition completeness using Z3 (<code>panoramic verify z3</code>) and prototype boundary emission via stock OTLP attributes (<code>panoramic otel-project</code>) before introducing package dependencies.</li>
  <li>Apply tail-based sampling (retaining <code>100%</code> of <code>control</code>, error, and unclosed pairs), dead-man timeout sweepers, and static-to-runtime process-mining diffs to catch silent production drift early.</li>
  <li>Record verified patterns with <code>zdots-ctx add-lesson</code> and open gaps via <code>zdots-issue --reporter &lt;agent&gt;</code> so subsequent human and agent sessions build on a verified map.</li>
</ul>

<h2>5. Practical Order for Reliable Agent Environments</h2>

<p>To keep coding agents grounded as velocity grows, earn trust from the environment outward instead of piling fragile prose rules onto an unverified codebase. Inspired by Lauren Tan's AI Engineer CODE talk (<a href="https://www.youtube.com/watch?v=O_zcc6Xl12g" target="_blank" rel="noopener">All Code Is Slop (Except Mine)</a>) and aligned with Panoramic View's three truth accounts, follow this operational order:</p>

<ol>
  <li><strong>Clarify the system and the question:</strong> Compare the intended workflow against the implemented codebase and observed runtime behavior before instrumenting or changing code. Do not assume the initial problem framing is right.</li>
  <li><strong>Turn repeated corrections into checks:</strong> Prefer a schema, unit test, lint rule, or seam contract over another markdown instruction agents must remember, keeping prose rules only for judgment calls.</li>
  <li><strong>Treat model critique as review input:</strong> A second model family can surface helpful blind spots, but model agreement is not evidence. Accept findings only when confirmed against source code, schemas, traces, tests, or formal proofs.</li>
  <li><strong>Inspect artifacts and runtime behavior:</strong> Review screenshots, trace waterfalls, terminal logs, cohort baselines (<code>cohort=control</code> vs. <code>operational</code>), and explicit gate dispositions (<code>held</code>, <code>deferred</code>, <code>rejected</code>, <code>failed</code>, and <code>NO DATA</code>) rather than trusting single pass/fail checkboxes or self-reported metrics.</li>
  <li><strong>Automate in layers:</strong> Harden the inner verification loop first; expand automation only as failure modes become observable and manageable, keeping human judgment at consequential one-way-door decisions.</li>
</ol>

<p><strong>Source qualification:</strong> Secondary exploration prompts (such as adversarial "hostile judge" framing or "10x better" ambition exercises popularized in derivative summaries) are useful brainstorming tools, not empirical proof or prescribed method. Map the gap, make the relevant behavior checkable, inspect the runtime evidence, then widen trust based on observed results.</p>
