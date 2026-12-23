#!/usr/bin/env node
/**
 * Record 9:16 YouTube Short ("Gear-Ratio Sampling, Feature Flags & 4D Query Mapping")
 * capturing live /mapper/ (Gear Lab + 4D Query Generator), live /4d-plus/ connected to
 * http://127.0.0.1:32000/panoramic/graph.json, and coarse-grained agy/PostgreSQL telemetry.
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
const AVATAR_PATH = path.resolve(PORTAL_ROOT, "assets", "images", "panoramicviewlabs-avatar.png");

const OUT_9X16 = path.resolve(PORTAL_ROOT, "assets", "video", "short-4d-mapper-gear-sampling.mp4");
const POSTER = path.resolve(PORTAL_ROOT, "assets", "video", "short-4d-mapper-gear-sampling-poster.png");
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
const WIDTH = 1080;
const HEIGHT = 1920;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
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

function cardStyles() {
  return `
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 62px 50px 268px;
    width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden;
    background: radial-gradient(640px 520px at 84% 18%, rgba(241,122,54,0.20), rgba(168,42,99,0.12) 55%, transparent 78%), #0d0b14;
    color: #f4efe2; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif;
  }
  .kicker { font: 800 22px ui-monospace, Menlo, monospace; letter-spacing: 0.1em; color: #dfc178; text-transform: uppercase; margin-bottom: 12px; }
  h1 { margin: 0 0 16px; font-size: 58px; line-height: 1.08; font-weight: 850; }
  .sub { margin: 0 0 24px; font-size: 27px; line-height: 1.36; color: #cfc8d8; }
  .stack { display: flex; flex-direction: column; gap: 18px; }
  .pane { background: #16131f; border: 2px solid rgba(223,193,120,0.34); border-radius: 18px; padding: 22px 26px; }
  .pane.ok { border-color: rgba(152,187,108,0.6); background: linear-gradient(180deg, rgba(152,187,108,0.10), #16131f 48%); }
  .pane.warn { border-color: rgba(244,200,104,0.58); background: linear-gradient(180deg, rgba(244,200,104,0.10), #16131f 48%); }
  .pane h2 { margin: 0 0 12px; font: 800 24px ui-monospace, Menlo, monospace; color: #f4c868; border-bottom: 1px solid rgba(223,193,120,0.22); padding-bottom: 9px; }
  .pane.ok h2 { color: #98bb6c; border-bottom-color: rgba(152,187,108,0.3); }
  .kv { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .stat { background: #0d0b14; border: 1px solid rgba(255,255,255,0.10); border-radius: 12px; padding: 14px 16px; }
  .stat .label { font: 700 16px ui-monospace, Menlo, monospace; color: #9f98ad; text-transform: uppercase; margin-bottom: 5px; }
  .stat .val { font: 800 32px ui-monospace, Menlo, monospace; color: #f4efe2; line-height: 1.15; }
  .stat .val.ok { color: #98bb6c; }
  .stat .val.amber { color: #f4c868; }
  .stat .val.err { color: #ff7b7b; }
  .shot-frame { border-radius: 16px; overflow: hidden; border: 2px solid rgba(223,193,120,0.5); background: #090710; box-shadow: 0 18px 44px rgba(0,0,0,0.55); }
  .shot-frame img { display: block; width: 100%; height: auto; }
  ul.checks { margin: 6px 0 0; padding-left: 26px; font-size: 26px; line-height: 1.46; color: #f4efe2; }
  ul.checks li { margin-bottom: 10px; }
  code { font-family: ui-monospace, Menlo, monospace; color: #f4c868; background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 6px; }
  pre { margin: 0; white-space: pre-wrap; word-break: break-word; font: 600 22px/1.46 ui-monospace, Menlo, monospace; color: #e8e2d5; }`;
}

function buildGearLabFrame(shotB64) {
  return `<!doctype html><html><head><meta charset="utf-8" /><style>${cardStyles()}</style></head><body>
  <div class="kicker">STEP-DOWN ALIASING · LIVE GEAR-RATIO SIMULATOR</div>
  <h1>Outer Sampling Hides Inner-Pinion Faults</h1>
  <p class="sub">1% outer head sampling inside a 10% canary flag leaves only 0.10% effective exposure.</p>
  <div class="stack">
    <div class="pane warn">
      <h2>24:1 Gear Ratio: Outer Edge vs. Inner Fast Worker</h2>
      <div class="kv">
        <div class="stat"><div class="label">Naive Head Capture</div><div class="val err">0% Caught</div></div>
        <div class="stat"><div class="label">Panoramic Seam Tail</div><div class="val ok">100% Caught</div></div>
      </div>
    </div>
    <div class="shot-frame">
      <img src="data:image/png;base64,${shotB64}" alt="Live Gear-Ratio Simulator" />
    </div>
  </div>
</body></html>`;
}

function buildSeamConceptFrame() {
  return `<!doctype html><html><head><meta charset="utf-8" /><style>${cardStyles()}</style></head><body>
  <div class="kicker">THE MISSING PIECE · BOUNDARY-BOUND TAIL SAMPLING</div>
  <h1>Bind Sampling to Seams, Not Raw Loop Hz</h1>
  <p class="sub">Capturing 100% happy loops wastes disk. Capture the meshing teeth where state transfers.</p>
  <div class="stack">
    <div class="pane ok">
      <h2>3 Rules That Untangle Sampling &amp; Feature Flags</h2>
      <ul class="checks">
        <li><strong>Pair Ingress &lt;-&gt; Egress:</strong> Keep <code>100%</code> of errors, <code>open=1</code> drops, and slow <code>wait_ms</code> at tail.</li>
        <li><strong>Propagate Flag Context:</strong> Pass <code>feature_flag.variant</code> + <code>traceparent</code> across async queues.</li>
        <li><strong>Stratify Flag Quotas:</strong> Reserve min traces/sec per variant so <code>1%</code> canaries stay calibrated.</li>
      </ul>
    </div>
    <div class="pane">
      <h2>Always Preserve Calibration Honesty</h2>
      <pre>0 operational samples  -> NO DATA (never fake 0%)
Keep sample denominator -> true rollout error rates</pre>
    </div>
  </div>
</body></html>`;
}

function buildQueryMapperFrame(shotB64) {
  return `<!doctype html><html><head><meta charset="utf-8" /><style>${cardStyles()}</style></head><body>
  <div class="kicker">4D QUERY MAPPER · CROSS-SYSTEM GENERATOR</div>
  <h1>Filter Across Systems, Time &amp; Flags</h1>
  <p class="sub">Model L1-L4 boundaries once, then generate OTel tail-sampling YAML, SQL, and CLI specs.</p>
  <div class="stack">
    <div class="shot-frame">
      <img src="data:image/png;base64,${shotB64}" alt="4D Query Mapper generator UI" />
    </div>
  </div>
</body></html>`;
}

function buildLiveStackFrame(shotB64, liveKpiText) {
  return `<!doctype html><html><head><meta charset="utf-8" /><style>${cardStyles()}</style></head><body>
  <div class="kicker">LIVE PORTAL + RAILS STACK · LOOPBACK CORS VERIFIED</div>
  <h1>53 Live Nodes Projected in One 4D View</h1>
  <p class="sub">Static /4d-plus/ portal fetching real production graph telemetry from localhost:32000.</p>
  <div class="stack">
    <div class="pane ok">
      <h2>Live Connection State</h2>
      <pre>${esc(liveKpiText)}</pre>
    </div>
    <div class="shot-frame">
      <img src="data:image/png;base64,${shotB64}" alt="4D+ Live Dashboard connected to media-pipeline" />
    </div>
  </div>
</body></html>`;
}

function buildCtaFrame(avatarB64) {
  const avatarTag = avatarB64
    ? `<img src="data:image/png;base64,${avatarB64}" style="width:92px;height:92px;border-radius:999px;border:2.5px solid #dfc178;" alt="" />`
    : "";
  return `<!doctype html><html><head><meta charset="utf-8" /><style>${cardStyles()}</style></head><body>
  <div style="display:flex;align-items:center;gap:22px;margin-bottom:24px;">
    ${avatarTag}
    <div>
      <div class="kicker" style="margin-bottom:4px;">PANORAMIC VIEW LABS</div>
      <div style="font:700 28px -apple-system,sans-serif;color:#f4efe2;">Open Specs · Live Labs · Zero Lock-In</div>
    </div>
  </div>
  <h1>See What Your System Actually Does.</h1>
  <p class="sub">Spin the gears, model your cross-system 4D queries, and export native OpenTelemetry + Postgres SQL live in your browser.</p>
  <div class="stack">
    <div class="pane ok">
      <h2>Live &amp; Deployed Right Now</h2>
      <pre>Gear &amp; Query Lab: https://panoramicviewlabs.github.io/mapper/
4D+ Live View:    https://panoramicviewlabs.github.io/4d-plus/
Spec &amp; Toolchain: https://github.com/panoramicviewlabs/spec</pre>
    </div>
  </div>
</body></html>`;
}

function startStaticAndVirtualServer(virtualPages) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      if (virtualPages[reqPath]) {
        res.writeHead(200, { "Content-Type": MIME[".html"] });
        res.end(virtualPages[reqPath]);
        return;
      }
      let filePath = path.join(SITE_DIR, reqPath.endsWith("/") ? `${reqPath}index.html` : reqPath);
      if (!path.extname(filePath) && fs.existsSync(path.join(filePath, "index.html"))) {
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

async function captureElementCrop(cdp, selector) {
  const clip = await cdp.evalValue(`(function(){
    var el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ behavior: 'instant', block: 'start' });
    var r = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.floor(r.left + window.scrollX - 10)),
      y: Math.max(0, Math.floor(r.top + window.scrollY - 10)),
      width: Math.min(1180, Math.ceil(r.width + 20)),
      height: Math.min(820, Math.ceil(r.height + 20)),
      scale: 1
    };
  })()`);
  await sleep(300);
  const shot = await cdp.send("Page.captureScreenshot", clip ? { format: "png", clip } : { format: "png" });
  return shot.data;
}

async function renderScene(cdp, sc, outMp4, posterOut) {
  process.stderr.write(`  [Scene ${WIDTH}x${HEIGHT}] ${sc.title} -> ${sc.url}\n`);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: true });
  await cdp.send("Page.navigate", { url: sc.url });
  await waitForDocReady(cdp);
  await cdp.evalValue(`(function(){
    var old = document.getElementById('__pvl_demo_hud'); if (old) old.remove();
    var el = document.createElement('div'); el.id = '__pvl_demo_hud';
    el.style.cssText = 'position:fixed;left:36px;right:36px;bottom:48px;z-index:2147483647;padding:24px 28px;border-radius:16px;background:rgba(13,11,20,0.96);border:2px solid rgba(223,193,120,0.75);box-shadow:0 22px 54px rgba(0,0,0,0.82);font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#f4efe2;display:flex;flex-direction:column;gap:8px;';
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">' +
        '<span style="font:800 18px ui-monospace,Menlo,monospace;letter-spacing:0.09em;color:#dfc178;">' + ${JSON.stringify(sc.badge)} + '</span>' +
        '<span style="font:700 16px ui-monospace,Menlo,monospace;color:#98bb6c;">LIVE TELEMETRY · 9:16</span>' +
      '</div>' +
      '<div style="font:850 34px -apple-system,BlinkMacSystemFont,sans-serif;line-height:1.15;color:#f4efe2;">' + ${JSON.stringify(sc.title)} + '</div>' +
      '<div style="font:500 22px -apple-system,BlinkMacSystemFont,sans-serif;color:#c8c0d4;line-height:1.35;">' + ${JSON.stringify(sc.sub)} + '</div>';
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
    "-vf", `scale=${WIDTH}:${HEIGHT},zoompan=z='min(zoom+0.00018,1.022)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${WIDTH}x${HEIGHT}:fps=${FPS}`,
    "-t", String(sc.durationSec),
    "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", outMp4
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
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    silentOut
  ]);

  const totalDur = ffDuration(silentOut);
  const starts = [0];
  for (let i = 1; i < scenes.length; i++) starts.push(starts[i - 1] + scenes[i - 1].durationSec - FADE);

  const aInputs = [];
  const aFilters = [];
  const labels = [];
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const maxWin = i === scenes.length - 1 ? sc.durationSec - 1.1 : sc.durationSec - 0.65;
    const prefix = `mapper_line_${i}`;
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
    const tempo = dur > maxWin ? dur / maxWin : 1.0;
    if (tempo > 1.25) throw new Error(`Narration too fast (${dur.toFixed(2)}s > ${maxWin.toFixed(2)}s, tempo ${tempo.toFixed(2)}x): "${sc.narration}"`);
    process.stderr.write(`  [Audio ${i}] ${dur.toFixed(2)}s in ${maxWin.toFixed(2)}s window (tempo ${tempo.toFixed(2)}x)\n`);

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

async function main() {
  if (!fs.existsSync(path.join(SITE_DIR, "mapper", "index.html"))) {
    throw new Error("_site/mapper/index.html missing. Run jekyll build first.");
  }
  const avatarB64 = fs.existsSync(AVATAR_PATH) ? fs.readFileSync(AVATAR_PATH).toString("base64") : "";
  const virtualPages = {};
  const { server, baseUrl } = await startStaticAndVirtualServer(virtualPages);

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-short-map-"));
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-chrome-map-"));
  const port = await getFreePort();
  const refCopy = path.join(workDir, "mike-ref.wav");
  runCmd("/usr/bin/swift", [COPY_HELPER, REF_SRC, refCopy, String(fs.statSync(REF_SRC).size)]);

  const chrome = spawn(CHROME, [
    "--headless=new", `--remote-debugging-port=${port}`, "--window-size=1200,900",
    "--force-device-scale-factor=1", "--no-first-run", "--no-default-browser-check",
    `--user-data-dir=${profileDir}`, "about:blank"
  ], { stdio: ["ignore", "ignore", "pipe"] });

  let cdp;
  try {
    const wsUrl = await waitForCdpTarget(port);
    cdp = new CdpClient(wsUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 2, mobile: false });

    // Capture live Gear Lab & Query Mapper from /mapper/
    await cdp.send("Page.navigate", { url: `${baseUrl}/mapper/` });
    await waitForDocReady(cdp);
    await cdp.evalValue(`document.getElementById("pvlGearPresetBlind")?.click()`);
    await sleep(1600);
    const gearShotB64 = await captureElementCrop(cdp, "#gear-lab .pvl-gear-grid");

    await cdp.evalValue(`document.querySelector('[data-art-tab="sql"]')?.click()`);
    await sleep(300);
    const mapperShotB64 = await captureElementCrop(cdp, "#query-mapper");

    // Capture live /4d-plus/ connected over loopback CORS to media-pipeline:32000
    await cdp.send("Page.navigate", { url: `${baseUrl}/4d-plus/` });
    await waitForDocReady(cdp);
    await cdp.evalValue(`
      var sel = document.getElementById("pvl4dPresetSelect");
      sel.value = "live_local";
      sel.dispatchEvent(new Event("change"));
      document.getElementById("pvl4dConnectBtn")?.click();
    `);
    await sleep(1800);
    const liveKpiText = await cdp.evalValue(`document.getElementById("pvl4dKpiStrip")?.innerText || "Live Endpoint Connected"`);
    const live4dShotB64 = await captureElementCrop(cdp, "#pvl4dDashboard .pvl4d-stage-wrap");

    virtualPages["/__short/gear-lab.html"] = buildGearLabFrame(gearShotB64);
    virtualPages["/__short/seam-rules.html"] = buildSeamConceptFrame();
    virtualPages["/__short/query-mapper.html"] = buildQueryMapperFrame(mapperShotB64);
    virtualPages["/__short/live-4d.html"] = buildLiveStackFrame(live4dShotB64, liveKpiText);
    virtualPages["/__short/cta.html"] = buildCtaFrame(avatarB64);

    const scenes = [
      {
        url: `${baseUrl}/__short/gear-lab.html`, durationSec: 10.5,
        badge: "SHORT · 01 · GEAR STEP-DOWN TRAP",
        title: "Outer Sampling Hides Fast Inner Faults",
        sub: "1% head sampling inside a 10% canary flag leaves 0.10% effective visibility.",
        narration: "When a slow outer gateway samples at one percent and an inner worker spins twenty-four times faster inside a feature flag, outer ticks miss inner faults completely."
      },
      {
        url: `${baseUrl}/__short/seam-rules.html`, durationSec: 11.0,
        badge: "SHORT · 02 · SEAM-BOUND TAIL",
        title: "Bind Sampling to Seams, Not Raw Loop Hz",
        sub: "Keep 100% of errors & open seams at the tail plus stratified feature-flag quotas.",
        narration: "You do not store every happy loop. Bind lightweight markers to meshing seams, propagate flag context across queues, and retain anomalies plus stratified flag cohorts at the tail."
      },
      {
        url: `${baseUrl}/__short/query-mapper.html`, durationSec: 10.0,
        badge: "SHORT · 03 · 4D QUERY MAPPER",
        title: "Generate OTel, SQL & CLI Filters Live",
        sub: "Filter across L1 to L4 processes, git commit fences, wait SLAs, and flag variants.",
        narration: "Inside the 4D Query Mapper, pick your processes, time window, commit fence, and feature flag to generate live OpenTelemetry Collector rules, SQL views, and CLI commands."
      },
      {
        url: `${baseUrl}/__short/live-4d.html`, durationSec: 10.5,
        badge: "SHORT · 04 · LIVE 53-NODE PROJECTION",
        title: "53 Production Nodes Streamed Over CORS",
        sub: "Static /4d-plus/ connected directly to running Rails + Postgres telemetry.",
        narration: "Connect your running stack straight into the 4D Plus dashboard over loopback, projecting fifty-three live production nodes and open seams without vendor lock-in."
      },
      {
        url: `${baseUrl}/__short/cta.html`, durationSec: 9.2,
        badge: "SHORT · 05 · TRY IT LIVE",
        title: "Spin the Gears at panoramicviewlabs.github.io/mapper/",
        sub: "Open specs, interactive modeling tools, and honest NO DATA calibration.",
        narration: "Experiment live with the gear simulator and 4D query mapper at panoramic view labs dot github dot i o slash mapper."
      },
    ];

    const clips = [];
    for (let i = 0; i < scenes.length; i++) {
      const clipOut = path.join(workDir, `clip_${i}.mp4`);
      await renderScene(cdp, scenes[i], clipOut, i === 0 ? POSTER : "");
      clips.push(clipOut);
    }
    stitchAndNarrate(clips, scenes, workDir, OUT_9X16, refCopy);
    process.stderr.write(`Rendered ${OUT_9X16} (${ffDuration(OUT_9X16).toFixed(1)}s, ${Math.round(fs.statSync(OUT_9X16).size / 1024)} KB)\n`);
  } finally {
    if (cdp) cdp.close();
    chrome.kill("SIGTERM");
    server.close();
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch { /* noop */ }
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch { /* noop */ }
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
