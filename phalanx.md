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
    <a class="btn" href="#phalanx-video-heading">Watch 16:9 Demo + Short</a>
    <a class="btn" href="https://www.just3ws.com/2026/12/23/deriving-a-game-board-and-bot-decisions-from-layer-telemetry.html" target="_blank" rel="noopener">Read Companion Essay</a>
    <a class="btn" href="{{ '/4d-plus/' | relative_url }}">Back to 4D+ Orbit</a>
  </div>
</section>

<div id="phalanxVisualizer"></div>

<section class="video-stage" aria-labelledby="phalanx-video-heading">
  <h2 id="phalanx-video-heading" style="margin-top:0;">Video Walkthrough: Deriving a Phalanx Duel Board From Layer Telemetry</h2>
  <p class="section-lead">Follow a live playthrough from blank `2x4` silhouettes through MCTS bot decisions, gate interrupts, combat cascade overflow, and 682 folded real MatchActor records.</p>
  <figure class="demo-video">
    <video controls preload="metadata" playsinline poster="{{ '/assets/video/phalanx-duel-layer-telemetry-poster.png' | relative_url }}">
      <source src="{{ '/assets/video/phalanx-duel-layer-telemetry-16x9.mp4' | relative_url }}" type="video/mp4">
      <track kind="captions" src="{{ '/assets/video/phalanx-duel-layer-telemetry-16x9.vtt' | relative_url }}" srclang="en" label="English captions" default>
      Your browser does not support HTML5 video. <a href="{{ '/assets/video/phalanx-duel-layer-telemetry-16x9.mp4' | relative_url }}">Download 16:9 Walkthrough (MP4)</a>.
    </video>
    <figcaption class="meta">16:9 Deep Dive (56s) · <a href="https://youtu.be/PY3MDLjjV0A" target="_blank" rel="noopener">Watch on YouTube</a> · <a href="https://youtube.com/shorts/zmAAIAcNEX8" target="_blank" rel="noopener">Watch 9:16 Short</a> (<a href="{{ '/assets/video/short-phalanx-duel-board-derived-9x16.mp4' | relative_url }}">MP4</a>) · <a href="https://www.just3ws.com/2026/12/23/deriving-a-game-board-and-bot-decisions-from-layer-telemetry.html" target="_blank" rel="noopener">Companion Essay on just3ws.com</a> · Narration by Mike Hall (synthesized voice).</figcaption>
  </figure>
</section>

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
