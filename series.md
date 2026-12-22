---
layout: default
title: Blinkenlights Video Series
description: Communicating intent through blinkenlights in Season 1 runnable walkthroughs combining bare-metal OTLP collectors, Jaeger v2 traces, PostgreSQL views, Z3 proofs, and live 4D telemetry.
---

{% assign c = site.data.curriculum %}

<section class="hero">
  <p class="eyebrow">{{ c.subtitle }} · Live Telemetry Curriculum</p>
  <h1>{{ c.series_title }}</h1>
  <p class="lede">{{ c.thesis }}</p>
  <div class="cta-row">
    <a class="btn primary" href="{{ c.channel_url }}" target="_blank" rel="noopener">Channel: @just3ws-mike</a>
    <a class="btn" href="{{ '/with-vs-without/' | relative_url }}">Start With: With vs. Without</a>
    <a class="btn" href="{{ '/viewer/?preset=comparison' | relative_url }}">Open Live Evidence Viewer</a>
  </div>
</section>

{% for season in c.seasons %}
<h2>{{ season.name }}</h2>
<p style="color:var(--muted);">{{ season.description }}</p>

<div class="cards" style="grid-template-columns: 1fr; gap: 1.15rem;">
  {% for ep in season.episodes %}
  <article class="card" id="{{ ep.id }}">
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem; align-items:baseline;">
      <span class="eyebrow">Episode {{ ep.episode_number }} · {{ ep.format_label }} · {{ ep.duration_target }}</span>
      {% if ep.youtube_id %}
        <span style="color:var(--ok); font-size:0.85rem; font-weight:600;">Published</span>
      {% else %}
        <span style="color:var(--warn); font-size:0.85rem; font-weight:600;">Runnable Lab Ready (Pre-Recording)</span>
      {% endif %}
    </div>
    <h3 style="margin-top:0.35rem;">{{ ep.title }}</h3>
    <p>{{ ep.summary }}</p>
    <p style="font-size:0.92rem;"><strong>9:16 Short Cut:</strong> {{ ep.short_title }}<br />
       <strong>Blinkenlight Signal:</strong> <code>{{ ep.intent_signal }}</code></p>
    <pre><code>{{ ep.runnable_cmd }}</code></pre>
    {% if ep.youtube_id %}
      <div style="margin:0.85rem 0;">
        <iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/{{ ep.youtube_id }}" title="{{ ep.title }}" loading="lazy" allowfullscreen style="max-width:100%; border:1px solid var(--border); border-radius:8px;"></iframe>
      </div>
    {% endif %}
    <ul>
      {% for beat in ep.beats %}
        <li>{{ beat }}</li>
      {% endfor %}
    </ul>
    <p style="margin-bottom:0;"><a href="{{ ep.companion_url }}" target="_blank" rel="noopener">Companion artifact &amp; docs →</a></p>
  </article>
  {% endfor %}
</div>
{% endfor %}
