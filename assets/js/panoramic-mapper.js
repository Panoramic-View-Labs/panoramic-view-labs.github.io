/**
 * Interactive 4D Query Mapper, Cross-System Modeler & Meshed Gear-Ratio Sampling Lab.
 * Visualizes step-down Nyquist aliasing vs. boundary-bound stratified tail sampling
 * and compiles 4D filter selections into live OTel OTTL, SQL, CLI, and JSON mappings.
 */

const SYSTEMS = [
  { id: "edge-gateway", layer: "L1", label: "Edge Gateway (L1)", speedMult: 1, ingressUri: "https://edge.example/*" },
  { id: "rails-app", layer: "L2", label: "App Controller (L2)", speedMult: 3, ingressUri: "http://app/dispatch" },
  { id: "job-queue", layer: "L2", label: "Async Queue (L2)", speedMult: 6, egressUri: "queue://workers.default" },
  { id: "worker-gpu", layer: "L3", label: "Fast Worker / GPU (L3)", speedMult: 16, egressUri: "subprocess://worker/exec" },
  { id: "postgres-sink", layer: "L4", label: "Postgres / Sink (L4)", speedMult: 8, egressUri: "pg://ledger/commit" }
];

const WINDOWS = {
  "15m": { pgInterval: "15 minutes", ttl: "5m", label: "Last 15 minutes" },
  "1h": { pgInterval: "1 hour", ttl: "15m", label: "Last 1 hour" },
  "24h": { pgInterval: "24 hours", ttl: "15m", label: "Last 24 hours" },
  "7d": { pgInterval: "7 days", ttl: "30m", label: "Last 7 days" }
};

