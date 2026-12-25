/**
 * Phalanx Duel Interactive Pipeline, Layer Telemetry Pulse, Nested Phase Tree &
 * Telemetry-Derived 2x4 Dual-Player Board Projection.
 *
 * Strictly derives players, LP, active phase, and 2x4 board slot state by
 * folding ordered telemetry events [0..cursor] with zero external game state.
 */

const COLS = 4;
const ROWS = 2;

const LAYERS = [
  { id: "bot-client", y: 58, label: "L1 · CLIENT & BOT BRAIN", comps: ["phx-client / WS", "Bot (MCTS / Heuristic)"], color: "#8bbad1" },
  { id: "actor-ws", y: 146, label: "L2 · MATCH ACTOR & GATE", comps: ["ws-handler (WS)", "MatchActor + validateAction"], color: "#dfc178" },
  { id: "engine-sm", y: 234, label: "L3 · ENGINE & COMBAT MATH", comps: ["STATE_MACHINE Phases", "combat.ts + Hasher"], color: "#f17a36" },
  { id: "ledger-pvl", y: 322, label: "L4 · LEDGER & PVL SINK", comps: ["PostgresLedger", "panoramic.jsonl -> event.v1"], color: "#98bb6c" }
];

// Full deterministically-paired Phalanx Duel playthrough telemetry + bot decisions + nested phases
const PRESET_PLAYTHROUGHS = {
  full_bot_duel: {
    id: "match-7433cd12-mcts-duel",
    label: "P0 Human vs. P1 Bot (Champion MCTS · Full Nested Playthrough)",
    subtitle: "Watch L1->L4 pipeline stages, MCTS bot candidate scoring, invalid-action gate interrupt, combat carryover cascade, and live 2x4 board derivation purely from telemetry.",
    events: [
      {
        seq: 0,
        ts: "2026-12-23T16:10:00.000Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 0,
        phase: "StartTurn -> DeploymentPhase",
        nested_depth: 0,
        lane: "ws-transport",
        layerIdx: 0,
        compIdx: 0,
        kind: "match.bootstrap",
        role: "ingress",
        pair_id: "boot-7433cd120001",
        workflow_id: "match.bootstrap",
        player_index: null,
        duration_ms: 4.2,
        state_hash_before: "0000000000000000",
        state_hash_after: "cd979fb291f0c76e",
        turn_hash: "bootstrap-00",
        label: "Bootstrap 2x4 arena (P0 Challenger vs. P1 MCTS Bot)",
        payload: { rows: 2, columns: 4, startingLifepoints: 20, players: [{ index: 0, name: "Human Challenger", kind: "human" }, { index: 1, name: "Champion Bot", kind: "bot", tier: "champion" }] }
      },
      {
        seq: 1,
        ts: "2026-12-23T16:10:01.100Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 1,
        phase: "DeploymentPhase",
        nested_depth: 1,
        lane: "game-engine",
        layerIdx: 2,
        compIdx: 0,
        kind: "game.phase.start",
        role: "checkpoint",
        pair_id: "eng-seq01",
        workflow_id: "combat.resolution",
        player_index: 0,
        duration_ms: 0.4,
        state_hash_before: "cd979fb291f0c76e",
        state_hash_after: "cd979fb291f0c76e",
        label: "Phase enter: StartTurn -> DeploymentPhase (system:init)",
        payload: { from: "StartTurn", trigger: "system:init", to: "DeploymentPhase" }
      },
      {
        seq: 1,
        ts: "2026-12-23T16:10:01.240Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 1,
        phase: "DeploymentPhase",
        nested_depth: 2,
        lane: "ws-transport",
        layerIdx: 1,
        compIdx: 1,
        kind: "game.deploy",
        role: "ingress",
        pair_id: "eng-seq01",
        workflow_id: "turn.action",
        player_index: 0,
        action_type: "deploy",
        duration_ms: 3.1,
        state_hash_before: "cd979fb291f0c76e",
        state_hash_after: "46e5cd64168c64e6",
        turn_hash: "53cead965ba3c227",
        label: "P0 deploys Ironclad Shield (7 HP / 4 ATK) into Front Col 0",
        payload: { playerIndex: 0, gridIndex: 0, row: 0, col: 0, card: { id: "S7", name: "7 of Spades", suit: "spades", hp: 7, atk: 4 }, phaseAfter: "DeploymentPhase" }
      },
      {
        seq: 2,
        ts: "2026-12-23T16:10:01.580Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 1,
        phase: "DeploymentPhase",
        nested_depth: 1,
        lane: "bot-evaluator",
        layerIdx: 0,
        compIdx: 1,
        kind: "bot.decision",
        role: "checkpoint",
        pair_id: "bot-seq02",
        workflow_id: "turn.action",
        player_index: 1,
        action_type: "deploy",
        duration_ms: 14.8,
        state_hash_before: "46e5cd64168c64e6",
        state_hash_after: "46e5cd64168c64e6",
        label: "Bot (champion MCTS 1000) selects Front Col 0 counter-deploy",
        payload: {
          strategy: "mcts",
          tier: "champion",
          mctsIterations: 1000,
          turnSeed: 4092,
          chosenAction: { type: "deploy", playerIndex: 1, row: 0, col: 0, gridIndex: 0 },
          candidates: [
            { move: "deploy Col 0 Front (Queen 9 ATK)", visits: 540, score: 18.4, chosen: true },
            { move: "deploy Col 1 Front (6 ATK)", visits: 280, score: 12.1, chosen: false },
            { move: "deploy Col 2 Back (Guard 8 HP)", visits: 180, score: 9.7, chosen: false }
          ]
        }
      },
      {
        seq: 2,
        ts: "2026-12-23T16:10:01.610Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 1,
        phase: "DeploymentPhase",
        nested_depth: 2,
        lane: "game-engine",
        layerIdx: 2,
        compIdx: 0,
        kind: "game.deploy",
        role: "egress",
        pair_id: "eng-seq01",
        workflow_id: "turn.action",
        player_index: 1,
        action_type: "deploy",
        duration_ms: 2.9,
        state_hash_before: "46e5cd64168c64e6",
        state_hash_after: "0b359259f4507bbb",
        turn_hash: "040de60221c04914",
        label: "P1 commits Queen of Hearts (9 ATK / 6 HP) -> Front Col 0",
        payload: { playerIndex: 1, gridIndex: 0, row: 0, col: 0, card: { id: "HQ", name: "Queen of Hearts", suit: "hearts", hp: 6, atk: 9 }, phaseAfter: "DeploymentPhase" }
      },
      {
        seq: 3,
        ts: "2026-12-23T16:10:02.020Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 2,
        phase: "DeploymentPhase",
        nested_depth: 2,
        lane: "game-engine",
        layerIdx: 3,
        compIdx: 0,
        kind: "game.deploy",
        role: "checkpoint",
        pair_id: "eng-seq03",
        workflow_id: "turn.action",
        player_index: 0,
        action_type: "deploy",
        duration_ms: 5.4,
        state_hash_before: "0b359259f4507bbb",
        state_hash_after: "679670decfb9eaf5",
        turn_hash: "aa681a82ac8da1aa",
        label: "P0 completes front/back flanks (Front Col 1 + Back Col 0 Guard)",
        payload: {
          playerIndex: 0,
          placements: [
            { playerIndex: 0, gridIndex: 1, row: 0, col: 1, card: { id: "D8", name: "8 of Diamonds", suit: "diamonds", hp: 8, atk: 8 } },
            { playerIndex: 0, gridIndex: 4, row: 1, col: 0, card: { id: "C5", name: "5 of Clubs", suit: "clubs", hp: 5, atk: 3 } }
          ],
          phaseAfter: "AttackPhase"
        }
      },
      {
        seq: 4,
        ts: "2026-12-23T16:10:02.400Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 2,
        phase: "AttackPhase",
        nested_depth: 1,
        lane: "game-engine",
        layerIdx: 2,
        compIdx: 0,
        kind: "game.phase.start",
        role: "ingress",
        pair_id: "eng-seq04",
        workflow_id: "combat.resolution",
        player_index: 1,
        duration_ms: 0.3,
        state_hash_before: "679670decfb9eaf5",
        state_hash_after: "679670decfb9eaf5",
        label: "Phase transition: DeploymentPhase -> AttackPhase (deploy:complete)",
        payload: { from: "DeploymentPhase", trigger: "deploy:complete", to: "AttackPhase" }
      },
      {
        seq: 5,
        ts: "2026-12-23T16:10:02.620Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 2,
        phase: "AttackPhase",
        nested_depth: 2,
        lane: "state-machine",
        layerIdx: 1,
        compIdx: 1,
        kind: "action.rejected",
        role: "error",
        pair_id: "gate-reject-01",
        workflow_id: "turn.action",
        player_index: 0,
        action_type: "attack",
        error_code: "NOT_ACTIVE_PLAYER",
        duration_ms: 1.8,
        state_hash_before: "679670decfb9eaf5",
        state_hash_after: "679670decfb9eaf5",
        label: "MatchActor validateAction gate rejects out-of-turn attack from P0",
        payload: { playerIndex: 0, errorCode: "NOT_ACTIVE_PLAYER", reason: "Active turn belongs to playerIndex=1" }
      },
      {
        seq: 6,
        ts: "2026-12-23T16:10:03.050Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 2,
        phase: "AttackPhase",
        nested_depth: 1,
        lane: "bot-evaluator",
        layerIdx: 0,
        compIdx: 1,
        kind: "bot.decision",
        role: "checkpoint",
        pair_id: "bot-seq06",
        workflow_id: "turn.action",
        player_index: 1,
        action_type: "attack",
        duration_ms: 29.4,
        state_hash_before: "679670decfb9eaf5",
        state_hash_after: "679670decfb9eaf5",
        label: "Bot (MCTS 1000) scores Col 0 strike -> KO + carryover onto Back Guard",
        payload: {
          strategy: "mcts",
          tier: "champion",
          mctsIterations: 1000,
          turnSeed: 4094,
          chosenAction: { type: "attack", playerIndex: 1, attackingColumn: 0, defendingColumn: 0 },
          candidates: [
            { move: "attack Col 0 -> Col 0 (9 vs 7 HP + 2 carryover)", visits: 712, score: 21.8, chosen: true },
            { move: "attack Col 0 -> Col 1 (9 vs 8 HP +0 carryover)", visits: 224, score: 13.5, chosen: false },
            { move: "pass", visits: 64, score: -4.2, chosen: false }
          ]
        }
      },
      {
        seq: 7,
        ts: "2026-12-23T16:10:03.090Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 2,
        phase: "AttackPhase -> CombatCascade",
        nested_depth: 2,
        lane: "game-engine",
        layerIdx: 2,
        compIdx: 1,
        kind: "game.combat.step",
        role: "checkpoint",
        pair_id: "eng-seq04",
        workflow_id: "combat.resolution",
        player_index: 1,
        action_type: "attack",
        duration_ms: 3.6,
        state_hash_before: "679670decfb9eaf5",
        state_hash_after: "a19d440ce2b188f0",
        turn_hash: "89e28777d996061e",
        label: "Combat Step 1: P1 Front Col 0 destroys P0 Front Col 0 (7 absorbed, 2 overflow)",
        payload: { attackerPlayer: 1, defenderPlayer: 0, attackingColumn: 0, defendingColumn: 0, target: "card", targetRow: 0, card: "S7", incomingDamage: 9, absorbed: 7, overflow: 2, hpBefore: 7, hpAfter: 0, destroyed: true }
      },
      {
        seq: 8,
        ts: "2026-12-23T16:10:03.115Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 2,
        phase: "AttackPhase -> CombatCascade",
        nested_depth: 2,
        lane: "game-engine",
        layerIdx: 2,
        compIdx: 1,
        kind: "game.combat.step",
        role: "checkpoint",
        pair_id: "eng-seq04",
        workflow_id: "combat.resolution",
        player_index: 1,
        action_type: "attack",
        duration_ms: 2.1,
        state_hash_before: "a19d440ce2b188f0",
        state_hash_after: "c04089da120a6ca1",
        turn_hash: "89e28777d996061e",
        label: "Combat Step 2: 2 carryover damage lands on P0 Back Col 0 (5 -> 3 HP)",
        payload: { attackerPlayer: 1, defenderPlayer: 0, attackingColumn: 0, defendingColumn: 0, target: "card", targetRow: 1, card: "C5", incomingDamage: 2, absorbed: 2, overflow: 0, hpBefore: 5, hpAfter: 3, destroyed: false }
      },
      {
        seq: 9,
        ts: "2026-12-23T16:10:03.140Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 2,
        phase: "AttackPhase -> ReinforcementPhase",
        nested_depth: 1,
        lane: "game-engine",
        layerIdx: 2,
        compIdx: 0,
        kind: "game.combat.attack.resolved",
        role: "egress",
        pair_id: "eng-seq04",
        workflow_id: "combat.resolution",
        player_index: 1,
        duration_ms: 1.9,
        state_hash_before: "c04089da120a6ca1",
        state_hash_after: "e4110b72cc9310ad",
        turn_hash: "f22b9104e8d209c1",
        label: "Combat rolled up; P0 enters ReinforcementPhase (front slot 0 vacated)",
        payload: { phaseBefore: "AttackPhase", phaseAfter: "ReinforcementPhase", totalDamage: 9, cardsDestroyed: 1, lpDeltas: [0, 0] }
      },
      {
        seq: 10,
        ts: "2026-12-23T16:10:04.220Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 3,
        phase: "ReinforcementPhase -> AttackPhase",
        nested_depth: 2,
        lane: "game-engine",
        layerIdx: 1,
        compIdx: 1,
        kind: "game.reinforce.action",
        role: "ingress",
        pair_id: "eng-seq10",
        workflow_id: "turn.action",
        player_index: 0,
        action_type: "reinforce",
        duration_ms: 4.5,
        state_hash_before: "e4110b72cc9310ad",
        state_hash_after: "9a3310bf5428ce99",
        turn_hash: "418c71d299ab1021",
        label: "P0 promotes Back Col 0 Guard forward & strikes P1 Front Col 0 + LP",
        payload: {
          playerIndex: 0,
          moveFrom: { row: 1, col: 0 },
          moveTo: { row: 0, col: 0 },
          phaseAfter: "AttackPhase"
        }
      },
      {
        seq: 11,
        ts: "2026-12-23T16:10:04.880Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 3,
        phase: "AttackPhase -> CombatCascade",
        nested_depth: 2,
        lane: "game-engine",
        layerIdx: 2,
        compIdx: 1,
        kind: "game.combat.step",
        role: "checkpoint",
        pair_id: "eng-seq10",
        workflow_id: "combat.resolution",
        player_index: 0,
        action_type: "attack",
        duration_ms: 3.2,
        state_hash_before: "9a3310bf5428ce99",
        state_hash_after: "f881c309da115522",
        turn_hash: "b7740119a33c88e0",
        label: "P0 Diamonds 8 destroys P1 Queen (6 HP) -> 2 direct LP damage (P1 LP 20 -> 18)",
        payload: { attackerPlayer: 0, defenderPlayer: 1, attackingColumn: 1, defendingColumn: 0, target: "card+lp", targetRow: 0, card: "HQ", incomingDamage: 8, absorbed: 6, overflow: 2, hpBefore: 6, hpAfter: 0, lpBefore: 20, lpAfter: 18, destroyed: true }
      },
      {
        seq: 12,
        ts: "2026-12-23T16:10:05.010Z",
        match_id: "7433cd12-789a-4755-885f-e28769ba0070",
        turn: 3,
        phase: "CombatCascade -> PVL Ledger",
        nested_depth: 1,
        lane: "game-engine",
        layerIdx: 3,
        compIdx: 1,
        kind: "game.phase.end",
        role: "egress",
        pair_id: "eng-seq10",
        workflow_id: "combat.resolution",
        player_index: 0,
        duration_ms: 1.4,
        state_hash_before: "f881c309da115522",
        state_hash_after: "f881c309da115522",
        turn_hash: "b7740119a33c88e0",
        label: "Turn 3 committed cleanly to PostgresLedger & panoramic.event.v1 sink",
        payload: { from: "CombatCascade", trigger: "combat:resolved", to: "AttackPhase" }
      }
    ]
  }
};

