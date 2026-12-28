'use strict';

/* ==========================================================================
   Coin Magnet – Core Canvas Loop & Dark Metallic Arcade Environment
   ========================================================================== */

const CONFIG = Object.freeze({
  width: 800,
  height: 600,
  maxDpr: 2,
  maxDeltaTime: 0.05,
  gridSize: 40,
  ambientParticleCount: 24,
  frameInset: 18,
  player: Object.freeze({
    radius: 28,
    magnetRadius: 112,
    speed: 340,
    accelResponse: 18,
    maxTilt: 0.2,
    startX: 400,
    startY: 300,
  }),
  coins: Object.freeze({
    radius: 13,
    value: 10,
  }),
  hazards: Object.freeze({
    radius: 18,
  }),
  levels: Object.freeze([
    Object.freeze({
      id: 1,
      name: 'Magnetic Warmup',
      playerStart: Object.freeze({ x: 400, y: 340 }),
      // Guided coin trails that teach 4-way movement and safe lane navigation
      coins: Object.freeze([
        // Immediate cross around spawn so first pickups happen within seconds
        Object.freeze({ x: 310, y: 340 }),
        Object.freeze({ x: 490, y: 340 }),
        Object.freeze({ x: 400, y: 245 }),
        Object.freeze({ x: 400, y: 435 }),
        // Safe left & right wing trails
        Object.freeze({ x: 136, y: 340 }),
        Object.freeze({ x: 136, y: 462 }),
        Object.freeze({ x: 664, y: 340 }),
        Object.freeze({ x: 664, y: 462 }),
        // Upper reward row guiding players around the 2 beginner hazards
        Object.freeze({ x: 136, y: 96 }),
        Object.freeze({ x: 300, y: 96 }),
        Object.freeze({ x: 500, y: 96 }),
        Object.freeze({ x: 664, y: 96 }),
      ]),
      // Low hazard count (2) placed symmetrically with generous clearance
      hazards: Object.freeze([
        Object.freeze({ x: 224, y: 196 }),
        Object.freeze({ x: 576, y: 196 }),
      ]),
    }),
    Object.freeze({
      id: 2,
      name: 'Voltage Gauntlet',
      timeLimit: 45,
      playerStart: Object.freeze({ x: 400, y: 300 }),
      // 18 coins placed along tighter corridors and risk/reward pockets
      coins: Object.freeze([
        // Upper corridor row
        Object.freeze({ x: 96, y: 86 }),
        Object.freeze({ x: 230, y: 86 }),
        Object.freeze({ x: 320, y: 86 }),
        Object.freeze({ x: 480, y: 86 }),
        Object.freeze({ x: 570, y: 86 }),
        Object.freeze({ x: 704, y: 86 }),
        // Left & right vertical gauntlet lanes
        Object.freeze({ x: 92, y: 220 }),
        Object.freeze({ x: 92, y: 300 }),
        Object.freeze({ x: 92, y: 380 }),
        Object.freeze({ x: 708, y: 220 }),
        Object.freeze({ x: 708, y: 300 }),
        Object.freeze({ x: 708, y: 380 }),
        // Inner flank coins between diagonal hazards
        Object.freeze({ x: 205, y: 300 }),
        Object.freeze({ x: 595, y: 300 }),
        // Lower pocket row
        Object.freeze({ x: 140, y: 514 }),
        Object.freeze({ x: 295, y: 514 }),
        Object.freeze({ x: 505, y: 514 }),
        Object.freeze({ x: 660, y: 514 }),
      ]),
      // 6 charged hazards forming a challenging ring around the arena
      hazards: Object.freeze([
        Object.freeze({ x: 400, y: 128 }),
        Object.freeze({ x: 275, y: 198 }),
        Object.freeze({ x: 525, y: 198 }),
        Object.freeze({ x: 275, y: 402 }),
        Object.freeze({ x: 525, y: 402 }),
        Object.freeze({ x: 400, y: 468 }),
      ]),
      // Shifting kinetic barriers that challenge timing without trapping the player
      movingPlatforms: Object.freeze([
        Object.freeze({
          baseX: 400,
          y: 222,
          w: 118,
          h: 16,
          rangeX: 110,
          speed: 1.3,
          phase: 0,
        }),
        Object.freeze({
          baseX: 400,
          y: 362,
          w: 118,
          h: 16,
          rangeX: 110,
          speed: 1.3,
          phase: Math.PI,
        }),
      ]),
    }),
  ]),
  // Symmetric decorative metallic platforms (kept cool-toned for foreground clarity)
  platforms: Object.freeze([
    Object.freeze({ x: 86, y: 152, w: 164, h: 18 }),
    Object.freeze({ x: 550, y: 152, w: 164, h: 18 }),
    Object.freeze({ x: 86, y: 432, w: 164, h: 18 }),
    Object.freeze({ x: 550, y: 432, w: 164, h: 18 }),
    Object.freeze({ x: 274, y: 508, w: 252, h: 16 }),
  ]),
  colors: {
    // Dark metallic environment palette (reserves gold & red for gameplay clarity)
    metalTop: '#1a2332',
    metalMid: '#111722',
    metalBottom: '#0a0e16',
    panelSeam: 'rgba(148, 163, 184, 0.09)',
    gridMinor: 'rgba(148, 163, 184, 0.05)',
    gridMajor: 'rgba(56, 189, 248, 0.09)',
    fieldLine: 'rgba(56, 189, 248, 0.11)',
    fieldLineAlt: 'rgba(125, 211, 252, 0.06)',
    borderFrame: '#161e2c',
    borderGlow: '#38bdf8',
    borderInner: 'rgba(125, 211, 252, 0.35)',
    platformTop: '#334155',
    platformMid: '#1e293b',
    platformBottom: '#0f172a',
    platformHighlight: 'rgba(226, 232, 240, 0.28)',
    platformLed: 'rgba(56, 189, 248, 0.65)',
    rivetLight: '#64748b',
    rivetDark: '#0b1019',
    // Subtle cool-toned motes so players never confuse them with gold coins or red hazards
    particles: ['#7dd3fc', '#94a3b8', '#38bdf8', '#cbd5e1'],
    // Foreground / status text
    title: '#facc15',
    subtitle: '#cbd5e1',
  },
});

const dom = {
  canvas: document.getElementById('gameCanvas'),
  coins: document.getElementById('coinsDisplay'),
  timerPill: document.getElementById('timerPill'),
  timer: document.getElementById('timerDisplay'),
  score: document.getElementById('scoreDisplay'),
  bestScore: document.getElementById('bestScoreDisplay'),
  startOverlay: document.getElementById('startOverlay'),
  startButton: document.getElementById('startButton'),
  soundToggleButton: document.getElementById('soundToggleButton'),
  menuButton: document.getElementById('menuButton'),
  gameOverOverlay: document.getElementById('gameOverOverlay'),
  gameOverEyebrow: document.getElementById('gameOverEyebrow'),
  gameOverMessage: document.getElementById('gameOverMessage'),
  retryButton: document.getElementById('retryButton'),
  gameOverMenuButton: document.getElementById('gameOverMenuButton'),
  finalScore: document.getElementById('finalScoreDisplay'),
  finalCoins: document.getElementById('finalCoinsDisplay'),
  finalBest: document.getElementById('finalBestDisplay'),
  levelCompleteOverlay: document.getElementById('levelCompleteOverlay'),
  levelCompleteEyebrow: document.getElementById('levelCompleteEyebrow'),
  levelCompleteTitle: document.getElementById('levelCompleteTitle'),
  levelCompleteMessage: document.getElementById('levelCompleteMessage'),
  nextLevelButton: document.getElementById('nextLevelButton'),
  levelCompleteMenuButton: document.getElementById('levelCompleteMenuButton'),
  clearScore: document.getElementById('clearScoreDisplay'),
  clearCoins: document.getElementById('clearCoinsDisplay'),
  clearBest: document.getElementById('clearBestDisplay'),
};

const ctx = dom.canvas ? dom.canvas.getContext('2d', { alpha: false }) : null;

