---
layout: default
title: Live Portable Evidence Viewer
description: Inspect JSONL telemetry runs, isolate synthetic control cohorts, and explore 1:1 boundary pairs and Gates & Waits waterfalls in your browser.
---

{% include view_nav.html %}

<section class="hero">
  <p class="eyebrow">Powered by <code>@panoramicviewlabs/core/ui</code> (Zero Build, Static Browser ESM)</p>
  <h1>Live Portable Evidence Viewer</h1>
  <p class="lede">
    Paste or upload any <code>panoramic.event.v1</code> or <code>panoramic.gate.v1</code> JSONL stream, switch cohorts to isolate synthetic control runs from operational baselines, and inspect boundary pair closure plus Gates &amp; Waits waterfalls directly in your browser.
  </p>
  <div class="cta-row">
    <button id="loadSplitLensBtn" class="btn preset-btn" data-preset="split-lens" type="button">Split-Lens Inspector (4% Drop)</button>
    <button id="loadShowcaseBtn" class="btn preset-btn" data-preset="showcase" type="button">Bare-Metal Polyglot + OTLP Showcase</button>
    <button id="loadComparisonBtn" class="btn preset-btn" data-preset="comparison" type="button">With vs. Without (Cohort Compare)</button>
    <button id="loadProofLabBtn" class="btn preset-btn" data-preset="proof-lab" type="button">4-Stage Proof &amp; Teaching Lab</button>
    <button id="loadMixedBtn" class="btn preset-btn" data-preset="mixed" type="button">Load Mixed Multi-Terrain Demo</button>
    <button id="loadMediaBtn" class="btn preset-btn" data-preset="media" type="button">Media Pipeline + ztranscribe Run</button>
    <button id="loadPhalanxBtn" class="btn preset-btn" data-preset="phalanx" type="button">Phalanx Duel (Control Cohort)</button>
  </div>
</section>

<section id="splitLensPanel" class="split-lens-stage" style="margin-bottom: 1.25rem;" aria-label="Split-Lens Diagnostic Comparison">
  <div class="split-lens-emblem-row" style="margin-bottom:0.85rem;">
    <div>
      <strong style="font-size:1rem;">Split-Lens Live Inspector</strong>
      <div id="splitLensSubtitle" style="color:var(--muted); font-size:0.86rem;">Comparing gateway illusion against 1:1 causal pair closure for active cohort</div>
    </div>
    <div class="pill-row" role="group" aria-label="Filter runs by boundary pair state">
      <button type="button" class="btn pair-filter-btn" data-filter="all" aria-pressed="true">All Pairs</button>
      <button type="button" class="btn pair-filter-btn" data-filter="open" aria-pressed="false">Open / Silent Drops</button>
      <button type="button" class="btn pair-filter-btn" data-filter="closed" aria-pressed="false">Closed</button>
      <button type="button" class="btn pair-filter-btn" data-filter="error" aria-pressed="false">Interrupts / Errors</button>
    </div>
  </div>
  <div class="split-panes">
    <div class="lens-pane lens-daylight">
      <div class="lens-label">Daylight Dashboard (HTTP Status Only)</div>
      <div id="daylightMetric" class="lens-metric">Scanning...</div>
      <p id="daylightDetail" class="lens-detail">Waiting for telemetry stream...</p>
    </div>
    <div class="lens-pane lens-spectral">
      <div class="lens-label">Spectral Proof (1:1 Boundary Pairs)</div>
      <div id="spectralMetric" class="lens-metric">Scanning...</div>
      <p id="spectralDetail" class="lens-detail">Waiting for telemetry stream...</p>
    </div>
  </div>
</section>

