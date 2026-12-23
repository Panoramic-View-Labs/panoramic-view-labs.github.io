---
layout: default
title: "Phalanx Duel: Pipeline & Telemetry Board"
description: "Watch telemetry pulse across Phalanx Duel's 4 layers to derive players, MCTS bot decisions, nested phases, and the 2x4 board live."
---

{% include view_nav.html %}

<section class="hero">
  <p class="eyebrow">Live Case Study · Event-Sourced Layer Telemetry</p>
  <h1>Phalanx Duel <span class="headline-ember">Pipeline &amp; Telemetry-Derived Board</span></h1>
  <p class="lede">
    Can you derive every player's health, board shape, active phase, and bot MCTS decisions purely from telemetry pulsing across system layers? Step through this live playthrough (or load your own <code>panoramic.jsonl</code>) to watch signals move across Client/Bot, MatchActor, Engine State Machine, and Ledger while constructing the dual 2x4 arena below.
  </p>
  <div class="cta-row">
    <a class="btn primary" href="#phalanxVisualizer">Jump to Live Playthrough</a>
    <a class="btn" href="{{ '/4d-plus/' | relative_url }}">Back to 4D+ Orbit</a>
    <a class="btn" href="{{ '/viewer/?preset=phalanx' | relative_url }}">Inspect Phalanx Control Cohort</a>
  </div>
</section>

<div id="phalanxVisualizer"></div>

<section aria-labelledby="phalanx-how-heading">
  <h2 id="phalanx-how-heading">How This Telemetry Map Works Without Cheating</h2>
  <div class="cards cols-2">
    <article class="card">
      <p class="card-tag">Pure Event-Sourced Derivation</p>
      <h3>Board Shape Comes From Signals, Not Cached State</h3>
      <p>The 2x4 boards start completely blank. Every card deployed, promoted, damaged, or destroyed on the canvas is computed strictly by folding <code>match.bootstrap</code>, <code>game.deploy</code>, <code>game.combat.step</code>, and <code>game.reinforce.action</code> up to your active time cursor.</p>
    </article>
    <article class="card">
      <p class="card-tag">Bot Telemetry Transparency</p>
      <h3>Seeing MCTS Decisions Before Engine Commit</h3>
      <p>Before <code>MatchActor</code> applies a bot turn, <code>computeBotAction</code> emits a <code>bot.decision</code> record carrying strategy, tier, seed, MCTS iteration budget, candidate rollout scores, and the target column so bot intent lights up the board before state commits.</p>
    </article>
  </div>
</section>

<script type="module">
  import { mountPhalanxVisualizer } from "{{ '/assets/js/panoramic-phalanx.js' | relative_url }}";
  mountPhalanxVisualizer(document.getElementById("phalanxVisualizer"), {
    realMatchUrl: "{{ '/assets/data/phalanx-real-match.jsonl' | relative_url }}"
  });
</script>