const state = {
  phase: 'menu', // 'menu' | 'playing' | 'gameover' | 'levelcomplete'
  soundEnabled: true,
  currentLevelIndex: 0,
  levelBannerTimer: 0,
  timeRemaining: null,
  lastDisplayedSecond: null,
  score: 0,
  bestScore: 0,
  coinsCollected: 0,
  totalCoins: CONFIG.levels[0].coins.length,
  dpr: 1,
  lastTimestamp: 0,
  deltaTime: 0,
  elapsedTime: 0,
  rafId: null,
  isRunning: false,
  particles: [],
  envCanvas: null,
  player: null,
  coins: [],
  hazards: [],
  movingPlatforms: [],
  collectEffects: [],
  hitEffects: [],
  floatingTexts: [],
  hitFlash: 0,
  screenShake: 0,
  keysDown: new Set(),
};

/**
 * Return the active level configuration object.
 */
function getCurrentLevel() {
  return CONFIG.levels[state.currentLevelIndex] || CONFIG.levels[0];
}

/**
 * Create the charged electric hazards for the given level layout.
 */
function createHazards(level = getCurrentLevel()) {
  const { radius } = CONFIG.hazards;
  return level.hazards.map((pos, index) => ({
    x: pos.x,
    y: pos.y,
    radius,
    phase: index * 1.15,
    spinSpeed: (index % 2 === 0 ? 1 : -1) * (1.2 + (index % 3) * 0.25),
  }));
}

/**
 * Create the collectible golden coins for the given level layout.
 */
function createCoins(level = getCurrentLevel()) {
  const { radius, value } = CONFIG.coins;
  return level.coins.map((pos, index) => ({
    x: pos.x,
    y: pos.y,
    vx: 0,
    vy: 0,
    radius,
    value,
    phase: index * 0.55,
    collected: false,
  }));
}

/**
 * Create moving kinetic platforms for levels that define them (e.g. Level 2).
 */
function createMovingPlatforms(level = getCurrentLevel()) {
  const defs = level.movingPlatforms || [];
  return defs.map((def) => ({
    ...def,
    x: def.baseX - def.w / 2,
  }));
}

/**
 * Load a level by index, positioning the player, coins, hazards, and platforms.
 */
function loadLevel(levelIndex = 0) {
  state.currentLevelIndex = Math.max(0, Math.min(levelIndex, CONFIG.levels.length - 1));
  const level = getCurrentLevel();

  state.player = createPlayer(level.playerStart);
  clampPlayerToBounds(state.player);
  state.coins = createCoins(level);
  state.hazards = createHazards(level);
  state.movingPlatforms = createMovingPlatforms(level);
  state.totalCoins = state.coins.length;
  state.coinsCollected = 0;
  state.timeRemaining = typeof level.timeLimit === 'number' ? level.timeLimit : null;
  state.lastDisplayedSecond = state.timeRemaining !== null ? Math.ceil(state.timeRemaining) : null;
  state.levelBannerTimer = 2.4;
}

/**
 * Perform a complete restart back to Level 1, resetting score, timer,
 * coins, hazards, moving platforms, magnet position, and transient effects.
 */
function restartGame() {
  state.score = 0;
  state.collectEffects = [];
  state.hitEffects = [];
  state.floatingTexts = [];
  state.hitFlash = 0;
  state.screenShake = 0;
  state.lastDisplayedSecond = null;
  clearInputKeys();
  setPhase('playing', { levelIndex: 0, resetScore: true });
}

const MOVEMENT_KEYS = Object.freeze({
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
});

/**
 * Clear all currently held movement keys (used on blur, tab hide, or menu switch).
 */
function clearInputKeys() {
  state.keysDown.clear();
}

/**
 * Read the normalized 2D movement direction vector from held Arrow/WASD keys.
 */
function getMovementDirection() {
  let x = 0;
  let y = 0;

  if (state.keysDown.has('ArrowLeft') || state.keysDown.has('KeyA')) {
    x -= 1;
  }
  if (state.keysDown.has('ArrowRight') || state.keysDown.has('KeyD')) {
    x += 1;
  }
  if (state.keysDown.has('ArrowUp') || state.keysDown.has('KeyW')) {
    y -= 1;
  }
  if (state.keysDown.has('ArrowDown') || state.keysDown.has('KeyS')) {
    y += 1;
  }

  const length = Math.hypot(x, y);
  if (length > 0) {
    x /= length;
    y /= length;
  }

  return { x, y };
}

/**
 * Create or reset the player magnet entity at the center of the arena,
 * ready for movement controls and magnetic attraction mechanics.
 */
function createPlayer(startPos) {
  const { startX, startY, radius, magnetRadius, speed } = CONFIG.player;
  return {
    x: startPos ? startPos.x : startX,
    y: startPos ? startPos.y : startY,
    vx: 0,
    vy: 0,
    radius,
    magnetRadius,
    speed,
    angle: 0,
  };
}

/**
 * Keep the player magnet fully inside the glowing arena border.
 */
function clampPlayerToBounds(player) {
  const minX = CONFIG.frameInset + player.radius;
  const maxX = CONFIG.width - CONFIG.frameInset - player.radius;
  const minY = CONFIG.frameInset + player.radius;
  const maxY = CONFIG.height - CONFIG.frameInset - player.radius;

  if (player.x < minX) {
    player.x = minX;
    if (player.vx < 0) player.vx = 0;
  } else if (player.x > maxX) {
    player.x = maxX;
    if (player.vx > 0) player.vx = 0;
  }

  if (player.y < minY) {
    player.y = minY;
    if (player.vy < 0) player.vy = 0;
  } else if (player.y > maxY) {
    player.y = maxY;
    if (player.vy > 0) player.vy = 0;
  }
}

/**
 * Update player magnet velocity, tilt, and clamped position from keyboard input.
 */
function updatePlayer(dt) {
  const player = state.player;
  if (!player) {
    return;
  }

  const dir = getMovementDirection();
  const targetVx = dir.x * player.speed;
  const targetVy = dir.y * player.speed;

  // Frame-rate-independent smoothing for snappy yet silky-smooth control
  const blend = 1 - Math.exp(-CONFIG.player.accelResponse * dt);
  player.vx += (targetVx - player.vx) * blend;
  player.vy += (targetVy - player.vy) * blend;

  // Eliminate tiny residual drift when stopped
  if (Math.abs(player.vx) < 0.5 && dir.x === 0) {
    player.vx = 0;
  }
  if (Math.abs(player.vy) < 0.5 && dir.y === 0) {
    player.vy = 0;
  }

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Subtle horizontal banking tilt proportional to velocity
  const targetAngle = (player.vx / player.speed) * CONFIG.player.maxTilt;
  player.angle += (targetAngle - player.angle) * Math.min(1, 14 * dt);

  clampPlayerToBounds(player);
}

/**
 * Draw a rounded rectangle path compatible with all modern browsers.
 */
function traceRoundedRect(targetCtx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  targetCtx.beginPath();
  targetCtx.moveTo(x + r, y);
  targetCtx.lineTo(x + width - r, y);
  targetCtx.quadraticCurveTo(x + width, y, x + width, y + r);
  targetCtx.lineTo(x + width, y + height - r);
  targetCtx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  targetCtx.lineTo(x + r, y + height);
  targetCtx.quadraticCurveTo(x, y + height, x, y + height - r);
  targetCtx.lineTo(x, y + r);
  targetCtx.quadraticCurveTo(x, y, x + r, y);
  targetCtx.closePath();
}

/**
 * Draw a small metallic rivet bolt for industrial arcade detail.
 */