function makeEmptyPlayer(idx, existing) {
  return {
    playerIndex: idx,
    name: existing?.name || `Player ${idx}`,
    kind: existing?.kind || "unknown",
    tier: existing?.tier || null,
    lp: existing?.startingLifepoints ?? 20,
    observed: Boolean(existing),
    slots: Array(ROWS * COLS).fill(null),
    targetHalo: null,
    lastHitSlot: null
  };
}

/**
 * Pure event-sourced fold: reconstructs Players (LP, kind, active seat) and the
 * 2x4 grid shape strictly from telemetry events[0..upToIdx].
 */
export function deriveBoardStateFromTelemetry(events, upToIdx) {
  const players = [makeEmptyPlayer(0, null), makeEmptyPlayer(1, null)];
  let phase = "Unobserved";
  let activeTurn = 0;
  let activePlayer = null;
  let pendingBotAction = null;
  let lastAttackContext = { attacker: 0, defender: 1, attackingColumn: 0, defendingColumn: 0 };
  const derivationLog = [];

  const limit = Math.max(0, Math.min(upToIdx, events.length - 1));
  for (let i = 0; i <= limit; i++) {
    const ev = events[i];
    const p = ev.payload || {};
    if (ev.turn !== undefined) activeTurn = ev.turn;
    if (ev.phase) phase = ev.phase;
    if (ev.player_index === 0 || ev.player_index === 1) {
      activePlayer = ev.player_index;
      players[ev.player_index].observed = true;
    }

    // Clear transient per-tick highlights before applying current frame i
    players[0].lastHitSlot = null;
    players[1].lastHitSlot = null;
    players[0].targetHalo = null;
    players[1].targetHalo = null;

    if ((ev.kind === "match.bootstrap" || ev.kind === "match.bootstrap.ingress") && Array.isArray(p.players)) {
      for (const pl of p.players) {
        if (pl.index === 0 || pl.index === 1) {
          players[pl.index] = makeEmptyPlayer(pl.index, { ...pl, startingLifepoints: p.startingLifepoints ?? 20 });
          derivationLog.push(`seq ${ev.seq}: initialized P${pl.index} (${pl.name}, LP=${p.startingLifepoints ?? 20})`);
        }
      }
    }

    if (ev.kind === "bot.decision") {
      pendingBotAction = p;
      const pIdx = ev.player_index === 1 ? 1 : 0;
      players[pIdx].kind = "bot";
      players[pIdx].tier = p.tier || p.strategy || "bot";
      const chosen = p.chosenAction || {};
      if (chosen.type === "deploy") {
        const gIdx = chosen.gridIndex ?? ((chosen.row ?? 0) * COLS + (chosen.col ?? chosen.column ?? 0));
        players[pIdx].targetHalo = { idx: gIdx, text: "BOT TARGET (deploy)" };
      } else if (chosen.type === "attack") {
        const opp = pIdx === 0 ? 1 : 0;
        const dCol = chosen.defendingColumn ?? 0;
        lastAttackContext = { attacker: pIdx, defender: opp, attackingColumn: chosen.attackingColumn ?? dCol, defendingColumn: dCol };
        players[opp].targetHalo = { idx: dCol, text: `BOT AIM (Col ${dCol})` };
      }
      derivationLog.push(`seq ${ev.seq}: bot.decision (${p.strategy || "bot"}${p.mctsIterations ? ` ${p.mctsIterations}it` : ""}) aimed ${chosen.type || "move"}`);
    }

    if (ev.kind === "game.deploy") {
      const batch = Array.isArray(p.placements) ? p.placements : [p];
      for (const pl of batch) {
        const pIdx = pl.playerIndex ?? ev.player_index ?? 0;
        const gIdx = pl.gridIndex ?? ((pl.row ?? 0) * COLS + (pl.col ?? pl.column ?? 0));
        if ((pIdx === 0 || pIdx === 1) && gIdx >= 0 && gIdx < ROWS * COLS) {
          players[pIdx].observed = true;
          const cardObj = pl.card && typeof pl.card === "object" ? pl.card : null;
          players[pIdx].slots[gIdx] = cardObj
            ? { id: cardObj.face ? `${cardObj.face}${cardObj.suit ? cardObj.suit[0].toUpperCase() : ""}` : (cardObj.id || `#${gIdx}`), hp: cardObj.hp ?? cardObj.value ?? "?", atk: cardObj.atk ?? cardObj.value ?? "?", flash: "deploy" }
            : { id: `Slot ${gIdx}`, hp: "?", atk: "?", flash: "deploy" };
          derivationLog.push(`seq ${ev.seq}: P${pIdx} deploy -> slot[${Math.floor(gIdx / COLS)},${gIdx % COLS}]`);
        }
      }
      if (p.phaseAfter) phase = p.phaseAfter;
    }

    if (ev.kind === "game.reinforce.action") {
      const pIdx = p.playerIndex ?? ev.player_index ?? 0;
      if (p.moveFrom && p.moveTo) {
        const fromIdx = ((p.moveFrom.row ?? 1) * COLS) + (p.moveFrom.col ?? 0);
        const toIdx = ((p.moveTo.row ?? 0) * COLS) + (p.moveTo.col ?? 0);
        const moved = players[pIdx]?.slots[fromIdx] || null;
        if (moved) {
          players[pIdx].slots[toIdx] = { ...moved, flash: "deploy" };
          players[pIdx].slots[fromIdx] = null;
        }
      } else if (p.gridIndex !== undefined && players[pIdx]) {
        const gIdx = p.gridIndex;
        const frontIdx = gIdx % COLS;
        const prevBack = players[pIdx].slots[COLS + frontIdx];
        if (gIdx >= COLS && !players[pIdx].slots[frontIdx] && prevBack) {
          players[pIdx].slots[frontIdx] = { ...prevBack, flash: "deploy" };
        }
        players[pIdx].slots[gIdx] = { id: `Reinf ${gIdx}`, hp: "?", atk: "?", flash: "deploy" };
      }
      derivationLog.push(`seq ${ev.seq}: P${pIdx} reinforce grid=${p.gridIndex ?? "-"}`);
      if (p.phaseAfter) phase = p.phaseAfter;
    }

    if (ev.kind === "game.combat.step") {
      const def = p.defenderPlayer ?? (ev.player_index !== null && ev.player_index !== undefined ? (ev.player_index === 0 ? 1 : 0) : lastAttackContext.defender);
      const tRow = p.targetRow ?? (p.target === "backCard" ? 1 : 0);
      const tCol = p.defendingColumn ?? lastAttackContext.defendingColumn ?? 0;
      const gIdx = tRow * COLS + tCol;
      if (players[def]) {
        const rawCard = p.card;
        const cardLabel = rawCard && typeof rawCard === "object"
          ? `${rawCard.face || ""}${rawCard.suit ? rawCard.suit[0].toUpperCase() : ""}`
          : (typeof rawCard === "string" ? rawCard : `Col ${tCol}`);
        const cardAtk = rawCard && typeof rawCard === "object" ? (rawCard.value ?? "?") : "?";
        if (p.target !== "player") {
          players[def].lastHitSlot = { idx: gIdx, dmg: p.incomingDamage ?? p.damage ?? 0, overflow: p.overflow ?? 0 };
          const existing = players[def].slots[gIdx];
          if (p.destroyed) {
            players[def].slots[gIdx] = { ...(existing || { atk: cardAtk }), id: cardLabel || existing?.id || "?", hp: 0, destroyed: true, flash: "destroyed" };
          } else if (p.hpAfter !== undefined) {
            players[def].slots[gIdx] = { ...(existing || { atk: cardAtk }), id: cardLabel || existing?.id || "?", hp: p.hpAfter, flash: "hit" };
          }
        }
        if (p.lpAfter !== undefined) {
          players[def].lp = p.lpAfter;
        } else if (p.target === "player" && p.damage) {
          players[def].lp = Math.max(0, players[def].lp - p.damage);
        }
        derivationLog.push(`seq ${ev.seq}: combat(${p.target}) -> P${def} slot[${tRow},${tCol}] hpAfter=${p.hpAfter ?? "-"} lp=${players[def].lp}`);
      }
    }

    if (ev.kind === "game.combat.attack.resolved" && p.phaseAfter) {
      phase = p.phaseAfter;
    }
    if ((ev.kind === "game.phase.start" || ev.kind === "game.phase.end") && p.to) {
      phase = p.to;
    }
  }

  return { players, phase, activeTurn, activePlayer, pendingBotAction, derivationLog };
}

