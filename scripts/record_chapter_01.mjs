#!/usr/bin/env node
/**
 * Record Episode 1 ("From Scattered Logs & AOP Seams to a 4D+ Map")
 * in BOTH 16:9 (1920x1080) and 9:16 (1080x1920 Shorts) with synthesized narration
 * grounded in live panoramicviewlabs/spec Chapter 1 + Chapter 2 runs and /4d-plus/.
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

const OUT_16X9 = path.resolve(PORTAL_ROOT, "assets", "video", "ep-01-4d-plus-perspective.mp4");
const OUT_9X16 = path.resolve(PORTAL_ROOT, "assets", "video", "ep-01-4d-plus-perspective-short.mp4");
const POSTER = path.resolve(PORTAL_ROOT, "assets", "video", "ep-01-poster.png");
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

function gatherChapterEvidence() {
  process.stderr.write("Running live spec Chapter 1 & Chapter 2 checks for video overlay...\n");
  const ch1 = runCmd("bash", ["examples/livestream-rewatch/run.sh", "--chapter", "1"], { cwd: SPEC_DIR });
  const ch2 = runCmd("bash", ["examples/livestream-rewatch/run.sh", "--chapter", "2"], { cwd: SPEC_DIR });
  return { ch1, ch2 };
}

function buildEvolutionPage(vertical = false) {
  return `<!doctype html><html><head><meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: ${vertical ? "76px 52px 240px" : "48px 64px 160px"};
    width: ${vertical ? 1080 : 1920}px; height: ${vertical ? 1920 : 1080}px; overflow: hidden;
    background: radial-gradient(780px 520px at 82% 40%, rgba(168,42,99,0.22), rgba(241,122,54,0.08) 55%, transparent 78%), #0d0b14;
    color: #f4efe2; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif;
  }
  .kicker { font: 700 16px ui-monospace, Menlo, monospace; letter-spacing: 0.12em; color: #dfc178; text-transform: uppercase; margin-bottom: 10px; }
  h1 { margin: 0 0 10px; font-size: ${vertical ? "52px" : "46px"}; line-height: 1.1; }
  .sub { margin: 0 0 28px; font-size: ${vertical ? "24px" : "21px"}; color: #b7b0c2; }
  .grid { display: grid; grid-template-columns: ${vertical ? "1fr" : "repeat(4, 1fr)"}; gap: 20px; }
  .box {
    background: #171421; border: 1.5px solid rgba(223,193,120,0.34); border-radius: 14px;
    padding: 24px; display: flex; flex-direction: column; gap: 10px;
  }
  .box.active { border-color: #f17a36; background: linear-gradient(160deg, rgba(168,42,99,0.20), rgba(241,122,54,0.10)); }
  .step { font: 700 14px ui-monospace, monospace; color: #f4c868; text-transform: uppercase; letter-spacing: 0.08em; }
  .box h2 { margin: 0; font-size: ${vertical ? "28px" : "24px"}; color: #f4efe2; }
  .box p { margin: 0; font-size: ${vertical ? "20px" : "18px"}; line-height: 1.45; color: #cfc8d8; }
  .limit { margin-top: auto; padding-top: 10px; border-top: 1px solid rgba(223,193,120,0.18); font: 600 15px ui-monospace, monospace; color: #dfc178; }
</style></head><body>
  <div class="kicker">Evolution · 2009 Geekfest &amp; SCMC -> OpenTelemetry WG -> Panoramic View</div>
  <h1>Why Each Layer Needed the Next Axis</h1>
  <p class="sub">Systems fail across the gaps between isolated logs, method seams, wire traces, and formal truth planes.</p>
  <div class="grid">
    <div class="box"><div class="step">1D · Logs (2009)</div><h2>Printed Text Tails</h2><p>Grep helps inside a single process loop, before async queues scatter causality across threads and hosts.</p><div class="limit">Blind: Async Hops</div></div>
    <div class="box"><div class="step">2D/3D · AOP &amp; C4</div><h2>Method Join Points</h2><p>Separates instrumentation from business logic and maps modules, yet sees one process container in isolation.</p><div class="limit">Blind: Distributed Parity</div></div>
    <div class="box"><div class="step">4D · OpenTelemetry</div><h2>Wire Propagation</h2><p>Standardizes traceparent spans and execution timelines across services without vendor lock-in.</p><div class="limit">Open: Cohort &amp; Closure</div></div>
    <div class="box active"><div class="step">4D+ · Panoramic View</div><h2>Navigable Circuit Map</h2><p>Adds Truth Accounts (Expected / Encoded / Observed), operational vs. control cohorts, and 1:1 pair obligations.</p><div class="limit">Result: open=1 Glows Amber</div></div>
  </div>
</body></html>`;
}

function buildTerminalPage(ch1, ch2, vertical = false) {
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
  pre { margin: 0; white-space: pre-wrap; word-break: break-word; font: 500 ${vertical ? "16px" : "15px"}/1.45 ui-monospace, Menlo, monospace; color: #f4efe2; }
</style></head><body>
  <div class="kicker">Live Terminal Replay · panoramicviewlabs/spec</div>
  <h1>Chapter 1 &amp; 2 Executed Live</h1>
  <p class="sub">No mock data: schema contracts checked locally alongside real 1:1 silent-drop and control cohort emission.</p>
  <div class="grid">
    <div class="pane"><h2>bash examples/livestream-rewatch/run.sh --chapter 1</h2><pre>${esc(ch1)}</pre></div>
    <div class="pane"><h2>bash examples/livestream-rewatch/run.sh --chapter 2</h2><pre>${esc(ch2)}</pre></div>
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
      '</div><div style="font:600 12px ui-monospace,Menlo,monospace;color:#e6c384;white-space:nowrap;">Episode 1 · 4D+ Perspective</div>';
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
    await renderScene(cdp, scenes[i], width, height, clipOut, i === 2 ? posterFile : "");
    clips.push(clipOut);
  }
  stitchAndNarrate(clips, scenes, workDir, outFile, voiceRefCopy);
  process.stderr.write(`Rendered ${outFile} (${ffDuration(outFile).toFixed(1)}s, ${Math.round(fs.statSync(outFile).size / 1024)} KB)\n`);
}

async function main() {
  if (!fs.existsSync(path.join(SITE_DIR, "index.html"))) {
    throw new Error(`_site/index.html missing at ${SITE_DIR}. Run jekyll build first.`);
  }
  const { ch1, ch2 } = gatherChapterEvidence();
  const virtualPages = {
    "/__ep1/evolution-16x9.html": buildEvolutionPage(false),
    "/__ep1/evolution-9x16.html": buildEvolutionPage(true),
    "/__ep1/terminal-16x9.html": buildTerminalPage(ch1, ch2, false),
    "/__ep1/terminal-9x16.html": buildTerminalPage(ch1, ch2, true),
  };

  const { server, baseUrl } = await startStaticServer(virtualPages);
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-ep1-"));
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-chrome-ep1-"));
  const port = await getFreePort();
  const refCopy = path.join(workDir, "mike-ref.wav");
  runCmd("/usr/bin/swift", [COPY_HELPER, REF_SRC, refCopy, String(fs.statSync(REF_SRC).size)]);

  const scenes16x9 = [
    {
      url: `${baseUrl}/`, durationSec: 8.5,
      badge: "EPISODE 1 · 01 · THE HTTP 200 ILLUSION",
      title: "Your Dashboard Says 100%, While 4% Quietly Drop",
      sub: "When errors stay out of gateway logs, only paired start-to-finish seams reveal where customers stall.",
      narration: "Episode one. Your dashboard looks one hundred percent healthy, yet four percent of journeys vanish cleanly between boundaries."
    },
    {
      url: `${baseUrl}/__ep1/evolution-16x9.html`, durationSec: 9.5,
      badge: "EPISODE 1 · 02 · CAUSAL EVOLUTION",
      title: "From Scattered Logs & AOP Seams to a 4D+ Map",
      sub: "2009 runtime logs broke across queues. AOP hit process walls. OTel solved wire traceparent, leaving intent closure open.",
      narration: "Logs help inside one function. Aspect seams cross methods. OpenTelemetry transports spans, leaving business closure and cohorts open."
    },
    {
      url: `${baseUrl}/4d-plus/`, durationSec: 10.0,
      badge: "EPISODE 1 · 03 · THE 4D+ PERSPECTIVE",
      title: "Think Like a Circuit Board: Space, Time, Cohorts & Truth Planes",
      sub: "Rotate across 3D topology, 4D causal wait time, plus cohort isolation and Expected vs. Encoded vs. Observed truth.",
      narration: "Think in four D plus. Combine topology and causal wait time with cohort separation and expected versus observed truth planes."
    },
    {
      url: `${baseUrl}/__ep1/terminal-16x9.html`, durationSec: 9.0,
      badge: "EPISODE 1 · 04 · LIVE SPEC & PAIR CHECKS",
      title: "Live CLI Run: Semconv Guards & Unclosed 4 KB Drop",
      sub: "identity attributes block high-cardinality labels while pair-case-drop glows amber beside pair-case-healed.",
      narration: "Live in the spec terminal: cardinality guards lock schemas while silent four kilobyte drops stay amber next to healed completions."
    },
    {
      url: `${baseUrl}/viewer/?preset=split-lens&filter=open`, waitMs: 1100, durationSec: 9.0,
      badge: "EPISODE 1 · 05 · SPLIT-LENS TRACE INSPECTOR",
      title: "Daylight HTTP 200 Illusion vs. Spectral 1:1 Truth",
      sub: "Filter straight to unclosed pairs inside @panoramicviewlabs/core/ui with operational and control cohorts separated.",
      narration: "Open the Split Lens Inspector to isolate unclosed pairs from passing traffic without mixing test runs into production."
    },
    {
      url: `${baseUrl}/system-as-machine/`, scrollY: 120, durationSec: 8.5,
      badge: "EPISODE 1 · 06 · SYSTEM-AS-MACHINE & Z3",
      title: "Reconcile Expected, Encoded & Observed Reality",
      sub: "Nested boundary graphs catch drift across Z3 safety models, static AST touch-sets, and OTLP spans.",
      narration: "Align what the business expects in Z3 math, what developers encode in graphs, and what production runs prove."
    },
    {
      url: `${baseUrl}/learn/`, durationSec: 8.0,
      badge: "EPISODE 1 · 07 · YOUR 4-STEP LEARNER PATH",
      title: "Run the Proof Lab Locally in Two Commands",
      sub: "git clone panoramicviewlabs/spec && make proof-lab - Concepts first, native OpenTelemetry underneath.",
      narration: "Try it yourself in two commands at learn dot panoramic view labs. Concepts first, native OpenTelemetry underneath."
    },
  ];

  const scenes9x16 = [
    {
      url: `${baseUrl}/`, durationSec: 8.0,
      badge: "SHORT · 01 · STOP SCATTERING LOGS",
      title: "HTTP 200 Hid a 4% Quiet Drop",
      sub: "Observe at the seam instead of flooding stdout with blind debug lines.",
      narration: "Stop scattering debug logs everywhere. Your gateway says HTTP two hundred while four percent of sessions vanish silently."
    },
    {
      url: `${baseUrl}/__ep1/evolution-9x16.html`, durationSec: 8.5,
      badge: "SHORT · 02 · WHY 4D+ MATTERS",
      title: "From Logs & AOP to 4D+ Visibility",
      sub: "Align topology, causal wait time, cohorts, and formal truth planes.",
      narration: "Four D plus connects code topology and causal wait gaps directly to cohorts and expected versus observed truth."
    },
    {
      url: `${baseUrl}/__ep1/terminal-9x16.html`, durationSec: 8.5,
      badge: "SHORT · 03 · LIVE BLINKENLIGHT",
      title: "Open Seam Caught Live in CLI",
      sub: "pair-case-drop glows amber until egress or interrupt closes 1:1.",
      narration: "Every start opens a paired marker that glows amber until completion verifies, turning quiet failures visible immediately."
    },
    {
      url: `${baseUrl}/viewer/?preset=split-lens&filter=open`, waitMs: 1100, durationSec: 8.5,
      badge: "SHORT · 04 · SPLIT-LENS VIEWER",
      title: "Filter Silent Drops in Seconds",
      sub: "Operational traffic isolated cleanly from synthetic control drills.",
      narration: "Filter straight to unclosed pairs inside the browser viewer while keeping synthetic control probes quarantined."
    },
    {
      url: `${baseUrl}/learn/`, durationSec: 7.5,
      badge: "SHORT · 05 · TRY IT NOW",
      title: "Clone spec & Run make proof-lab",
      sub: "OpenTelemetry native, zero lock-in, full Episode 1 at /4d-plus/.",
      narration: "Run make proof lab locally in two commands and walk the full four step guide at panoramic view labs."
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
