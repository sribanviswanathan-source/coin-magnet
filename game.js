'use strict';

/* ==========================================================================
   Coin Magnet – Core Setup & Single-Screen 2D Canvas Loop
   ========================================================================== */

const CONFIG = Object.freeze({
  width: 800,
  height: 600,
  maxDeltaTime: 0.05,
  gridSize: 40,
  colors: {
    background: '#0b1120',
    gridLine: 'rgba(148, 163, 184, 0.06)',
    border: 'rgba(250, 204, 21, 0.25)',
    title: '#facc15',
    subtitle: '#94a3b8',
  },
});

const dom = {
  canvas: document.getElementById('gameCanvas'),
  score: document.getElementById('scoreDisplay'),
  bestScore: document.getElementById('bestScoreDisplay'),
};

const ctx = dom.canvas ? dom.canvas.getContext('2d') : null;

const state = {
  phase: 'setup',
  score: 0,
  bestScore: 0,
  lastTimestamp: 0,
  elapsedTime: 0,
  rafId: null,
};

/**
 * Configure the canvas for crisp rendering on both standard and HiDPI screens
 * while keeping game logic in a fixed logical coordinate space (800 x 600).
 */
function configureCanvas() {
  if (!dom.canvas || !ctx) {
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  dom.canvas.width = CONFIG.width * dpr;
  dom.canvas.height = CONFIG.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Update HUD elements from the current game state.
 */
function updateHud() {
  if (dom.score) {
    dom.score.textContent = String(state.score);
  }
  if (dom.bestScore) {
    dom.bestScore.textContent = String(state.bestScore);
  }
}

/**
 * Advance simulation state by delta time (in seconds).
 * Gameplay systems will be plugged in here in upcoming commits.
 */
function update(dt) {
  state.elapsedTime += dt;
}

/**
 * Draw subtle background grid to visualize the single-screen playfield.
 */
function drawBackgroundGrid() {
  ctx.strokeStyle = CONFIG.colors.gridLine;
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let x = CONFIG.gridSize; x < CONFIG.width; x += CONFIG.gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CONFIG.height);
  }

  for (let y = CONFIG.gridSize; y < CONFIG.height; y += CONFIG.gridSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(CONFIG.width, y);
  }

  ctx.stroke();
}

/**
 * Render the current frame to the 2D canvas.
 */
function render() {
  ctx.fillStyle = CONFIG.colors.background;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  drawBackgroundGrid();

  // Inner playfield frame
  ctx.strokeStyle = CONFIG.colors.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, CONFIG.width - 24, CONFIG.height - 24);

  // Setup confirmation text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = CONFIG.colors.title;
  ctx.font = '700 42px system-ui, -apple-system, sans-serif';
  ctx.fillText('COIN MAGNET', CONFIG.width / 2, CONFIG.height / 2 - 18);

  ctx.fillStyle = CONFIG.colors.subtitle;
  ctx.font = '400 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('Canvas initialized — ready for gameplay', CONFIG.width / 2, CONFIG.height / 2 + 24);
}

/**
 * Main animation loop powered by requestAnimationFrame.
 */
function gameLoop(timestamp) {
  if (!state.lastTimestamp) {
    state.lastTimestamp = timestamp;
  }

  const rawDt = (timestamp - state.lastTimestamp) / 1000;
  const dt = Math.min(rawDt, CONFIG.maxDeltaTime);
  state.lastTimestamp = timestamp;

  update(dt);
  render();

  state.rafId = window.requestAnimationFrame(gameLoop);
}

/**
 * Initialize the game structure and start the render loop.
 */
function init() {
  if (!dom.canvas || !ctx) {
    console.error('Coin Magnet: Unable to initialize 2D canvas context.');
    return;
  }

  configureCanvas();
  updateHud();
  render();

  window.addEventListener('resize', () => {
    configureCanvas();
    render();
  });

  state.rafId = window.requestAnimationFrame(gameLoop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
