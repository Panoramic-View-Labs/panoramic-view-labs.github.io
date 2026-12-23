#!/usr/bin/env node
/**
 * Record Episode 2 ("With vs. Without Panoramic View: Catching the Silent 4% Drop")
 * in BOTH 16:9 (1920x1080) and 9:16 (1080x1920 Shorts) with synthesized narration
 * grounded in live panoramic-pg (v_open_pairs), panoramic sweep, and Split-Lens viewer.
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

const OUT_16X9 = path.resolve(PORTAL_ROOT, "assets", "video", "ep-02-silent-drop-16x9.mp4");
const OUT_9X16 = path.resolve(PORTAL_ROOT, "assets", "video", "ep-02-silent-drop-short.mp4");
const POSTER = path.resolve(PORTAL_ROOT, "assets", "video", "ep-02-poster.png");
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
const FADE = 0.4;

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
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function runCmd(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (exit ${r.status}): ${r.stderr || r.stdout}`);
  return (r.stdout || "").trim();
}
function runFfmpeg(args) {
  const r = spawnSync(FFMPEG, args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${r.stderr || r.stdout}`);
}
function ffDuration(file) {
  return Number(runCmd(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]));
}
function getFreePort() {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => {
      const p = s.address().port;
      s.close(() => res(p));
    });
    s.on("error", rej);
  });
}

function gatherEpisode2Evidence() {
  process.stderr.write("Gathering live Chapter 2 + panoramic sweep + v_open_pairs proof...\n");
  const ch2 = runCmd("bash", ["examples/livestream-rewatch/run.sh", "--chapter", "2"], { cwd: SPEC_DIR });
  const sampleDrop = JSON.stringify({
    schema_version: "panoramic.event.v1",
    observation_id: "0194f1c0-0002-7000-8000-000000000101",
    observed_at: "2026-12-23T06:00:00Z",
    journey_id: "j-cookie-overflow",
    run_id: "run-case-silent-drop",
    workflow_id: "checkout.application",
    flow_id: "checkout.application.v2",
    cohort: "operational",
    checkpoint_id: "gateway.ingress",
    outcome: "ok",
    boundary: { pair_id: "pair-case-drop", role: "ingress" },
    service: { name: "gateway" },
  }) + "\n";
  const sweepOut = runCmd("panoramic", ["sweep", "-ttl", "15m", "-now", "2026-12-23T06:30:00Z"], { input: sampleDrop });
  const pgViewSql = runCmd("psql", [
    "-w", "-d", "my", "-c",
    "SELECT boundary_pair_id, journey_id, roles, is_closed FROM panoramic.v_boundary_pairs ORDER BY first_observed_at DESC LIMIT 4;"
  ]);
  return { ch2, sweepOut, pgViewSql };
}

function buildSweepTerminalPage(ev, vertical = false) {
  return `<!doctype html><html><head><meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: ${vertical ? "76px 52px 240px" : "44px 56px 150px"};
    width: ${vertical ? 1080 : 1920}px; height: ${vertical ? 1920 : 1080}px; overflow: hidden;
    background: #0d0b14; color: #f4efe2; font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  }
  .kicker { font: 700 15px ui-monospace, monospace; letter-spacing: 0.1em; color: #dfc178; text-transform: uppercase; margin-bottom: 8px; }
  h1 { margin: 0 0 8px; font-size: ${vertical ? "48px" : "40px"}; }
  .sub { margin: 0 0 22px; font-size: ${vertical ? "22px" : "19px"}; color: #b7b0c2; }
  .grid { display: grid; grid-template-columns: ${vertical ? "1fr" : "1fr 1fr"}; gap: 22px; height: ${vertical ? "1320px" : "710px"}; }
  .pane { background: #16131f; border: 1.5px solid rgba(223,193,120,0.34); border-radius: 14px; padding: 22px; overflow: hidden; display: flex; flex-direction: column; }
  .pane h2 { margin: 0 0 12px; font: 700 17px ui-monospace, monospace; color: #f4c868; border-bottom: 1px solid rgba(223,193,120,0.22); padding-bottom: 8px; }
  pre { margin: 0; white-space: pre-wrap; word-break: break-word; font: 500 ${vertical ? "15px" : "14.5px"}/1.45 ui-monospace, Menlo, monospace; color: #f4efe2; }
</style></head><body>
  <div class="kicker">Live Evidence · panoramic sweep &amp; PostgreSQL v_boundary_pairs</div>
  <h1>Closing Silent Drops With Dead-Man Timeout Sweep</h1>
  <p class="sub">Real outputs: Chapter 2 drop detector, PostgreSQL pair ledger, and dead-man timeout closure event.</p>
  <div class="grid">
    <div class="pane"><h2>bash run.sh --chapter 2 + my panoramic.v_boundary_pairs</h2><pre>${esc(ev.ch2)}\n\n${esc(ev.pgViewSql)}</pre></div>
    <div class="pane"><h2>panoramic sweep -ttl 15m (timeout interrupt emitted)</h2><pre>${esc(ev.sweepOut)}</pre></div>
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
      else if (!path.extname(filePath) && fs.existsSync(path.join(filePath, "index.html"))) filePath = path.join(filePath, "index.html");
      if (!filePath.startsWith(SITE_DIR) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` }));
    server.on("error", reject);
  });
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
    } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error(`Timed out waiting for Chrome DevTools on port ${port}`);
}

class CdpClient {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.seq = 0; this.pending = new Map(); }
  connect() {
    return new Promise((res, rej) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener("open", () => res());
      this.ws.addEventListener("error", (e) => rej(e));
      this.ws.addEventListener("message", (ev) => {
        const m = JSON.parse(ev.data.toString());
        if (m.id && this.pending.has(m.id)) {
          const { resolve, reject } = this.pending.get(m.id);
          this.pending.delete(m.id);
          m.error ? reject(new Error(m.error.message || JSON.stringify(m.error))) : resolve(m.result);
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
    const r = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
    return r.result ? r.result.value : undefined;
  }
  close() { try { this.ws.close(); } catch { /* noop */ } }
}

