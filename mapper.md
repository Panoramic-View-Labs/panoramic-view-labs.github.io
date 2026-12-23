---
layout: default
title: "4D Query Mapper & Gear-Ratio Sampling Lab"
description: "Interactive 4D query generator across systems, time windows, and feature flags, paired with a meshed gear-ratio simulator showing why outer-wheel head sampling hides fast inner failures."
---

{% include view_nav.html %}

<section class="hero">
  <p class="eyebrow">Modeling, Filtering &amp; Sampling Clarity</p>
  <h1>4D Query Mapper &amp; <span class="headline-ember">Gear-Ratio Sampling Lab</span></h1>
  <p class="lede">
    Why does low outer-wheel sampling erase fast inner-wheel failures during a feature-flag rollout? And why does naive 100% high-frequency capture drown systems in noise instead of clarifying behavior? Experiment live with the gear-ratio simulator below, then generate real OpenTelemetry Collector, PostgreSQL, and CLI mappings across processes, time, and flag variants.
  </p>
  <div class="cta-row">
    <a class="btn primary" href="#gear-lab">Run Gear-Ratio Simulator</a>
    <a class="btn" href="#query-mapper">Open 4D Query &amp; Mapping Generator</a>
    <a class="btn" href="{{ '/4d-plus/' | relative_url }}">Back to 4D+ Live Dashboard</a>
  </div>
</section>

<div id="pvlMapperRoot"></div>

<section class="video-stage" aria-labelledby="mapper-video-heading" style="margin-block: 1.5rem;">
  <h2 id="mapper-video-heading" style="margin-top:0;">Walkthrough Short: Gear-Ratio Sampling, Feature Flags &amp; 4D Query Mapping</h2>
  <figure class="demo-video">
    <video controls preload="metadata" playsinline poster="{{ '/assets/video/short-4d-mapper-gear-sampling-poster.png' | relative_url }}" style="max-width:420px;height:auto;">
      <source src="{{ '/assets/video/short-4d-mapper-gear-sampling.mp4' | relative_url }}" type="video/mp4">
      Your browser does not support HTML5 video. <a href="{{ '/assets/video/short-4d-mapper-gear-sampling.mp4' | relative_url }}">Download 9:16 Short (MP4)</a>.
    </video>
    <figcaption class="meta">Recorded 9:16 vertical Short against live /mapper/ and /4d-plus/ (53 production nodes streamed over loopback CORS) · Narration by Mike Hall (synthesized voice).</figcaption>
  </figure>
</section>

<section id="untangling-concepts" aria-labelledby="untangle-heading">
  <h2 id="untangle-heading">Untangling the Sampling &amp; Feature-Flag Paradox</h2>
  <p class="section-lead">Your gear-ratio analogy pinpoints the exact failure mode of conventional telemetry. Here is how Panoramic View maps that mechanical intuition onto distributed observability and highlights the extra constraints that matter in production.</p>

  <div class="cards cols-2">
    <article class="card">
      <p class="card-tag">1. Step-Down Aliasing (Nyquist Under-Sampling)</p>
      <h3>Outer Wheel Head Sampling Blinds the Inner Pinion</h3>
      <p>When a slow ingress layer head-samples at <code>1%</code> and an asynchronous worker runs <code>20x</code> faster inside, step-down ratios starve inner branches. Combine a <code>5%</code> feature-flag rollout with <code>1%</code> head sampling and only <strong>1 in 2,000</strong> traces crosses the new branch, hiding a <code>4%</code> inner defect behind flat HTTP <code>200</code> green.</p>
    </article>

    <article class="card">
      <p class="card-tag">2. Why Binding Raw Hz Is Not Enough</p>
      <h3>Bind to Meshing Seams, Not Just Clock Speed</h3>
      <p>Cranking sampling to match the fastest loop everywhere preserves truth at the cost of massive noise. The missing bridge is <strong>event-driven boundary pairing</strong>: emit lightweight marks at the teeth where gears mesh (<code>ingress</code>, <code>handoff</code>, <code>egress</code>, <code>error</code>), keep <code>100%</code> in memory briefly, and filter by <em>outcome and flag cohort</em> at the tail.</p>
    </article>

    <article class="card">
      <p class="card-tag">3. Five Production Traps People Miss</p>
      <h3>What Head Sampling &amp; Flat Dashboards Hide</h3>
      <ul style="margin: 0.4rem 0 0; padding-left: 1.15rem; color: var(--muted);">
        <li><strong>Async Flag Propagation:</strong> Edge flag variants (<code>flag.checkout_v2=B</code>) must ride W3C <code>traceparent</code>/baggage into queues, or inner workers never know which variant spawned them.</li>
        <li><strong>Compound Flag Ratios:</strong> Two nested <code>10%</code> and <code>5%</code> flags multiply down to <code>0.5%</code> effective exposure before any sampler runs.</li>
        <li><strong>Denominators &amp; Fake Zeroes:</strong> Down-sampled rates are meaningless unless the kept event carries its effective sampling denominator, and empty buckets explicitly return <code>NO DATA</code>.</li>
        <li><strong>Grey Wait vs. Spin:</strong> Inner gears stall waiting on locks or approvals (<code>wait_ms</code>) even while CPU <code>duration_ms</code> looks fast.</li>
        <li><strong>Dead Flag Branches:</strong> Intersecting AST branches (Encoded) against runtime hits (Observed) exposes stale flags with zero hits over 30 days.</li>
      </ul>
    </article>

    <article class="card">
      <p class="card-tag">4. Panoramic View Purpose &amp; Clarity</p>
      <h3>System Purpose Made Auditable</h3>
      <p>The purpose of Panoramic View is not collecting more telemetry. It is answering three concrete questions across every service, commit, and feature flag: <strong>Did real intent arrive?</strong> <strong>Where did it wait or branch?</strong> <strong>Did every opened obligation close cleanly or fail explicitly?</strong></p>
    </article>
  </div>
</section>

<script type="module">
  import { mountPanoramicMapper } from "{{ '/assets/js/panoramic-mapper.js' | relative_url }}";
  mountPanoramicMapper(document.getElementById("pvlMapperRoot"));
</script>