function drawRivet(targetCtx, x, y, radius = 2.6) {
  targetCtx.fillStyle = CONFIG.colors.rivetDark;
  targetCtx.beginPath();
  targetCtx.arc(x, y + 0.8, radius, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.fillStyle = CONFIG.colors.rivetLight;
  targetCtx.beginPath();
  targetCtx.arc(x, y, radius * 0.72, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  targetCtx.beginPath();
  targetCtx.arc(x - radius * 0.22, y - radius * 0.22, radius * 0.26, 0, Math.PI * 2);
  targetCtx.fill();
}

/**
 * Draw the static dark metallic base plate, brushed texture, and panel seams.
 */
function drawMetallicBase(targetCtx) {
  const { width, height, gridSize, colors } = CONFIG;

  const baseGrad = targetCtx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, colors.metalTop);
  baseGrad.addColorStop(0.5, colors.metalMid);
  baseGrad.addColorStop(1, colors.metalBottom);
  targetCtx.fillStyle = baseGrad;
  targetCtx.fillRect(0, 0, width, height);

  // Overhead soft studio sheen to accentuate metallic depth
  const sheen = targetCtx.createRadialGradient(
    width / 2,
    height * 0.42,
    30,
    width / 2,
    height * 0.48,
    460
  );
  sheen.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
  sheen.addColorStop(0.5, 'rgba(30, 41, 59, 0.04)');
  sheen.addColorStop(1, 'rgba(5, 8, 14, 0.46)');
  targetCtx.fillStyle = sheen;
  targetCtx.fillRect(0, 0, width, height);

  // Subtle horizontal brushed-steel striations
  for (let y = 0; y < height; y += 3) {
    targetCtx.fillStyle = y % 6 === 0
      ? 'rgba(255, 255, 255, 0.014)'
      : 'rgba(0, 0, 0, 0.055)';
    targetCtx.fillRect(0, y, width, 1);
  }

  // Minor & major recessed floor grid for spatial clarity
  targetCtx.lineWidth = 1;
  targetCtx.strokeStyle = colors.gridMinor;
  targetCtx.beginPath();
  for (let x = gridSize; x < width; x += gridSize) {
    targetCtx.moveTo(x + 0.5, 0);
    targetCtx.lineTo(x + 0.5, height);
  }
  for (let y = gridSize; y < height; y += gridSize) {
    targetCtx.moveTo(0, y + 0.5);
    targetCtx.lineTo(width, y + 0.5);
  }
  targetCtx.stroke();

  targetCtx.strokeStyle = colors.gridMajor;
  targetCtx.beginPath();
  for (let x = gridSize * 4; x < width; x += gridSize * 4) {
    targetCtx.moveTo(x + 0.5, 0);
    targetCtx.lineTo(x + 0.5, height);
  }
  for (let y = gridSize * 3; y < height; y += gridSize * 3) {
    targetCtx.moveTo(0, y + 0.5);
    targetCtx.lineTo(width, y + 0.5);
  }
  targetCtx.stroke();

  // Subtle crosshair markers at major intersections
  targetCtx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
  targetCtx.beginPath();
  for (let x = gridSize * 4; x < width; x += gridSize * 4) {
    for (let y = gridSize * 3; y < height; y += gridSize * 3) {
      targetCtx.moveTo(x - 5, y + 0.5);
      targetCtx.lineTo(x + 6, y + 0.5);
      targetCtx.moveTo(x + 0.5, y - 5);
      targetCtx.lineTo(x + 0.5, y + 6);
    }
  }
  targetCtx.stroke();

  // Subtle recessed metallic hull panel outline
  targetCtx.strokeStyle = colors.panelSeam;
  targetCtx.lineWidth = 1.5;
  traceRoundedRect(targetCtx, 42, 42, width - 84, height - 84, 18);
  targetCtx.stroke();
}

/**
 * Draw decorative dipole magnetic field lines and central induction hub.
 */
function drawMagneticFieldPattern(targetCtx) {
  const { width, height, colors } = CONFIG;
  const cx = width / 2;
  const cy = height / 2;

  targetCtx.save();

  // Concentric induction core rings in the center playfield
  const coreRadii = [56, 108, 168];
  coreRadii.forEach((radius, idx) => {
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    targetCtx.strokeStyle = idx === 1 ? colors.fieldLine : colors.fieldLineAlt;
    targetCtx.lineWidth = idx === 1 ? 1.5 : 1;
    if (idx === 2) {
      targetCtx.setLineDash([8, 10]);
    } else {
      targetCtx.setLineDash([]);
    }
    targetCtx.stroke();
  });

  // Dipole flux loops arcing cleanly on left and right sides
  targetCtx.setLineDash([5, 7]);
  targetCtx.strokeStyle = colors.fieldLine;
  targetCtx.lineWidth = 1.3;

  const loopHeights = [96, 158, 224];
  for (const offsetY of loopHeights) {
    // Left dipole arc
    targetCtx.beginPath();
    targetCtx.moveTo(cx - 24, cy);
    targetCtx.bezierCurveTo(
      cx - 190, cy - offsetY * 1.1,
      cx - 330, cy - offsetY * 0.45,
      cx - 355, cy
    );
    targetCtx.bezierCurveTo(
      cx - 330, cy + offsetY * 0.45,
      cx - 190, cy + offsetY * 1.1,
      cx - 24, cy
    );
    targetCtx.stroke();

    // Right dipole arc
    targetCtx.beginPath();
    targetCtx.moveTo(cx + 24, cy);
    targetCtx.bezierCurveTo(
      cx + 190, cy - offsetY * 1.1,
      cx + 330, cy - offsetY * 0.45,
      cx + 355, cy
    );
    targetCtx.bezierCurveTo(
      cx + 330, cy + offsetY * 0.45,
      cx + 190, cy + offsetY * 1.1,
      cx + 24, cy
    );
    targetCtx.stroke();
  }

  // Subtle center core emblem (dark recessed induction disc)
  targetCtx.setLineDash([]);
  targetCtx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  targetCtx.beginPath();
  targetCtx.arc(cx, cy, 32, 0, Math.PI * 2);
  targetCtx.fill();

  targetCtx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
  targetCtx.lineWidth = 2;
  targetCtx.stroke();

  // Four quiet cardinal compass ticks around the center hub
  targetCtx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  targetCtx.lineWidth = 2;
  targetCtx.beginPath();
  targetCtx.moveTo(cx - 46, cy);
  targetCtx.lineTo(cx - 34, cy);
  targetCtx.moveTo(cx + 34, cy);
  targetCtx.lineTo(cx + 46, cy);
  targetCtx.moveTo(cx, cy - 46);
  targetCtx.lineTo(cx, cy - 34);
  targetCtx.moveTo(cx, cy + 34);
  targetCtx.lineTo(cx, cy + 46);
  targetCtx.stroke();

  targetCtx.restore();
}

/**
 * Draw decorative metallic arena platforms with beveled edges, rivets,
 * and recessed cool-cyan underglow strips.
 */
function drawStaticPlatforms(targetCtx) {
  const { platforms, colors } = CONFIG;

  for (const plat of platforms) {
    targetCtx.save();

    // Soft cast shadow beneath the platform for grounded depth
    targetCtx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    traceRoundedRect(targetCtx, plat.x + 2, plat.y + 6, plat.w, plat.h, 6);
    targetCtx.fill();

    // Main brushed-steel platform body
    const platGrad = targetCtx.createLinearGradient(0, plat.y, 0, plat.y + plat.h);
    platGrad.addColorStop(0, colors.platformTop);
    platGrad.addColorStop(0.55, colors.platformMid);
    platGrad.addColorStop(1, colors.platformBottom);
    targetCtx.fillStyle = platGrad;
    traceRoundedRect(targetCtx, plat.x, plat.y, plat.w, plat.h, 6);
    targetCtx.fill();

    // Outer steel edge outline
    targetCtx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    targetCtx.lineWidth = 1.2;
    targetCtx.stroke();

    // Crisp top bevel highlight
    targetCtx.strokeStyle = colors.platformHighlight;
    targetCtx.lineWidth = 1.5;
    targetCtx.beginPath();
    targetCtx.moveTo(plat.x + 8, plat.y + 2);
    targetCtx.lineTo(plat.x + plat.w - 8, plat.y + 2);
    targetCtx.stroke();

    // Subtle recessed LED underglow strip (static base)
    targetCtx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    traceRoundedRect(targetCtx, plat.x + 18, plat.y + plat.h - 4, plat.w - 36, 2.5, 2);
    targetCtx.fill();

    // Industrial end rivets
    drawRivet(targetCtx, plat.x + 10, plat.y + plat.h / 2, 2.2);
    drawRivet(targetCtx, plat.x + plat.w - 10, plat.y + plat.h / 2, 2.2);

    // Subtle center groove ticks
    const tickSpacing = 28;
    const startX = plat.x + 36;
    const endX = plat.x + plat.w - 36;
    targetCtx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
    targetCtx.lineWidth = 1;
    targetCtx.beginPath();
    for (let tx = startX; tx <= endX; tx += tickSpacing) {
      targetCtx.moveTo(tx, plat.y + 5);
      targetCtx.lineTo(tx, plat.y + plat.h - 6);
    }
    targetCtx.stroke();

    targetCtx.restore();
  }
}

/**
 * Draw the outer dark steel border frame, neon cyan perimeter glow,
 * corner reinforcement brackets, and perimeter rivets.
 */
function drawGlowingBorderFrame(targetCtx) {
  const { width, height, frameInset, colors } = CONFIG;

  targetCtx.save();

  // Outer beveled metal wall band
  targetCtx.strokeStyle = colors.borderFrame;
  targetCtx.lineWidth = frameInset * 2;
  targetCtx.strokeRect(0, 0, width, height);

  // Inner dark shadow separating wall from playfield floor
  targetCtx.strokeStyle = 'rgba(0, 0, 0, 0.58)';
  targetCtx.lineWidth = 6;
  traceRoundedRect(
    targetCtx,
    frameInset + 1,
    frameInset + 1,
    width - (frameInset + 1) * 2,
    height - (frameInset + 1) * 2,
    12
  );
  targetCtx.stroke();

  // Glowing neon cyan perimeter border
  targetCtx.strokeStyle = colors.borderGlow;
  targetCtx.lineWidth = 2;
  targetCtx.shadowColor = colors.borderGlow;
  targetCtx.shadowBlur = 14;
  traceRoundedRect(
    targetCtx,
    frameInset,
    frameInset,
    width - frameInset * 2,
    height - frameInset * 2,
    12
  );
  targetCtx.stroke();

  // Secondary crisp highlight line
  targetCtx.shadowBlur = 0;
  targetCtx.strokeStyle = colors.borderInner;
  targetCtx.lineWidth = 1;
  traceRoundedRect(
    targetCtx,
    frameInset + 5,
    frameInset + 5,
    width - (frameInset + 5) * 2,
    height - (frameInset + 5) * 2,
    9
  );
  targetCtx.stroke();

  // Corner metallic L-brackets with subtle glow
  const bracketLen = 34;
  const bOff = 10;
  const corners = [
    [bOff, bOff, 1, 1],
    [width - bOff, bOff, -1, 1],
    [bOff, height - bOff, 1, -1],
    [width - bOff, height - bOff, -1, -1],
  ];

  targetCtx.strokeStyle = '#7dd3fc';
  targetCtx.lineWidth = 3;
  targetCtx.lineCap = 'round';
  targetCtx.shadowColor = colors.borderGlow;
  targetCtx.shadowBlur = 8;
  targetCtx.beginPath();
  for (const [cx, cy, dx, dy] of corners) {
    targetCtx.moveTo(cx + dx * bracketLen, cy);
    targetCtx.lineTo(cx, cy);
    targetCtx.lineTo(cx, cy + dy * bracketLen);
  }
  targetCtx.stroke();
  targetCtx.shadowBlur = 0;

  // Perimeter emitter power-conduit ticks at midpoints
  targetCtx.fillStyle = 'rgba(56, 189, 248, 0.55)';
  targetCtx.fillRect(width / 2 - 42, frameInset - 2, 84, 4);
  targetCtx.fillRect(width / 2 - 42, height - frameInset - 2, 84, 4);
  targetCtx.fillRect(frameInset - 2, height / 2 - 36, 4, 72);
  targetCtx.fillRect(width - frameInset - 2, height / 2 - 36, 4, 72);

  // Subtle corner & midpoint rivets on outer steel frame
  const rivetPositions = [
    [62, 9],
    [width - 62, 9],
    [62, height - 9],
    [width - 62, height - 9],
    [width / 2 - 64, 9],
    [width / 2 + 64, 9],
    [width / 2 - 64, height - 9],
    [width / 2 + 64, height - 9],
    [9, 64],
    [9, height - 64],
    [width - 9, 64],
    [width - 9, height - 64],
  ];
  for (const [rx, ry] of rivetPositions) {
    drawRivet(targetCtx, rx, ry, 2.5);
  }

  targetCtx.restore();
}

/**
 * Pre-render the static dark metallic environment to an offscreen canvas so
 * every animation frame blits the detailed scene in a single draw call.
 */
function buildEnvironmentLayer() {
  const offscreen = document.createElement('canvas');
  offscreen.width = CONFIG.width * state.dpr;
  offscreen.height = CONFIG.height * state.dpr;

  const offCtx = offscreen.getContext('2d');
  if (!offCtx) {
    state.envCanvas = null;
    return;
  }

  offCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  drawMetallicBase(offCtx);
  drawMagneticFieldPattern(offCtx);
  drawStaticPlatforms(offCtx);
  drawGlowingBorderFrame(offCtx);

  state.envCanvas = offscreen;
}

/**
 * Configure the canvas backing store for crisp HiDPI rendering while keeping
 * all game coordinates in a fixed logical size (800 x 600).
 */
function configureCanvas() {
  if (!dom.canvas || !ctx) {
    return;
  }

  const nextDpr = Math.max(1, Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr));
  state.dpr = nextDpr;
  dom.canvas.width = CONFIG.width * nextDpr;
  dom.canvas.height = CONFIG.height * nextDpr;
  ctx.setTransform(nextDpr, 0, 0, nextDpr, 0, 0);

  buildEnvironmentLayer();
}