async function waitForDocReady(cdp) {
  const start = Date.now();
  while (Date.now() - start < 15000) {
    if ((await cdp.evalValue("document.readyState")) === "complete") { await sleep(450); return; }
    await sleep(150);
  }
}

async function renderScene(cdp, sc, width, height, outMp4, posterOut) {
  process.stderr.write(`  [Scene ${width}x${height}] ${sc.title} -> ${sc.url}\n`);
  await cdp.send("Page.navigate", { url: sc.url });
  await waitForDocReady(cdp);
  if (sc.waitMs) await sleep(sc.waitMs);
  if (sc.scrollY) {
    await cdp.evalValue(`window.scrollTo(0, ${Number(sc.scrollY)})`);
    await sleep(300);
  }
  await cdp.evalValue(`(function(){
    var old = document.getElementById('__pvl_demo_hud'); if (old) old.remove();
    var el = document.createElement('div'); el.id = '__pvl_demo_hud';
    el.style.cssText = 'position:fixed;left:28px;right:28px;bottom:22px;z-index:2147483647;padding:16px 22px;border-radius:12px;background:rgba(13,11,20,0.94);border:1.5px solid rgba(223,193,120,0.68);box-shadow:0 18px 48px rgba(0,0,0,0.7);font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#f4efe2;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px 24px;';
    el.innerHTML = '<div>' +
      '<div style="font:800 12px ui-monospace,Menlo,monospace;letter-spacing:0.09em;color:#dfc178;margin-bottom:4px;">' + ${JSON.stringify(sc.badge)} + '</div>' +
      '<div style="font:800 22px -apple-system,BlinkMacSystemFont,sans-serif;color:#f4efe2;margin-bottom:3px;">' + ${JSON.stringify(sc.title)} + '</div>' +
      '<div style="font:500 14px -apple-system,BlinkMacSystemFont,sans-serif;color:#b7b0c2;line-height:1.35;">' + ${JSON.stringify(sc.sub)} + '</div>' +
      '</div><div style="font:600 12px ui-monospace,Menlo,monospace;color:#e6c384;white-space:nowrap;">Episode 2 · With vs. Without</div>';
    document.body.appendChild(el);
  })()`);
  await sleep(150);

  const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
  const pngPath = outMp4.replace(/\.mp4$/, ".png");
  const pngBuf = Buffer.from(shot.data, "base64");
  fs.writeFileSync(pngPath, pngBuf);
  if (posterOut) fs.writeFileSync(posterOut, pngBuf);

  const frames = Math.round(sc.durationSec * FPS);
  runFfmpeg([
    "-y", "-loglevel", "error", "-loop", "1", "-i", pngPath,
    "-vf", `scale=${width}:${height},zoompan=z='min(zoom+0.0002,1.024)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${width}x${height}:fps=${FPS}`,
    "-t", String(sc.durationSec),
    "-c:v", "libx264", "-preset", "fast", "-crf", "21", "-pix_fmt", "yuv420p", outMp4
  ]);
}

