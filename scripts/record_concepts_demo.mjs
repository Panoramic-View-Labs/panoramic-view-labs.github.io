#!/usr/bin/env node
/**
 * Record a narrated 1080p H.264 proof demo of Panoramic View Labs concepts:
 *   1. With vs. Without diagram & silent 4% drop
 *   2. Live Viewer (operational cohort: open=1 silent drop vs healed pair)
 *   3. Live Viewer (control cohort: isolated 340ms COOKIE_4KB_OVERFLOW)
 *   4. Live `make proof-lab` + Z3 `unsat` & zero-SDK OTLP SQL waterfall
 *   5. Live macOS `launchd` `otel-collector` post-scrub tap -> `my` PostgreSQL
 *   6. Agent integration & sensemaking with Pavel (Groma + Graphify + 1:1 pair_id)
 *   7. Zero-SDK Cookbook & OTel Collector tail-based sampling
 */

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORTAL_ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(PORTAL_ROOT, "_site");
const SPEC_DIR = path.resolve(PORTAL_ROOT, "..", "spec");
const ZDOTS_DIR = path.join(os.homedir(), ".config", "zsh");

const OUT = path.resolve(PORTAL_ROOT, "assets", "video", "pvl-concepts-demo.mp4");
const POSTER = path.resolve(PORTAL_ROOT, "assets", "video", "pvl-concepts-demo-poster.png");
const CHROME = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = fs.existsSync("/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg")
  ? "/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg"
  : "ffmpeg";
const FFPROBE = fs.existsSync("/opt/homebrew/opt/ffmpeg-full/bin/ffprobe")
  ? "/opt/homebrew/opt/ffmpeg-full/bin/ffprobe"
  : "ffprobe";
const REF_SRC = process.env.EPISODE_MIKE_VOICE_REF ||
  "/Users/mike/ai/media-pipeline/just3ws-mike/the-sound-above/assets/voice-corpus/h2n-calm-reflective-ref.wav";
const COPY_HELPER = "/Users/mike/github.com/just3ws/media-pipeline/bin/media_pipeline_coordinated_copy.swift";
const TTS_MODEL = "mlx-community/chatterbox-turbo-fp16";

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const FADE = 0.45;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jsonl": "application/x-ndjson; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

function escHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function runCmd(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  if (r.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} failed (exit ${r.status}): ${r.stderr || r.stdout}`);
  }
  return (r.stdout || "").trim();
}

function gatherLiveProofs() {
  process.stderr.write("Gathering live proof-lab, cookbook, and macOS launchd tap evidence...\n");
  const proofLab = runCmd("make", ["proof-lab"], { cwd: SPEC_DIR });
  const verifyCookbook = runCmd("make", ["verify-cookbook"], { cwd: SPEC_DIR });
  const collectorStatus = runCmd(path.join(ZDOTS_DIR, "bin", "otel-collector"), ["status", "--json"]);
  const tapTail = fs.existsSync(path.join(os.homedir(), ".local", "state", "zsh", "panoramic-traces.jsonl"))
    ? runCmd("tail", ["-n", "2", path.join(os.homedir(), ".local", "state", "zsh", "panoramic-traces.jsonl")])
    : "(no tap file)";
  const waterfallSql = runCmd("psql", [
    "-w", "-d", "my", "-c",
    "SELECT journey_id, left(run_id, 12) AS run_prefix, cohort, checkpoint_id, boundary_role, outcome " +
    "FROM panoramic.v_run_waterfall WHERE journey_id = 'j-launchd-tap-live' ORDER BY observation_seq DESC LIMIT 3;"
  ]);
  const pairsSql = runCmd("psql", [
    "-w", "-d", "my", "-c",
    "SELECT boundary_pair_id, journey_id, roles, is_closed " +
    "FROM panoramic.v_boundary_pairs WHERE boundary_pair_id LIKE 'pair-%' ORDER BY first_observed_at DESC LIMIT 4;"
  ]);
  return { proofLab, verifyCookbook, collectorStatus, tapTail, waterfallSql, pairsSql };
}

function renderTerminalPage({ kicker, title, subtitle, leftTitle, leftBody, rightTitle, rightBody }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 36px 44px 120px; width: 1920px; height: 1080px; overflow: hidden;
    background: #16161d; color: #dcd7ba; font-family: -apple-system, BlinkMacSystemFont, Inter, sans-serif;
  }
  .kicker { font: 700 15px ui-monospace, Menlo, monospace; letter-spacing: 0.08em; color: #7e9cd8; text-transform: uppercase; margin: 0 0 8px; }
  h1 { margin: 0 0 6px; font-size: 38px; color: #dcd7ba; }
  .sub { margin: 0 0 24px; font-size: 20px; color: #9a988e; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; height: 730px; }
  .pane {
    background: #1f1f28; border: 1.5px solid #363646; border-radius: 12px; padding: 20px 22px;
    display: flex; flex-direction: column; overflow: hidden;
  }
  .pane h2 {
    margin: 0 0 12px; font: 700 17px ui-monospace, Menlo, monospace; color: #e6c384;
    border-bottom: 1px solid #363646; padding-bottom: 8px;
  }
  pre {
    margin: 0; white-space: pre-wrap; word-break: break-word;
    font: 500 15px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace; color: #dcd7ba;
  }
  .ok { color: #98bb6c; font-weight: 700; }
</style></head><body>
  <div class="kicker">${escHtml(kicker)}</div>
  <h1>${escHtml(title)}</h1>
  <div class="sub">${escHtml(subtitle)}</div>
  <div class="grid">
    <div class="pane"><h2>${escHtml(leftTitle)}</h2><pre>${escHtml(leftBody)}</pre></div>
    <div class="pane"><h2>${escHtml(rightTitle)}</h2><pre>${escHtml(rightBody)}</pre></div>
  </div>
</body></html>`;
}

