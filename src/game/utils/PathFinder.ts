import { MahjongTile, Path, PathPoint } from "@/game/types/MahjongTile";

export class PathFinder {
  private grid: (MahjongTile | null)[][];
  private rows: number;
  private cols: number;

  constructor(tiles: MahjongTile[], rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    this.grid = this.createGrid(tiles, rows, cols);
  }

  private createGrid(tiles: MahjongTile[], rows: number, cols: number): (MahjongTile | null)[][] {
    const grid: (MahjongTile | null)[][] = [];
    
    for (let r = 0; r < rows + 2; r++) {
      grid[r] = [];
      for (let c = 0; c < cols + 2; c++) {
        grid[r][c] = null;
      }
    }
    
    tiles.forEach(tile => {
      if (!tile.eliminated) {
        grid[tile.row + 1][tile.col + 1] = tile;
      }
    });
    
    return grid;
  }

  isAdjacent(tile1: MahjongTile, tile2: MahjongTile): boolean {
    const r1 = tile1.row + 1;
    const c1 = tile1.col + 1;
    const r2 = tile2.row + 1;
    const c2 = tile2.col + 1;

    return (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1);
  }

  canConnect(tile1: MahjongTile, tile2: MahjongTile): Path | null {
    if (tile1.type !== tile2.type || tile1.eliminated || tile2.eliminated) {
      return null;
    }

    if (tile1.id === tile2.id) {
      return null;
    }

    const r1 = tile1.row + 1;
    const c1 = tile1.col + 1;
    const r2 = tile2.row + 1;
    const c2 = tile2.col + 1;

    const straightPath = this.checkStraightLine(r1, c1, r2, c2);
    if (straightPath) {
      return straightPath;
    }

    const oneTurnPath = this.checkOneTurn(r1, c1, r2, c2);
    if (oneTurnPath) {
      return oneTurnPath;
    }

    const twoTurnPath = this.checkTwoTurns(r1, c1, r2, c2);
    if (twoTurnPath) {
      return twoTurnPath;
    }

    return null;
  }

  private checkStraightLine(r1: number, c1: number, r2: number, c2: number): Path | null {
    if (r1 !== r2 && c1 !== c2) {
      return null;
    }

    if (r1 === r2) {
      const minCol = Math.min(c1, c2);
      const maxCol = Math.max(c1, c2);
      
      for (let c = minCol + 1; c < maxCol; c++) {
        if (this.grid[r1][c] !== null) {
          return null;
        }
      }
      
      return {
        points: [
          { x: c1, y: r1 },
          { x: c2, y: r2 }
        ],
        turnCount: 0
      };
    } else {
      const minRow = Math.min(r1, r2);
      const maxRow = Math.max(r1, r2);
      
      for (let r = minRow + 1; r < maxRow; r++) {
        if (this.grid[r][c1] !== null) {
          return null;
        }
      }
      
      return {
        points: [
          { x: c1, y: r1 },
          { x: c2, y: r2 }
        ],
        turnCount: 0
      };
    }
  }

  private checkOneTurn(r1: number, c1: number, r2: number, c2: number): Path | null {
    if (r1 === r2 || c1 === c2) {
      return null;
    }

    if (this.grid[r1][c2] === null) {
      const path1 = this.checkStraightLine(r1, c1, r1, c2);
      const path2 = this.checkStraightLine(r1, c2, r2, c2);
      
      if (path1 && path2) {
        return {
          points: [
            { x: c1, y: r1 },
            { x: c2, y: r1 },
            { x: c2, y: r2 }
          ],
          turnCount: 1
        };
      }
    }

    if (this.grid[r2][c1] === null) {
      const path1 = this.checkStraightLine(r1, c1, r2, c1);
      const path2 = this.checkStraightLine(r2, c1, r2, c2);
      
      if (path1 && path2) {
        return {
          points: [
            { x: c1, y: r1 },
            { x: c1, y: r2 },
            { x: c2, y: r2 }
          ],
          turnCount: 1
        };
      }
    }

    return null;
  }

  private checkTwoTurns(r1: number, c1: number, r2: number, c2: number): Path | null {
    for (let c = 0; c < this.cols + 2; c++) {
      if (c !== c1 && c !== c2 && this.grid[r1][c] === null && this.grid[r2][c] === null) {
        const path1 = this.checkStraightLine(r1, c1, r1, c);
        const path2 = this.checkOneTurn(r1, c, r2, c2);
        
        if (path1 && path2) {
          return {
            points: [
              { x: c1, y: r1 },
              { x: c, y: r1 },
              ...path2.points.slice(1)
            ],
            turnCount: 2
          };
        }
      }
    }

    for (let r = 0; r < this.rows + 2; r++) {
      if (r !== r1 && r !== r2 && this.grid[r][c1] === null && this.grid[r][c2] === null) {
        const path1 = this.checkStraightLine(r1, c1, r, c1);
        const path2 = this.checkOneTurn(r, c1, r2, c2);
        
        if (path1 && path2) {
          return {
            points: [
              { x: c1, y: r1 },
              { x: c1, y: r },
              ...path2.points.slice(1)
            ],
            turnCount: 2
          };
        }
      }
    }

    return null;
  }

  findHint(tiles: MahjongTile[]): { tile1: MahjongTile; tile2: MahjongTile } | null {
    const activeTiles = tiles.filter(t => !t.eliminated);
    
    for (let i = 0; i < activeTiles.length; i++) {
      for (let j = i + 1; j < activeTiles.length; j++) {
        if (activeTiles[i].type === activeTiles[j].type) {
          if (this.canConnect(activeTiles[i], activeTiles[j])) {
            return {
              tile1: activeTiles[i],
              tile2: activeTiles[j]
            };
          }
        }
      }
    }
    
    return null;
  }

  hasValidMoves(tiles: MahjongTile[]): boolean {
    return this.findHint(tiles) !== null;
  }
}
