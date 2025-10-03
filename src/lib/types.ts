export type Cell = {
  hasBomb: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentBombs: number;
};

export type Grid = Cell[][];

export type GameStatus = 'LOBBY' | 'PLAYING' | 'WON' | 'LOST';

export type Position = {
  row: number;
  col: number;
};