function normalizeUploadedRecord(raw, idx) {
  // Accept both native Phalanx PanoramicRecord and panoramic.event.v1
  const ext = raw.extensions || {};
  const p = ext.payload ?? raw.payload ?? {};
  const kind = raw.kind || ext.kind || raw.checkpoint_id || "telemetry.event";
  const lane = raw.lane || raw.stage || "game-engine";
  const seq = raw.sequence_number ?? ext.sequence_number ?? idx;
  const phaseBefore = raw.phase_before ?? ext.phase_before;
  const phaseAfter = raw.phase_after ?? ext.phase_after;
  const playerIndex = raw.player_index ?? ext.player_index ?? p.playerIndex ?? null;
  const actionType = raw.action_type ?? ext.action_type ?? null;
  const label = raw.label ?? ext.label ?? kind;
  let layerIdx = 2;
  let compIdx = 0;
  if (lane === "bot-evaluator" || kind === "bot.decision") { layerIdx = 0; compIdx = 1; }
  else if (lane === "ws-transport") { layerIdx = 0; compIdx = 0; }
  else if (lane === "state-machine" || raw.role === "exception" || raw.boundary?.role === "error") { layerIdx = 1; compIdx = 1; }
  else if (raw.role === "ingress" && kind.startsWith("engine.")) { layerIdx = 1; compIdx = 1; }
  else if (kind === "game.combat.step") { layerIdx = 2; compIdx = 1; }
  else if (kind === "game.phase.end" || kind.endsWith(".egress") || raw.boundary?.role === "egress") { layerIdx = 3; compIdx = 1; }

  return {
    seq,
    ts: raw.timestamp || raw.observed_at || new Date().toISOString(),
    match_id: ext.match_id || raw.match_id || raw.journey_id || "phalanx-match",
    turn: p.turnNumber ?? seq ?? Math.floor(idx / 3),
    phase: phaseAfter || phaseBefore || p.phaseAfter || p.to || p.from || "MatchRun",
    nested_depth: (kind === "game.phase.start" || kind === "game.phase.end" || kind.startsWith("engine.") || kind.startsWith("match.bootstrap")) ? 1 : 2,
    lane,
    layerIdx,
    compIdx,
    kind,
    role: raw.role || raw.boundary?.role || "checkpoint",
    pair_id: raw.pair_id || raw.boundary?.pair_id || null,
    workflow_id: raw.workflow_id || "combat.resolution",
    player_index: playerIndex,
    action_type: actionType,
    error_code: raw.error_code || raw.gate?.reason_code || null,
    duration_ms: raw.duration_ms ?? raw.timing?.duration_ms ?? 0,
    state_hash_before: raw.state_hash_before || ext.state_hash_before || null,
    state_hash_after: raw.state_hash_after || ext.state_hash_after || null,
    turn_hash: raw.turn_hash || ext.turn_hash || null,
    label,
    payload: p
  };
}