/**
 * Clear the full logical canvas frame before drawing the next scene.
 */
function clearCanvas() {
  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
}

/**
 * Create cool, low-key floating ion motes for depth without reducing
 * visibility of future bright coins or warning-colored hazards.
 */
function createAmbientParticles() {
  state.particles = Array.from({ length: CONFIG.ambientParticleCount }, (_, index) => {
    const color = CONFIG.colors.particles[index % CONFIG.colors.particles.length];
    return {
      x: CONFIG.frameInset + Math.random() * (CONFIG.width - CONFIG.frameInset * 2),
      y: CONFIG.frameInset + Math.random() * (CONFIG.height - CONFIG.frameInset * 2),
      radius: 1.1 + Math.random() * 1.9,
      speedY: 8 + Math.random() * 16,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 8 + Math.random() * 14,
      alpha: 0.14 + Math.random() * 0.24,
      color,
    };
  });
}

/* --------------------------------------------------------------------------
   Web Audio Synthesizer (zero external asset dependencies)
   -------------------------------------------------------------------------- */

const sound = {
  ctx: null,

  ensureContext() {
    if (!state.soundEnabled) {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },

  playTone(freq, endFreq, duration, type = 'sine', volume = 0.12, delay = 0) {
    const audioCtx = this.ensureContext();
    if (!audioCtx) {
      return;
    }
    const start = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  },

  coin() {
    this.playTone(880, 1174, 0.08, 'triangle', 0.13, 0);
    this.playTone(1318, 1568, 0.12, 'sine', 0.11, 0.055);
  },

  click() {
    this.playTone(520, 680, 0.06, 'sine', 0.09, 0);
  },

  levelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone(freq, freq, 0.16, 'triangle', 0.12, i * 0.09);
    });
  },

  gameOver() {
    this.playTone(260, 120, 0.22, 'sawtooth', 0.11, 0);
    this.playTone(165, 72, 0.34, 'square', 0.07, 0.14);
  },
};

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  if (dom.soundToggleButton) {
    dom.soundToggleButton.classList.toggle('is-muted', !state.soundEnabled);
    dom.soundToggleButton.setAttribute('aria-pressed', String(!state.soundEnabled));
    dom.soundToggleButton.setAttribute('aria-label', state.soundEnabled ? 'Mute sound' : 'Unmute sound');
  }
  if (state.soundEnabled) {
    sound.click();
  }
}

/**
 * Trigger a brief arcade pop animation on a HUD pill element.
 */
function pulseHudElement(el) {
  const pill = el ? el.closest('.hud-pill') : null;
  if (!pill) {
    return;
  }
  pill.classList.remove('is-bump');
  void pill.offsetWidth; // Force reflow so rapid pickups replay the animation
  pill.classList.add('is-bump');
}

/**
 * Update HUD elements from the current game state.
 */
function updateHud(animate = false) {
  if (dom.coins) {
    dom.coins.textContent = `${state.coinsCollected}/${state.totalCoins}`;
  }
  if (dom.timerPill && dom.timer) {
    const hasTimer = typeof state.timeRemaining === 'number';
    dom.timerPill.hidden = !hasTimer;
    if (hasTimer) {
      const displaySeconds = Math.ceil(state.timeRemaining);
      dom.timer.textContent = `${displaySeconds}s`;
      dom.timerPill.classList.toggle('is-urgent', state.timeRemaining <= 10);
    } else {
      dom.timerPill.classList.remove('is-urgent');
    }
  }
  if (dom.score) {
    dom.score.textContent = String(state.score);
  }
  if (dom.bestScore) {
    dom.bestScore.textContent = String(state.bestScore);
  }

  if (animate) {
    pulseHudElement(dom.coins);
    pulseHudElement(dom.score);
  }
}

