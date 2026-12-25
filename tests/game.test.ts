import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  createBricks,
  createInitialState,
  movePaddle,
  startGame,
  stepGame,
  togglePause,
} from '../src/engine/game.ts';

describe('PrismBreak engine', () => {
  it('clamps paddle movement within arena bounds', () => {
    const state = startGame(createInitialState());
    movePaddle(state, -100, DEFAULT_CONFIG);
    assert.equal(state.paddle.x, 0);

    movePaddle(state, DEFAULT_CONFIG.width + 100, DEFAULT_CONFIG);
    assert.equal(state.paddle.x, DEFAULT_CONFIG.width - state.paddle.width);
  });

  it('breaks bricks, increments score/combo, and advances level when cleared', () => {
    const state = startGame(createInitialState());
    const singleBrick = state.bricks[0];
    singleBrick.hp = 1;
    singleBrick.points = 40;
    state.bricks = [singleBrick];

    state.ball.x = singleBrick.x + singleBrick.width / 2;
    state.ball.y = singleBrick.y + singleBrick.height + state.ball.radius - 1;
    state.ball.vx = 0;
    state.ball.vy = -120;

    stepGame(state, 0.016, DEFAULT_CONFIG);
    assert.equal(state.score, 40);
    assert.equal(state.level, 2);
    assert.ok(state.bricks.length > 0);
  });

  it('decrements lives on miss and transitions to gameover at 0 lives', () => {
    const state = startGame(createInitialState());
    state.lives = 1;
    state.ball.y = DEFAULT_CONFIG.height + 20;
    state.ball.vy = 100;

    stepGame(state, 0.016, DEFAULT_CONFIG);
    assert.equal(state.lives, 0);
    assert.equal(state.status, 'gameover');

    togglePause(state);
    assert.equal(state.status, 'gameover');
  });

  it('spawns armored 2-HP bricks starting at level 2 and bounces off paddle', () => {
    const lvl2Bricks = createBricks(2, DEFAULT_CONFIG);
    assert.ok(lvl2Bricks.some((b) => b.hp === 2));

    const state = startGame(createInitialState());
    state.combo = 3;
    state.ball.x = state.paddle.x + state.paddle.width * 0.75;
    state.ball.y = state.paddle.y - state.ball.radius + 1;
    state.ball.vy = 200;

    stepGame(state, 0.016, DEFAULT_CONFIG);
    assert.ok(state.ball.vy < 0);
    assert.ok(state.ball.vx > 0);
    assert.equal(state.combo, 0);
  });
});
