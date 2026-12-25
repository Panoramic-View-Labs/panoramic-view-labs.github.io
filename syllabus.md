---
layout: default
title: "Keyed Conceptual Syllabus & Knowledge Corpus: PVL x The Sound Above x Studio Workbench"
description: "An 8-module interconnected, graphed, and 5D-vectorized learning corpus uniting Panoramic View Labs telemetry labs, Z3 proofs, primary citations, backlinks, The Sound Above, Studio Workbench, and Ramblin' & AImblin'."
image: /assets/images/og-learn.png
---

{% assign s = site.data.syllabus %}

<style>
  .syll-explorer {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 1.15rem;
    margin-block: 1.25rem 2rem;
  }
  .syll-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.9rem;
  }
  .syll-filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    align-items: center;
  }
  .syll-btn {
    appearance: none;
    background: var(--panel);
    color: var(--muted);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.45rem 0.78rem;
    min-height: 34px;
    font-size: 0.85rem;
    font-family: var(--sans);
    cursor: pointer;
  }
  .syll-btn:hover,
  .syll-btn.active {
    color: var(--text);
    border-color: var(--gold);
    background: var(--panel-elevated);
  }
  .syll-search {
    background: var(--panel);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.45rem 0.75rem;
    min-height: 34px;
    min-width: 220px;
    font-family: var(--mono);
    font-size: 0.84rem;
  }
  .syll-toggle-label {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.85rem;
    color: var(--muted);
    min-height: 34px;
    cursor: pointer;
  }
  .syll-svg-wrap {
    background: radial-gradient(640px 300px at 50% 45%, rgba(139, 186, 209, 0.08), transparent 70%), var(--bg);
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow-x: auto;
  }
  #syll-graph-svg {
    width: 100%;
    min-width: 680px;
    height: auto;
    display: block;
  }
  .syll-inspector {
    margin-top: 1rem;
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 1rem 1.1rem;
  }
  .syll-insp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 1rem;
    margin-top: 0.9rem;
    padding-top: 0.9rem;
    border-top: 1px solid var(--border);
  }
  .syll-insp-block h4 {
    margin: 0 0 0.45rem;
    font-size: 0.86rem;
    color: var(--brass);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .syll-chip-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .syll-jump {
    width: 100%;
    text-align: left;
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 0.42rem 0.6rem;
    min-height: 32px;
    font-size: 0.82rem;
    cursor: pointer;
  }
  .syll-jump:hover {
    border-color: var(--cyan);
  }
  .syll-vec-row {
    display: grid;
    grid-template-columns: minmax(110px, 1.3fr) 1fr auto;
    gap: 0.45rem;
    align-items: center;
    font-size: 0.78rem;
    margin-bottom: 0.32rem;
  }
  .syll-vec-track {
    height: 7px;
    background: var(--bg);
    border-radius: 999px;
    overflow: hidden;
  }
  .syll-vec-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--brass), var(--cyan));
  }
  .syll-nested {
    margin-top: 0.85rem;
    padding-top: 0.85rem;
    border-top: 1px solid var(--border);
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 0.9rem;
  }
  .syll-subpanel {
    background: rgba(13, 11, 20, 0.48);
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 0.75rem 0.9rem;
  }
  .syll-subpanel h4 {
    margin: 0 0 0.45rem;
    font-size: 0.84rem;
    color: var(--gold);
  }
  .syll-subpanel ul,
  .syll-subpanel ol {
    margin: 0;
    padding-left: 1.15rem;
    font-size: 0.88rem;
  }
  @media (max-width: 640px) {
    .syll-search {
      width: 100%;
    }
  }
</style>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Course",
  "@id": "https://panoramicviewlabs.github.io/syllabus/#course",
  "name": {{ s.title | jsonify }},
  "description": {{ s.thesis | jsonify }},
  "url": "https://panoramicviewlabs.github.io/syllabus/",
  "provider": { "@id": "https://panoramicviewlabs.github.io/#organization" },
  "hasPart": [
    {% for mod in s.modules %}
    {
      "@type": "LearningResource",
      "@id": "https://panoramicviewlabs.github.io/syllabus/#{{ mod.id }}",
      "name": {{ mod.title | jsonify }},
      "description": {{ mod.guiding_question | jsonify }},
      "position": {{ mod.number }}
    }{% unless forloop.last %},{% endunless %}
    {% endfor %}
  ]
}
</script>

