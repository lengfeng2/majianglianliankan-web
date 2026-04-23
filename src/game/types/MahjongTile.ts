export type MahjongTileType = 
  | 'wan1' | 'wan2' | 'wan3' | 'wan4' | 'wan5' | 'wan6' | 'wan7' | 'wan8' | 'wan9'
  | 'tong1' | 'tong2' | 'tong3' | 'tong4' | 'tong5' | 'tong6' | 'tong7' | 'tong8' | 'tong9'
  | 'tiao1' | 'tiao2' | 'tiao3' | 'tiao4' | 'tiao5' | 'tiao6' | 'tiao7' | 'tiao8' | 'tiao9'
  | 'dong' | 'nan' | 'xi' | 'bei'
  | 'zhong' | 'fa' | 'bai';

export interface MahjongTile {
  id: number;
  type: MahjongTileType;
  row: number;
  col: number;
  selected: boolean;
  eliminated: boolean;
}

export interface GameConfig {
  rows: number;
  cols: number;
  level: number;
  timeLimit: number;
}

export interface GameState {
  score: number;
  time: number;
  level: number;
  isPaused: boolean;
  isGameOver: boolean;
  isVictory: boolean;
  selectedTiles: MahjongTile[];
  tiles: MahjongTile[];
  shuffleCount: number;
  hintCount: number;
}

export interface PathPoint {
  x: number;
  y: number;
}

export interface Path {
  points: PathPoint[];
  turnCount: number;
}