/**
 * Switch UI between the Start Menu overlay and the active canvas arena.
 */
function setPhase(nextPhase, options = {}) {
  state.phase = nextPhase;
  clearInputKeys();

  const isMenu = nextPhase === 'menu';
  const isPlaying = nextPhase === 'playing';
  const isGameOver = nextPhase === 'gameover';
  const isLevelComplete = nextPhase === 'levelcomplete';

  if (isPlaying) {
    const levelIndex = typeof options.levelIndex === 'number' ? options.levelIndex : 0;
    if (options.resetScore !== false) {
      state.score = 0;
    }
    state.collectEffects = [];
    state.hitEffects = [];
    state.floatingTexts = [];
    state.hitFlash = 0;
    state.screenShake = 0;
    loadLevel(levelIndex);
    updateHud();
  }

  if (dom.startOverlay) {
    dom.startOverlay.classList.toggle('is-hidden', !isMenu);
    dom.startOverlay.setAttribute('aria-hidden', String(!isMenu));
  }

  if (dom.gameOverOverlay) {
    if (isGameOver) {
      const isTimeout = options.reason === 'timeout';
      if (dom.gameOverEyebrow) {
        dom.gameOverEyebrow.textContent = isTimeout ? 'Time Up' : 'Overloaded';
      }
      if (dom.gameOverMessage) {
        dom.gameOverMessage.textContent = isTimeout
          ? 'Time ran out! Move faster to collect every coin before the clock hits zero.'
          : 'Your magnet collided with a charged hazard. Try again and dodge the sparks!';
      }
      if (dom.finalScore) dom.finalScore.textContent = String(state.score);
      if (dom.finalCoins) dom.finalCoins.textContent = `${state.coinsCollected}/${state.totalCoins}`;
      if (dom.finalBest) dom.finalBest.textContent = String(state.bestScore);
    }
    dom.gameOverOverlay.classList.toggle('is-hidden', !isGameOver);
    dom.gameOverOverlay.setAttribute('aria-hidden', String(!isGameOver));
  }

  if (dom.levelCompleteOverlay) {
    if (isLevelComplete) {
      const level = getCurrentLevel();
      const isFinalLevel = state.currentLevelIndex >= CONFIG.levels.length - 1;
      if (dom.levelCompleteEyebrow) {
        dom.levelCompleteEyebrow.textContent = isFinalLevel ? 'Champion' : 'Stage Clear';
      }
      if (dom.levelCompleteTitle) {
        dom.levelCompleteTitle.textContent = isFinalLevel ? 'VICTORY!' : `LEVEL ${level.id} COMPLETED`;
      }
      if (dom.levelCompleteMessage) {
        dom.levelCompleteMessage.textContent = isFinalLevel
          ? 'Incredible! You mastered both levels and collected every coin!'
          : 'Awesome work! You collected every coin. Ready for the next challenge?';
      }
      if (dom.nextLevelButton) {
        const label = dom.nextLevelButton.querySelector('span:last-child');
        if (label) {
          label.textContent = isFinalLevel ? 'Play Again' : 'Next Level';
        }
      }
      if (dom.clearScore) dom.clearScore.textContent = String(state.score);
      if (dom.clearCoins) dom.clearCoins.textContent = `${state.coinsCollected}/${state.totalCoins}`;
      if (dom.clearBest) dom.clearBest.textContent = String(state.bestScore);
    }
    dom.levelCompleteOverlay.classList.toggle('is-hidden', !isLevelComplete);
    dom.levelCompleteOverlay.setAttribute('aria-hidden', String(!isLevelComplete));
  }

  if (dom.menuButton) {
    dom.menuButton.hidden = isMenu;
  }

  if (isMenu && dom.startButton) {
    dom.startButton.focus({ preventScroll: true });
  } else if (isGameOver && dom.retryButton) {
    dom.retryButton.focus({ preventScroll: true });
  } else if (isLevelComplete && dom.nextLevelButton) {
    dom.nextLevelButton.focus({ preventScroll: true });
  } else if (isPlaying && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

/**
 * Spawn an expanding golden ring, spark burst, and floating score popup
 * when a coin is collected.
 */
function spawnCoinCollectEffect(x, y, value) {
  const sparkCount = 10;
  const sparks = Array.from({ length: sparkCount }, (_, i) => {
    const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.4;
    const speed = 65 + Math.random() * 95;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 2.2 + Math.random() * 2.2,
      color: i % 2 === 0 ? '#fef08a' : '#f59e0b',
    };
  });

  state.collectEffects.push({
    x,
    y,
    life: 0,
    duration: 0.45,
    sparks,
  });

  state.floatingTexts.push({
    x,
    y: y - 8,
    text: `+${value}`,
    life: 0,
    duration: 0.65,
  });
}

/**
 * Check circle-to-circle collisions between the player magnet and coins.
 * Removes collected coins, updates score, and triggers visual feedback.
 */
function checkCoinCollisions() {
  const player = state.player;
  if (!player) {
    return;
  }

  let collectedAny = false;

  for (const coin of state.coins) {
    if (coin.collected) {
      continue;
    }

    const dx = coin.x - player.x;
    const dy = coin.y - player.y;
    const hitDistance = player.radius + coin.radius;

    if (dx * dx + dy * dy <= hitDistance * hitDistance) {
      coin.collected = true;
      state.coinsCollected += 1;
      state.score += coin.value;
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
      }
      spawnCoinCollectEffect(coin.x, coin.y, coin.value);
      sound.coin();
      collectedAny = true;
    }
  }

  if (collectedAny) {
    state.coins = state.coins.filter((coin) => !coin.collected);
    updateHud(true);

    if (state.coins.length === 0) {
      sound.levelComplete();
      setPhase('levelcomplete');
    }
  }
}

/**
 * Spawn an electric shockwave and spark burst on hazard collision.
 */
function spawnHazardHitEffect(x, y) {
  const sparkCount = 18;
  const sparks = Array.from({ length: sparkCount }, (_, i) => {
    const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.3;
    const speed = 90 + Math.random() * 170;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 2.5 + Math.random() * 2.8,
      color: i % 3 === 0 ? '#fff1f2' : i % 2 === 0 ? '#ff2a5f' : '#38bdf8',
    };
  });

  state.hitEffects.push({
    x,
    y,
    life: 0,
    duration: 0.55,
    sparks,
  });
}

/**
 * Trigger the game-over state with visual feedback (flash, shake, sparks).
 */
function triggerGameOver(hazard) {
  const player = state.player;
  const impactX = player ? (player.x + hazard.x) / 2 : hazard.x;
  const impactY = player ? (player.y + hazard.y) / 2 : hazard.y;

  if (player) {
    player.vx = 0;
    player.vy = 0;
  }

  state.hitFlash = 1;
  state.screenShake = 12;
  sound.gameOver();
  spawnHazardHitEffect(impactX, impactY);
  setPhase('gameover');
}

/**
 * Check forgiving circle-to-circle collisions between the player magnet
 * and charged hazards. Triggers game over on contact.
 */
function checkHazardCollisions() {
  const player = state.player;
  if (!player) {
    return;
  }

  for (const hazard of state.hazards) {
    const dx = hazard.x - player.x;
    const dy = hazard.y - player.y;
    const hitDistance = player.radius * 0.85 + hazard.radius * 0.85;

    if (dx * dx + dy * dy <= hitDistance * hitDistance) {
      triggerGameOver(hazard);
      return;
    }
  }
}

/**
 * Advance coin collection bursts, hazard impact effects, flash, and shake.
 */
function updateCollectEffects(dt) {
  for (const effect of state.collectEffects) {
    effect.life += dt;
    const damping = Math.exp(-5 * dt);
    for (const spark of effect.sparks) {
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vx *= damping;
      spark.vy *= damping;
    }
  }
  state.collectEffects = state.collectEffects.filter((e) => e.life < e.duration);

  for (const effect of state.hitEffects) {
    effect.life += dt;
    const damping = Math.exp(-4.2 * dt);
    for (const spark of effect.sparks) {
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vx *= damping;
      spark.vy *= damping;
    }
  }
  state.hitEffects = state.hitEffects.filter((e) => e.life < e.duration);

  for (const popup of state.floatingTexts) {
    popup.life += dt;
    popup.y -= 48 * dt;
  }
  state.floatingTexts = state.floatingTexts.filter((p) => p.life < p.duration);

  if (state.hitFlash > 0) {
    state.hitFlash = Math.max(0, state.hitFlash - dt * 2.4);
  }
  if (state.screenShake > 0) {
    state.screenShake = Math.max(0, state.screenShake - dt * 32);
  }
}

