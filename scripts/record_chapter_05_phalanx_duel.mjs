#!/usr/bin/env node
/**
 * Record Phalanx Duel Layer Telemetry & Event-Sourced 2x4 Board Demo
 * in BOTH 16:9 (1920x1080) and 9:16 (1080x1920 Shorts) using live captures
 * of /phalanx/ populated by real MatchActor + computeBotAction MCTS telemetry.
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

const OUT_16X9 = path.resolve(PORTAL_ROOT, "assets", "video", "phalanx-duel-layer-telemetry-16x9.mp4");
const OUT_9X16 = path.resolve(PORTAL_ROOT, "assets", "video", "short-phalanx-duel-board-derived-9x16.mp4");
const POSTER_16X9 = path.resolve(PORTAL_ROOT, "assets", "video", "phalanx-duel-layer-telemetry-poster.png");
const POSTER_9X16 = path.resolve(PORTAL_ROOT, "assets", "video", "short-phalanx-duel-board-derived-poster.png");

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

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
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
    } catch {}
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
  close() { try { this.ws.close(); } catch {} }
}

async function waitForDocReady(cdp) {
  const start = Date.now();
  while (Date.now() - start < 15000) {
    if ((await cdp.evalValue("document.readyState")) === "complete") { await sleep(450); return; }
    await sleep(150);
  }
}

async function renderScene(cdp, sc, width, height, outMp4, posterOut, footerTag) {
  process.stderr.write(`  [Scene ${width}x${height}] ${sc.title}\n`);
  await cdp.send("Page.navigate", { url: sc.url });
  await waitForDocReady(cdp);
  if (sc.setupJs) {
    await cdp.evalValue(sc.setupJs);
    await sleep(sc.waitAfterJsMs ?? 450);
  }
  if (sc.scrollSelector) {
    await cdp.evalValue(`document.querySelector(${JSON.stringify(sc.scrollSelector)})?.scrollIntoView({ block: ${JSON.stringify(sc.scrollBlock || "start")} })`);
    await sleep(250);
  } else if (sc.scrollY) {
    await cdp.evalValue(`window.scrollTo(0, ${Number(sc.scrollY)})`);
    await sleep(250);
  }

  const isPortrait = height > width;
  await cdp.evalValue(`(function(){
    var old = document.getElementById('__pvl_demo_hud'); if (old) old.remove();
    var el = document.createElement('div'); el.id = '__pvl_demo_hud';
    el.style.cssText = 'position:fixed;left:${isPortrait ? 20 : 28}px;right:${isPortrait ? 20 : 28}px;bottom:${isPortrait ? 130 : 20}px;z-index:2147483647;padding:${isPortrait ? "14px 18px" : "16px 22px"};border-radius:12px;background:rgba(13,11,20,0.95);border:1.5px solid rgba(223,193,120,0.72);box-shadow:0 18px 48px rgba(0,0,0,0.72);font-family:-apple-system,BlinkMacSystemFont,sans-serif;color:#f4efe2;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:10px 20px;';
    el.innerHTML = '<div>' +
      '<div style="font:800 12px ui-monospace,Menlo,monospace;letter-spacing:0.09em;color:#dfc178;margin-bottom:4px;">' + ${JSON.stringify(sc.badge)} + '</div>' +
      '<div style="font:800 ${isPortrait ? 20 : 22}px -apple-system,BlinkMacSystemFont,sans-serif;color:#f4efe2;margin-bottom:3px;">' + ${JSON.stringify(sc.title)} + '</div>' +
      '<div style="font:500 ${isPortrait ? 13 : 14}px -apple-system,BlinkMacSystemFont,sans-serif;color:#c2bbd0;line-height:1.35;">' + ${JSON.stringify(sc.sub)} + '</div>' +
      '</div><div style="font:700 12px ui-monospace,Menlo,monospace;color:#f4c868;white-space:nowrap;">' + ${JSON.stringify(footerTag)} + '</div>';
    document.body.appendChild(el);
  })()`);
  await sleep(160);

  const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
  const pngPath = outMp4.replace(/\.mp4$/, ".png");
  const pngBuf = Buffer.from(shot.data, "base64");
  fs.writeFileSync(pngPath, pngBuf);
  if (posterOut) fs.writeFileSync(posterOut, pngBuf);

  const frames = Math.round(sc.durationSec * FPS);
  runFfmpeg([
    "-y", "-loglevel", "error", "-loop", "1", "-i", pngPath,
    "-vf", `scale=${width}:${height},zoompan=z='min(zoom+0.00018,1.022)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${width}x${height}:fps=${FPS}`,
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
    const maxWin = sc.durationSec - 0.55;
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
    const tempo = dur > maxWin ? dur / maxWin : 1.0;
    if (tempo > 1.38) throw new Error(`Narration too long (${dur.toFixed(2)}s > ${maxWin.toFixed(2)}s): "${sc.narration}"`);
    process.stderr.write(`  [Audio ${tag} ${i}] ${dur.toFixed(2)}s in ${maxWin.toFixed(2)}s window (tempo ${tempo.toFixed(2)}x)\n`);

    aInputs.push("-i", wav);
    const delayMs = Math.round((starts[i] + 0.22) * 1000);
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

async function renderFormat({ cdp, width, height, scale, mobile, scenes, workDir, outFile, posterFile, footerTag, voiceRefCopy }) {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: Math.round(width / scale), height: Math.round(height / scale), deviceScaleFactor: scale, mobile });
  const clips = [];
  for (let i = 0; i < scenes.length; i++) {
    const clipOut = path.join(workDir, `clip_${width}x${height}_${i}.mp4`);
    await renderScene(cdp, scenes[i], width, height, clipOut, i === 1 ? posterFile : "", footerTag);
    clips.push(clipOut);
  }
  stitchAndNarrate(clips, scenes, workDir, outFile, voiceRefCopy);
  process.stderr.write(`Rendered ${outFile} (${ffDuration(outFile).toFixed(1)}s, ${Math.round(fs.statSync(outFile).size / 1024)} KB)\n`);
}

async function main() {
  if (!fs.existsSync(path.join(SITE_DIR, "phalanx", "index.html"))) {
    throw new Error(`_site/phalanx/index.html missing. Run jekyll build first.`);
  }
  const { server, baseUrl } = await startStaticServer();
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-phx-vid-"));
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-chrome-phx-"));
  const port = await getFreePort();
  const refCopy = path.join(workDir, "mike-ref.wav");
  runCmd("/usr/bin/swift", [COPY_HELPER, REF_SRC, refCopy, String(fs.statSync(REF_SRC).size)]);

  const scenes16x9 = [
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#phalanxVisualizer",
      setupJs: `document.querySelector('[data-idx="0"]').click();`,
      durationSec: 9.0,
      badge: "PHALANX DUEL · 01 · BLANK BOARD BEFORE TELEMETRY",
      title: "Deriving an Entire Game Board Strictly From Layer Telemetry",
      sub: "Start with zero cached state. Empty 2x4 arenas wait for match.bootstrap, deploy, bot.decision, and combat signals.",
      narration: "What if your game board and player state could be derived purely from telemetry pulsing across layers, starting from zero cached state?"
    },
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#phalanxVisualizer",
      setupJs: `document.querySelector('[data-idx="8"]').click();`,
      durationSec: 10.0,
      badge: "PHALANX DUEL · 02 · BOT MCTS TELEMETRY BEFORE COMMIT",
      title: "See Bot Decisions Thinking Inside L1 -> L3 Before MatchActor Commits",
      sub: "computeBotAction emits strategy, MCTS iterations, seed, and candidate rollout scores targeting column 0.",
      narration: "Before the authoritative actor commits a turn, the bot brain emits its MCTS candidate scores and aims column zero right in telemetry."
    },
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#phalanxVisualizer",
      setupJs: `document.querySelector('[data-idx="7"]').click();`,
      durationSec: 9.5,
      badge: "PHALANX DUEL · 03 · AUTHORITATIVE GATE INTERRUPT",
      title: "MatchActor validateAction Gate Rejects Out-of-Turn Packets cleanly",
      sub: "Pulse stops at L2 Actor Gate with NOT_ACTIVE_PLAYER while SHA-256 board state stays untouched.",
      narration: "When an out-of-turn packet arrives, the MatchActor gate rejects it at layer two without mutating a single board hash."
    },
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#phalanxVisualizer",
      setupJs: `document.querySelector('[data-idx="13"]').click();`,
      durationSec: 10.0,
      badge: "PHALANX DUEL · 04 · COMBAT CASCADE & LP DERIVATION",
      title: "Cards Break, Overflow Hits Back Row, and Lifepoints Drop From Signals Alone",
      sub: "Folding game.combat.step events destroys Queen of Hearts and updates P1 LP 20 -> 18 purely from events.",
      narration: "Each combat step folds directly onto the board, destroying front cards and updating player lifepoints purely from the telemetry stream."
    },
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#phalanxVisualizer",
      setupJs: `document.getElementById('pvlPhxRealBtn').click();`,
      waitAfterJsMs: 700,
      durationSec: 10.0,
      badge: "PHALANX DUEL · 05 · REAL ENGINE CAPTURE (682 EVENTS)",
      title: "682 Real MatchActor + MCTS Telemetry Records Folded Across 25 Turns",
      sub: "Real P0 Veteran (120 iter) vs. P1 Champion (180 iter) replay: 16 board slots filled and LP tracked to 20 vs 17.",
      narration: "Switch to Real Engine Capture to fold six hundred eighty two genuine MatchActor events across twenty five live turns of bot duel play."
    },
    {
      url: `${baseUrl}/viewer/?preset=comparison`,
      scrollSelector: "#narrativeTensionPanel",
      durationSec: 9.5,
      badge: "PHALANX DUEL · 06 · NARRATIVE VS. REALITY",
      title: "Closing the Loop: Stated Process Purpose Compared Against Observed Signals",
      sub: "Explore /phalanx/ and inspect Narrative vs. Observed Tension live at panoramicviewlabs.github.io.",
      narration: "Pair those telemetry layers with stated narrative contracts in the live viewer so agents reason about both signals and system purpose."
    }
  ];

  // For 9:16 portrait (1080x1920 at CSS 540x960 scale 2), every widget stacks cleanly at 100% width
  const scenes9x16 = [
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#phalanxVisualizer",
      setupJs: `document.querySelector('[data-idx="8"]').click();`,
      durationSec: 9.0,
      badge: "PHALANX SHORT · 01 · BOT TELEMETRY",
      title: "See MCTS Bots Think in Telemetry",
      sub: "L1 Bot Brain scores candidate strikes before MatchActor commits.",
      narration: "Watch a game engine think in telemetry. MCTS bot decisions light up target columns before a single move commits."
    },
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#pvlPhxBoardRoot",
      scrollBlock: "center",
      setupJs: `document.querySelector('[data-idx="13"]').click();`,
      durationSec: 9.0,
      badge: "PHALANX SHORT · 02 · DERIVED 2x4 BOARD",
      title: "Board Shape Folded Purely From Events",
      sub: "No hidden state: deployments, combat hits, and LP derive live.",
      narration: "Every card on this two by four Phalanx Duel board is derived strictly by folding live telemetry events in order."
    },
    {
      url: `${baseUrl}/phalanx/`,
      scrollSelector: "#pvlPhxTreeRoot",
      scrollBlock: "center",
      setupJs: `document.getElementById('pvlPhxRealBtn').click();`,
      waitAfterJsMs: 700,
      durationSec: 9.0,
      badge: "PHALANX SHORT · 03 · 682 REAL ENGINE EVENTS",
      title: "Nested Phases & 25-Turn MCTS Capture",
      sub: "Real MatchActor playthrough with 60 bot decisions & gate rejects.",
      narration: "Click Real Engine Capture to step through six hundred eighty two nested phase events from an actual twenty five turn match."
    },
    {
      url: `${baseUrl}/viewer/?preset=comparison`,
      scrollSelector: "#narrativeTensionPanel",
      durationSec: 8.5,
      badge: "PHALANX SHORT · 04 · TRY IT LIVE",
      title: "Explore Live at /phalanx/",
      sub: "Pair board signals with Stated Narrative Tension at panoramicviewlabs.github.io.",
      narration: "Inspect the live Phalanx Duel telemetry pipeline and narrative tension tools free at panoramicviewlabs.github.io."
    }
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

    await renderFormat({
      cdp, width: 1920, height: 1080, scale: 1, mobile: false,
      scenes: scenes16x9, workDir, outFile: OUT_16X9, posterFile: POSTER_16X9,
      footerTag: "panoramicviewlabs.github.io/phalanx/", voiceRefCopy: refCopy
    });
    await renderFormat({
      cdp, width: 1080, height: 1920, scale: 2, mobile: true,
      scenes: scenes9x16, workDir, outFile: OUT_9X16, posterFile: POSTER_9X16,
      footerTag: "/phalanx/ · PVL", voiceRefCopy: refCopy
    });
  } finally {
    if (cdp) cdp.close();
    chrome.kill("SIGTERM");
    server.close();
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