function startStaticServer(virtualPages) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      if (virtualPages[reqPath]) {
        res.writeHead(200, { "Content-Type": MIME[".html"] });
        res.end(virtualPages[reqPath]);
        return;
      }
      let filePath = path.join(SITE_DIR, reqPath);
      if (reqPath.endsWith("/")) filePath = path.join(filePath, "index.html");
      else if (!path.extname(filePath) && fs.existsSync(path.join(filePath, "index.html"))) {
        filePath = path.join(filePath, "index.html");
      }
      if (!filePath.startsWith(SITE_DIR) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
    server.on("error", reject);
  });
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on("error", reject);
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function runFfmpeg(ffArgs) {
  const r = spawnSync(FFMPEG, ffArgs, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr || r.stdout}`);
}

function ffDuration(file) {
  return Number(runCmd(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]));
}

async function waitForCdpTarget(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch { /* waiting */ }
    await sleep(150);
  }
  throw new Error(`Timed out waiting for Chrome DevTools on port ${port}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.seq = 0;
    this.pending = new Map();
  }
  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener("open", () => resolve());
      this.ws.addEventListener("error", (err) => reject(err));
      this.ws.addEventListener("message", (ev) => {
        const msg = JSON.parse(ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else res(msg.result);
        }
      });
    });
  }
  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalValue(expression) {
    const res = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
    return res.result ? res.result.value : undefined;
  }
  close() { try { this.ws.close(); } catch { /* noop */ } }
}

async function waitForDocReady(cdp, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const rs = await cdp.evalValue("document.readyState");
    if (rs === "complete") { await sleep(450); return; }
    await sleep(150);
  }
}

