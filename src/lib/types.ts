export enum CellType {
  EMPTY = 0,
  SOFT_OBSTACLE = 1,
  HARD_OBSTACLE = 2,
  BOMB = 3,
  EXPLOSION = 4,
  POWERUP_BOMB_RADIUS = 5,
  POWERUP_SPEED = 6,
  POWERUP_REMOTE_DETONATION = 7,
}

export type Grid = CellType[][];

export type Position = {
  x: number;
  y: number;
};

export type Player = {
  position: Position;
  speed: number;
  bombRadius: number;
  hasRemoteDetonation: boolean;
  lives: number;
  isAlive: boolean;
};

export type Enemy = {
  id: string;
  position: Position;
  isAlive: boolean;
};

export type Bomb = {
  id: number;
  position: Position;
  radius: number;
  timer: number;
};

export type Explosion = {
  id: number;
  position: Position;
  timer: number;
}

export type GameStatus = 'LOBBY' | 'PLAYING' | 'LEVEL_CLEARED' | 'GAME_OVER';
