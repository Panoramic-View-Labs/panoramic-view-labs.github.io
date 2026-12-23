import { parseJsonlStream, projectJourneys } from "./panoramic-ui.js";

/**
 * Interactive 4D+ Perspective Dashboard:
 * Rotates distributed journeys across:
 *   X: workflow stage progression (Ingress -> Handoff -> Execute -> Gate -> Egress)
 *   Y: stack layer strata (L1 Edge, L2 App/Queue, L3 Worker/GPU, L4 Store/Archive)
 *   Z: cohort & truth plane (Z0 operational, Z+ control, Z- open/error offramp)
 *   T: causal time sequence & live animated blinkenlights packets
 */

const PRESET_STREAMS = {
  silent_drop: {
    label: "Silent 4% Cookie Drop (Operational vs. Control)",
    subtitle: "Compares run-case-silent-drop (open ingress seam), run-case-healed, and isolated control probe.",
    jsonl: [
      { schema_version: "panoramic.event.v1", observation_id: "0194f200-0001-7000-8000-000000000101", observed_at: "2026-12-23T15:00:00.000Z", journey_id: "j-checkout-drop", run_id: "run-case-silent-drop", workflow_id: "checkout.application", flow_id: "checkout.application.v2", cohort: "operational", checkpoint_id: "gateway.ingress", stage: "intake", outcome: "ok", boundary: { pair_id: "pair-case-drop", role: "ingress", uri: "https://edge.example/checkout" }, timing: { duration_ms: 14.2, queue_wait_ms: 2.0 }, service: { name: "edge-gateway", namespace: "checkout" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f200-0001-7000-8000-000000000102", observed_at: "2026-12-23T15:00:00.090Z", journey_id: "j-checkout-drop", run_id: "run-case-silent-drop", workflow_id: "checkout.application", flow_id: "checkout.application.v2", cohort: "operational", checkpoint_id: "session.handoff", stage: "hydration", outcome: "ok", boundary: { pair_id: "pair-cookie-overflow", role: "ingress", uri: "queue://checkout.session" }, timing: { duration_ms: 6.4, queue_wait_ms: 18.0 }, service: { name: "rack-session", namespace: "checkout" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f200-0001-7000-8000-000000000201", observed_at: "2026-12-23T15:00:01.000Z", journey_id: "j-checkout-ok", run_id: "run-case-healed", workflow_id: "checkout.application", flow_id: "checkout.application.v2", cohort: "operational", checkpoint_id: "gateway.ingress", stage: "intake", outcome: "ok", boundary: { pair_id: "pair-healed", role: "ingress", uri: "https://edge.example/checkout" }, timing: { duration_ms: 12.1, queue_wait_ms: 1.5 }, service: { name: "edge-gateway", namespace: "checkout" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f200-0001-7000-8000-000000000202", observed_at: "2026-12-23T15:00:01.050Z", journey_id: "j-checkout-ok", run_id: "run-case-healed", workflow_id: "checkout.application", flow_id: "checkout.application.v2", cohort: "operational", checkpoint_id: "worker.execute", stage: "enrichment", outcome: "ok", timing: { duration_ms: 34.8, queue_wait_ms: 4.2 }, service: { name: "checkout-worker", namespace: "checkout" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f200-0001-7000-8000-000000000203", observed_at: "2026-12-23T15:00:01.140Z", journey_id: "j-checkout-ok", run_id: "run-case-healed", workflow_id: "checkout.application", flow_id: "checkout.application.v2", cohort: "operational", checkpoint_id: "ledger.commit", stage: "publication", outcome: "ok", boundary: { pair_id: "pair-healed", role: "egress", uri: "pg://orders/commit" }, timing: { duration_ms: 9.7, queue_wait_ms: 0.0 }, service: { name: "postgres-ledger", namespace: "checkout" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f200-0001-7000-8000-000000000301", observed_at: "2026-12-23T15:00:02.000Z", journey_id: "j-control-probe", run_id: "run-ctrl-cookie-4kb", workflow_id: "checkout.application", flow_id: "checkout.application.v2", cohort: "control", checkpoint_id: "gateway.ingress", stage: "intake", outcome: "ok", boundary: { pair_id: "pair-ctrl-4kb", role: "ingress", uri: "https://edge.example/checkout?probe=4kb" }, timing: { duration_ms: 15.0, queue_wait_ms: 0.0 }, service: { name: "edge-gateway", namespace: "checkout" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f200-0001-7000-8000-000000000302", observed_at: "2026-12-23T15:00:02.340Z", journey_id: "j-control-probe", run_id: "run-ctrl-cookie-4kb", workflow_id: "checkout.application", flow_id: "checkout.application.v2", cohort: "control", checkpoint_id: "COOKIE_4KB_OVERFLOW", stage: "enrichment", outcome: "error", boundary: { pair_id: "pair-ctrl-4kb", role: "error", uri: "pg://errors/cookie_4kb_overflow" }, timing: { duration_ms: 340.0, queue_wait_ms: 12.0 }, service: { name: "rack-session", namespace: "checkout" } }
    ].map((e) => JSON.stringify(e)).join("\n")
  },
  media_pipeline: {
    label: "Media Pipeline + ztranscribe Cross-Plane Journey",
    subtitle: "Tracks Ruby 4.0.10 ingestion through FFmpeg Metal GPU extraction, canonical enqueue, and YouTube closeout.",
    jsonl: [
      { schema_version: "panoramic.event.v1", observation_id: "0194f201-0001-7000-8000-000000000401", observed_at: "2026-12-23T17:10:00.000Z", journey_id: "asset-677", run_id: "mp-run-677", workflow_id: "media-publication", flow_id: "media-publication.v3", cohort: "operational", checkpoint_id: "intake.detected", stage: "intake", outcome: "ok", boundary: { pair_id: "pair-677-ingest", role: "ingress", uri: "maildir://studio-workbench/pending" }, timing: { duration_ms: 18.0, queue_wait_ms: 3.0 }, service: { name: "edge-intake", namespace: "media-pipeline" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f201-0001-7000-8000-000000000402", observed_at: "2026-12-23T17:10:02.200Z", journey_id: "asset-677", run_id: "mp-run-677", workflow_id: "media-publication", flow_id: "media-publication.v3", cohort: "operational", checkpoint_id: "hydration.materialize_and_validate", stage: "hydration", outcome: "ok", timing: { duration_ms: 82.5, queue_wait_ms: 210.0 }, service: { name: "rails-worker", namespace: "media-pipeline" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f201-0001-7000-8000-000000000403", observed_at: "2026-12-23T17:10:08.500Z", journey_id: "asset-677", run_id: "mp-run-677", workflow_id: "media-publication", flow_id: "media-publication.v3", cohort: "operational", checkpoint_id: "transcription.local.ztranscribe", stage: "enrichment", outcome: "ok", boundary: { pair_id: "pair-677-stt", role: "ingress", uri: "subprocess://ztranscribe/path_a" }, timing: { duration_ms: 4820.0, queue_wait_ms: 40.0 }, service: { name: "metal-whisper-gpu", namespace: "ztranscribe" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f201-0001-7000-8000-000000000404", observed_at: "2026-12-23T17:10:09.000Z", journey_id: "asset-677", run_id: "mp-run-677", workflow_id: "media-publication", flow_id: "media-publication.v3", cohort: "operational", checkpoint_id: "enrichment.av_grade_gate", stage: "gate", outcome: "ok", boundary: { pair_id: "pair-677-stt", role: "egress", uri: "pg://media_assets/677/graded" }, gate: { gate_id: "av_grade_gate", disposition: "released" }, timing: { duration_ms: 35.0, queue_wait_ms: 5.0 }, service: { name: "rails-gate", namespace: "media-pipeline" } },
      { schema_version: "panoramic.event.v1", observation_id: "0194f201-0001-7000-8000-000000000405", observed_at: "2026-12-23T17:10:27.000Z", journey_id: "asset-677", run_id: "mp-run-677", workflow_id: "media-publication", flow_id: "media-publication.v3", cohort: "operational", checkpoint_id: "publication.complete", stage: "publication", outcome: "ok", boundary: { pair_id: "pair-677-ingest", role: "egress", uri: "youtube://shorts/qgSSou6a3wQ" }, timing: { duration_ms: 17900.0, queue_wait_ms: 120.0 }, service: { name: "postgres-youtube-sink", namespace: "media-pipeline" } }
    ].map((e) => JSON.stringify(e)).join("\n")
  }
};

const PERSPECTIVES = {
  iso_4d: { label: "4D+ Iso Orbit", yaw: -0.45, pitch: 0.30, zoom: 1.0, showLayers: true, showControl: true, desc: "Tilts spatial stack (Y), stage progression (X), cohort/error planes (Z), and causal sequence (T)." },
  flat_2d: { label: "1D / 2D Flat HTTP", yaw: 0.0, pitch: 0.0, zoom: 1.02, showLayers: false, showControl: false, desc: "Collapses architecture & Z-planes onto one flat line. Notice how HTTP 200 hides the open amber seam." },
  stack_3d: { label: "3D Spatial Stack", yaw: -1.18, pitch: 0.14, zoom: 1.05, showLayers: true, showControl: true, desc: "Rotates sideways across L1 Edge -> L2 App -> L3 GPU/Engine -> L4 Storage strata." },
  causal_4d: { label: "4D Causal Time", yaw: 0.02, pitch: 0.92, zoom: 0.96, showLayers: false, showControl: true, desc: "Top-down temporal separation between Z0 operational runs, Z+ control probes, and Z- open/error seams." }
};

const STRATA = [
  { id: "L1", y: -120, label: "L1 · EDGE / GATEWAY", color: "#dfc178" },
  { id: "L2", y: -40, label: "L2 · APP / QUEUE", color: "#8bbad1" },
  { id: "L3", y: 40, label: "L3 · ENGINE / GPU", color: "#c98a5b" },
  { id: "L4", y: 120, label: "L4 · DB / SINK", color: "#98bb6c" }
];

function inferStratum(step) {
  const txt = `${step.service} ${step.checkpointId}`.toLowerCase();
  if (txt.includes("gateway") || txt.includes("edge") || txt.includes("intake")) return 0;
  if (txt.includes("whisper") || txt.includes("gpu") || txt.includes("ztranscribe") || txt.includes("overflow") || txt.includes("worker")) return 2;
  if (txt.includes("postgres") || txt.includes("ledger") || txt.includes("youtube") || txt.includes("sink") || txt.includes("publication")) return 3;
  return 1;
}

function inferStageX(step, idx, total) {
  const cp = step.checkpointId.toLowerCase();
  if (cp.includes("intake") || cp.includes("ingress")) return -240;
  if (cp.includes("handoff") || cp.includes("hydrat")) return -120;
  if (cp.includes("gate") || cp.includes("review")) return 120;
  if (cp.includes("commit") || cp.includes("publish") || cp.includes("complete")) return 240;
  if (total <= 1) return 0;
  return -200 + (idx / (total - 1)) * 400;
}

function buildSceneFromJsonl(rawJsonl) {
  const { events } = parseJsonlStream(rawJsonl);
  const opRuns = projectJourneys(events, "operational");
  const ctrlRuns = projectJourneys(events, "control");
  const allRuns = [...opRuns, ...ctrlRuns];
  const nodes = [];
  const edges = [];

  for (const run of allRuns) {
    const isCtrl = run.cohort === "control";
    const baseZ = isCtrl ? 120 : -35;
    let prevNode = null;

    run.steps.forEach((step, idx) => {
      const hasOpenSeam = step.pairId && run.openPairs.includes(step.pairId);
      const isErr = step.outcome === "error" || step.boundaryRole === "error";
      const z = isErr ? -145 : (hasOpenSeam ? -95 : baseZ);
      const yIdx = inferStratum(step);
      const x = inferStageX(step, idx, run.steps.length);
      const y = STRATA[yIdx].y;

      const node = {
        uid: `${run.runId}:${step.observationId}`,
        x, y, z,
        runId: run.runId,
        journeyId: run.journeyId,
        flowId: run.flowId,
        cohort: run.cohort,
        layer: STRATA[yIdx].id,
        step,
        isErr,
        hasOpenSeam,
        truthStatus: isErr ? "Observed Fault / Offramp" : (hasOpenSeam ? "Unclosed Ingress Obligation (open=1)" : "Observed + Closed Seam")
      };
      nodes.push(node);
      if (prevNode) {
        edges.push({ from: prevNode, to: node, runId: run.runId, cohort: run.cohort, isOpen: run.openPairs.length > 0, isErr: run.errorPairs.length > 0 });
      }
      prevNode = node;
    });
  }

  return { nodes, edges, opRuns, ctrlRuns, rawCount: events.length };
}

function buildSceneFromLiveGraph(graphJson) {
  const gNodes = Array.isArray(graphJson.nodes) ? graphJson.nodes : [];
  const gEdges = Array.isArray(graphJson.edges) ? graphJson.edges : [];
  const byUid = new Map();
  const nodes = gNodes.slice(0, 60).map((n, idx) => {
    const layer = String(n.layer || "L2");
    const lIdx = Math.max(0, STRATA.findIndex((s) => s.id === layer));
    const samples = n.samples ?? n.count ?? 0;
    const errors = n.error_count ?? n.errors ?? 0;
    const isErr = errors > 0 || n.health === "error" || n.status === "error";
    const label = n.name || n.short_label || n.label || n.id || "checkpoint";
    const x = Number.isFinite(n.x) ? Math.max(-250, Math.min(250, n.x * 0.6)) : (-220 + (idx % 6) * 85);
    const z = Number.isFinite(n.z) ? Math.max(-150, Math.min(150, n.z * 0.7)) : (isErr ? -130 : -30);
    const mapped = {
      uid: n.uid || `live-${idx}`,
      x,
      y: STRATA[lIdx >= 0 ? lIdx : 1].y,
      z,
      runId: n.flow_id || "media-publication.v3",
      journeyId: label,
      flowId: n.flow_id || "media-publication.v3",
      cohort: n.z > 40 ? "subprocess" : "operational",
      layer: STRATA[lIdx >= 0 ? lIdx : 1].id,
      step: {
        checkpointId: label,
        service: n.service_task || n.component || "media-pipeline",
        outcome: isErr ? "error" : (samples > 0 ? "ok" : "no_data"),
        observedAt: new Date().toISOString(),
        durationMs: n.p95_ms ?? n.p50_ms ?? null,
        queueWaitMs: null,
        pairId: n.id,
        boundaryRole: n.kind
      },
      isErr,
      hasOpenSeam: samples === 0,
      truthStatus: samples === 0 ? "NO DATA in window" : `Observed ${samples} runs (live stack)`
    };
    byUid.set(mapped.uid, mapped);
    return mapped;
  });

  const edges = [];
  for (const e of gEdges) {
    const from = byUid.get(e.from);
    const to = byUid.get(e.to);
    if (from && to) edges.push({ from, to, runId: to.runId, cohort: to.cohort, isOpen: false, isErr: to.isErr });
  }
  return { nodes, edges, opRuns: [], ctrlRuns: [], rawCount: nodes.length, isLiveEndpoint: true };
}

export function mountPanoramic4dDashboard(rootEl) {
  if (!rootEl) return;

  rootEl.innerHTML = `
    <div class="pvl4d-shell">
      <div class="pvl4d-topbar">
        <div class="pvl4d-dataset-row">
          <label class="pvl4d-label">Stream:
            <select id="pvl4dPresetSelect" class="pvl4d-select">
              <option value="silent_drop">${PRESET_STREAMS.silent_drop.label}</option>
              <option value="media_pipeline">${PRESET_STREAMS.media_pipeline.label}</option>
              <option value="live_local">Connect Local /panoramic/graph.json (:32000)</option>
            </select>
          </label>
          <div id="pvl4dLiveEndpointWrap" class="pvl4d-endpoint-wrap" hidden>
            <input id="pvl4dEndpointInput" type="url" value="http://127.0.0.1:32000/panoramic/graph.json" aria-label="Telemetry graph JSON URL" />
            <button type="button" id="pvl4dConnectBtn" class="btn">Fetch Live</button>
          </div>
        </div>
        <div class="pvl4d-perspective-group" role="group" aria-label="Dimensional perspectives">
          ${Object.entries(PERSPECTIVES).map(([key, p]) =>
            `<button type="button" class="btn ${key === "iso_4d" ? "primary" : ""}" data-pvl4d-view="${key}">${p.label}</button>`
          ).join("")}
        </div>
      </div>

      <div class="pvl4d-kpi-strip" id="pvl4dKpiStrip"></div>

      <div class="pvl4d-grid">
        <div class="pvl4d-stage-wrap">
          <canvas id="pvl4dCanvas" width="900" height="520" aria-label="Interactive 4D Perspective telemetry projection"></canvas>
          <div class="pvl4d-axis-banner" id="pvl4dAxisDesc"></div>
          <div class="pvl4d-scrubber-bar">
            <button type="button" class="btn" id="pvl4dPrevBtn" aria-label="Previous step">Prev</button>
            <button type="button" class="btn primary" id="pvl4dPlayBtn">Pause Live Pulse</button>
            <button type="button" class="btn" id="pvl4dNextBtn" aria-label="Next step">Next</button>
            <div id="pvl4dStepChips" class="pvl4d-chips"></div>
          </div>
        </div>

        <aside class="pvl4d-inspector" aria-label="Selected checkpoint inspector">
          <div class="pvl4d-ins-head">
            <strong>Blinkenlight &amp; Seam Inspector</strong>
            <span id="pvl4dNodeBadge" class="pill">ready</span>
          </div>
          <div id="pvl4dInspectorBody" class="pvl4d-ins-body">Click any node or time chip to inspect causal pair state and Three Accounts alignment.</div>
          <div class="pvl4d-legend">
            <div><span class="pvl4d-dot ok"></span> Closed Pair / Healthy</div>
            <div><span class="pvl4d-dot warn"></span> Open Seam (<code>open=1</code>)</div>
            <div><span class="pvl4d-dot err"></span> Error / Control Fault</div>
            <div><span class="pvl4d-dot cyan"></span> Active Causal Packet</div>
          </div>
        </aside>
      </div>
    </div>
  `;

  const canvas = rootEl.querySelector("#pvl4dCanvas");
  const ctx = canvas.getContext("2d");
  const presetSelect = rootEl.querySelector("#pvl4dPresetSelect");
  const endpointWrap = rootEl.querySelector("#pvl4dLiveEndpointWrap");
  const endpointInput = rootEl.querySelector("#pvl4dEndpointInput");
  const connectBtn = rootEl.querySelector("#pvl4dConnectBtn");
  const axisDescEl = rootEl.querySelector("#pvl4dAxisDesc");
  const kpiEl = rootEl.querySelector("#pvl4dKpiStrip");
  const chipsEl = rootEl.querySelector("#pvl4dStepChips");
  const inspectorEl = rootEl.querySelector("#pvl4dInspectorBody");
  const nodeBadgeEl = rootEl.querySelector("#pvl4dNodeBadge");
  const playBtn = rootEl.querySelector("#pvl4dPlayBtn");

  const st = {
    viewKey: "iso_4d",
    yaw: PERSPECTIVES.iso_4d.yaw,
    pitch: PERSPECTIVES.iso_4d.pitch,
    targetYaw: PERSPECTIVES.iso_4d.yaw,
    targetPitch: PERSPECTIVES.iso_4d.pitch,
    zoom: 1.0,
    targetZoom: 1.0,
    autoPlay: true,
    showLayers: true,
    showControl: true,
    scene: buildSceneFromJsonl(PRESET_STREAMS.silent_drop.jsonl),
    selectedIdx: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    projected: [],
    packetPhase: 0,
    stepTimer: 0
  };

  function syncKpis(note) {
    const { nodes, opRuns, ctrlRuns } = st.scene;
    const openCount = opRuns.reduce((sum, r) => sum + r.openPairs.length, 0);
    const errCount = nodes.filter((n) => n.isErr).length;
    kpiEl.innerHTML = `
      <span class="pill">Observed Nodes: <strong>${nodes.length}</strong></span>
      <span class="pill ${openCount > 0 ? "status-warn" : "status-ok"}">Open Ingress Seams: <strong>${openCount}</strong></span>
      <span class="pill">Isolated Control Nodes: <strong>${ctrlRuns.reduce((s, r) => s + r.steps.length, 0)}</strong></span>
      <span class="pill ${errCount > 0 ? "status-err" : "status-ok"}">Error / Faults: <strong>${errCount}</strong></span>
      ${note ? `<span class="pill">${note}</span>` : ""}
    `;
  }

  function renderChips() {
    chipsEl.innerHTML = "";
    st.scene.nodes.slice(0, 12).forEach((n, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pvl4d-chip" + (idx === st.selectedIdx ? " is-current" : "") + (n.hasOpenSeam ? " is-warn" : "") + (n.isErr ? " is-err" : "");
      btn.textContent = `${idx + 1}. ${n.step.checkpointId}`;
      btn.addEventListener("click", () => selectNode(idx));
      chipsEl.appendChild(btn);
    });
  }

  function selectNode(idx) {
    if (!st.scene.nodes.length) return;
    st.selectedIdx = (idx + st.scene.nodes.length) % st.scene.nodes.length;
    const n = st.scene.nodes[st.selectedIdx];
    nodeBadgeEl.textContent = n.isErr ? "ERROR" : (n.hasOpenSeam ? "OPEN SEAM" : "OK");
    nodeBadgeEl.className = "pill " + (n.isErr ? "status-err" : (n.hasOpenSeam ? "status-warn" : "status-ok"));
    inspectorEl.innerHTML = `
      <dl class="pvl4d-dl">
        <dt>Checkpoint</dt><dd><code>${n.step.checkpointId}</code></dd>
        <dt>Run / Journey</dt><dd><code>${n.runId}</code> (${n.journeyId})</dd>
        <dt>Layer / Axis Y</dt><dd>${n.layer} (${n.step.service})</dd>
        <dt>Cohort Plane Z</dt><dd><strong>${n.cohort}</strong></dd>
        <dt>Boundary Pair</dt><dd><code>${n.step.pairId || "internal"}</code> (${n.step.boundaryRole || "step"})</dd>
        <dt>Duration / Wait</dt><dd>${n.step.durationMs ?? "n/a"} ms work / ${n.step.queueWaitMs ?? "n/a"} ms wait</dd>
        <dt>Truth Status</dt><dd>${n.truthStatus}</dd>
      </dl>
    `;
    renderChips();
  }

  function applyPerspective(key) {
    const p = PERSPECTIVES[key];
    if (!p) return;
    st.viewKey = key;
    st.targetYaw = p.yaw;
    st.targetPitch = p.pitch;
    st.targetZoom = p.zoom;
    st.showLayers = p.showLayers;
    st.showControl = p.showControl;
    axisDescEl.textContent = `${p.label}: ${p.desc}`;
    rootEl.querySelectorAll("[data-pvl4d-view]").forEach((btn) => {
      btn.classList.toggle("primary", btn.getAttribute("data-pvl4d-view") === key);
    });
  }

  function project(x, y, z, w, h) {
    const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
    const cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
    const effY = st.showLayers ? y : 0;
    const effZ = st.viewKey === "flat_2d" ? 0 : z;
    const rx = x * cy - effZ * sy;
    const rz = x * sy + effZ * cy;
    const ry = effY * cp - rz * sp;
    const rz2 = effY * sp + rz * cp;
    const fov = 760 * st.zoom;
    const scale = fov / Math.max(240, fov + rz2);
    return { sx: w * 0.5 + rx * scale, sy: h * 0.48 + ry * scale, scale, depth: rz2 };
  }

  function draw(dt) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, rect.width);
    const h = Math.max(280, rect.height);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    st.yaw += (st.targetYaw - st.yaw) * 0.12;
    st.pitch += (st.targetPitch - st.pitch) * 0.12;
    st.zoom += (st.targetZoom - st.zoom) * 0.12;

    if (st.autoPlay) {
      st.packetPhase = (st.packetPhase + dt * 0.55) % 1;
      st.stepTimer += dt;
      if (st.stepTimer >= 2.2 && st.scene.nodes.length > 0) {
        st.stepTimer = 0;
        selectNode(st.selectedIdx + 1);
      }
      if (!st.dragging && st.viewKey === "iso_4d") {
        st.targetYaw = PERSPECTIVES.iso_4d.yaw + Math.sin(performance.now() * 0.00045) * 0.22;
      }
    }

    ctx.fillStyle = "#090710";
    ctx.fillRect(0, 0, w, h);

    if (st.showLayers) {
      STRATA.forEach((s) => {
        const p1 = project(-275, s.y, -135, w, h);
        const p2 = project(275, s.y, -135, w, h);
        const p3 = project(275, s.y, 135, w, h);
        const p4 = project(-275, s.y, 135, w, h);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.lineTo(p3.sx, p3.sy); ctx.lineTo(p4.sx, p4.sy);
        ctx.closePath();
        ctx.fillStyle = "rgba(223, 193, 120, 0.035)";
        ctx.strokeStyle = "rgba(223, 193, 120, 0.16)";
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = s.color;
        ctx.font = "700 10px ui-monospace, monospace";
        ctx.fillText(s.label, p1.sx + 6, p1.sy - 4);
      });
    } else {
      const a = project(-280, 0, 0, w, h);
      const b = project(280, 0, 0, w, h);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy);
      ctx.strokeStyle = "rgba(152, 187, 108, 0.35)"; ctx.lineWidth = 2; ctx.stroke();
    }

    const activeNodes = st.scene.nodes.filter((n) => st.showControl || n.cohort !== "control");
    const visibleIds = new Set(activeNodes.map((n) => n.uid));

    st.scene.edges.forEach((e) => {
      if (!visibleIds.has(e.from.uid) || !visibleIds.has(e.to.uid)) return;
      const a = project(e.from.x, e.from.y, e.from.z, w, h);
      const b = project(e.to.x, e.to.y, e.to.z, w, h);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.strokeStyle = e.isErr ? "rgba(228, 104, 118, 0.72)" : (e.isOpen ? "rgba(244, 200, 104, 0.72)" : "rgba(139, 186, 209, 0.58)");
      ctx.lineWidth = 2;
      ctx.stroke();

      const px = a.sx + (b.sx - a.sx) * st.packetPhase;
      const py = a.sy + (b.sy - a.sy) * st.packetPhase;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = e.isErr ? "#ff7b7b" : "#8bbad1";
      ctx.fill();
    });

    st.projected = activeNodes.map((n) => ({ node: n, p: project(n.x, n.y, n.z, w, h) }));
    st.projected.sort((a, b) => b.p.depth - a.p.depth);

    st.projected.forEach(({ node, p }) => {
      const idx = st.scene.nodes.indexOf(node);
      const isSelected = idx === st.selectedIdx;
      const r = (isSelected ? 10.5 : 7.5) * Math.max(0.75, Math.min(1.35, p.scale));
      const fill = node.isErr ? "#e46876" : (node.hasOpenSeam ? "#f4c868" : (node.cohort === "control" ? "#a82a63" : "#98bb6c"));

      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();

      if (node.hasOpenSeam || isSelected) {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r + 5, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? "#f4efe2" : "#f4c868";
        ctx.setLineDash(node.hasOpenSeam ? [4, 3] : []);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (st.viewKey !== "flat_2d" || isSelected) {
        ctx.fillStyle = "#f4efe2";
        ctx.font = "600 11px ui-monospace, monospace";
        ctx.fillText(node.step.checkpointId, p.sx + r + 6, p.sy + 4);
      }
    });
  }

  rootEl.querySelectorAll("[data-pvl4d-view]").forEach((btn) => {
    btn.addEventListener("click", () => applyPerspective(btn.getAttribute("data-pvl4d-view")));
  });

  rootEl.querySelector("#pvl4dPrevBtn").addEventListener("click", () => {
    st.autoPlay = false;
    playBtn.textContent = "Play Live Pulse";
    selectNode(st.selectedIdx - 1);
  });
  rootEl.querySelector("#pvl4dNextBtn").addEventListener("click", () => {
    st.autoPlay = false;
    playBtn.textContent = "Play Live Pulse";
    selectNode(st.selectedIdx + 1);
  });
  playBtn.addEventListener("click", () => {
    st.autoPlay = !st.autoPlay;
    playBtn.textContent = st.autoPlay ? "Pause Live Pulse" : "Play Live Pulse";
  });

  presetSelect.addEventListener("change", () => {
    const val = presetSelect.value;
    endpointWrap.hidden = val !== "live_local";
    if (PRESET_STREAMS[val]) {
      st.scene = buildSceneFromJsonl(PRESET_STREAMS[val].jsonl);
      syncKpis("Static Sample");
      selectNode(0);
    }
  });

  connectBtn.addEventListener("click", async () => {
    try {
      const res = await fetch(endpointInput.value.trim());
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      st.scene = buildSceneFromLiveGraph(json);
      syncKpis("Live Endpoint Connected");
      selectNode(0);
    } catch (err) {
      syncKpis(`Endpoint unreachable (${err.message})`);
    }
  });

  canvas.addEventListener("mousedown", (e) => {
    st.dragging = true;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
  });
  window.addEventListener("mouseup", () => { st.dragging = false; });
  window.addEventListener("mousemove", (e) => {
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.targetYaw += dx * 0.008;
    st.targetPitch = Math.max(-1.3, Math.min(1.3, st.targetPitch + dy * 0.008));
  });
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    let best = null;
    let bestDist = 24;
    for (const item of st.projected) {
      const d = Math.hypot(item.p.sx - cx, item.p.sy - cy);
      if (d < bestDist) { bestDist = d; best = item.node; }
    }
    if (best) selectNode(st.scene.nodes.indexOf(best));
  });

  applyPerspective("iso_4d");
  syncKpis("Live Simulation");
  selectNode(0);

  let prevTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.1, (ts - prevTs) / 1000);
    prevTs = ts;
    draw(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
