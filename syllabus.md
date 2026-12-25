---
layout: default
title: "Conceptual Syllabus: PVL x The Sound Above x Studio Workbench"
description: "A 7-module self-study syllabus uniting Panoramic View Labs telemetry labs, The Sound Above craft inquiry, Studio Workbench reaction videos, and Ramblin' & AImblin' extracted conceptual seeds."
image: /assets/images/og-learn.png
---

{% assign s = site.data.syllabus %}

<section class="hero">
  <p class="eyebrow">Self-Study Curriculum · Cross-Series Map</p>
  <h1>{{ s.title }}</h1>
  <p class="lede">{{ s.thesis }}</p>
  <div class="cta-row">
    <a class="btn primary" href="{{ '/concepts/' | relative_url }}">41 Concepts (Clusters 1-7)</a>
    <a class="btn" href="{{ '/series/' | relative_url }}">Blinkenlights Video Catalog</a>
    <a class="btn" href="https://www.just3ws.com/series/the-sound-above/" target="_blank" rel="noopener">The Sound Above</a>
    <a class="btn" href="https://www.just3ws.com/series/studio-workbench/" target="_blank" rel="noopener">Studio Workbench</a>
    <a class="btn" href="https://www.just3ws.com/series/ramblin-aimblin/" target="_blank" rel="noopener">Ramblin' &amp; AImblin'</a>
  </div>
</section>

<section aria-labelledby="tracks-heading">
  <h2 id="tracks-heading">Four Tracks, One Closed Learning Loop</h2>
  <p class="section-lead">Follow each module below while filming Studio Workbench reaction sessions, pruning your bonsai context garden, and turning archived sparks into new Ramblin' &amp; AImblin' videos and essays.</p>
  <div class="cards cols-2">
    {% for item in s.cross_series %}
    <article class="card">
      <p class="card-tag">Track {{ forloop.index }}</p>
      <h3><a href="{{ item.url }}"{% if item.url contains 'http' %} target="_blank" rel="noopener"{% endif %}>{{ item.name }}</a></h3>
      <p style="margin:0;">{{ item.role }}</p>
    </article>
    {% endfor %}
  </div>
</section>

<section aria-labelledby="modules-heading">
  <h2 id="modules-heading">7 Progressive Modules (Follow &amp; Record As You Go)</h2>
  <p class="section-lead">Work sequentially from runtime seams and sampling paradoxes through socio-technical topologies up to epistemology and careful bonsai pruning of ambient AI context.</p>

  <div class="cards" style="grid-template-columns: 1fr; gap: 1.25rem;">
    {% for mod in s.modules %}
    <article class="card" id="{{ mod.id }}">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem; align-items:baseline;">
        <span class="eyebrow">Module {{ mod.number }} of {{ s.modules.size }}</span>
        <a href="{{ mod.cluster_ref | relative_url }}" style="font-size:0.85rem;">Concept Cluster Reference &rarr;</a>
      </div>
      <h3 style="margin-top:0.35rem;">{{ mod.title }}</h3>
      <p><strong>Core Question:</strong> {{ mod.guiding_question }}</p>
      <p style="font-size:0.92rem;"><strong>Concepts in Focus:</strong>
        {% for c in mod.concepts %}<code>{{ c }}</code>{% unless forloop.last %} · {% endunless %}{% endfor %}
      </p>
      <ul>
        <li><strong>The Sound Above Anchor:</strong> <a href="{{ mod.sound_above_url }}" target="_blank" rel="noopener">{{ mod.sound_above_anchor }}</a></li>
        <li><strong>Studio Workbench Practice / Kata:</strong> {{ mod.studio_workbench_kata }}</li>
        <li><strong>Ramblin' &amp; AImblin' Conceptual Seed:</strong> {{ mod.ramblin_aimblin_seed }}</li>
        <li><strong>Primary Reading &amp; Labs:</strong>
          {% for r in mod.primary_reading %}
            <a href="{{ r.url }}" target="_blank" rel="noopener">{{ r.label }}</a>{% unless forloop.last %} · {% endunless %}
          {% endfor %}
        </li>
        <li><strong>Reality Checkpoint:</strong> {{ mod.reality_checkpoint }}</li>
      </ul>
    </article>
    {% endfor %}
  </div>
</section>