<section class="hero">
  <p class="eyebrow">Keyed Self-Study Corpus · Vector + Graph · {{ s.modules.size }} Modules · {{ s.concepts.size }} Concepts · {{ s.citations.size }} Citations · {{ s.proofs.size }} Proofs</p>
  <h1>{{ s.title }}</h1>
  <p class="lede">{{ s.thesis }}</p>
  <div class="cta-row">
    <a class="btn primary" href="#syll-explorer">Open Graph &amp; Vector Explorer</a>
    <a class="btn" href="{{ '/syllabus/corpus.json' | relative_url }}">JSON Corpus (<code>corpus.json</code>)</a>
    <a class="btn" href="{{ '/concepts/' | relative_url }}">Concept Clusters (1-7)</a>
    <a class="btn" href="{{ '/lineage/' | relative_url }}">Lineage &amp; Sources</a>
    <a class="btn" href="https://www.just3ws.com/series/studio-workbench/" target="_blank" rel="noopener">Studio Workbench</a>
  </div>
</section>

<section aria-labelledby="tracks-heading">
  <h2 id="tracks-heading">Four Tracks, One Closed Learning Loop</h2>
  <p class="section-lead">Follow each module below while filming Studio Workbench reaction sessions, pruning your bonsai context garden, and turning archived sparks into new Ramblin' &amp; AImblin' videos and essays.</p>
  <div class="cards cols-2">
    {% for item in s.cross_series %}
    <article class="card" id="{{ item.id }}">
      <p class="card-tag">Track {{ forloop.index }} · <code>{{ item.id }}</code></p>
      <h3><a href="{{ item.url }}"{% if item.url contains 'http' %} target="_blank" rel="noopener"{% endif %}>{{ item.name }}</a></h3>
      <p style="margin:0;">{{ item.role }}</p>
    </article>
    {% endfor %}
  </div>
</section>

<section id="syll-explorer" aria-labelledby="explorer-heading">
  <h2 id="explorer-heading">Interactive Knowledge Graph &amp; 5D Vector Explorer</h2>
  <p class="section-lead">
    Every curriculum node carries a stable key (<code>m*</code>, <code>k:*</code>, <code>prf:*</code>, <code>cit:*</code>), typed graph edges (<code>prerequisite</code>, <code>operationalizes</code>, <code>formalizes</code>, <code>bridges</code>, <code>warns_against</code>), incoming <strong>Backlinks</strong>, and a 5D coordinate vector across <code>[seams, sampling, flow, formalism, epistemology]</code>. Select any node to inspect both explicit graph paths and cross-module cosine neighbors.
  </p>

  <div class="syll-explorer">
    <div class="syll-toolbar">
      <div class="syll-filter-group" id="syll-filter-bar" role="group" aria-label="Graph view filters">
        <button type="button" class="syll-btn active" data-filter="all">All Layers</button>
        <button type="button" class="syll-btn" data-filter="bridges">Cross-Module Bridges</button>
        <button type="button" class="syll-btn" data-filter="proofs">Modules + Z3 Proofs</button>
      </div>
      <label class="syll-toggle-label">
        <input type="checkbox" id="syll-toggle-vector" checked />
        <span>Show Cosine Vector Bridges (&ge; 0.935)</span>
      </label>
      <input type="search" id="syll-search" class="syll-search" placeholder="Filter by key or term (e.g. bisociation)" aria-label="Filter syllabus graph nodes by key or term" />
    </div>

    <div class="syll-svg-wrap">
      <svg id="syll-graph-svg" viewBox="0 0 1040 550" role="img" aria-label="Interactive syllabus knowledge graph showing 8 modules, keyed concepts, cosine similarity bridges, and Z3 reality proofs"></svg>
    </div>

    <div id="syll-inspector" class="syll-inspector" aria-live="polite">
      <p style="margin:0;">Select a module, concept, or proof node above to inspect outgoing edges, incoming backlinks, and cosine nearest neighbors.</p>
    </div>
  </div>
</section>