/**
 * Render expanding golden rings, hazard shockwaves, sparks, and score popups.
 */
function drawCollectEffects() {
  ctx.save();

  for (const effect of state.collectEffects) {
    const progress = Math.min(1, effect.life / effect.duration);
    const alpha = 1 - progress;

    // Expanding golden shockwave ring
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = Math.max(1, 3.2 * (1 - progress));
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 12 + progress * 34, 0, Math.PI * 2);
    ctx.stroke();

    // Radial spark burst
    for (const spark of effect.sparks) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = spark.color;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, Math.max(0.5, spark.radius * (1 - progress * 0.65)), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const effect of state.hitEffects) {
    const progress = Math.min(1, effect.life / effect.duration);
    const alpha = 1 - progress;

    // Expanding crimson electric shockwave
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = '#ff2a5f';
    ctx.lineWidth = Math.max(1, 4.5 * (1 - progress));
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 14 + progress * 62, 0, Math.PI * 2);
    ctx.stroke();

    for (const spark of effect.sparks) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = spark.color;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, Math.max(0.6, spark.radius * (1 - progress * 0.6)), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Floating "+10" score popups
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 18px system-ui, -apple-system, sans-serif';
  for (const popup of state.floatingTexts) {
    const progress = Math.min(1, popup.life / popup.duration);
    ctx.globalAlpha = 1 - progress;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeText(popup.text, popup.x, popup.y);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(popup.text, popup.x, popup.y);
  }

  ctx.restore();
}

/**
 * Advance moving stage platforms along smooth sinusoidal rail paths.
 */
function updateMovingPlatforms() {
  for (const plat of state.movingPlatforms) {
    const centerX = plat.baseX + Math.sin(state.elapsedTime * plat.speed + plat.phase) * plat.rangeX;
    plat.x = centerX - plat.w / 2;
  }
}

/**
 * Resolve soft circle-vs-AABB collisions so shifting platforms deflect and
 * block the magnet fairly without trapping it or causing unfair hits.
 */
function resolvePlayerPlatformCollisions() {
  const player = state.player;
  if (!player) {
    return;
  }

  for (const plat of state.movingPlatforms) {
    const closestX = Math.max(plat.x, Math.min(player.x, plat.x + plat.w));
    const closestY = Math.max(plat.y, Math.min(player.y, plat.y + plat.h));
    const dx = player.x - closestX;
    const dy = player.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq < player.radius * player.radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.001) {
        const push = player.radius - dist;
        player.x += (dx / dist) * push;
        player.y += (dy / dist) * push;
      } else {
        // Fallback push vertically out of the platform centerline
        const platCenterY = plat.y + plat.h / 2;
        player.y = player.y < platCenterY
          ? plat.y - player.radius
          : plat.y + plat.h + player.radius;
      }
      clampPlayerToBounds(player);
    }
  }
}

/**
 * Draw moving kinetic platforms along with their faint travel rails so
 * players can anticipate motion and time their movement fairly.
 */
function drawMovingPlatforms() {
  if (state.movingPlatforms.length === 0) {
    return;
  }

  for (const plat of state.movingPlatforms) {
    ctx.save();

    // Travel rail showing exact horizontal range
    const railLeft = plat.baseX - plat.rangeX - plat.w / 2 + 12;
    const railRight = plat.baseX + plat.rangeX + plat.w / 2 - 12;
    const railY = plat.y + plat.h / 2;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(railLeft, railY);
    ctx.lineTo(railRight, railY);
    ctx.stroke();
    ctx.setLineDash([]);

    // End-stop nodes on the rail
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.beginPath();
    ctx.arc(railLeft, railY, 3, 0, Math.PI * 2);
    ctx.arc(railRight, railY, 3, 0, Math.PI * 2);
    ctx.fill();

    // Cast shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    traceRoundedRect(ctx, plat.x + 2, plat.y + 5, plat.w, plat.h, 6);
    ctx.fill();

    // Metallic sliding platform body
    const bodyGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.h);
    bodyGrad.addColorStop(0, '#475569');
    bodyGrad.addColorStop(0.5, '#1e293b');
    bodyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bodyGrad;
    traceRoundedRect(ctx, plat.x, plat.y, plat.w, plat.h, 6);
    ctx.fill();

    // Glowing cyan energy rim
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Bright top bevel highlight
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(plat.x + 8, plat.y + 2);
    ctx.lineTo(plat.x + plat.w - 8, plat.y + 2);
    ctx.stroke();

    // Center kinetic indicator bar
    ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
    traceRoundedRect(ctx, plat.x + plat.w / 2 - 22, plat.y + plat.h / 2 - 2, 44, 4, 2);
    ctx.fill();

    ctx.restore();
  }
}

/**
 * Trigger failure state when the level countdown timer reaches zero.
 */
function triggerTimeOut() {
  if (state.player) {
    state.player.vx = 0;
    state.player.vy = 0;
  }

  state.hitFlash = 0.85;
  state.screenShake = 8;
  sound.gameOver();
  setPhase('gameover', { reason: 'timeout' });
}

/**
 * Advance simulation state by delta time (in seconds).
 */
function update(dt) {
  state.elapsedTime += dt;

  if (state.levelBannerTimer > 0) {
    state.levelBannerTimer = Math.max(0, state.levelBannerTimer - dt);
  }

  if (state.phase === 'playing') {
    if (typeof state.timeRemaining === 'number') {
      state.timeRemaining = Math.max(0, state.timeRemaining - dt);
      const displaySecond = Math.ceil(state.timeRemaining);
      if (displaySecond !== state.lastDisplayedSecond) {
        state.lastDisplayedSecond = displaySecond;
        updateHud();
      }
      if (state.timeRemaining <= 0 && state.coins.length > 0) {
        triggerTimeOut();
        return;
      }
    }

    updateMovingPlatforms();
    updatePlayer(dt);
    resolvePlayerPlatformCollisions();
    checkCoinCollisions();
    checkHazardCollisions();
  }

  updateCollectEffects(dt);

  const minBound = CONFIG.frameInset + 4;
  const maxX = CONFIG.width - minBound;
  const maxY = CONFIG.height - minBound;

  for (const p of state.particles) {
    p.y -= p.speedY * dt;
    p.x += Math.sin(state.elapsedTime * 0.9 + p.driftPhase) * p.driftAmp * dt;

    if (p.y < minBound) {
      p.y = maxY;
      p.x = minBound + Math.random() * (maxX - minBound);
    }

    if (p.x < minBound) {
      p.x = maxX;
    } else if (p.x > maxX) {
      p.x = minBound;
    }
  }
}

/**
 * Draw the cached dark metallic arena environment.
 */
function drawEnvironment() {
  if (state.envCanvas) {
    ctx.drawImage(state.envCanvas, 0, 0, CONFIG.width, CONFIG.height);
  } else {
    drawMetallicBase(ctx);
    drawMagneticFieldPattern(ctx);
    drawStaticPlatforms(ctx);
    drawGlowingBorderFrame(ctx);
  }
}

/**
 * Draw subtle live magnetic pulse rings and pulsing platform LED strips so
 * the environment feels powered without competing with gameplay elements.
 */