export function mountPanoramicMapper(rootEl) {
  if (!rootEl) return;

  rootEl.innerHTML = `
    <section id="gear-lab" class="pvl-mapper-panel" aria-labelledby="gearLabHeading">
      <div class="pvl-mapper-head">
        <div>
          <p class="eyebrow">Interactive Mechanical Simulation</p>
          <h2 id="gearLabHeading" style="margin:0;">Gear Step-Down vs. Boundary-Bound Tail Sampling</h2>
          <p style="margin:0.35rem 0 0;color:var(--muted);">Turn down the outer sampling rate or shrink the feature-flag rollout. Watch how outer head sampling stops seeing inner-pinion faults while Panoramic seam pairing retains 100% of anomalies and stratified flag samples.</p>
        </div>
        <div class="pvl-mapper-btn-row">
          <button type="button" class="btn" id="pvlGearPresetBlind">Preset: Blind 1% Head Sample</button>
          <button type="button" class="btn" id="pvlGearPresetCanary">Preset: 5% Canary Flag Drop</button>
          <button type="button" class="btn primary" id="pvlGearResetBtn">Reset Counters</button>
        </div>
      </div>

      <div class="pvl-gear-controls">
        <label class="pvl-range-card">
          <span>Gear Ratio (Inner vs. Outer Speed): <strong id="valGearRatio">12:1</strong></span>
          <input id="rngGearRatio" type="range" min="2" max="36" value="12" />
        </label>
        <label class="pvl-range-card">
          <span>Happy-Path Sampling Rate: <strong id="valHeadRate">5%</strong></span>
          <input id="rngHeadRate" type="range" min="1" max="100" value="5" />
        </label>
        <label class="pvl-range-card">
          <span>Feature Flag Rollout (<code>variant=B</code>): <strong id="valFlagPct">10%</strong></span>
          <input id="rngFlagPct" type="range" min="1" max="100" value="10" />
        </label>
        <label class="pvl-range-card">
          <span>Inner Pinion Fault Rate (when flagged): <strong id="valFaultPct">8%</strong></span>
          <input id="rngFaultPct" type="range" min="1" max="35" value="8" />
        </label>
      </div>

      <div class="pvl-gear-grid">
        <div class="pvl-gear-box is-danger">
          <div class="pvl-gear-box-head">
            <strong>Left: Naive Outer-Wheel Head Sampling</strong>
            <span id="badgeLeftStat" class="pill status-warn">aliasing risk</span>
          </div>
          <canvas id="canvasGearLeft" width="480" height="270" aria-label="Naive outer-wheel head sampling gear visualization"></canvas>
          <div id="statsLeft" class="pvl-gear-stats"></div>
        </div>

        <div class="pvl-gear-box is-ok">
          <div class="pvl-gear-box-head">
            <strong>Right: Panoramic Seam + Flag-Stratified Tail</strong>
            <span id="badgeRightStat" class="pill status-ok">seam locked</span>
          </div>
          <canvas id="canvasGearRight" width="480" height="270" aria-label="Panoramic seam-bound tail sampling gear visualization"></canvas>
          <div id="statsRight" class="pvl-gear-stats"></div>
        </div>
      </div>
    </section>

    <section id="query-mapper" class="pvl-mapper-panel" aria-labelledby="mapperHeading">
      <div class="pvl-mapper-head">
        <div>
          <p class="eyebrow">Cross-System 4D Query &amp; Contract Generator</p>
          <h2 id="mapperHeading" style="margin:0;">Model &amp; Generate 4D Filters Over Time, Processes &amp; Flags</h2>
          <p style="margin:0.35rem 0 0;color:var(--muted);">Select participating systems, temporal constraints, and feature-flag cohorts to synthesize ready-to-run Collector OTTL, PostgreSQL, CLI, and JSON mapping artifacts.</p>
        </div>
      </div>

      <div class="pvl-filter-grid">
        <div class="pvl-filter-col">
          <h3>1. Processes &amp; Strata (X / Y)</h3>
          <div id="pvlSystemsChecklist" class="pvl-checklist">
            ${SYSTEMS.map((s) => `
              <label class="pvl-check-item">
                <input type="checkbox" value="${s.id}" checked />
                <span><strong>${s.layer}</strong> · ${s.label}</span>
              </label>
            `).join("")}
          </div>
          <label class="pvl-field">
            <span>Workflow / Flow ID</span>
            <input id="inpWorkflow" type="text" value="checkout.application" />
          </label>
        </div>

        <div class="pvl-filter-col">
          <h3>2. Time, Commit &amp; Latency (T)</h3>
          <label class="pvl-field">
            <span>Time Window</span>
            <select id="selWindow">
              <option value="15m">Last 15 minutes (real-time)</option>
              <option value="1h">Last 1 hour</option>
              <option value="24h" selected>Last 24 hours</option>
              <option value="7d">Last 7 days</option>
            </select>
          </label>
          <label class="pvl-field">
            <span>Anchor Git Commit (optional diff fence)</span>
            <input id="inpCommitSha" type="text" value="34befbf" placeholder="e.g. 34befbf or blank" />
          </label>
          <label class="pvl-field">
            <span>Min Grey Wait Alert (<code>wait_ms</code>)</span>
            <input id="inpWaitMs" type="number" min="0" step="50" value="250" />
          </label>
        </div>

        <div class="pvl-filter-col">
          <h3>3. Feature Flags, Cohort &amp; Seam State (Z)</h3>
          <label class="pvl-field">
            <span>Feature Flag Key &amp; Variant</span>
            <div style="display:grid;grid-template-columns:1fr 110px;gap:0.4rem;">
              <input id="inpFlagKey" type="text" value="checkout.v2" />
              <select id="selFlagVariant">
                <option value="variant_b" selected>variant_b</option>
                <option value="variant_a">variant_a</option>
                <option value="all">all</option>
              </select>
            </div>
          </label>
          <label class="pvl-field">
            <span>Cohort &amp; Pair Filter</span>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.4rem;">
              <select id="selCohort">
                <option value="operational" selected>operational</option>
                <option value="control">control</option>
                <option value="all">all cohorts</option>
              </select>
              <select id="selPairState">
                <option value="open_or_error" selected>open=1 or error</option>
                <option value="open_only">open seams only</option>
                <option value="all">all pair states</option>
              </select>
            </div>
          </label>
          <label class="pvl-field">
            <span>Stratified Quota (traces/sec per flag variant)</span>
            <input id="inpStratifiedRate" type="number" min="1" max="500" value="15" />
          </label>
        </div>
      </div>

      <div class="pvl-model-diagram" id="pvlModelDiagram" aria-label="Modeled cross-system seam map"></div>

      <div class="pvl-artifact-tabs">
        <div class="pvl-tab-bar" role="tablist" aria-label="Generated mapping formats">
          <button type="button" class="btn primary" data-art-tab="otel">OTel Tail-Sampling YAML</button>
          <button type="button" class="btn" data-art-tab="sql">PostgreSQL 4D Query</button>
          <button type="button" class="btn" data-art-tab="cli">Panoramic CLI Commands</button>
          <button type="button" class="btn" data-art-tab="json">panoramic.mapping.v1 JSON</button>
          <button type="button" class="btn" id="pvlCopyArtifactBtn" style="margin-left:auto;">Copy Output</button>
        </div>
        <pre class="pvl-artifact-code"><code id="pvlArtifactCode"></code></pre>
      </div>
    </section>
  `;

  // --- Mechanical Gear Simulation ---
  const rngRatio = rootEl.querySelector("#rngGearRatio");
  const rngHead = rootEl.querySelector("#rngHeadRate");
  const rngFlag = rootEl.querySelector("#rngFlagPct");
  const rngFault = rootEl.querySelector("#rngFaultPct");
  const valRatio = rootEl.querySelector("#valGearRatio");
  const valHead = rootEl.querySelector("#valHeadRate");
  const valFlag = rootEl.querySelector("#valFlagPct");
  const valFault = rootEl.querySelector("#valFaultPct");
  const leftCanvas = rootEl.querySelector("#canvasGearLeft");
  const rightCanvas = rootEl.querySelector("#canvasGearRight");
  const statsLeft = rootEl.querySelector("#statsLeft");
  const statsRight = rootEl.querySelector("#statsRight");
  const badgeLeft = rootEl.querySelector("#badgeLeftStat");
  const badgeRight = rootEl.querySelector("#badgeRightStat");

  const sim = {
    outerAngle: 0,
    innerAngle: 0,
    lastInnerTooth: 0,
    lastOuterTooth: 0,
    innerSpins: 0,
    trueFaults: 0,
    leftSampledEvents: 0,
    leftFaultsCaught: 0,
    rightKeptEvents: 0,
    rightFaultsCaught: 0,
    leftFlash: 0,
    rightFlash: 0,
    faultFlash: 0
  };

  function resetSim() {
    sim.innerSpins = 0;
    sim.trueFaults = 0;
    sim.leftSampledEvents = 0;
    sim.leftFaultsCaught = 0;
    sim.rightKeptEvents = 0;
    sim.rightFaultsCaught = 0;
    sim.leftFlash = 0;
    sim.rightFlash = 0;
    sim.faultFlash = 0;
  }

  function gearParams() {
    return {
      ratio: Number(rngRatio.value),
      headRate: Number(rngHead.value) / 100,
      flagPct: Number(rngFlag.value) / 100,
      faultPct: Number(rngFault.value) / 100
    };
  }

  function syncLabels() {
    const p = gearParams();
    valRatio.textContent = `${p.ratio}:1`;
    valHead.textContent = `${Math.round(p.headRate * 100)}%`;
    valFlag.textContent = `${Math.round(p.flagPct * 100)}%`;
    valFault.textContent = `${Math.round(p.faultPct * 100)}%`;
  }

  function drawGear(ctx, cx, cy, r, teeth, angle, fill, stroke, label, speedLabel, labelYOverride) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? r + 6 : r - 4;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(8, r * 0.24), 0, Math.PI * 2);
    ctx.fillStyle = "#090710";
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r - 8, 0);
    ctx.strokeStyle = "#f4efe2";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    const lblY = labelYOverride || (cy + r + 22);
    ctx.fillStyle = "#f4efe2";
    ctx.font = "700 11px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, cx, lblY);
    ctx.fillStyle = "#b7b0c2";
    ctx.font = "600 10px ui-monospace, monospace";
    ctx.fillText(speedLabel, cx, lblY + 13);
  }

  function renderGearCanvas(canvas, isRight) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const p = gearParams();

    ctx.fillStyle = "#090710";
    ctx.fillRect(0, 0, w, h);

    // Slow Outer Gear (Edge / Flag Entry) & Fast Inner Pinion (Worker / Downstream)
    const outerCx = 122, outerCy = 122, outerR = 66;
    const innerCx = 242, innerCy = 122, innerR = 34;

    const outerFill = (!isRight && sim.leftFlash > 0)
      ? "rgba(244, 200, 104, 0.25)"
      : "rgba(142, 157, 180, 0.14)";
    const outerStroke = (!isRight && sim.leftFlash > 0) ? "#f4c868" : "#8bbad1";

    drawGear(ctx, outerCx, outerCy, outerR, 18, sim.outerAngle, outerFill, outerStroke,
      "OUTER GEAR (Edge / Flag)", `1x speed · flag ${Math.round(p.flagPct * 100)}%`, outerCy + outerR + 24);

    const faultHot = sim.faultFlash > 0;
    const innerFill = faultHot
      ? (isRight ? "rgba(152, 187, 108, 0.28)" : "rgba(228, 104, 118, 0.28)")
      : "rgba(201, 138, 91, 0.16)";
    const innerStroke = faultHot ? (isRight ? "#98bb6c" : "#e46876") : "#c98a5b";

    drawGear(ctx, innerCx, innerCy, innerR, 9, sim.innerAngle, innerFill, innerStroke,
      "INNER PINION (Fast Seam)", `${p.ratio}x speed · ${Math.round(p.faultPct * 100)}% fault`, outerCy + outerR + 24);

    // Seam Mesh Probe Sensor between gears (the exact energy-transfer tooth)
    const seamX = outerCx + outerR + 14;
    const seamY = outerCy;
    ctx.beginPath();
    ctx.arc(seamX, seamY, isRight ? 9 : 6, 0, Math.PI * 2);
    ctx.fillStyle = isRight
      ? (sim.rightFlash > 0 ? "#98bb6c" : "rgba(152, 187, 108, 0.35)")
      : (sim.leftFlash > 0 ? "#f4c868" : "rgba(142, 157, 180, 0.22)");
    ctx.fill();
    ctx.strokeStyle = isRight ? "#98bb6c" : "#8e9db4";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isRight ? "#98bb6c" : "#b7b0c2";
    ctx.font = "700 10px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText(isRight ? "SEAM SENSOR: BOUND 100%" : "NO SEAM PROBE", 300, 86);
    ctx.fillStyle = "#9f98ad";
    ctx.fillText(isRight ? "Tail keeps: errs+open" : "Head drops: " + Math.round((1 - p.headRate) * 100) + "%", 300, 104);
    ctx.fillText(isRight ? "Flag quota: stratified" : "Flag exposure: " + (p.headRate * p.flagPct * 100).toFixed(2) + "%", 300, 122);
    if (faultHot) {
      ctx.fillStyle = isRight ? "#98bb6c" : "#ff7b7b";
      ctx.fillText(isRight ? "FAULT CAUGHT AT TAIL!" : "INNER FAULT OCCURRED", 300, 150);
    }
  }

  function updateGearStats() {
    const p = gearParams();
    const effProb = (p.headRate * p.flagPct * 100).toFixed(2);
    const leftRate = sim.trueFaults > 0 ? Math.round((sim.leftFaultsCaught / sim.trueFaults) * 100) : 0;
    const rightRate = sim.trueFaults > 0 ? Math.round((sim.rightFaultsCaught / sim.trueFaults) * 100) : 100;
    const leftKeepPct = (p.headRate * 100).toFixed(0);
    const rightKeepPct = Math.min(100, Math.round(p.headRate * 100 + p.flagPct * p.faultPct * 100 + 3));

    statsLeft.innerHTML = `
      <div><span>Inner Rotations</span><strong>${sim.innerSpins}</strong></div>
      <div><span>True Faults Occurred</span><strong>${sim.trueFaults}</strong></div>
      <div><span>Faults Caught</span><strong class="${sim.leftFaultsCaught === 0 && sim.trueFaults > 0 ? "status-err" : "status-warn"}">${sim.leftFaultsCaught} (${leftRate}%)</strong></div>
      <div><span>Effective Sample Prob</span><strong>${effProb}% (Kept ${leftKeepPct}%)</strong></div>
    `;
    statsRight.innerHTML = `
      <div><span>Inner Rotations</span><strong>${sim.innerSpins}</strong></div>
      <div><span>True Faults Occurred</span><strong>${sim.trueFaults}</strong></div>
      <div><span>Faults Caught</span><strong class="status-ok">${sim.rightFaultsCaught} (${rightRate}%)</strong></div>
      <div><span>Flag Quota + Tail Cost</span><strong>Est. ~${rightKeepPct}% kept</strong></div>
    `;

    badgeLeft.textContent = sim.trueFaults > 0 && sim.leftFaultsCaught === 0 ? "BLIND: 0% CAUGHT" : `${leftRate}% caught`;
    badgeLeft.className = "pill " + (sim.trueFaults > 0 && sim.leftFaultsCaught === 0 ? "status-err" : "status-warn");
    badgeRight.textContent = `${rightRate}% caught`;
  }

  rootEl.querySelector("#pvlGearPresetBlind").addEventListener("click", () => {
    rngRatio.value = "24"; rngHead.value = "1"; rngFlag.value = "10"; rngFault.value = "12";
    resetSim(); syncLabels();
  });
  rootEl.querySelector("#pvlGearPresetCanary").addEventListener("click", () => {
    rngRatio.value = "16"; rngHead.value = "5"; rngFlag.value = "5"; rngFault.value = "10";
    resetSim(); syncLabels();
  });
  rootEl.querySelector("#pvlGearResetBtn").addEventListener("click", resetSim);
  [rngRatio, rngHead, rngFlag, rngFault].forEach((el) => el.addEventListener("input", () => { syncLabels(); }));

  // --- 4D Query Mapping Generator ---
  let activeTab = "otel";
  const codeEl = rootEl.querySelector("#pvlArtifactCode");
  const modelEl = rootEl.querySelector("#pvlModelDiagram");
  const copyBtn = rootEl.querySelector("#pvlCopyArtifactBtn");

  function readMapperState() {
    const systems = Array.from(rootEl.querySelectorAll("#pvlSystemsChecklist input:checked")).map((c) => c.value);
    return {
      systems: systems.length ? systems : ["edge-gateway"],
      workflow: (rootEl.querySelector("#inpWorkflow").value || "checkout.application").trim(),
      windowKey: rootEl.querySelector("#selWindow").value,
      commitSha: rootEl.querySelector("#inpCommitSha").value.trim(),
      waitMs: Number(rootEl.querySelector("#inpWaitMs").value || 250),
      flagKey: (rootEl.querySelector("#inpFlagKey").value || "checkout.v2").trim(),
      flagVariant: rootEl.querySelector("#selFlagVariant").value,
      cohort: rootEl.querySelector("#selCohort").value,
      pairState: rootEl.querySelector("#selPairState").value,
      stratifiedRate: Number(rootEl.querySelector("#inpStratifiedRate").value || 15)
    };
  }

  function renderArtifacts() {
    const s = readMapperState();
    const w = WINDOWS[s.windowKey] || WINDOWS["24h"];
    const selectedDefs = SYSTEMS.filter((x) => s.systems.includes(x.id));

    modelEl.innerHTML = `
      <div class="pvl-model-title">Modeled 4D+ Seam &amp; Flag Map (${s.workflow} · ${w.label})</div>
      <div class="pvl-model-chain">
        ${selectedDefs.map((sys, idx) => `
          <div class="pvl-model-node">
            <span class="pvl-model-layer">${sys.layer}</span>
            <strong>${sys.id}</strong>
            <code>${idx === 0 ? "role=ingress (pair start)" : (idx === selectedDefs.length - 1 ? "role=egress|error" : "role=handoff + traceparent")}</code>
          </div>
        `).join('<span class="pvl-model-arrow">-&gt;</span>')}
      </div>
      <div class="pvl-model-meta">
        Cohort: <strong>${s.cohort}</strong> · Flag: <code>${s.flagKey}=${s.flagVariant}</code> ·
        Wait SLA: <code>&gt;=${s.waitMs}ms</code> ·
        Anchor Commit: <code>${s.commitSha || "any"}</code>
      </div>
    `;

    const commitCond = s.commitSha ? `\n    AND code_revision = '${s.commitSha}'` : "";
    const pairCond = s.pairState === "open_only"
      ? "\n  AND is_closed = false"
      : (s.pairState === "open_or_error" ? "\n  AND (is_closed = false OR 'error' = ANY(roles))" : "");
    const flagCond = s.flagVariant === "all" ? "" : `\n  AND attributes->'feature_flag'->>'variant' = '${s.flagVariant}'`;

    const otelYaml = [
      `# Auto-generated Panoramic 4D Collector Tail-Sampling & OTTL Policy`,
      `# Systems: ${s.systems.join(", ")} | Flag: ${s.flagKey}=${s.flagVariant}`,
      `processors:`,
      `  transform/panoramic_flag_context:`,
      `    trace_statements:`,
      `      - context: span`,
      `        statements:`,
      `          - set(attributes["panoramic.workflow_id"], "${s.workflow}")`,
      `          - set(attributes["panoramic.cohort"], "${s.cohort === "all" ? "operational" : s.cohort}") where attributes["panoramic.cohort"] == nil`,
      `          - set(attributes["feature_flag.key"], "${s.flagKey}")`,
      `  tail_sampling:`,
      `    decision_wait: 10s`,
      `    policies:`,
      `      - name: keep-errors-and-open-seams`,
      `        type: and`,
      `        and:`,
      `          and_sub_policy:`,
      `            - name: wf`,
      `              type: string_attribute`,
      `              string_attribute: { key: "panoramic.workflow_id", values: ["${s.workflow}"] }`,
      `            - name: broken`,
      `              type: status_code`,
      `              status_code: { status_codes: [ERROR] }`,
      `      - name: keep-high-grey-wait`,
      `        type: numeric_attribute`,
      `        numeric_attribute: { key: "panoramic.queue_wait_ms", min_value: ${s.waitMs}, max_value: 9999999 }`,
      `      - name: stratify-feature-flag-cohort`,
      `        type: and`,
      `        and:`,
      `          and_sub_policy:`,
      `            - name: flag-match`,
      `              type: string_attribute`,
      `              string_attribute: { key: "feature_flag.key", values: ["${s.flagKey}"]${s.flagVariant !== "all" ? ` }` : " }"}`,
      ...(s.flagVariant !== "all" ? [
        `            - name: variant-match`,
        `              type: string_attribute`,
        `              string_attribute: { key: "feature_flag.variant", values: ["${s.flagVariant}"] }`
      ] : []),
      `            - name: quota-cap`,
      `              type: rate_limiting`,
      `              rate_limiting: { spans_per_second: ${s.stratifiedRate} }`,
      `      - name: downsample-boring-happy-paths`,
      `        type: probabilistic`,
      `        probabilistic: { sampling_percentage: ${rngHead.value} }`
    ].join("\n");

    const sqlQuery = [
      `-- 4D Query across panoramic.v_boundary_pairs + Cohort NO DATA calibration`,
      `WITH filtered AS (`,
      `  SELECT`,
      `    boundary_pair_id, run_id, journey_id, roles, is_closed,`,
      `    EXTRACT(EPOCH FROM (last_observed_at - first_observed_at)) * 1000.0 AS pair_span_ms`,
      `  FROM panoramic.v_boundary_pairs`,
      `  WHERE workflow_id = '${s.workflow}'`,
      `    AND first_observed_at >= NOW() - INTERVAL '${w.pgInterval}'${s.cohort === "all" ? "" : `\n    AND cohort = '${s.cohort}'`}${commitCond}${pairCond}${flagCond}`,
      `    AND service_name = ANY(ARRAY[${s.systems.map((x) => `'${x}'`).join(", ")}])`,
      `)`,
      `SELECT`,
      `  CASE WHEN COUNT(*) = 0 THEN 'NO DATA' ELSE 'OBSERVED' END AS calibration_state,`,
      `  COUNT(*) AS matched_pairs,`,
      `  COUNT(*) FILTER (WHERE NOT is_closed) AS open_seams,`,
      `  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY pair_span_ms) AS p95_pair_span_ms`,
      `FROM filtered;`
    ].join("\n");

    const cliCmds = [
      `# 1. Sweep unclosed pairs older than ${w.ttl} and emit explicit timeout interrupts`,
      `panoramic sweep -db "$ZDOTS_DATABASE_URL" -ttl ${w.ttl} -ingest`,
      ``,
      `# 2. Verify Z3 & flow invariants across modeled systems (${s.systems.join(", ")})`,
      `panoramic verify all --workflow "${s.workflow}"`,
      ``,
      ...(s.commitSha ? [
        `# 3. Compare telemetry before vs. after commit ${s.commitSha}`,
        `mp panoramic diff-windows --commit ${s.commitSha}`,
        ``
      ] : []),
      `# 4. Run 48h audit check for open seams, stale runs & SLO breaches`,
      `mp panoramic audit`
    ].join("\n");

    const jsonSpec = JSON.stringify({
      schema_version: "panoramic.mapping.v1",
      workflow_id: s.workflow,
      window: s.windowKey,
      anchor_commit: s.commitSha || null,
      cohort: s.cohort,
      feature_flag: {
        key: s.flagKey,
        variant: s.flagVariant,
        stratified_min_spans_per_sec: s.stratifiedRate
      },
      wait_alert_threshold_ms: s.waitMs,
      pair_filter: s.pairState,
      sampling_policy: {
        seam_errors_pct: 100,
        open_pairs_pct: 100,
        happy_path_pct: Number(rngHead.value),
        mode: "boundary_bound_tail_sampling"
      },
      boundaries: selectedDefs.map((sys, idx) => ({
        system: sys.id,
        layer: sys.layer,
        role: idx === 0 ? "ingress" : (idx === selectedDefs.length - 1 ? "egress" : "handoff"),
        propagate: ["traceparent", "panoramic.cohort", `feature_flag.${s.flagKey}`]
      }))
    }, null, 2);

    const map = { otel: otelYaml, sql: sqlQuery, cli: cliCmds, json: jsonSpec };
    codeEl.textContent = map[activeTab] || otelYaml;
  }

  rootEl.querySelectorAll("[data-art-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.getAttribute("data-art-tab");
      rootEl.querySelectorAll("[data-art-tab]").forEach((b) => b.classList.toggle("primary", b === btn));
      renderArtifacts();
    });
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(codeEl.textContent);
      copyBtn.textContent = "Copied!";
      setTimeout(() => { copyBtn.textContent = "Copy Output"; }, 1200);
    } catch {
      copyBtn.textContent = "Select & Copy";
    }
  });

  rootEl.querySelectorAll("#query-mapper input, #query-mapper select, #rngHeadRate").forEach((el) => {
    el.addEventListener("input", renderArtifacts);
    el.addEventListener("change", renderArtifacts);
  });

  syncLabels();
  renderArtifacts();

  let prev = performance.now();
  function tick(ts) {
    const dt = Math.min(0.05, (ts - prev) / 1000);
    prev = ts;
    const p = gearParams();
    const outerSpeed = 0.72; // rad/s
    sim.outerAngle += outerSpeed * dt;
    sim.innerAngle -= outerSpeed * p.ratio * dt;

    const innerTooth = Math.floor(Math.abs(sim.innerAngle) / (Math.PI * 2));
    if (innerTooth > sim.lastInnerTooth) {
      sim.lastInnerTooth = innerTooth;
      sim.innerSpins += 1;

      const outerTick = Math.floor(sim.outerAngle / (Math.PI * 2 / 6));
      const newOuterSector = outerTick > sim.lastOuterTooth;
      if (newOuterSector) sim.lastOuterTooth = outerTick;

      const flagged = Math.random() < p.flagPct;
      const isFault = flagged && Math.random() < p.faultPct;
      if (isFault) {
        sim.trueFaults += 1;
        sim.faultFlash = 0.45;
      }

      const outerSampled = newOuterSector && Math.random() < p.headRate;
      if (outerSampled) {
        sim.leftSampledEvents += 1;
        sim.leftFlash = 0.35;
        if (isFault) sim.leftFaultsCaught += 1;
      }

      // Tail + seam sensor keeps 100% of faults + stratified flag coverage + baseline happy sample
      if (isFault || (flagged && sim.rightKeptEvents % 3 === 0) || Math.random() < p.headRate) {
        sim.rightKeptEvents += 1;
        sim.rightFlash = 0.35;
        if (isFault) sim.rightFaultsCaught += 1;
      }
      updateGearStats();
    }

    sim.leftFlash = Math.max(0, sim.leftFlash - dt);
    sim.rightFlash = Math.max(0, sim.rightFlash - dt);
    sim.faultFlash = Math.max(0, sim.faultFlash - dt);

    renderGearCanvas(leftCanvas, false);
    renderGearCanvas(rightCanvas, true);
    requestAnimationFrame(tick);
  }
  updateGearStats();
  requestAnimationFrame(tick);
}
