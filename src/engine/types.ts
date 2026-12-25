export type GameStatus = 'idle' | 'running' | 'paused' | 'gameover';

export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
}

export interface Brick {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  points: number;
  color: string;
}

export interface GameConfig {
  width: number;
  height: number;
  initialLives: number;
}

export interface GameState {
  status: GameStatus;
  score: number;
  bestScore: number;
  level: number;
  lives: number;
  combo: number;
  paddle: Paddle;
  ball: Ball;
  bricks: Brick[];
}
