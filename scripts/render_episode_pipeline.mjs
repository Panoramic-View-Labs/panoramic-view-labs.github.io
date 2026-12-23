#!/usr/bin/env node
/**
 * Deterministic multi-format Episode 1-8 video pipeline (16:9 web cut + 9:16 short cut).
 * Usage:
 *   node scripts/render_episode_pipeline.mjs --plan
 *   node scripts/render_episode_pipeline.mjs --episode 1 [--out-dir <dir>]
 *   node scripts/render_episode_pipeline.mjs --all [--out-dir <dir>]
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORTAL_ROOT = path.resolve(__dirname, "..");
const CURRICULUM_PATH = path.join(PORTAL_ROOT, "_data", "curriculum.yml");
const MANIFEST_PATH = path.join(PORTAL_ROOT, "assets", "video", "episodes-manifest.json");
const AVATAR_PATH = path.join(PORTAL_ROOT, "assets", "images", "panoramicviewlabs-avatar.png");
const CHROME = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = fs.existsSync("/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg")
  ? "/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg"
  : "ffmpeg";

function parseCurriculumEpisodes() {
  const rb = spawnSync("ruby", [
    "-ryaml", "-rjson", "-e",
    "d = YAML.load_file(ARGV[0]); puts JSON.generate((d['seasons'] || []).flat_map { |s| s['episodes'] || [] })",
    CURRICULUM_PATH,
  ], { encoding: "utf8" });
  if (rb.status !== 0) {
    throw new Error(`Failed reading ${CURRICULUM_PATH}: ${rb.stderr}`);
  }
  return JSON.parse(rb.stdout);
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildFrameHtml(ep, aspect, avatarB64) {
  const isVertical = aspect === "9x16";
  const w = isVertical ? 1080 : 1920;
  const h = isVertical ? 1920 : 1080;
  return `<!doctype html><html><head><meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${w}px; height: ${h}px; overflow: hidden;
    background: radial-gradient(700px 600px at 80% 45%, rgba(168,42,99,0.32), rgba(241,122,54,0.12) 55%, transparent 78%), #0d0b14;
    color: #f4efe2;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif;
  }
  .wrap {
    width: 100%; height: 100%; padding: ${isVertical ? "96px 64px" : "76px 96px"};
    display: flex; flex-direction: column; justify-content: space-between;
    border: 3px solid rgba(223, 193, 120, 0.25);
  }
  .top { display: flex; align-items: center; gap: 22px; }
  .avatar { width: 72px; height: 72px; border-radius: 999px; border: 2px solid #dfc178; }
  .tag { font-family: ui-monospace, monospace; font-size: ${isVertical ? "24px" : "20px"}; color: #dfc178; letter-spacing: 0.12em; text-transform: uppercase; }
  h1 { font-size: ${isVertical ? "68px" : "64px"}; line-height: 1.1; font-weight: 800; margin: 28px 0 22px; }
  .short { font-size: ${isVertical ? "36px" : "30px"}; color: #f4c868; font-weight: 700; margin-bottom: 24px; }
  .sum { font-size: ${isVertical ? "32px" : "28px"}; line-height: 1.45; color: #cfc8d8; max-width: 1200px; }
  .card {
    background: #171421; border: 1px solid rgba(223,193,120,0.42); border-radius: 18px;
    padding: 32px; display: flex; flex-direction: column; gap: 16px;
  }
  .sig { font-family: ui-monospace, monospace; font-size: ${isVertical ? "24px" : "22px"}; color: #98bb6c; }
  .cmd { font-family: ui-monospace, monospace; font-size: ${isVertical ? "24px" : "22px"}; color: #f4e2b8; background: #0a0810; padding: 18px 22px; border-radius: 10px; border: 1px solid rgba(223,193,120,0.28); }
  .beats { display: grid; gap: 10px; font-size: ${isVertical ? "26px" : "22px"}; color: #b7b0c2; list-style: none; }
</style></head><body><div class="wrap">
  <div class="top">
    <img class="avatar" src="data:image/png;base64,${avatarB64}" alt="" />
    <div class="tag">Panoramic View Labs · Episode ${ep.episode_number} · ${aspect.replace("x", ":")}</div>
  </div>
  <div>
    <h1>${esc(isVertical ? ep.short_title : ep.title)}</h1>
    <div class="short">${esc(isVertical ? ep.title : `9:16 Cut: ${ep.short_title}`)}</div>
    <p class="sum">${esc(ep.summary)}</p>
  </div>
  <div class="card">
    <div class="sig">Blinkenlight Signal: ${esc(ep.intent_signal)}</div>
    <div class="cmd">$ ${esc(ep.runnable_cmd)}</div>
    <ul class="beats">${(ep.beats || []).slice(0, 3).map((b) => `<li>- ${esc(b)}</li>`).join("")}</ul>
  </div>
</div></body></html>`;
}

function renderEpisodeCut(ep, aspect, outDir, avatarB64, tmpDir) {
  const isVertical = aspect === "9x16";
  const w = isVertical ? 1080 : 1920;
  const h = isVertical ? 1920 : 1080;
  const htmlFile = path.join(tmpDir, `${ep.id}-${aspect}.html`);
  const pngFile = path.join(tmpDir, `${ep.id}-${aspect}.png`);
  const mp4File = path.join(outDir, `${ep.id}.${aspect}.mp4`);
  fs.writeFileSync(htmlFile, buildFrameHtml(ep, aspect, avatarB64));
  const c = spawnSync(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars",
    "--force-device-scale-factor=1", `--window-size=${w},${h}`,
    `--screenshot=${pngFile}`, `file://${htmlFile}`,
  ], { stdio: "pipe" });
  if (c.status !== 0) throw new Error(`Chrome error for ${ep.id} ${aspect}: ${c.stderr?.toString()}`);

  const ff = spawnSync(FFMPEG, [
    "-y", "-loop", "1", "-i", pngFile, "-t", "3",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-movflags", "+faststart",
    mp4File,
  ], { stdio: "pipe" });
  if (ff.status !== 0) throw new Error(`ffmpeg error for ${ep.id} ${aspect}: ${ff.stderr?.toString()}`);
  return mp4File;
}

const args = process.argv.slice(2);
const outFlagIdx = args.indexOf("--out-dir");
const outDir = outFlagIdx !== -1 && args[outFlagIdx + 1]
  ? path.resolve(args[outFlagIdx + 1])
  : path.join(PORTAL_ROOT, "assets", "video", "cuts");

const episodes = parseCurriculumEpisodes();
const manifest = {
  schema_version: "pvl.episodes.manifest.v1",
  episode_count: episodes.length,
  formats: ["16x9", "9x16"],
  episodes: episodes.map((ep) => ({
    id: ep.id,
    episode_number: ep.episode_number,
    title: ep.title,
    short_title: ep.short_title,
    duration_target: ep.duration_target,
    intent_signal: ep.intent_signal,
    runnable_cmd: ep.runnable_cmd,
    companion_url: ep.companion_url,
    cut_16x9: ep.local_video_16x9 ? ep.local_video_16x9.replace(/^\//, "") : `assets/video/cuts/${ep.id}.16x9.mp4`,
    cut_9x16: ep.local_video_9x16 ? ep.local_video_9x16.replace(/^\//, "") : `assets/video/cuts/${ep.id}.9x16.mp4`,
  })),
};

fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");

if (args.includes("--plan") || (!args.includes("--all") && !args.includes("--episode"))) {
  console.log(`Updated ${MANIFEST_PATH} for ${episodes.length} episodes (formats: 16x9, 9x16).`);
  process.exit(0);
}

let targets = episodes;
if (args.includes("--episode")) {
  const num = Number(args[args.indexOf("--episode") + 1]);
  targets = episodes.filter((e) => e.episode_number === num);
  if (targets.length === 0) throw new Error(`Episode ${num} not found`);
}

fs.mkdirSync(outDir, { recursive: true });
const avatarB64 = fs.readFileSync(AVATAR_PATH).toString("base64");
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pvl-ep-render-"));
try {
  for (const ep of targets) {
    const f16 = renderEpisodeCut(ep, "16x9", outDir, avatarB64, tmpDir);
    const f9 = renderEpisodeCut(ep, "9x16", outDir, avatarB64, tmpDir);
    console.log(`Rendered ep-${ep.episode_number}: ${path.basename(f16)} (${fs.statSync(f16).size}B), ${path.basename(f9)} (${fs.statSync(f9).size}B)`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