async function renderScene(cdp, scene, outMp4, posterOut) {
  process.stderr.write(`  [Scene] ${scene.title} -> ${scene.url}\n`);
  await cdp.send("Page.navigate", { url: scene.url });
  await waitForDocReady(cdp);
  if (scene.waitMs) await sleep(scene.waitMs);
  if (scene.scrollY) {
    await cdp.evalValue(`window.scrollTo(0, ${Number(scene.scrollY)})`);
    await sleep(300);
  }

  const badgeJson = JSON.stringify(scene.badge);
  const titleJson = JSON.stringify(scene.title);
  const subJson = JSON.stringify(scene.sub);
  await cdp.evalValue(`(function(){
    var old = document.getElementById('__pvl_demo_hud');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = '__pvl_demo_hud';
    el.style.cssText = 'position:fixed;left:28px;right:28px;bottom:22px;z-index:2147483647;padding:15px 22px;border-radius:12px;background:rgba(15,17,26,0.94);border:1.5px solid rgba(126,156,216,0.75);box-shadow:0 18px 48px rgba(0,0,0,0.65);font-family:-apple-system,BlinkMacSystemFont,Inter,sans-serif;color:#f8fafc;display:flex;justify-content:space-between;align-items:flex-end;gap:24px;';
    el.innerHTML =
      '<div>' +
        '<div style="font:800 12px ui-monospace,Menlo,monospace;letter-spacing:0.08em;color:#7e9cd8;margin-bottom:4px;">' + ${badgeJson} + '</div>' +
        '<div style="font:800 22px -apple-system,BlinkMacSystemFont,Inter,sans-serif;color:#dcd7ba;margin-bottom:3px;">' + ${titleJson} + '</div>' +
        '<div style="font:500 14px -apple-system,BlinkMacSystemFont,Inter,sans-serif;color:#cbd5e1;line-height:1.35;">' + ${subJson} + '</div>' +
      '</div>' +
      '<div style="font:600 12px ui-monospace,Menlo,monospace;color:#9a988e;white-space:nowrap;">panoramicviewlabs.github.io (synthesized voice)</div>';
    document.body.appendChild(el);
  })()`);
  await sleep(150);

  const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
  const pngPath = outMp4.replace(/\.mp4$/, ".png");
  const pngBuf = Buffer.from(shot.data, "base64");
  fs.writeFileSync(pngPath, pngBuf);
  if (posterOut) fs.writeFileSync(posterOut, pngBuf);

  const frames = Math.round(scene.durationSec * FPS);
  runFfmpeg([
    "-y", "-loglevel", "error",
    "-loop", "1", "-i", pngPath,
    "-vf", `scale=1920:1080,zoompan=z='min(zoom+0.00022,1.028)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=${FPS}`,
    "-t", String(scene.durationSec),
    "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p",
    outMp4
  ]);
}

function narrateAndMix(silentMp4, scenes, workDir, finalOut) {
  const totalDur = ffDuration(silentMp4);
  const starts = [0];
  for (let i = 1; i < scenes.length; i++) starts.push(starts[i - 1] + scenes[i - 1].durationSec - FADE);

  const ref = path.join(workDir, "mike-ref.wav");
  const size = fs.statSync(REF_SRC).size;
  runCmd("/usr/bin/swift", [COPY_HELPER, REF_SRC, ref, String(size)]);

  const inputs = [];
  const filters = [];
  const labels = [];

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const maxWin = sc.durationSec - 0.6;
    const startSec = starts[i] + 0.25;
    runCmd("uvx", [
      "--from", "mlx-audio", "mlx_audio.tts.generate",
      "--model", TTS_MODEL, "--ref_audio", ref,
      "--text", sc.narration, "--output_path", workDir, "--file_prefix", `line_${i}`
    ], { env: { ...process.env, HF_HUB_OFFLINE: "1" } });

    const raw = path.join(workDir, `line_${i}_000.wav`);
    const wav = path.join(workDir, `line_${i}.wav`);
    const trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";
    runFfmpeg(["-y", "-loglevel", "error", "-i", raw, "-af", trim, "-ar", "48000", "-ac", "1", wav]);

    const dur = ffDuration(wav);
    let tempo = 1.0;
    if (dur > maxWin) tempo = dur / maxWin;
    if (tempo > 1.38) throw new Error(`Narration too long (${dur.toFixed(2)}s > ${maxWin.toFixed(2)}s): "${sc.narration}"`);
    process.stderr.write(`  [Audio ${i}] ${dur.toFixed(2)}s in ${maxWin.toFixed(2)}s window (tempo ${tempo.toFixed(2)}x)\n`);

    inputs.push("-i", wav);
    const delayMs = Math.round(startSec * 1000);
    filters.push(`[${i + 1}:a]atempo=${tempo.toFixed(3)},adelay=${delayMs}|${delayMs}[n${i}]`);
    labels.push(`[n${i}]`);
  }

  const bed =
    `aevalsrc='0.5*sin(2*PI*55*t)+0.35*sin(2*PI*82.41*t)+0.25*sin(2*PI*110*t)+0.15*sin(2*PI*164.81*t)':s=48000:d=${totalDur.toFixed(3)},` +
    `lowpass=f=700,tremolo=f=0.12:d=0.5,volume=0.06,afade=t=in:d=1.2,afade=t=out:st=${Math.max(0, totalDur - 1.8).toFixed(2)}:d=1.8,aformat=channel_layouts=mono[bed]`;
  filters.push(bed);
  filters.push(`${labels.join("")}amix=inputs=${scenes.length}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aformat=channel_layouts=mono[voice]`);
  filters.push(`[voice][bed]amix=inputs=2:normalize=0:duration=longest,atrim=0:${totalDur.toFixed(3)},aformat=channel_layouts=stereo[aout]`);

  runFfmpeg([
    "-y", "-loglevel", "error",
    "-i", silentMp4, ...inputs,
    "-filter_complex", filters.join(";"),
    "-map", "0:v", "-map", "[aout]",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
    finalOut
  ]);
}