function stitchAndNarrate(clipPaths, scenes, workDir, finalOut, voiceRefCopy) {
  const silentOut = path.join(workDir, `silent_${path.basename(finalOut)}`);
  const vInputs = clipPaths.flatMap((p) => ["-i", p]);
  const xFilters = [];
  let offset = scenes[0].durationSec - FADE;
  let prev = "[0:v]";
  for (let i = 1; i < scenes.length; i++) {
    const outLabel = i === scenes.length - 1 ? "[vout]" : `[v${i}]`;
    xFilters.push(`${prev}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${outLabel}`);
    prev = outLabel;
    offset += scenes[i].durationSec - FADE;
  }
  runFfmpeg([
    "-y", "-loglevel", "error", ...vInputs,
    "-filter_complex", xFilters.join(";"), "-map", "[vout]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    silentOut
  ]);

  const totalDur = ffDuration(silentOut);
  const starts = [0];
  for (let i = 1; i < scenes.length; i++) starts.push(starts[i - 1] + scenes[i - 1].durationSec - FADE);

  const aInputs = [];
  const aFilters = [];
  const labels = [];
  const tag = path.basename(finalOut, ".mp4").replace(/[^a-z0-9]/gi, "");
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const maxWin = sc.durationSec - 0.6;
    const prefix = `line_${tag}_${i}`;
    runCmd("uvx", [
      "--from", "mlx-audio", "mlx_audio.tts.generate",
      "--model", TTS_MODEL, "--ref_audio", voiceRefCopy,
      "--text", sc.narration, "--output_path", workDir, "--file_prefix", prefix
    ], { env: { ...process.env, HF_HUB_OFFLINE: "1" } });

    const raw = path.join(workDir, `${prefix}_000.wav`);
    const wav = path.join(workDir, `${prefix}.wav`);
    const trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";
    runFfmpeg(["-y", "-loglevel", "error", "-i", raw, "-af", trim, "-ar", "48000", "-ac", "1", wav]);

    const dur = ffDuration(wav);
    let tempo = dur > maxWin ? dur / maxWin : 1.0;
    if (tempo > 1.42) throw new Error(`Narration too long (${dur.toFixed(2)}s > ${maxWin.toFixed(2)}s): "${sc.narration}"`);
    process.stderr.write(`  [Audio ${tag} ${i}] ${dur.toFixed(2)}s in ${maxWin.toFixed(2)}s window (tempo ${tempo.toFixed(2)}x)\n`);

    aInputs.push("-i", wav);
    const delayMs = Math.round((starts[i] + 0.25) * 1000);
    aFilters.push(`[${i + 1}:a]atempo=${tempo.toFixed(3)},adelay=${delayMs}|${delayMs}[n${i}]`);
    labels.push(`[n${i}]`);
  }

  const bed = `aevalsrc='0.5*sin(2*PI*55*t)+0.35*sin(2*PI*82.41*t)+0.25*sin(2*PI*110*t)':s=48000:d=${totalDur.toFixed(3)},lowpass=f=680,tremolo=f=0.12:d=0.45,volume=0.055,afade=t=in:d=1.2,afade=t=out:st=${Math.max(0, totalDur - 1.5).toFixed(2)}:d=1.5,aformat=channel_layouts=mono[bed]`;
  aFilters.push(bed);
  aFilters.push(`${labels.join("")}amix=inputs=${scenes.length}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aformat=channel_layouts=mono[voice]`);
  aFilters.push(`[voice][bed]amix=inputs=2:normalize=0:duration=longest,atrim=0:${totalDur.toFixed(3)},aformat=channel_layouts=stereo[aout]`);

  runFfmpeg([
    "-y", "-loglevel", "error", "-i", silentOut, ...aInputs,
    "-filter_complex", aFilters.join(";"), "-map", "0:v", "-map", "[aout]",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
    finalOut
  ]);
}

