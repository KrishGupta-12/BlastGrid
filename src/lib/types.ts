export enum CellType {
  EMPTY,
  SOFT_OBSTACLE,
  HARD_OBSTACLE,
}

export type Grid = CellType[][];