async function main() {
  if (!fs.existsSync(path.join(SITE_DIR, "index.html"))) {
    throw new Error(`_site/index.html missing at ${SITE_DIR}. Run jekyll build first.`);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });

  const proofs = gatherLiveProofs();
  const virtualPages = {
    "/__demo/proof-lab.html": renderTerminalPage({
      kicker: "Live Execution · make proof-lab & make verify-cookbook",
      title: "Zero-Container 4-Stage Proof & Zero-SDK OTLP Collector Validation",
      subtitle: "Live output captured straight from panoramicviewlabs/spec on local runtime",
      leftTitle: "make proof-lab (Z3 unsat + Stock OTel Projection)",
      leftBody: proofs.proofLab,
      rightTitle: "make verify-cookbook (otelcol-contrib + 5 Stdlib Emitters)",
      rightBody: proofs.verifyCookbook,
    }),
    "/__demo/launchd-tap.html": renderTerminalPage({
      kicker: "Live macOS Launchd Daemon · com.zdots.otel-collector",
      title: "Post-Scrub Collector Tap Into my PostgreSQL Views",
      subtitle: "PHI-scrubbed :4318 OTLP -> traces/panoramic -> zdots-panoramic-ingest --otlp",
      leftTitle: "otel-collector status & panoramic-traces.jsonl tap",
      leftBody: `${proofs.collectorStatus}\n\n--- ~/.local/state/zsh/panoramic-traces.jsonl (latest tap lines) ---\n${proofs.tapTail.slice(0, 750)}`,
      rightTitle: "PostgreSQL panoramic.v_run_waterfall & v_boundary_pairs",
      rightBody: `${proofs.waterfallSql}\n\n${proofs.pairsSql}`,
    }),
  };

  const { server, baseUrl } = await startStaticServer(virtualPages);
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-demo-"));
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-chrome-"));
  const port = await getFreePort();

  const scenes = [
    {
      url: `${baseUrl}/with-vs-without/`,
      scrollY: 230,
      durationSec: 7.0,
      badge: "01 · BLIND MONITORING VS. PAIRED SEAMS",
      title: "HTTP 200 Can Hide a Silent Middle Drop",
      sub: "Comparing human expectation, code enforcement, and runtime boundary pairs catches silent drops immediately.",
      narration: "HTTP 200 can hide a silent drop. Panoramic View pairs outer seams and compares intent, code, and runtime truth."
    },
    {
      url: `${baseUrl}/viewer/?preset=comparison&cohort=operational`,
      waitMs: 1100,
      scrollY: 360,
      durationSec: 7.5,
      badge: "02 · LIVE VIEWER (COHORT = OPERATIONAL)",
      title: "Unclosed Seam Caught in Amber; Healed Pair Closed in Green",
      sub: "run-case-silent-drop stays open at open=1 while run-case-healed closes ingress -> handoff -> egress.",
      narration: "In the live viewer, operational runs light up an open seam in amber on the drop, and close cleanly after the fix."
    },
    {
      url: `${baseUrl}/viewer/?preset=comparison&cohort=control`,
      waitMs: 1100,
      scrollY: 360,
      durationSec: 7.0,
      badge: "03 · COHORT ISOLATION (COHORT = CONTROL)",
      title: "Fault Drills Quarantined Without Poisoning Production p95",
      sub: "COOKIE_4KB_OVERFLOW at 340 ms stays isolated in cohort=control; operational baseline stays 15.2 ms.",
      narration: "Switching to the control cohort isolates the four kilobyte fault test at 340 milliseconds, keeping production baselines honest."
    },
    {
      url: `${baseUrl}/__demo/proof-lab.html`,
      durationSec: 7.5,
      badge: "04 · BARE-METAL PROOF LAB (NO CONTAINERS)",
      title: "Vanilla Python OTel + Z3 Unsat Proofs + Five Stdlib Emitters",
      sub: "Zero custom SDK required: standard OTLP JSON projects cleanly via panoramic otel-project and Draft 2020-12 checks.",
      narration: "Without containers, the four stage proof lab sends vanilla Python OpenTelemetry, proves closure with Z3, and checks every schema."
    },
    {
      url: `${baseUrl}/__demo/launchd-tap.html`,
      durationSec: 7.5,
      badge: "05 · MACOS LAUNCHD COLLECTOR TAP -> POSTGRESQL",
      title: "PHI-Scrubbed :4318 OTLP -> traces/panoramic -> v_run_waterfall",
      sub: "com.zdots.otel-collector forwards post-scrub spans through filter/panoramic into SQL views.",
      narration: "On macOS, launch D runs the collector after P H I scrubbing, tapping panoramic traces straight into Postgres views."
    },
    {
      url: `${baseUrl}/sensemaking/`,
      scrollY: 220,
      durationSec: 7.5,
      badge: "06 · PAVEL AGENT SENSEMAKING (GROMA + GRAPHIFY)",
      title: "Conversation + C4 + AST Graphs -> 1:1 Paired Boundary Candidates",
      sub: "Shared state-change seams couple exit to next ingress with 1:1 pair_id closure and OTel Span Links for joins.",
      narration: "Pavel guides agents with Groma and Graphify, coupling each state change to its next ingress with one to one pair IDs."
    },
    {
      url: `${baseUrl}/cookbook/`,
      scrollY: 420,
      durationSec: 7.0,
      badge: "07 · ZERO LOCK-IN COOKBOOK & TAIL SAMPLING",
      title: "Adopt the Concepts First With Stock OpenTelemetry & Tail Sampling",
      sub: "Retain 100% of control probes, errors, and open seams in the collector; add thin adapters only when helpful.",
      narration: "Zero lock in concepts first: plain OpenTelemetry attributes, collector tail sampling, and thin adapters only when you choose them."
    }
  ];

  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--window-size=${WIDTH},${HEIGHT}`,
      "--force-device-scale-factor=1",
      "--no-first-run",
      "--no-default-browser-check",
      `--user-data-dir=${profileDir}`,
      "about:blank"
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );

  let cdp;
  try {
    const wsUrl = await waitForCdpTarget(port);
    cdp = new CdpClient(wsUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });

    const clipPaths = [];
    for (let i = 0; i < scenes.length; i++) {
      const clipOut = path.join(workDir, `scene_${String(i).padStart(2, "0")}.mp4`);
      await renderScene(cdp, scenes[i], clipOut, i === 1 ? POSTER : "");
      clipPaths.push(clipOut);
    }

    const silentOut = path.join(workDir, "silent.mp4");
    const inputs = clipPaths.flatMap((p) => ["-i", p]);
    const filters = [];
    let offset = scenes[0].durationSec - FADE;
    let prev = "[0:v]";
    for (let i = 1; i < scenes.length; i++) {
      const outLabel = i === scenes.length - 1 ? "[vout]" : `[v${i}]`;
      filters.push(`${prev}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${outLabel}`);
      prev = outLabel;
      offset += scenes[i].durationSec - FADE;
    }

    process.stderr.write("Stitching 7 scenes with smooth xfade...\n");
    runFfmpeg([
      "-y", "-loglevel", "error",
      ...inputs,
      "-filter_complex", filters.join(";"),
      "-map", "[vout]",
      "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      silentOut
    ]);

    process.stderr.write("Synthesizing narration in Mike Hall's voice & mixing audio...\n");
    narrateAndMix(silentOut, scenes, workDir, OUT);

    const dur = ffDuration(OUT);
    const sizeKb = Math.round(fs.statSync(OUT).size / 1024);
    process.stderr.write(`Done: ${OUT} (${dur.toFixed(1)}s, ${sizeKb} KB)\n`);
  } finally {
    if (cdp) cdp.close();
    chrome.kill("SIGTERM");
    server.close();
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch { /* noop */ }
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch { /* noop */ }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