<section class="card" style="margin-bottom: 1.25rem;">
  <div style="display:flex; flex-wrap:wrap; gap:0.85rem; align-items:center; justify-content:space-between; margin-bottom:0.75rem;">
    <strong>JSONL Evidence Stream</strong>
    <div style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center;">
      <label style="font-size:0.9rem;">
        Cohort:
        <select id="cohortSelect" style="min-height:44px; background:#16161d; color:#dcd7ba; border:1px solid #363646; border-radius:4px; padding:0.28rem 0.5rem;">
          <option value="operational">operational</option>
          <option value="control">control</option>
        </select>
      </label>
      <input id="jsonlFile" type="file" accept=".jsonl,.json,.txt" aria-label="Upload JSONL telemetry file" style="min-height:44px; padding-block:0.45rem; font-size:0.85rem;" />
      <button id="renderBtn" class="btn primary" type="button">Render Stream</button>
    </div>
  </div>
  <textarea id="jsonlInput" rows="8" aria-label="JSONL Evidence Stream input" style="width:100%; background:#121218; color:#dcd7ba; border:1px solid #363646; border-radius:6px; padding:0.65rem; font-family:ui-monospace,monospace; font-size:0.82rem;"></textarea>
  <div style="display:flex; flex-wrap:wrap; gap:0.5rem 1rem; align-items:center; justify-content:space-between; margin-top:0.55rem;">
    <p id="summaryLine" style="margin:0; color:var(--soft); font-size:0.88rem;"></p>
    <p id="renderFeedback" aria-live="polite" style="margin:0; color:var(--ok); font-size:0.85rem; font-family:var(--mono);"></p>
  </div>
</section>

<div id="viewerResults" class="cards" style="grid-template-columns: repeat(auto-fit, minmax(min(360px, 100%), 1fr));">
  <section class="card">
    <h2>Runs &amp; Paired Boundary Seams</h2>
    <div id="runsRoot" style="color:var(--soft);">Loading sample stream...</div>
  </section>
  <section class="card">
    <h2>Gates &amp; Waits Waterfall</h2>
    <div id="gatesRoot" style="color:var(--soft);">Loading sample stamps...</div>
  </section>
</div>