<section aria-labelledby="modules-heading">
  <h2 id="modules-heading">{{ s.modules.size }} Nested Curriculum Modules (With Keys, Proofs, Citations &amp; Backlinks)</h2>
  <p class="section-lead">Work sequentially from runtime seams and sampling paradoxes through socio-technical topologies up to epistemology, Buckaroo Bonsais origins, and cross-graph variational bisociation.</p>

  <div class="cards" style="grid-template-columns: 1fr; gap: 1.35rem;">
    {% for mod in s.modules %}
    <article class="card" id="{{ mod.id }}">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.5rem; align-items:center;">
        <span class="eyebrow">Module {{ mod.number }} of {{ s.modules.size }} · <code>{{ mod.id }}</code></span>
        <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center;">
          <button type="button" class="syll-btn" data-syll-focus="{{ mod.id }}">Focus in Graph</button>
          <a href="{{ mod.cluster_ref | relative_url }}" style="font-size:0.85rem;">Concept Cluster &rarr;</a>
        </div>
      </div>

      <h3 style="margin-top:0.4rem;">{{ mod.title }}</h3>
      <p><strong>Core Question:</strong> {{ mod.guiding_question }}</p>

      <p style="font-size:0.88rem; margin-bottom:0.5rem;">
        <strong>Prerequisites:</strong>
        {% if mod.prerequisites.size == 0 %}
          <span>Entry point (no prerequisites)</span>
        {% else %}
          {% for pre in mod.prerequisites %}
            <a href="#{{ pre }}"><code>{{ pre }}</code></a>{% unless forloop.last %}, {% endunless %}
          {% endfor %}
        {% endif %}
        ·
        <strong>Unlocks:</strong>
        {% if mod.unlocks.size == 0 %}
          <span>Capstone Synthesis</span>
        {% else %}
          {% for un in mod.unlocks %}
            <a href="#{{ un }}"><code>{{ un }}</code></a>{% unless forloop.last %}, {% endunless %}
          {% endfor %}
        {% endif %}
        ·
        <strong>5D Vector:</strong>
        <code>[{% for v in mod.vector %}{{ v }}{% unless forloop.last %}, {% endunless %}{% endfor %}]</code>
      </p>

      <div class="syll-nested">
        <div class="syll-subpanel">
          <h4>Nested Inquiry Subtopics</h4>
          <ol>
            {% for sub in mod.subtopics %}
            <li>{{ sub }}</li>
            {% endfor %}
          </ol>
        </div>

        <div class="syll-subpanel">
          <h4>Keyed Concepts ({{ mod.concept_keys.size }})</h4>
          <ul>
            {% for ck in mod.concept_keys %}
              {% assign c_obj = s.concepts | where: "id", ck | first %}
              {% if c_obj %}
              <li>
                <a href="{{ c_obj.cluster_url | relative_url }}"><code>{{ c_obj.id }}</code></a>
                <strong>{{ c_obj.label }}:</strong> {{ c_obj.summary }}
              </li>
              {% endif %}
            {% endfor %}
          </ul>
        </div>

        <div class="syll-subpanel">
          <h4>Citations &amp; Formal Proofs</h4>
          <ul>
            {% for pk in mod.proof_keys %}
              {% assign p_obj = s.proofs | where: "id", pk | first %}
              {% if p_obj %}
              <li>
                <strong>Proof [<code>{{ p_obj.id }}</code>]:</strong>
                <a href="{{ p_obj.source_path }}" target="_blank" rel="noopener">{{ p_obj.title }}</a>
                (<a href="{{ p_obj.site_url | relative_url }}">Lab</a>)
              </li>
              {% endif %}
            {% endfor %}
            {% for ctk in mod.citation_keys %}
              {% assign cit_obj = s.citations | where: "id", ctk | first %}
              {% if cit_obj %}
              <li>
                <code>{{ cit_obj.id }}</code> {{ cit_obj.authors }} ({{ cit_obj.year }}):
                {% if cit_obj.url contains 'http' %}
                  <a href="{{ cit_obj.url }}" target="_blank" rel="noopener">{{ cit_obj.title }}</a>
                {% else %}
                  <a href="{{ cit_obj.url | relative_url }}">{{ cit_obj.title }}</a>
                {% endif %}
              </li>
              {% endif %}
            {% endfor %}
          </ul>
        </div>

        <div class="syll-subpanel">
          <h4>Cross-Series Loop &amp; Backlinks</h4>
          <ul>
            <li><strong>The Sound Above:</strong> <a href="{{ mod.sound_above_url }}" target="_blank" rel="noopener">{{ mod.sound_above_anchor }}</a></li>
            <li><strong>Studio Workbench Kata:</strong> {{ mod.studio_workbench_kata }}</li>
            <li><strong>Ramblin' &amp; AImblin' Seed:</strong> {{ mod.ramblin_aimblin_seed }}</li>
            <li><strong>Reality Checkpoint:</strong> {{ mod.reality_checkpoint }}</li>
            <li><strong>Incoming Backlinks:</strong>
              {% assign has_bl = false %}
              {% for other in s.modules %}
                {% if other.unlocks contains mod.id %}
                  {% assign has_bl = true %}
                  <a href="#{{ other.id }}"><code>{{ other.id }}</code> &rarr;</a>
                {% endif %}
              {% endfor %}
              {% for e in s.edges %}
                {% if mod.concept_keys contains e.target %}
                  {% assign src_c = s.concepts | where: "id", e.source | first %}
                  {% if src_c and src_c.module != mod.id %}
                    {% assign has_bl = true %}
                    <a href="#{{ src_c.module }}"><code>{{ e.source }}</code> ({{ e.type }})</a>
                  {% endif %}
                {% endif %}
              {% endfor %}
              {% unless has_bl %}Root entry module{% endunless %}
            </li>
          </ul>
        </div>
      </div>
    </article>
    {% endfor %}
  </div>