export function mountPhalanxVisualizer(rootEl, opts = {}) {
  if (!rootEl) return;

  let events = [...PRESET_PLAYTHROUGHS.full_bot_duel.events];
  let cursor = events.length > 5 ? 5 : 0;
  let playing = true;
  let pulsePhase = 0;
  let timer = 0;

  rootEl.innerHTML = `
    <div class="pvl-phx-shell">
      <div class="pvl-phx-topbar">
        <div>
          <strong style="font-size:1rem; color:var(--text);">Live Pipeline &amp; Layer Playthrough Telemetry</strong>
          <div id="pvlPhxSubtitle" style="font-size:0.84rem; color:var(--soft);">${PRESET_PLAYTHROUGHS.full_bot_duel.subtitle}</div>
        </div>
        <div class="pvl-phx-actions">
          <button type="button" id="pvlPhxGuidedBtn" class="btn primary">Annotated Walkthrough</button>
          <button type="button" id="pvlPhxRealBtn" class="btn">Real Engine Capture (25 Turns)</button>
          <button type="button" id="pvlPhxPrevBtn" class="btn">Prev Step</button>
          <button type="button" id="pvlPhxPlayBtn" class="btn primary">Pause Playback</button>
          <button type="button" id="pvlPhxNextBtn" class="btn">Next Step</button>
          <label class="btn" style="cursor:pointer;">
            Load Phalanx JSONL
            <input id="pvlPhxFileInput" type="file" accept=".jsonl,.json,.txt" hidden />
          </label>
        </div>
      </div>

      <div id="pvlPhxPipeline" class="pvl-phx-pipeline" aria-label="Pipeline execution stages"></div>

      <div class="pvl-phx-main-grid">
        <section class="pvl-phx-panel" aria-label="Component telemetry layers">
          <div class="pvl-phx-panel-head">
            <h2>1. Telemetry Pulsing Across System Layers</h2>
            <span id="pvlPhxHashPill" class="pill status-ok">hash chain intact</span>
          </div>
          <canvas id="pvlPhxLayerCanvas" width="760" height="380" aria-label="Phalanx Duel 4-layer component pulse topology"></canvas>
          <div class="pvl-phx-legend">
            <span><i style="background:#8bbad1;"></i> L1 Client / Bot Brain</span>
            <span><i style="background:#dfc178;"></i> L2 MatchActor &amp; Gate</span>
            <span><i style="background:#f17a36;"></i> L3 Engine &amp; Combat Math</span>
            <span><i style="background:#98bb6c;"></i> L4 Ledger &amp; PVL Sink</span>
          </div>
        </section>

        <section class="pvl-phx-panel" aria-label="Telemetry-derived dual-player 2x4 board">
          <div class="pvl-phx-panel-head">
            <h2>2. Board &amp; Players Derived Strictly From Telemetry</h2>
            <span id="pvlPhxPhasePill" class="pill">Phase: -</span>
          </div>
          <div id="pvlPhxBoardRoot" class="pvl-phx-boards"></div>
          <div id="pvlPhxDerivationTail" class="pvl-phx-deriv"></div>
        </section>
      </div>

      <div class="pvl-phx-bottom-grid">
        <section class="pvl-phx-panel" aria-label="Nested phases waterfall">
          <div class="pvl-phx-panel-head">
            <h2>3. Nested Playthrough Phases (Match -&gt; Turn -&gt; Phase -&gt; Decision)</h2>
            <span id="pvlPhxCursorMeta" class="pill">Step 1</span>
          </div>
          <div id="pvlPhxTreeRoot" class="pvl-phx-tree"></div>
        </section>

        <section class="pvl-phx-panel" aria-label="Bot decision and telemetry seam inspector">
          <div class="pvl-phx-panel-head">
            <h2>4. Bot Decision &amp; Boundary Seam Inspector</h2>
            <span id="pvlPhxEventKind" class="pill status-warn">-</span>
          </div>
          <div id="pvlPhxInspectorRoot" class="pvl-phx-inspector"></div>
        </section>
      </div>
    </div>
  `;

  const pipeEl = rootEl.querySelector("#pvlPhxPipeline");
  const canvas = rootEl.querySelector("#pvlPhxLayerCanvas");
  const ctx = canvas.getContext("2d");
  const hashPill = rootEl.querySelector("#pvlPhxHashPill");
  const phasePill = rootEl.querySelector("#pvlPhxPhasePill");
  const boardRoot = rootEl.querySelector("#pvlPhxBoardRoot");
  const derivTail = rootEl.querySelector("#pvlPhxDerivationTail");
  const treeRoot = rootEl.querySelector("#pvlPhxTreeRoot");
  const cursorMeta = rootEl.querySelector("#pvlPhxCursorMeta");
  const kindPill = rootEl.querySelector("#pvlPhxEventKind");
  const inspectorRoot = rootEl.querySelector("#pvlPhxInspectorRoot");
  const playBtn = rootEl.querySelector("#pvlPhxPlayBtn");

  function renderPipelineStages(ev) {
    const k = ev.kind;
    const isErr = ev.role === "error" || ev.role === "exception" || Boolean(ev.error_code);
    let activeStage = 3;
    if (k === "match.bootstrap") activeStage = 0;
    else if (k === "bot.decision") activeStage = 1;
    else if (isErr || ev.layerIdx === 1) activeStage = 2;
    else if (k === "game.phase.end") activeStage = 5;
    else if (ev.state_hash_after) activeStage = 4;

    const stages = [
      { title: "1. WS Bootstrap", sub: "match.bootstrap" },
      { title: "2. Bot / Client", sub: k === "bot.decision" ? "MCTS eval" : "action intent" },
      { title: "3. Actor Gate", sub: isErr ? ev.error_code || "REJECTED" : "validateAction" },
      { title: "4. Engine Cascade", sub: ev.phase || "state transition" },
      { title: "5. Hash Chain", sub: ev.state_hash_after ? ev.state_hash_after.slice(0, 8) : "hash" },
      { title: "6. PVL Sink", sub: "panoramic.event.v1" }
    ];

    pipeEl.innerHTML = stages.map((st, idx) => {
      const cls = idx === activeStage ? (isErr ? "is-err" : "is-active") : (idx < activeStage ? "is-done" : "");
      return `<div class="pvl-phx-stage ${cls}"><strong>${st.title}</strong><span>${st.sub}</span></div>`;
    }).join(`<span class="pvl-phx-arrow" aria-hidden="true">-&gt;</span>`);
  }

  function renderDerivedBoards(derived, ev) {
    phasePill.textContent = `${derived.phase} · Turn ${derived.activeTurn}`;
    const renderPlayerCard = (pl, isTop) => {
      const rows = [0, 1];
      const badge = pl.kind === "bot"
        ? `BOT (${pl.tier || "mcts"})`
        : (pl.observed ? "HUMAN" : "UNOBSERVED");
      return `
        <div class="pvl-phx-player ${derived.activePlayer === pl.playerIndex ? "is-turn" : ""}">
          <div class="pvl-phx-player-head">
            <div>
              <strong>P${pl.playerIndex}: ${pl.name}</strong>
              <span class="pvl-phx-tag">${badge}</span>
            </div>
            <div class="pvl-phx-lp">LP <strong>${pl.lp}</strong></div>
          </div>
          <div class="pvl-phx-grid">
            ${rows.map((r) => `
              <div class="pvl-phx-row-lbl">${r === 0 ? "Front" : "Back"}</div>
              ${[0, 1, 2, 3].map((c) => {
                const idx = r * COLS + c;
                const slot = pl.slots[idx];
                const isAim = pl.targetHalo && pl.targetHalo.idx === idx;
                const isHit = pl.lastHitSlot && pl.lastHitSlot.idx === idx;
                const flashCls = slot?.flash ? `is-${slot.flash}` : "";
                return `
                  <div class="pvl-phx-slot ${slot ? "is-filled" : ""} ${flashCls} ${isAim ? "is-aim" : ""} ${isHit ? "is-hit" : ""}">
                    ${slot ? `
                      <div class="pvl-phx-slot-id">${slot.id}</div>
                      <div class="pvl-phx-slot-stats">${slot.destroyed ? "DESTROYED" : `HP ${slot.hp} · ATK ${slot.atk}`}</div>
                    ` : `<div class="pvl-phx-slot-empty">${r},${c}</div>`}
                    ${isAim ? `<div class="pvl-phx-aim-pill">${pl.targetHalo.text}</div>` : ""}
                  </div>
                `;
              }).join("")}
            `).join("")}
          </div>
        </div>
      `;
    };

    boardRoot.innerHTML = renderPlayerCard(derived.players[1], true) + renderPlayerCard(derived.players[0], false);
    const recent = derived.derivationLog.slice(-3);
    derivTail.innerHTML = `<strong>Derived from folded telemetry [0..${cursor}]:</strong> ${recent.map((l) => `<code>${l}</code>`).join(" · ")}`;
  }

  function renderNestedTree() {
    treeRoot.innerHTML = events.map((ev, idx) => {
      const current = idx === cursor;
      const past = idx < cursor;
      const isErr = ev.role === "error" || ev.role === "exception" || Boolean(ev.error_code);
      const isBot = ev.kind === "bot.decision";
      const indent = (ev.nested_depth ?? 1) * 14;
      const badgeCls = isErr ? "status-err" : (isBot ? "status-warn" : "status-ok");
      return `
        <button type="button" class="pvl-phx-node ${current ? "is-current" : (past ? "is-past" : "")}" data-idx="${idx}" style="padding-left:${10 + indent}px;">
          <span class="pvl-phx-node-seq">T${ev.turn ?? 0}·#${ev.seq}</span>
          <span class="pvl-phx-node-kind ${badgeCls}">${ev.kind}</span>
          <span class="pvl-phx-node-lbl">${ev.label}</span>
        </button>
      `;
    }).join("");
    treeRoot.querySelectorAll(".pvl-phx-node").forEach((btn) => {
      btn.addEventListener("click", () => {
        playing = false;
        playBtn.textContent = "Resume Playback";
        cursor = Number(btn.dataset.idx);
        refreshAll();
      });
    });
    const curBtn = treeRoot.querySelector(".pvl-phx-node.is-current");
    if (curBtn) {
      treeRoot.scrollTop = Math.max(0, curBtn.offsetTop - treeRoot.offsetTop - treeRoot.clientHeight / 2 + curBtn.offsetHeight / 2);
    }
  }

  function renderInspector(ev) {
    kindPill.textContent = `${ev.kind} (${ev.role})`;
    kindPill.className = `pill ${ev.error_code ? "status-err" : (ev.kind === "bot.decision" ? "status-warn" : "status-ok")}`;
    const p = ev.payload || {};
    let botHtml = "";
    if (ev.kind === "bot.decision" && Array.isArray(p.candidates)) {
      botHtml = `
        <div class="pvl-phx-bot-box">
          <strong>Bot Telemetry (${p.strategy || "mcts"} · tier=${p.tier || "default"} · iter=${p.mctsIterations ?? "-"} · seed=${p.turnSeed ?? "-"})</strong>
          <div class="table-wrap" style="margin-block:0.45rem 0;">
            <table>
              <thead><tr><th>Candidate Move</th><th>Visits</th><th>Score</th><th>Pick</th></tr></thead>
              <tbody>
                ${p.candidates.map((c) => `
                  <tr>
                    <td><code>${c.move}</code></td>
                    <td>${c.visits}</td>
                    <td>${c.score}</td>
                    <td>${c.chosen ? "<strong style='color:var(--gold);'>CHOSEN</strong>" : "pruned"}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    inspectorRoot.innerHTML = `
      <dl class="pvl4d-dl">
        <dt>Message</dt><dd>${ev.label}</dd>
        <dt>Layer / Lane</dt><dd><code>${LAYERS[ev.layerIdx]?.label || ev.lane}</code></dd>
        <dt>Pair / Seam</dt><dd><code>${ev.pair_id || "-"}</code> (${ev.role})</dd>
        <dt>Phase State</dt><dd><code>${ev.phase || "-"}</code></dd>
        <dt>Hash Chain</dt><dd><code>${ev.state_hash_before || "-"}</code> -&gt; <code>${ev.state_hash_after || "-"}</code></dd>
        <dt>Actor / Dur</dt><dd>P${ev.player_index ?? "-"} · ${ev.duration_ms ?? 0} ms</dd>
      </dl>
      ${botHtml}
    `;
  }

  function refreshAll() {
    const ev = events[cursor] || events[0];
    if (!ev) return;
    cursorMeta.textContent = `Event ${cursor + 1} / ${events.length} (Turn ${ev.turn ?? 0})`;
    hashPill.textContent = ev.error_code ? `Gate Interrupt: ${ev.error_code}` : `hash=${(ev.state_hash_after || "clean").slice(0, 10)}`;
    hashPill.className = `pill ${ev.error_code ? "status-err" : "status-ok"}`;

    renderPipelineStages(ev);
    const derived = deriveBoardStateFromTelemetry(events, cursor);
    renderDerivedBoards(derived, ev);
    renderNestedTree();
    renderInspector(ev);
  }

  function drawLayerCanvas() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle grid backdrop
    ctx.fillStyle = "#08060d";
    ctx.fillRect(0, 0, w, h);

    const activeEv = events[cursor] || events[0];
    const prevEv = cursor > 0 ? events[cursor - 1] : activeEv;

    // Layer horizontal bands & 2 component boxes per layer
    LAYERS.forEach((layer, lIdx) => {
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.strokeStyle = "rgba(223,193,120,0.16)";
      ctx.lineWidth = 1;
      ctx.fillRect(16, layer.y - 28, w - 32, 64);
      ctx.strokeRect(16, layer.y - 28, w - 32, 64);

      ctx.fillStyle = layer.color;
      ctx.font = "700 11px ui-monospace, monospace";
      ctx.fillText(layer.label, 28, layer.y - 10);

      layer.comps.forEach((compName, cIdx) => {
        const bx = cIdx === 0 ? 28 : 395;
        const bw = 325;
        const by = layer.y - 2;
        const bh = 30;
        const isHot = activeEv && activeEv.layerIdx === lIdx && activeEv.compIdx === cIdx;
        const isErr = isHot && Boolean(activeEv.error_code);

        ctx.fillStyle = isHot ? (isErr ? "rgba(228,104,118,0.22)" : "rgba(244,200,104,0.18)") : "#14111d";
        ctx.strokeStyle = isHot ? (isErr ? "#e46876" : "#f4c868") : "rgba(223,193,120,0.28)";
        ctx.lineWidth = isHot ? 2 : 1;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeRect(bx, by, bw, bh);

        ctx.fillStyle = isHot ? "#f4efe2" : "#c2bbd0";
        ctx.font = isHot ? "700 12px ui-monospace, monospace" : "500 12px ui-monospace, monospace";
        ctx.fillText(compName, bx + 12, by + 19);
      });
    });

    // Draw causal pulse edge between prevEv and activeEv across layers
    if (activeEv && prevEv) {
      const boxCenter = (e) => ({
        x: (e.compIdx === 0 ? 28 : 395) + 162,
        y: LAYERS[e.layerIdx]?.y + 13 || 160
      });
      const fromPt = boxCenter(prevEv);
      const toPt = boxCenter(activeEv);

      ctx.save();
      ctx.strokeStyle = activeEv.error_code ? "#e46876" : "#8bbad1";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(fromPt.x, fromPt.y);
      ctx.bezierCurveTo(fromPt.x, (fromPt.y + toPt.y) / 2, toPt.x, (fromPt.y + toPt.y) / 2, toPt.x, toPt.y);
      ctx.stroke();
      ctx.restore();

      const t = pulsePhase % 1;
      const px = fromPt.x + (toPt.x - fromPt.x) * t;
      const py = fromPt.y + (toPt.y - fromPt.y) * t;
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fillStyle = activeEv.error_code ? "#e46876" : "#f4c868";
      ctx.fill();
    }
  }

  rootEl.querySelector("#pvlPhxPrevBtn").addEventListener("click", () => {
    playing = false;
    playBtn.textContent = "Resume Playback";
    cursor = Math.max(0, cursor - 1);
    refreshAll();
  });

  rootEl.querySelector("#pvlPhxNextBtn").addEventListener("click", () => {
    playing = false;
    playBtn.textContent = "Resume Playback";
    cursor = (cursor + 1) % events.length;
    refreshAll();
  });

  playBtn.addEventListener("click", () => {
    playing = !playing;
    playBtn.textContent = playing ? "Pause Playback" : "Resume Playback";
  });

  const guidedBtn = rootEl.querySelector("#pvlPhxGuidedBtn");
  const realBtn = rootEl.querySelector("#pvlPhxRealBtn");
  const subtitleEl = rootEl.querySelector("#pvlPhxSubtitle");

  guidedBtn.addEventListener("click", () => {
    guidedBtn.classList.add("primary");
    realBtn.classList.remove("primary");
    subtitleEl.textContent = PRESET_PLAYTHROUGHS.full_bot_duel.subtitle;
    events = [...PRESET_PLAYTHROUGHS.full_bot_duel.events];
    cursor = 5;
    refreshAll();
  });

  realBtn.addEventListener("click", async () => {
    if (!opts.realMatchUrl) return;
    realBtn.classList.add("primary");
    guidedBtn.classList.remove("primary");
    try {
      const resp = await fetch(opts.realMatchUrl);
      const raw = await resp.text();
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const parsed = lines.map((l, idx) => normalizeUploadedRecord(JSON.parse(l), idx));
      if (parsed.length > 0) {
        events = parsed;
        cursor = Math.min(28, parsed.length - 1);
        playing = false;
        playBtn.textContent = "Resume Playback";
        subtitleEl.textContent = `Real MatchActor + computeBotAction JSONL capture (${parsed.length} telemetry events across 25 turns, P0 veteran vs P1 champion).`;
        refreshAll();
      }
    } catch {}
  });

  rootEl.querySelector("#pvlPhxFileInput").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const raw = await f.text();
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed = [];
    for (let i = 0; i < lines.length; i++) {
      try {
        const obj = JSON.parse(lines[i]);
        if (obj && (obj.match_id || obj.journey_id)) {
          parsed.push(normalizeUploadedRecord(obj, parsed.length));
        }
      } catch {}
    }
    if (parsed.length > 0) {
      events = parsed.slice(0, 120);
      cursor = 0;
      playing = false;
      playBtn.textContent = "Resume Playback";
      refreshAll();
    }
  });

  refreshAll();

  let lastFrame = performance.now();
  function tick(now) {
    const dt = (now - lastFrame) / 1000;
    lastFrame = now;
    pulsePhase += dt * 1.1;
    if (playing) {
      timer += dt;
      if (timer > 2.2) {
        timer = 0;
        cursor = (cursor + 1) % events.length;
        refreshAll();
      }
    }
    drawLayerCanvas();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
