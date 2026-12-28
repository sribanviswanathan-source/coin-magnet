'use strict';

/* ==========================================================================
   Coin Magnet – Core Setup, UI State & Arcade Canvas Backdrop
   ========================================================================== */

const CONFIG = Object.freeze({
  width: 800,
  height: 600,
  maxDpr: 2,
  maxDeltaTime: 0.05,
  gridSize: 40,
  ambientParticleCount: 28,
  colors: {
    bgTop: '#160f3d',
    bgBottom: '#09061b',
    gridLine: 'rgba(34, 211, 238, 0.08)',
    borderOuter: 'rgba(34, 211, 238, 0.35)',
    borderInner: 'rgba(250, 204, 21, 0.25)',
    fieldRing: 'rgba(34, 211, 238, 0.28)',
    fieldRingAccent: 'rgba(250, 204, 21, 0.22)',
    title: '#facc15',
    subtitle: '#cbd5e1',
    particles: ['#facc15', '#22d3ee', '#e879f9', '#fde047'],
  },
});

const dom = {
  canvas: document.getElementById('gameCanvas'),
  score: document.getElementById('scoreDisplay'),
  bestScore: document.getElementById('bestScoreDisplay'),
  startOverlay: document.getElementById('startOverlay'),
  startButton: document.getElementById('startButton'),
  menuButton: document.getElementById('menuButton'),
};

const ctx = dom.canvas ? dom.canvas.getContext('2d', { alpha: false }) : null;

const state = {
  phase: 'menu', // 'menu' | 'playing'
  score: 0,
  bestScore: 0,
  lastTimestamp: 0,
  deltaTime: 0,
  elapsedTime: 0,
  rafId: null,
  isRunning: false,
  particles: [],
};

/**
 * Configure the canvas backing store for crisp HiDPI rendering while keeping
 * all game coordinates in a fixed logical size (800 x 600).
 */
function configureCanvas() {
  if (!dom.canvas || !ctx) {
    return;
  }

  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr));
  dom.canvas.width = CONFIG.width * dpr;
  dom.canvas.height = CONFIG.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Clear the full logical canvas frame before drawing the next scene.
 */
function clearCanvas() {
  ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
}

/**
 * Create soft floating arcade particles for visual atmosphere on the canvas.
 */
function createAmbientParticles() {
  state.particles = Array.from({ length: CONFIG.ambientParticleCount }, (_, index) => {
    const color = CONFIG.colors.particles[index % CONFIG.colors.particles.length];
    return {
      x: Math.random() * CONFIG.width,
      y: Math.random() * CONFIG.height,
      radius: 1.5 + Math.random() * 2.8,
      speedY: 12 + Math.random() * 20,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 10 + Math.random() * 18,
      alpha: 0.22 + Math.random() * 0.45,
      color,
    };
  });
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
 * Switch UI between the Start Menu overlay and the active canvas arena.
 */
function setPhase(nextPhase) {
  state.phase = nextPhase;

  const isMenu = nextPhase === 'menu';

  if (dom.startOverlay) {
    dom.startOverlay.classList.toggle('is-hidden', !isMenu);
    dom.startOverlay.setAttribute('aria-hidden', String(!isMenu));
  }

  if (dom.menuButton) {
    dom.menuButton.hidden = isMenu;
  }

  if (isMenu && dom.startButton) {
    dom.startButton.focus({ preventScroll: true });
  } else if (!isMenu && dom.startButton && document.activeElement === dom.startButton) {
    dom.startButton.blur();
  }
}

/**
 * Advance simulation state by delta time (in seconds).
 * Full gameplay mechanics will be plugged in here in upcoming commits.
 */
function update(dt) {
  state.elapsedTime += dt;

  for (const p of state.particles) {
    p.y -= p.speedY * dt;
    p.x += Math.sin(state.elapsedTime * 1.1 + p.driftPhase) * p.driftAmp * dt;

    if (p.y < -p.radius * 2) {
      p.y = CONFIG.height + p.radius * 2;
      p.x = Math.random() * CONFIG.width;
    }

    if (p.x < -10) {
      p.x = CONFIG.width + 10;
    } else if (p.x > CONFIG.width + 10) {
      p.x = -10;
    }
  }
}

/**
 * Draw the vibrant gradient background and subtle neon grid.
 */
function drawArenaBackground() {
  const bgGradient = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  bgGradient.addColorStop(0, CONFIG.colors.bgTop);
  bgGradient.addColorStop(1, CONFIG.colors.bgBottom);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Soft center spotlight glow
  const glow = ctx.createRadialGradient(
    CONFIG.width / 2,
    CONFIG.height / 2,
    20,
    CONFIG.width / 2,
    CONFIG.height / 2,
    360
  );
  glow.addColorStop(0, 'rgba(124, 58, 237, 0.24)');
  glow.addColorStop(0.55, 'rgba(34, 211, 238, 0.08)');
  glow.addColorStop(1, 'rgba(9, 6, 27, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Subtle playfield grid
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
 * Render floating background particles for an inviting arcade feel.
 */
function drawAmbientParticles() {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Render inner decorative corner brackets around the arena.
 */
function drawArenaFrame() {
  ctx.save();
  ctx.strokeStyle = CONFIG.colors.borderOuter;
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, CONFIG.width - 28, CONFIG.height - 28);

  ctx.strokeStyle = CONFIG.colors.borderInner;
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, CONFIG.width - 40, CONFIG.height - 40);
  ctx.restore();
}

/**
 * Draw animated concentric magnetic pulse rings in the active canvas scene
 * to confirm smooth requestAnimationFrame rendering.
 */
function drawActiveScene() {
  const centerX = CONFIG.width / 2;
  const centerY = CONFIG.height / 2;

  ctx.save();

  for (let i = 0; i < 3; i += 1) {
    const progress = (state.elapsedTime * 0.45 + i / 3) % 1;
    const radius = 50 + progress * 170;
    const alpha = (1 - progress) * 0.45;

    ctx.strokeStyle = i % 2 === 0 ? CONFIG.colors.fieldRing : CONFIG.colors.fieldRingAccent;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  const pulse = 0.72 + 0.28 * Math.sin(state.elapsedTime * 3);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = CONFIG.colors.title;
  ctx.shadowColor = 'rgba(250, 204, 21, 0.35)';
  ctx.shadowBlur = 18;
  ctx.font = '900 36px system-ui, -apple-system, sans-serif';
  ctx.fillText('CANVAS READY', centerX, centerY - 18);

  ctx.shadowBlur = 0;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = CONFIG.colors.subtitle;
  ctx.font = '500 17px system-ui, -apple-system, sans-serif';
  ctx.fillText('60 FPS render loop active — player & coins next', centerX, centerY + 22);

  ctx.restore();
}

/**
 * Render the current frame to the 2D canvas.
 */
function render() {
  clearCanvas();
  drawArenaBackground();
  drawAmbientParticles();
  drawArenaFrame();

  if (state.phase === 'playing') {
    drawActiveScene();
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
  if (dom.startButton) {
    dom.startButton.addEventListener('click', () => {
      setPhase('playing');
    });
  }

  if (dom.menuButton) {
    dom.menuButton.addEventListener('click', () => {
      setPhase('menu');
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.phase !== 'menu') {
      setPhase('menu');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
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