</section>

<section id="proofs-registry" aria-labelledby="proofs-registry-h" style="margin-top:2.2rem;">
  <h2 id="proofs-registry-h">Formal Proofs &amp; Verification Registry (<code>prf:*</code>)</h2>
  <p class="section-lead">Every proof key below links directly to its executable SMT-LIB2 or replay artifact and lists which syllabus modules depend on it.</p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Proof Key</th>
          <th>Solver / Method</th>
          <th>Invariant Claim</th>
          <th>Backlinks (Modules)</th>
          <th>Artifact &amp; Lab</th>
        </tr>
      </thead>
      <tbody>
        {% for prf in s.proofs %}
        <tr>
          <td><code>{{ prf.id }}</code></td>
          <td>{{ prf.solver }}</td>
          <td><strong>{{ prf.title }}:</strong> {{ prf.claim }}</td>
          <td>
            {% for mod in s.modules %}
              {% if mod.proof_keys contains prf.id %}
                <a href="#{{ mod.id }}"><code>M{{ mod.number }}</code></a>
              {% endif %}
            {% endfor %}
          </td>
          <td>
            <a href="{{ prf.source_path }}" target="_blank" rel="noopener">Source</a> ·
            <a href="{{ prf.site_url | relative_url }}">Lab</a>
          </td>
        </tr>
        {% endfor %}
      </tbody>
    </table>
  </div>
</section>

<section id="citations-registry" aria-labelledby="citations-registry-h" style="margin-top:2.2rem;">
  <h2 id="citations-registry-h">Primary Citations, Papers &amp; Field Archives (<code>cit:*</code>)</h2>
  <p class="section-lead">All {{ s.citations.size }} foundational works and field essays with bidirectional module backlinks.</p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Citation Key</th>
          <th>Authors &amp; Year</th>
          <th>Work / Reference</th>
          <th>Kind</th>
          <th>Referenced By (Backlinks)</th>
        </tr>
      </thead>
      <tbody>
        {% for cit in s.citations %}
        <tr id="{{ cit.id }}">
          <td><code>{{ cit.id }}</code></td>
          <td>{{ cit.authors }} ({{ cit.year }})</td>
          <td>
            {% if cit.url contains 'http' %}
              <a href="{{ cit.url }}" target="_blank" rel="noopener">{{ cit.title }}</a>
            {% else %}
              <a href="{{ cit.url | relative_url }}">{{ cit.title }}</a>
            {% endif %}
            <br /><small style="color:var(--muted);">{{ cit.ref }}</small>
          </td>
          <td><code>{{ cit.kind }}</code></td>
          <td>
            {% for mod in s.modules %}
              {% if mod.citation_keys contains cit.id %}
                <a href="#{{ mod.id }}"><code>M{{ mod.number }}</code></a>
              {% endif %}
            {% endfor %}
          </td>
        </tr>
        {% endfor %}
      </tbody>
    </table>
  </div>
</section>

<section id="graph-edges" aria-labelledby="graph-edges-h" style="margin-top:2.2rem;">
  <h2 id="graph-edges-h">Explicit Typed Graph Edges ({{ s.edges.size }} Cross-Concept Linkages)</h2>
  <p class="section-lead">Machine-readable relationships pairing concepts across modules and tracks (also exposed cleanly at <a href="{{ '/syllabus/corpus.json' | relative_url }}"><code>/syllabus/corpus.json</code></a>).</p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Source Key</th>
          <th>Relation</th>
          <th>Target Key</th>
          <th>Structural Rationale</th>
        </tr>
      </thead>
      <tbody>
        {% for e in s.edges %}
        <tr>
          <td><code>{{ e.source }}</code></td>
          <td><code>{{ e.type }}</code></td>
          <td><code>{{ e.target }}</code></td>
          <td>{{ e.rationale }}</td>
        </tr>
        {% endfor %}
      </tbody>
    </table>
  </div>
</section>

<script id="pvl-syllabus-corpus" type="application/json">
{
  "schema": "pvl.syllabus.corpus.v2",
  "vector_axes": {{ s.vector_axes | jsonify }},
  "modules": {{ s.modules | jsonify }},
  "concepts": {{ s.concepts | jsonify }},
  "citations": {{ s.citations | jsonify }},
  "proofs": {{ s.proofs | jsonify }},
  "edges": {{ s.edges | jsonify }}
}
</script>
<script defer src="{{ '/assets/js/panoramic-syllabus.js' | relative_url }}"></script>