async function renderFormat({ cdp, width, height, mobile, scenes, workDir, outFile, posterFile, voiceRefCopy }) {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  const clips = [];
  for (let i = 0; i < scenes.length; i++) {
    const clipOut = path.join(workDir, `clip_${width}x${height}_${i}.mp4`);
    await renderScene(cdp, scenes[i], width, height, clipOut, i === 1 ? posterFile : "");
    clips.push(clipOut);
  }
  stitchAndNarrate(clips, scenes, workDir, outFile, voiceRefCopy);
  process.stderr.write(`Rendered ${outFile} (${ffDuration(outFile).toFixed(1)}s, ${Math.round(fs.statSync(outFile).size / 1024)} KB)\n`);
}

async function main() {
  if (!fs.existsSync(path.join(SITE_DIR, "index.html"))) {
    throw new Error(`_site/index.html missing at ${SITE_DIR}. Run jekyll build first.`);
  }
  const ev = gatherEpisode2Evidence();
  const virtualPages = {
    "/__ep2/sweep-16x9.html": buildSweepTerminalPage(ev, false),
    "/__ep2/sweep-9x16.html": buildSweepTerminalPage(ev, true),
  };

  const { server, baseUrl } = await startStaticServer(virtualPages);
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-ep2-"));
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-chrome-ep2-"));
  const port = await getFreePort();
  const refCopy = path.join(workDir, "mike-ref.wav");
  runCmd("/usr/bin/swift", [COPY_HELPER, REF_SRC, refCopy, String(fs.statSync(REF_SRC).size)]);

  const scenes16x9 = [
    {
      url: `${baseUrl}/with-vs-without/`, scrollY: 220, durationSec: 8.5,
      badge: "EPISODE 2 · 01 · THE SILENT 4% COOKIE DROP",
      title: "Stock Metrics Return HTTP 200 While Sessions Vanish",
      sub: "When a cookie crosses four kilobytes upstream, edge logs stay quiet while paired seams keep open obligations.",
      narration: "Episode two. Standard gateway metrics return HTTP two hundred even while four percent of sessions vanish silently on a cookie overflow."
    },
    {
      url: `${baseUrl}/viewer/?preset=split-lens&filter=open`, waitMs: 1100, durationSec: 9.0,
      badge: "EPISODE 2 · 02 · SPLIT-LENS OPERATIONAL VIEW",
      title: "pair-case-drop Glows Amber at open=1 Next to Healed Runs",
      sub: "Filter directly to unclosed pairs inside @panoramicviewlabs/core/ui before support tickets escalate.",
      narration: "In the Split Lens Inspector, run case silent drop glows amber at open equals one beside healed egress pairs."
    },
    {
      url: `${baseUrl}/viewer/?preset=split-lens&cohort=control`, waitMs: 1100, durationSec: 8.5,
      badge: "EPISODE 2 · 03 · CONTROL COHORT QUARANTINE",
      title: "Synthetic Fault Probes Stay Isolated in cohort=control",
      sub: "COOKIE_4KB_OVERFLOW reproduces the failure safely in control without skewing operational P95.",
      narration: "Flipping to cohort control reproduces the four kilobyte overflow fault in isolation without poisoning customer baselines."
    },
    {
      url: `${baseUrl}/__ep2/sweep-16x9.html`, durationSec: 9.5,
      badge: "EPISODE 2 · 04 · v_open_pairs & DEAD-MAN SWEEPER",
      title: "PostgreSQL v_open_pairs + panoramic sweep Settle Hanging Work",
      sub: "Expired pairs past TTL settle explicitly as timeout interrupts rather than vanishing silently.",
      narration: "In Postgres, v open pairs surfaces hanging seams automatically, and panoramic sweep closes expired pairs with timeout interrupts."
    },
    {
      url: `${baseUrl}/experiments/`, scrollY: 160, durationSec: 8.0,
      badge: "EPISODE 2 · 05 · HONEST NO DATA CALIBRATION",
      title: "Zero Operational Samples Means NO DATA, Never Fake Green",
      sub: "SLO rules refuse to borrow synthetic control counts when real operational traffic is absent.",
      narration: "When real operational runs are absent, Panoramic View refuses fake green metrics and reports honest NO DATA."
    },
    {
      url: `${baseUrl}/with-vs-without/`, durationSec: 7.5,
      badge: "EPISODE 2 · 06 · TRY IT LOCALLY",
      title: "Inspect Side-by-Side at /with-vs-without/ or Run Chapter 2",
      sub: "OpenTelemetry native, Postgres append-only views, zero vendor lock-in.",
      narration: "Walk through Episode two yourself at with versus without, or run chapter two live from spec."
    },
  ];

  const scenes9x16 = [
    {
      url: `${baseUrl}/with-vs-without/`, durationSec: 7.5,
      badge: "SHORT · 01 · HTTP 200 LIED",
      title: "Catching an Open Ingress Seam",
      sub: "Four percent of sessions dropped silently while gateway health stayed green.",
      narration: "HTTP two hundred lied. Four percent of users lost sessions silently while edge monitoring stayed green."
    },
    {
      url: `${baseUrl}/viewer/?preset=split-lens&filter=open`, waitMs: 1100, durationSec: 8.0,
      badge: "SHORT · 02 · AMBER TELL",
      title: "open=1 Flags Missing Completions",
      sub: "Every ingress opens a 1:1 obligation until verified egress or timeout interrupt closes it.",
      narration: "Split Lens flags unclosed pairs amber immediately when an ingress never sees its matching egress."
    },
    {
      url: `${baseUrl}/__ep2/sweep-9x16.html`, durationSec: 8.0,
      badge: "SHORT · 03 · DEAD-MAN SWEEPER",
      title: "panoramic sweep Closes Expired Pairs",
      sub: "Stale seams emit timeout interrupts explicitly into append-only Postgres views.",
      narration: "PostgreSQL views surface hanging work cleanly, and panoramic sweep seals stale pairs as explicit timeout interrupts."
    },
    {
      url: `${baseUrl}/viewer/?preset=split-lens&cohort=control`, waitMs: 1100, durationSec: 7.5,
      badge: "SHORT · 04 · COHORT HYGIENE",
      title: "Synthetic Faults Quarantined in Control",
      sub: "Keep test explosions separate from operational baselines. Full demo at /series/.",
      narration: "Synthetic overflow probes stay isolated inside cohort control so production metrics stay honest."
    },
  ];

  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${port}`, "--window-size=1920,1080",
    "--force-device-scale-factor=1", "--no-first-run", "--no-default-browser-check",
    `--user-data-dir=${profileDir}`, "about:blank"
  ], { stdio: ["ignore", "ignore", "pipe"] });

  let cdp;
  try {
    const wsUrl = await waitForCdpTarget(port);
    cdp = new CdpClient(wsUrl);
    await cdp.connect();
    await cdp.send("Page.enable");

    await renderFormat({ cdp, width: 1920, height: 1080, mobile: false, scenes: scenes16x9, workDir, outFile: OUT_16X9, posterFile: POSTER, voiceRefCopy: refCopy });
    await renderFormat({ cdp, width: 1080, height: 1920, mobile: true, scenes: scenes9x16, workDir, outFile: OUT_9X16, posterFile: "", voiceRefCopy: refCopy });
  } finally {
    if (cdp) cdp.close();
    chrome.kill("SIGTERM");
    server.close();
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch { /* noop */ }
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch { /* noop */ }
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
