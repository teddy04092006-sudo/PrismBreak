# PrismBreak

Neon brick-breaker arcade game built with **TypeScript**, **Vite**, and **HTML5 Canvas**.

## Gameplay

- **Move Paddle**: Mouse cursor or `A` / `D` / `←` / `→`
- **Pause / Resume**: `P`
- **Restart**: `R`

## Architecture

```mermaid
flowchart LR
  Input[Mouse & Keyboard] --> UI[src/main.ts Canvas Loop]
  UI --> Engine[src/engine/game.ts]
  Engine --> State[GameState: Paddle, Ball, Bricks]
  State --> UI
```

## Local Development & Tests

```bash
npm install
npm run dev
npm run build
npm test
```
