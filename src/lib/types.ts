export enum CellType {
  EMPTY = 0,
  // Obstacles are removed for now in the new game mode
}

export type Grid = CellType[][];

export type Position = {
  x: number;
  y: number;
};

export type Player = {
  position: Position;
  speed: number;
  lives: number;
  isAlive: boolean;
  level: number;
  xp: number;
  attackSpeed: number; // Attacks per second
  attackDamage: number;
  projectileSpeed: number;
};

export type Enemy = {
  id: string;
  position: Position;
  isAlive: boolean;
  health: number;
};

export type Projectile = {
  id: string;
  position: Position;
  velocity: Position;
  damage: number;
};

export type ExperienceOrb = {
  id: string;
  position: Position;
  value: number;
};

export type Upgrade = {
  id: string;
  title: string;
  description: string;
  apply: (player: Player) => Player;
};

export type GameStatus = 'LOBBY' | 'PLAYING' | 'LEVEL_UP' | 'GAME_OVER';
