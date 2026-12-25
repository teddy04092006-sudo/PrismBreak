import './style.css';
import {
  DEFAULT_CONFIG,
  createInitialState,
  movePaddle,
  startGame,
  stepGame,
  togglePause,
} from './engine/game';
import type { GameState } from './engine/types';

const STORAGE_KEY = 'prism-break-best';

const canvas = document.getElementById('arena') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const scoreEl = document.getElementById('score')!;
const levelEl = document.getElementById('level')!;
const livesEl = document.getElementById('lives')!;
const bestEl = document.getElementById('best')!;
const overlay = document.getElementById('overlay')!;
const overlayTitle = document.getElementById('overlay-title')!;
const overlayDesc = document.getElementById('overlay-desc')!;
const startBtn = document.getElementById('start-btn') as HTMLButtonElement;

let state: GameState = createInitialState(DEFAULT_CONFIG, Number(localStorage.getItem(STORAGE_KEY) || '0'));
const keys = new Set<string>();

function syncHud(): void {
  scoreEl.textContent = String(state.score);
  levelEl.textContent = String(state.level);
  livesEl.textContent = String(state.lives);
  bestEl.textContent = String(state.bestScore);
  localStorage.setItem(STORAGE_KEY, String(state.bestScore));

  if (state.status === 'idle') {
    overlay.classList.remove('hidden');
  } else if (state.status === 'paused') {
    overlayTitle.textContent = 'GAME PAUSED';
    overlayDesc.textContent = 'Press P or click Resume to continue.';
    startBtn.textContent = 'Resume';
    overlay.classList.remove('hidden');
  } else if (state.status === 'gameover') {
    overlayTitle.textContent = 'GAME OVER';
    overlayDesc.textContent = `Final Score: ${state.score} (Level ${state.level}).`;
    startBtn.textContent = 'Play Again';
    overlay.classList.remove('hidden');
  } else {
    overlay.classList.add('hidden');
  }
}

function render(): void {
  ctx.clearRect(0, 0, DEFAULT_CONFIG.width, DEFAULT_CONFIG.height);

  for (const b of state.bricks) {
    ctx.globalAlpha = b.hp > 1 ? 1 : 0.85;
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.width, b.height);
    if (b.hp > 1) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x + 1, b.y + 1, b.width - 2, b.height - 2);
    }
  }
  ctx.globalAlpha = 1;

  // Paddle
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(state.paddle.x, state.paddle.y, state.paddle.width, state.paddle.height);

  // Ball
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, state.ball.radius, 0, Math.PI * 2);
  ctx.fill();
}

startBtn.addEventListener('click', () => {
  if (state.status === 'paused') togglePause(state);
  else state = startGame(state, DEFAULT_CONFIG);
  syncHud();
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const mx = (e.clientX - rect.left) * scaleX;
  movePaddle(state, mx - state.paddle.width / 2, DEFAULT_CONFIG);
});

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const tx = (e.touches[0].clientX - rect.left) * scaleX;
  movePaddle(state, tx - state.paddle.width / 2, DEFAULT_CONFIG);
}, { passive: false });

window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyP') {
    togglePause(state);
    syncHud();
  } else if (e.code === 'KeyR') {
    state = startGame(state, DEFAULT_CONFIG);
    syncHud();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

let lastTime = performance.now();
function loop(now: number): void {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  if (state.status === 'running') {
    if (keys.has('KeyA') || keys.has('ArrowLeft')) {
      movePaddle(state, state.paddle.x - state.paddle.speed * dt, DEFAULT_CONFIG);
    }
    if (keys.has('KeyD') || keys.has('ArrowRight')) {
      movePaddle(state, state.paddle.x + state.paddle.speed * dt, DEFAULT_CONFIG);
    }
    stepGame(state, dt, DEFAULT_CONFIG);
    syncHud();
  }

  render();
  requestAnimationFrame(loop);
}

syncHud();
requestAnimationFrame(loop);
