import type { Brick, GameConfig, GameState } from './types';

export const DEFAULT_CONFIG: GameConfig = {
  width: 760,
  height: 520,
  initialLives: 3,
};

const ROW_COLORS = ['#f43f5e', '#f59e0b', '#10b981', '#38bdf8', '#818cf8'];

export function createBricks(level: number, config: GameConfig = DEFAULT_CONFIG): Brick[] {
  const rows = Math.min(6, 4 + Math.floor((level - 1) / 2));
  const cols = 10;
  const padding = 8;
  const marginX = 36;
  const topY = 54;
  const brickWidth = (config.width - marginX * 2 - padding * (cols - 1)) / cols;
  const brickHeight = 20;

  const bricks: Brick[] = [];
  let id = 1;
  for (let r = 0; r < rows; r++) {
    const isArmored = level >= 2 && r === 0;
    const hp = isArmored ? 2 : 1;
    for (let c = 0; c < cols; c++) {
      bricks.push({
        id: id++,
        x: marginX + c * (brickWidth + padding),
        y: topY + r * (brickHeight + padding),
        width: brickWidth,
        height: brickHeight,
        hp,
        maxHp: hp,
        points: (rows - r) * 10 * hp,
        color: ROW_COLORS[r % ROW_COLORS.length],
      });
    }
  }
  return bricks;
}

function createBallAndPaddle(level: number, config: GameConfig) {
  const paddleWidth = Math.max(82, 118 - (level - 1) * 5);
  const speed = 340 + (level - 1) * 28;
  const paddle = {
    x: (config.width - paddleWidth) / 2,
    y: config.height - 34,
    width: paddleWidth,
    height: 12,
    speed: 540,
  };
  const ball = {
    x: config.width / 2,
    y: paddle.y - 10,
    vx: speed * 0.6,
    vy: -speed * 0.8,
    radius: 7,
    speed,
  };
  return { paddle, ball };
}

export function createInitialState(config: GameConfig = DEFAULT_CONFIG, bestScore = 0): GameState {
  const { paddle, ball } = createBallAndPaddle(1, config);
  return {
    status: 'idle',
    score: 0,
    bestScore,
    level: 1,
    lives: config.initialLives,
    combo: 0,
    paddle,
    ball,
    bricks: createBricks(1, config),
  };
}

export function startGame(state: GameState, config: GameConfig = DEFAULT_CONFIG): GameState {
  const best = Math.max(state.bestScore, state.score);
  const next = createInitialState(config, best);
  next.status = 'running';
  return next;
}

export function togglePause(state: GameState): void {
  if (state.status === 'running') state.status = 'paused';
  else if (state.status === 'paused') state.status = 'running';
}

export function movePaddle(state: GameState, targetX: number, config: GameConfig = DEFAULT_CONFIG): void {
  const maxX = config.width - state.paddle.width;
  state.paddle.x = Math.min(Math.max(targetX, 0), maxX);
}

export function stepGame(state: GameState, dt: number, config: GameConfig = DEFAULT_CONFIG): void {
  if (state.status !== 'running') return;
  const clampedDt = Math.min(Math.max(dt, 0), 0.05);
  const { ball, paddle } = state;

  ball.x += ball.vx * clampedDt;
  ball.y += ball.vy * clampedDt;

  // Wall collisions
  if (ball.x - ball.radius <= 0) {
    ball.x = ball.radius;
    ball.vx = Math.abs(ball.vx);
  } else if (ball.x + ball.radius >= config.width) {
    ball.x = config.width - ball.radius;
    ball.vx = -Math.abs(ball.vx);
  }
  if (ball.y - ball.radius <= 0) {
    ball.y = ball.radius;
    ball.vy = Math.abs(ball.vy);
  }

  // Paddle collision
  if (
    ball.vy > 0 &&
    ball.y + ball.radius >= paddle.y &&
    ball.y - ball.radius <= paddle.y + paddle.height &&
    ball.x >= paddle.x - ball.radius &&
    ball.x <= paddle.x + paddle.width + ball.radius
  ) {
    const hitOffset = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
    const bounceAngle = Math.max(-1.15, Math.min(1.15, hitOffset * 1.1));
    ball.vx = Math.sin(bounceAngle) * ball.speed;
    ball.vy = -Math.cos(bounceAngle) * ball.speed;
    ball.y = paddle.y - ball.radius;
    state.combo = 0;
  }

  // Brick collisions
  for (let i = 0; i < state.bricks.length; i++) {
    const b = state.bricks[i];
    const closestX = Math.max(b.x, Math.min(ball.x, b.x + b.width));
    const closestY = Math.max(b.y, Math.min(ball.y, b.y + b.height));
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;

    if (dx * dx + dy * dy <= ball.radius * ball.radius) {
      if (Math.abs(dx) > Math.abs(dy)) {
        ball.vx = -ball.vx;
      } else {
        ball.vy = -ball.vy;
      }
      b.hp -= 1;
      if (b.hp <= 0) {
        state.combo += 1;
        state.score += b.points + (state.combo - 1) * 5;
        state.bestScore = Math.max(state.bestScore, state.score);
        state.bricks.splice(i, 1);
      }
      break;
    }
  }

  // Level cleared
  if (state.bricks.length === 0) {
    state.level += 1;
    state.combo = 0;
    const reset = createBallAndPaddle(state.level, config);
    state.paddle = reset.paddle;
    state.ball = reset.ball;
    state.bricks = createBricks(state.level, config);
    return;
  }

  // Bottom miss
  if (ball.y - ball.radius > config.height) {
    state.lives = Math.max(0, state.lives - 1);
    state.combo = 0;
    if (state.lives === 0) {
      state.status = 'gameover';
    } else {
      const reset = createBallAndPaddle(state.level, config);
      state.paddle = reset.paddle;
      state.ball = reset.ball;
    }
  }
}