function drawEnvironmentEffects() {
  const cx = CONFIG.width / 2;
  const cy = CONFIG.height / 2;
  const ledPulse = 0.35 + 0.25 * Math.sin(state.elapsedTime * 2.4);

  ctx.save();

  // Gentle expanding field pulses from the central induction core
  for (let i = 0; i < 2; i += 1) {
    const progress = (state.elapsedTime * 0.3 + i * 0.5) % 1;
    const radius = 34 + progress * 150;
    const alpha = (1 - progress) * 0.16;

    ctx.strokeStyle = CONFIG.colors.borderGlow;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Animated cyan LED underglow along decorative metallic platforms
  ctx.fillStyle = CONFIG.colors.platformLed;
  ctx.shadowColor = CONFIG.colors.borderGlow;
  ctx.shadowBlur = 8;
  ctx.globalAlpha = ledPulse;
  for (const plat of CONFIG.platforms) {
    traceRoundedRect(ctx, plat.x + 22, plat.y + plat.h - 4, plat.w - 44, 2.5, 2);
    ctx.fill();
  }

  // Soft core power dot pulse
  ctx.globalAlpha = 0.35 + 0.3 * Math.sin(state.elapsedTime * 3.2);
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Render subtle drifting ion motes for atmospheric depth.
 */
function drawAmbientParticles() {
  ctx.save();
  for (const p of state.particles) {
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draw a single collectible golden coin with metallic sheen, halo glow,
 * subtle 3D shimmer spin, and a sparkle glint.
 */
function drawCoin(coin) {
  const t = state.elapsedTime;
  const bobY = Math.sin(t * 3.1 + coin.phase) * 2.4;
  const scaleX = 0.82 + 0.18 * Math.abs(Math.cos(t * 2.1 + coin.phase));
  const r = coin.radius;

  ctx.save();
  ctx.translate(coin.x, coin.y + bobY);

  // Soft warm golden glow beneath/around coin for instant readability
  const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
  halo.addColorStop(0, 'rgba(250, 204, 21, 0.38)');
  halo.addColorStop(0.6, 'rgba(245, 158, 11, 0.12)');
  halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Subtle grounded shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, r + 4 - bobY * 0.4, r * 0.72, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Apply gentle horizontal spin scale
  ctx.scale(scaleX, 1);

  // Outer deep-gold edge rim
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Main metallic gold face
  const faceGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
  faceGrad.addColorStop(0, '#fef9c3');
  faceGrad.addColorStop(0.45, '#fde047');
  faceGrad.addColorStop(0.85, '#f59e0b');
  faceGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r - 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Inner embossed coin ring
  ctx.strokeStyle = 'rgba(146, 64, 14, 0.55)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp emblem inside the coin
  ctx.fillStyle = '#92400e';
  ctx.font = '900 12px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, 0.6);

  // Bright top-left specular highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.24, r * 0.14, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Periodic twinkle star glint on the upper-right rim
  const twinkle = Math.sin(t * 4.5 + coin.phase * 2.3);
  if (twinkle > 0.78) {
    const s = (twinkle - 0.78) / 0.22;
    const gx = coin.x + r * 0.68;
    const gy = coin.y + bobY - r * 0.65;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.globalAlpha = s * 0.9;
    ctx.fillStyle = '#fef9c3';
    const arm = 4.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.lineTo(arm * 0.28, -arm * 0.28);
    ctx.lineTo(arm, 0);
    ctx.lineTo(arm * 0.28, arm * 0.28);
    ctx.lineTo(0, arm);
    ctx.lineTo(-arm * 0.28, arm * 0.28);
    ctx.lineTo(-arm, 0);
    ctx.lineTo(-arm * 0.28, -arm * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Draw all active collectible coins.
 */
function drawCoins() {
  for (const coin of state.coins) {
    if (!coin.collected) {
      drawCoin(coin);
    }
  }
}

/**
 * Draw a single charged electric hazard with a pulsing danger halo,
 * rotating metallic spikes, animated energy arcs, and a glowing plasma core.
 */
function drawHazard(hazard) {
  const t = state.elapsedTime;
  const r = hazard.radius;
  const pulse = 0.85 + 0.15 * Math.sin(t * 5.2 + hazard.phase);

  ctx.save();
  ctx.translate(hazard.x, hazard.y);

  // Pulsing crimson-magenta danger aura
  const auraRadius = r * (2.15 + 0.2 * Math.sin(t * 4.5 + hazard.phase));
  const aura = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, auraRadius);
  aura.addColorStop(0, 'rgba(255, 42, 95, 0.45)');
  aura.addColorStop(0.5, 'rgba(244, 63, 94, 0.18)');
  aura.addColorStop(1, 'rgba(255, 42, 95, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  // Animated crackling electric ring around the hazard perimeter
  ctx.save();
  const segments = 14;
  ctx.beginPath();
  for (let i = 0; i <= segments; i += 1) {
    const angle = (Math.PI * 2 * i) / segments + t * 0.8;
    const jitter = Math.sin(t * 19 + i * 2.7 + hazard.phase) * 3.8;
    const ringR = r + 6 + jitter;
    const px = Math.cos(angle) * ringR;
    const py = Math.sin(angle) * ringR;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.8)';
  ctx.lineWidth = 1.6;
  ctx.shadowColor = '#ff2a5f';
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.restore();

  // Rotating spiked tesla shell
  ctx.save();
  ctx.rotate(t * hazard.spinSpeed + hazard.phase);
  const spikeCount = 8;
  ctx.fillStyle = '#1f1628';
  ctx.strokeStyle = '#ff2a5f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < spikeCount * 2; i += 1) {
    const angle = (Math.PI * i) / spikeCount;
    const dist = i % 2 === 0 ? r + 4 : r * 0.72;
    const sx = Math.cos(angle) * dist;
    const sy = Math.sin(angle) * dist;
    if (i === 0) {
      ctx.moveTo(sx, sy);
    } else {
      ctx.lineTo(sx, sy);
    }
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Hot glowing plasma core
  const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.68 * pulse);
  coreGrad.addColorStop(0, '#fff1f2');
  coreGrad.addColorStop(0.45, '#fb7185');
  coreGrad.addColorStop(1, '#e11d48');
  ctx.fillStyle = coreGrad;
  ctx.shadowColor = '#ff2a5f';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Small electric bolt glyph inside the core
  ctx.fillStyle = '#4c0519';
  ctx.beginPath();
  ctx.moveTo(2, -7);
  ctx.lineTo(-4, 1);
  ctx.lineTo(0, 1);
  ctx.lineTo(-2, 7);
  ctx.lineTo(4, -1);
  ctx.lineTo(0, -1);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw all active charged electric hazards.
 */
function drawHazards() {
  for (const hazard of state.hazards) {
    drawHazard(hazard);
  }
}

/**
 * Draw the main player character: a powerful metallic horseshoe magnet
 * with dual-pole coloring, brushed-steel tips, and a live field aura.
 */
function drawPlayerMagnet() {
  const player = state.player;
  if (!player) {
    return;
  }

  const t = state.elapsedTime;
  const bobY = Math.sin(t * 2.8) * 3;
  const drawX = player.x;
  const drawY = player.y + bobY;

  ctx.save();
  ctx.translate(drawX, drawY);

  // Subtle magnetic pull-zone aura (dashed rotating ring + soft inner glow)
  const auraGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, player.magnetRadius);
  auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
  auraGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
  auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, player.magnetRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(t * 0.45);
  ctx.setLineDash([8, 12]);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, player.magnetRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Apply facing/tilt angle (prepared for directional movement banking)
  ctx.rotate(player.angle);

  // Grounded drop shadow beneath the magnet
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 28 - bobY * 0.35, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horseshoe magnet geometry (open upward)
  const armOuter = 24;
  const armThickness = 11.5;
  const arcCenterY = 4;
  const armTopY = -20;
  const capHeight = 10;

  // Clip helper path for the full U-shape silhouette
  const drawBodyPath = () => {
    ctx.beginPath();
    ctx.arc(0, arcCenterY, armOuter, 0, Math.PI, false);
    ctx.lineTo(-armOuter, armTopY);
    ctx.lineTo(-(armOuter - armThickness), armTopY);
    ctx.lineTo(-(armOuter - armThickness), arcCenterY);
    ctx.arc(0, arcCenterY, armOuter - armThickness, Math.PI, 0, true);
    ctx.lineTo(armOuter - armThickness, armTopY);
    ctx.lineTo(armOuter, armTopY);
    ctx.closePath();
  };

  // Outer drop glow for strong foreground readability
  ctx.save();
  ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
  ctx.shadowBlur = 16;
  drawBodyPath();
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.restore();

  // Clip inside the horseshoe body to paint dual metallic North/South halves
  ctx.save();
  drawBodyPath();
  ctx.clip();

  // Left arm – metallic crimson-red (North pole)
  const redGrad = ctx.createLinearGradient(-armOuter, armTopY, 0, arcCenterY + armOuter);
  redGrad.addColorStop(0, '#ff4d6d');
  redGrad.addColorStop(0.5, '#e11d48');
  redGrad.addColorStop(1, '#9f1239');
  ctx.fillStyle = redGrad;
  ctx.fillRect(-armOuter - 2, armTopY - 2, armOuter + 2, armOuter - armTopY + 6);

  // Right arm – metallic cobalt-blue (South pole)
  const blueGrad = ctx.createLinearGradient(0, armTopY, armOuter, arcCenterY + armOuter);
  blueGrad.addColorStop(0, '#38bdf8');
  blueGrad.addColorStop(0.5, '#2563eb');
  blueGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = blueGrad;
  ctx.fillRect(0, armTopY - 2, armOuter + 2, armOuter - armTopY + 6);

  // Brushed chrome/steel center divider ring seam
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(-1.5, arcCenterY + armOuter - armThickness - 1, 3, armThickness + 3);

  // Brushed metallic silver pole caps
  const capGradLeft = ctx.createLinearGradient(-armOuter, armTopY, -(armOuter - armThickness), armTopY);
  capGradLeft.addColorStop(0, '#94a3b8');
  capGradLeft.addColorStop(0.35, '#f8fafc');
  capGradLeft.addColorStop(0.7, '#cbd5e1');
  capGradLeft.addColorStop(1, '#64748b');
  ctx.fillStyle = capGradLeft;
  ctx.fillRect(-armOuter, armTopY, armThickness, capHeight);

  const capGradRight = ctx.createLinearGradient(armOuter - armThickness, armTopY, armOuter, armTopY);
  capGradRight.addColorStop(0, '#64748b');
  capGradRight.addColorStop(0.35, '#f8fafc');
  capGradRight.addColorStop(0.7, '#cbd5e1');
  capGradRight.addColorStop(1, '#94a3b8');
  ctx.fillStyle = capGradRight;
  ctx.fillRect(armOuter - armThickness, armTopY, armThickness, capHeight);

  // Subtle dark bevel line underneath each metal pole cap
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(-armOuter, armTopY + capHeight, armThickness, 1.5);
  ctx.fillRect(armOuter - armThickness, armTopY + capHeight, armThickness, 1.5);

  // Glossy specular sheen along outer left arm and curved belly
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-armOuter + 3, armTopY + capHeight + 4);
  ctx.lineTo(-armOuter + 3, arcCenterY);
  ctx.arc(0, arcCenterY, armOuter - 3, Math.PI, Math.PI * 0.55, true);
  ctx.stroke();

  ctx.restore();

  // Crisp metallic outer rim stroke for maximum contrast against the arena
  drawBodyPath();
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Small electric magnetic arc flickering softly between the two poles
  const arcAlpha = 0.45 + 0.35 * Math.sin(t * 9.5);
  ctx.strokeStyle = `rgba(125, 211, 252, ${arcAlpha.toFixed(2)})`;
  ctx.lineWidth = 2;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  const midJagged = Math.sin(t * 22) * 3;
  ctx.moveTo(-(armOuter - armThickness), armTopY + 5);
  ctx.quadraticCurveTo(0, armTopY + 1 + midJagged, armOuter - armThickness, armTopY + 5);
  ctx.stroke();

  ctx.restore();
}

/**
 * Render the current frame to the 2D canvas.
 */
/**
 * Draw the subtle active level label and temporary intro banner.
 */
function drawLevelOverlay() {
  const level = getCurrentLevel();

  ctx.save();
  // Corner level tag
  ctx.font = '800 12px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
  ctx.fillText(`LEVEL ${level.id}  •  ${level.name.toUpperCase()}`, 32, 30);

  // Brief fade-out welcome banner at the start of Level 1
  if (state.levelBannerTimer > 0) {
    const alpha = Math.min(1, state.levelBannerTimer / 0.8);
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 10;
    ctx.font = '900 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(`LEVEL ${level.id}: ${level.name.toUpperCase()}`, CONFIG.width / 2, 168);
  }

  ctx.restore();
}

function render() {
  clearCanvas();

  ctx.save();
  if (state.screenShake > 0.1) {
    const sx = (Math.random() - 0.5) * 2 * state.screenShake;
    const sy = (Math.random() - 0.5) * 2 * state.screenShake;
    ctx.translate(sx, sy);
  }

  drawEnvironment();
  drawEnvironmentEffects();
  drawAmbientParticles();

  if (state.phase === 'playing' || state.phase === 'gameover' || state.phase === 'levelcomplete') {
    drawMovingPlatforms();
    drawCoins();
    drawHazards();
    drawPlayerMagnet();
    drawCollectEffects();
    drawLevelOverlay();
  }

  ctx.restore();

  if (state.hitFlash > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 42, 95, ${(state.hitFlash * 0.38).toFixed(3)})`;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    ctx.restore();
  }
}

/**
 * Main animation loop powered by requestAnimationFrame.
 */
function gameLoop(timestamp) {
  if (!state.isRunning) {
    return;
  }

  if (!state.lastTimestamp) {
    state.lastTimestamp = timestamp;
  }

  const rawDt = (timestamp - state.lastTimestamp) / 1000;
  const dt = Math.min(Math.max(rawDt, 0), CONFIG.maxDeltaTime);
  state.lastTimestamp = timestamp;
  state.deltaTime = dt;

  update(dt);
  render();

  state.rafId = window.requestAnimationFrame(gameLoop);
}

/**
 * Start the requestAnimationFrame loop if it is not already running.
 */
function startLoop() {
  if (state.isRunning) {
    return;
  }

  state.isRunning = true;
  state.lastTimestamp = 0;
  state.rafId = window.requestAnimationFrame(gameLoop);
}

/**
 * Stop the requestAnimationFrame loop cleanly.
 */
function stopLoop() {
  state.isRunning = false;

  if (state.rafId !== null) {
    window.cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }

  state.lastTimestamp = 0;
}

/**
 * Wire up UI button, keyboard, visibility, and resize listeners.
 */
function bindEvents() {
  if (dom.soundToggleButton) {
    dom.soundToggleButton.addEventListener('click', toggleSound);
  }

  if (dom.startButton) {
    dom.startButton.addEventListener('click', () => {
      sound.click();
      restartGame();
    });
  }

  if (dom.menuButton) {
    dom.menuButton.addEventListener('click', () => {
      sound.click();
      setPhase('menu');
    });
  }

  if (dom.retryButton) {
    dom.retryButton.addEventListener('click', () => {
      sound.click();
      restartGame();
    });
  }

  if (dom.gameOverMenuButton) {
    dom.gameOverMenuButton.addEventListener('click', () => {
      sound.click();
      setPhase('menu');
    });
  }

  if (dom.nextLevelButton) {
    dom.nextLevelButton.addEventListener('click', () => {
      sound.click();
      const nextIndex = state.currentLevelIndex + 1;
      const hasNextLevel = nextIndex < CONFIG.levels.length;
      if (hasNextLevel) {
        setPhase('playing', { levelIndex: nextIndex, resetScore: false });
      } else {
        restartGame();
      }
    });
  }

  if (dom.levelCompleteMenuButton) {
    dom.levelCompleteMenuButton.addEventListener('click', () => {
      sound.click();
      setPhase('menu');
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.phase !== 'menu') {
      setPhase('menu');
      return;
    }

    if (event.code === 'KeyR' && (state.phase === 'gameover' || state.phase === 'levelcomplete')) {
      sound.click();
      restartGame();
      return;
    }

    if (state.phase === 'playing' && Object.prototype.hasOwnProperty.call(MOVEMENT_KEYS, event.code)) {
      event.preventDefault();
      state.keysDown.add(event.code);
    }
  });

  window.addEventListener('keyup', (event) => {
    if (Object.prototype.hasOwnProperty.call(MOVEMENT_KEYS, event.code)) {
      state.keysDown.delete(event.code);
    }
  });

  window.addEventListener('blur', () => {
    clearInputKeys();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInputKeys();
      stopLoop();
    } else {
      startLoop();
    }
  });

  window.addEventListener('resize', () => {
    configureCanvas();
    render();
  });
}

/**
 * Initialize the game structure, UI state, and render loop.
 */
function init() {
  if (!dom.canvas || !ctx) {
    console.error('Coin Magnet: Unable to initialize 2D canvas context.');
    return;
  }

  configureCanvas();
  loadLevel(0);
  createAmbientParticles();
  updateHud();
  bindEvents();
  setPhase('menu');
  render();
  startLoop();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