<script type="module">
  import { parseJsonlStream, projectJourneys, projectGatesAndWaits } from "{{ '/assets/js/panoramic-ui.js' | relative_url }}";

  const MEDIA_LINES = [
    JSON.stringify({
      schema_version: "panoramic.event.v1",
      observation_id: "0194f1c0-0001-7000-8000-000000000001",
      observed_at: "2026-12-22T17:00:00.000Z",
      journey_id: "asset-660",
      run_id: "mp-run-660-a",
      workflow_id: "media-publication",
      flow_id: "media-publication.v3",
      cohort: "operational",
      checkpoint_id: "intake.asset_registered",
      stage: "intake",
      outcome: "ok",
      boundary: { pair_id: "pair-ingest-660", role: "ingress", uri: "pg://media_assets/660" },
      timing: { duration_ms: 42.1, queue_wait_ms: 8.0 },
      service: { name: "media-pipeline", namespace: "just3ws" }
    }),
    JSON.stringify({
      schema_version: "panoramic.event.v1",
      observation_id: "0194f1c0-0001-7000-8000-000000000002",
      observed_at: "2026-12-22T17:00:02.150Z",
      journey_id: "asset-660",
      run_id: "mp-run-660-a",
      workflow_id: "media-publication",
      flow_id: "media-publication.v3",
      cohort: "operational",
      checkpoint_id: "ztranscribe.whisper_gpu",
      stage: "transcription",
      outcome: "ok",
      boundary: { pair_id: "pair-zt-660", role: "checkpoint", uri: "subprocess://ztranscribe" },
      gate: { gate_id: "transcript_confidence", disposition: "continued", reason_code: "threshold_met", owner: "pipeline" },
      timing: { duration_ms: 1420.5, queue_wait_ms: 12.0, handoff_latency_ms: 34.2 },
      service: { name: "ztranscribe", namespace: "just3ws" }
    }),
    JSON.stringify({
      schema_version: "panoramic.event.v1",
      observation_id: "0194f1c0-0001-7000-8000-000000000003",
      observed_at: "2026-12-22T17:00:04.300Z",
      journey_id: "asset-660",
      run_id: "mp-run-660-a",
      workflow_id: "media-publication",
      flow_id: "media-publication.v3",
      cohort: "operational",
      checkpoint_id: "publish.youtube_clip",
      stage: "publish",
      outcome: "ok",
      boundary: { pair_id: "pair-ingest-660", role: "egress", uri: "https://youtube.com/watch?v=demo" },
      timing: { duration_ms: 615.0 },
      service: { name: "media-pipeline", namespace: "just3ws" }
    })
  ];

  const PHALANX_LINES = [
    JSON.stringify({
      schema_version: "panoramic.event.v1",
      observation_id: "0194f1c0-0002-7000-8000-000000000001",
      observed_at: "2026-12-22T17:01:00.000Z",
      journey_id: "match-0194f1c0-9999",
      run_id: "turn-0012",
      correlation_id: "ws-session-abc",
      workflow_id: "turn.action",
      flow_id: "phalanx-combat.v1",
      cohort: "control",
      fixture_key: "combat-reference-proof",
      checkpoint_id: "combat.ingress",
      stage: "attack",
      outcome: "ok",
      boundary: { pair_id: "pair-ws-12", role: "ingress", uri: "ws://match/match-0194f1c0-9999" },
      timing: { duration_ms: 0.9 },
      service: { name: "phx-server", namespace: "phalanxduel" }
    }),
    JSON.stringify({
      schema_version: "panoramic.event.v1",
      observation_id: "0194f1c0-0002-7000-8000-000000000002",
      observed_at: "2026-12-22T17:01:00.003Z",
      journey_id: "match-0194f1c0-9999",
      run_id: "turn-0012",
      correlation_id: "ws-session-abc",
      workflow_id: "turn.action",
      flow_id: "phalanx-combat.v1",
      cohort: "control",
      fixture_key: "combat-reference-proof",
      checkpoint_id: "combat.resolution",
      stage: "combat",
      outcome: "ok",
      boundary: { pair_id: "pair-ws-12", role: "egress", uri: "pg://match_actions/12" },
      timing: { duration_ms: 2.4 },
      service: { name: "duel-cli", namespace: "phalanxduel" }
    })
  ];

  const GATE_LINES = [
    JSON.stringify({
      schema_version: "panoramic.gate.v1",
      work_item_id: "PVL-013",
      gate_id: "contract_validation",
      owner_role: "spec",
      span_kind: "gate_work",
      stamped_at: "2026-12-22T18:10:00Z",
      duration_ms: 4200,
      wait_ms: 0,
      source_kind: "ci",
      source_ref: "339c0f0"
    }),
    JSON.stringify({
      schema_version: "panoramic.gate.v1",
      work_item_id: "PVL-013",
      gate_id: "human_touchid_sign",
      owner_role: "operator",
      span_kind: "human_wait",
      stamped_at: "2026-12-22T18:10:45Z",
      duration_ms: 1200,
      wait_ms: 43800,
      source_kind: "git",
      source_ref: "c5b293f4"
    }),
    JSON.stringify({
      schema_version: "panoramic.gate.v1",
      work_item_id: "PVL-013",
      gate_id: "portal_build_verify",
      owner_role: "agent",
      span_kind: "gate_work",
      stamped_at: "2026-12-22T18:12:00Z",
      duration_ms: 6800,
      wait_ms: 8200,
      source_kind: "ci",
      source_ref: "jekyll-build"
    })
  ];

  const jsonlInput = document.getElementById("jsonlInput");
  const cohortSelect = document.getElementById("cohortSelect");
  const jsonlFile = document.getElementById("jsonlFile");
  const summaryLine = document.getElementById("summaryLine");
  const renderFeedback = document.getElementById("renderFeedback");
  const runsRoot = document.getElementById("runsRoot");
  const gatesRoot = document.getElementById("gatesRoot");
  const viewerResults = document.getElementById("viewerResults");
  const daylightMetric = document.getElementById("daylightMetric");
  const daylightDetail = document.getElementById("daylightDetail");
  const spectralMetric = document.getElementById("spectralMetric");
  const spectralDetail = document.getElementById("spectralDetail");
  const splitLensSubtitle = document.getElementById("splitLensSubtitle");
  const filterBtns = [...document.querySelectorAll(".pair-filter-btn")];
  const presetBtns = [...document.querySelectorAll(".preset-btn")];
  let pairFilter = "all";

  function esc(v) {
    return String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  }

  function setActivePreset(presetKey) {
    for (const btn of presetBtns) {
      const active = btn.dataset.preset === presetKey;
      btn.classList.toggle("primary", active);
      btn.setAttribute("aria-pressed", String(active));
    }
  }

  function setPairFilter(next) {
    pairFilter = ["open", "closed", "error"].includes(next) ? next : "all";
    for (const btn of filterBtns) {
      const active = btn.dataset.filter === pairFilter;
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("primary", active);
    }
  }

  function parseFlexibleStream(rawText) {
    const trimmed = String(rawText || "").trim();
    const direct = parseJsonlStream(trimmed);
    if (direct.events.length > 0 || direct.gates.length > 0 || !trimmed) {
      return direct;
    }
    try {
      const parsed = JSON.parse(trimmed);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      const normalized = items.map((item) => JSON.stringify(item)).join("\n");
      return parseJsonlStream(normalized);
    } catch {
      return direct;
    }
  }

  function normalizeEvents(events, fallbackCohort) {
    return events.map((ev, idx) => ({
      ...ev,
      cohort: ev.cohort || fallbackCohort,
      run_id: ev.run_id || ev.journey_id || `run-${idx + 1}`,
      journey_id: ev.journey_id || ev.run_id || `journey-${idx + 1}`,
      workflow_id: ev.workflow_id || "workflow",
      flow_id: ev.flow_id || "default",
      checkpoint_id: ev.checkpoint_id || ev.stage || `step-${idx + 1}`,
      outcome: ev.outcome || "ok",
      service: ev.service && ev.service.name ? ev.service : { name: "unknown" },
    }));
  }

  function matchesPairFilter(run) {
    if (pairFilter === "open") return run.openPairs.length > 0;
    if (pairFilter === "closed") return run.closedPairs.length > 0 && run.openPairs.length === 0 && run.errorPairs.length === 0;
    if (pairFilter === "error") return run.errorPairs.length > 0;
    return true;
  }

  function renderSplitLens(runs, cohort) {
    const totalRuns = runs.length;
    const openTotal = runs.reduce((acc, r) => acc + r.openPairs.length, 0);
    const closedTotal = runs.reduce((acc, r) => acc + r.closedPairs.length, 0);
    const errorTotal = runs.reduce((acc, r) => acc + r.errorPairs.length, 0);
    const explicitErrorSteps = runs.reduce((acc, r) => acc + r.steps.filter((s) => s.outcome === "failed" || s.outcome === "error").length, 0);
    const silentDrops = openTotal;

    splitLensSubtitle.textContent = `Cohort: ${cohort} · ${totalRuns} runs inspected · filter=${pairFilter}`;

    if (totalRuns === 0) {
      daylightMetric.textContent = "NO DATA";
      daylightMetric.style.color = "var(--warn)";
      daylightDetail.textContent = `Zero runs in cohort=${cohort}. Honest NO DATA refuses to infer green SLAs from synthetic runs.`;
      spectralMetric.textContent = "0 pairs observed";
      spectralMetric.style.color = "var(--warn)";
      spectralDetail.textContent = `Switch cohorts or load a comparison stream to inspect pair parity.`;
      return;
    }

    if (explicitErrorSteps === 0) {
      daylightMetric.textContent = `HTTP 200 · 0 Errors`;
      daylightMetric.style.color = "var(--ok)";
      daylightDetail.textContent = silentDrops > 0
        ? `Gateway saw ${totalRuns} nominal ingress completions while ${silentDrops} unclosed silent drop(s) escaped detection.`
        : `All ${totalRuns} runs returned nominal status codes cleanly.`;
    } else {
      daylightMetric.textContent = `${explicitErrorSteps} Explicit Error(s)`;
      daylightMetric.style.color = "var(--err)";
      daylightDetail.textContent = `Explicit failures surfaced at logs across ${totalRuns} run(s).`;
    }

    if (openTotal > 0) {
      spectralMetric.textContent = `open=${openTotal} · closed=${closedTotal}`;
      spectralMetric.style.color = "var(--gold)";
      spectralDetail.textContent = `${openTotal} unclosed seam(s) glowing amber alongside ${closedTotal} verified completions and ${errorTotal} error exit(s).`;
    } else if (errorTotal > 0) {
      spectralMetric.textContent = `error=${errorTotal} · closed=${closedTotal}`;
      spectralMetric.style.color = "var(--err)";
      spectralDetail.textContent = `Explicit interrupt/error closure captured (${errorTotal} error pair(s), 0 silent unclosed drops).`;
    } else {
      spectralMetric.textContent = `closed=${closedTotal} · open=0`;
      spectralMetric.style.color = "var(--ok)";
      spectralDetail.textContent = `Every ingress in cohort=${cohort} resolved 1:1 to a verified egress.`;
    }
  }

  function render(options = {}) {
    try {
      const cohort = cohortSelect.value;
      const parsed = parseFlexibleStream(jsonlInput.value);
      const events = normalizeEvents(parsed.events, cohort);
      const runs = projectJourneys(events, cohort);
      const visibleRuns = runs.filter(matchesPairFilter);
      const gates = projectGatesAndWaits(parsed.gates);
      const availableCohorts = [...new Set(events.map((e) => e.cohort))];
      renderSplitLens(runs, cohort);
      summaryLine.textContent = `events=${events.length} · gates=${parsed.gates.length} · skipped=${parsed.skippedLines} · cohort=${cohort} · showing=${visibleRuns.length}/${runs.length} runs`;

      if (parsed.skippedLines > 0 && events.length === 0 && parsed.gates.length === 0) {
        renderFeedback.style.color = "var(--err)";
        renderFeedback.textContent = `Could not parse ${parsed.skippedLines} line(s) as panoramic.event.v1 or panoramic.gate.v1 JSONL.`;
      } else {
        const stamp = new Date().toLocaleTimeString([], { hour12: false });
        renderFeedback.style.color = parsed.skippedLines > 0 ? "var(--warn)" : "var(--ok)";
        renderFeedback.textContent = `Rendered ${visibleRuns.length} run(s) and ${gates.length} gate(s) at ${stamp}${parsed.skippedLines ? ` (${parsed.skippedLines} skipped)` : ""}`;
      }

      if (visibleRuns.length === 0) {
        const alt = availableCohorts.find((c) => c !== cohort);
        if (runs.length === 0 && alt) {
          runsRoot.innerHTML = `<p style="color:var(--soft);">No runs in cohort <code>${esc(cohort)}</code>, but <code>${esc(alt)}</code> has events. <button type="button" class="btn switch-cohort-btn" data-cohort="${esc(alt)}" style="margin-top:0.5rem;">Switch to ${esc(alt)} cohort</button></p>`;
          runsRoot.querySelector(".switch-cohort-btn")?.addEventListener("click", (ev) => {
            cohortSelect.value = ev.currentTarget.dataset.cohort;
            render({ source: "cohort-switch" });
          });
        } else if (runs.length === 0) {
          runsRoot.innerHTML = `<p style="color:var(--soft);">No runs found in cohort <code>${esc(cohort)}</code>. Switch cohort or load a sample stream.</p>`;
        } else {
          runsRoot.innerHTML = `<p style="color:var(--soft);">No runs match filter <code>${esc(pairFilter)}</code> in cohort <code>${esc(cohort)}</code>. Click <strong>All Pairs</strong> to reset.</p>`;
        }
      } else {
        runsRoot.innerHTML = visibleRuns.map((r) => `
          <div style="margin-bottom:1rem; padding:0.75rem; border-radius:8px; border:1px solid ${r.openPairs.length > 0 ? "rgba(241,122,54,0.5)" : "var(--border)"}; background:${r.openPairs.length > 0 ? "rgba(168,42,99,0.08)" : "transparent"};">
            <div><strong>${esc(r.workflowId)}</strong> (<code>${esc(r.flowId)}</code>)</div>
            <div style="color:var(--soft); font-size:0.84rem; margin-bottom:0.45rem;">journey=<code>${esc(r.journeyId)}</code> · run=<code>${esc(r.runId)}</code> · pairs: closed=${r.closedPairs.length} <span style="color:${r.openPairs.length > 0 ? "var(--gold)" : "inherit"}; font-weight:${r.openPairs.length > 0 ? "700" : "400"};">open=${r.openPairs.length}</span> error=${r.errorPairs.length}</div>
            <div class="table-wrap" style="margin-block:0;">
              <table>
                <thead><tr><th>Checkpoint</th><th>Role</th><th>Pair</th><th>Outcome</th><th>Dur (ms)</th><th>Wait (ms)</th></tr></thead>
                <tbody>
                  ${r.steps.map((s) => `
                    <tr>
                      <td><code>${esc(s.checkpointId)}</code></td>
                      <td>${esc(s.boundaryRole || "-")}</td>
                      <td><code>${esc(s.pairId || "-")}</code></td>
                      <td style="color:${s.outcome === "failed" || s.outcome === "error" ? "#e46876" : "#98bb6c"};">${esc(s.outcome)}</td>
                      <td>${s.durationMs ?? "-"}</td>
                      <td>${s.queueWaitMs ?? "-"}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>`).join("");
      }

      if (gates.length === 0) {
        gatesRoot.innerHTML = `<p style="color:var(--soft);">No <code>panoramic.gate.v1</code> stamps in current stream.</p>`;
      } else {
        gatesRoot.innerHTML = `
          <div class="table-wrap" style="margin-block:0;">
            <table>
              <thead><tr><th>Work Item</th><th>Gate</th><th>Owner</th><th>Dur (ms)</th><th>Wait (ms)</th></tr></thead>
              <tbody>
                ${gates.map((g) => `
                  <tr>
                    <td><code>${esc(g.workItemId)}</code></td>
                    <td><code>${esc(g.gateId)}</code></td>
                    <td>${esc(g.ownerRole)}</td>
                    <td>${g.durationMs}</td>
                    <td>${g.waitMs}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>`;
      }

      if (options.scrollToResults) {
        viewerResults?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } catch (err) {
      renderFeedback.style.color = "var(--err)";
      renderFeedback.textContent = `Render error: ${err?.message || String(err)}`;
    }
  }

  function loadPreset(lines, cohort) {
    cohortSelect.value = cohort;
    jsonlInput.value = lines.join("\n");
    render();
  }

  async function loadRemoteStream(url, cohort = "operational") {
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const text = await resp.text();
      cohortSelect.value = cohort;
      jsonlInput.value = text.trim();
      render();
    } catch {
      loadPreset([...MEDIA_LINES, ...PHALANX_LINES, ...GATE_LINES], cohort);
    }
  }

  const SHOWCASE_URL = "{{ '/assets/data/polyglot-showcase.jsonl' | relative_url }}";
  const PROOF_LAB_URL = "{{ '/assets/data/proof-lab.jsonl' | relative_url }}";
  const COMPARISON_URL = "{{ '/assets/data/with-vs-without.jsonl' | relative_url }}";

  document.getElementById("loadSplitLensBtn").addEventListener("click", () => {
    setActivePreset("split-lens");
    setPairFilter("open");
    loadRemoteStream(COMPARISON_URL, cohortSelect.value);
  });
  document.getElementById("loadShowcaseBtn").addEventListener("click", () => { setActivePreset("showcase"); setPairFilter("all"); loadRemoteStream(SHOWCASE_URL, cohortSelect.value); });
  document.getElementById("loadComparisonBtn").addEventListener("click", () => { setActivePreset("comparison"); setPairFilter("all"); loadRemoteStream(COMPARISON_URL, cohortSelect.value); });
  document.getElementById("loadProofLabBtn").addEventListener("click", () => { setActivePreset("proof-lab"); setPairFilter("all"); loadRemoteStream(PROOF_LAB_URL, cohortSelect.value); });
  document.getElementById("loadMixedBtn").addEventListener("click", () => { setActivePreset("mixed"); setPairFilter("all"); loadPreset([...MEDIA_LINES, ...PHALANX_LINES, ...GATE_LINES], "operational"); });
  document.getElementById("loadMediaBtn").addEventListener("click", () => { setActivePreset("media"); setPairFilter("all"); loadPreset([...MEDIA_LINES, ...GATE_LINES], "operational"); });
  document.getElementById("loadPhalanxBtn").addEventListener("click", () => { setActivePreset("phalanx"); setPairFilter("all"); loadPreset(PHALANX_LINES, "control"); });
  for (const btn of filterBtns) {
    btn.addEventListener("click", () => {
      setPairFilter(btn.dataset.filter);
      render();
    });
  }
  document.getElementById("renderBtn").addEventListener("click", () => render({ scrollToResults: true }));
  cohortSelect.addEventListener("change", () => render());
  jsonlFile.addEventListener("change", async () => {
    const file = jsonlFile.files?.[0];
    if (!file) return;
    jsonlInput.value = await file.text();
    render({ scrollToResults: true });
  });

  const params = new URLSearchParams(window.location.search);
  const initialCohort = params.get("cohort") === "control" ? "control" : "operational";
  const initialPreset = params.get("preset");
  const initialFilter = params.get("filter");
  setPairFilter(initialFilter || (initialPreset === "split-lens" ? "open" : "all"));
  if (initialPreset === "split-lens") {
    setActivePreset("split-lens");
    loadRemoteStream(COMPARISON_URL, initialCohort);
  } else if (initialPreset === "comparison") {
    setActivePreset("comparison");
    loadRemoteStream(COMPARISON_URL, initialCohort);
  } else if (initialPreset === "proof-lab") {
    setActivePreset("proof-lab");
    loadRemoteStream(PROOF_LAB_URL, initialCohort);
  } else if (initialPreset === "mixed") {
    setActivePreset("mixed");
    loadPreset([...MEDIA_LINES, ...PHALANX_LINES, ...GATE_LINES], initialCohort);
  } else {
    setActivePreset("showcase");
    loadRemoteStream(SHOWCASE_URL, initialCohort);
  }
</script>
