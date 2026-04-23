import { MahjongTile, MahjongTileType } from "@/game/types/MahjongTile";

export const MAHJONG_TILE_TYPES: MahjongTileType[] = [
  'wan1', 'wan2', 'wan3', 'wan4', 'wan5', 'wan6', 'wan7', 'wan8', 'wan9',
  'tong1', 'tong2', 'tong3', 'tong4', 'tong5', 'tong6', 'tong7', 'tong8', 'tong9',
  'tiao1', 'tiao2', 'tiao3', 'tiao4', 'tiao5', 'tiao6', 'tiao7', 'tiao8', 'tiao9',
  'dong', 'nan', 'xi', 'bei',
  'zhong', 'fa', 'bai'
];

export class TileGenerator {
  static generateTiles(rows: number, cols: number): MahjongTile[] {
    const totalTiles = rows * cols;
    const pairCount = Math.floor(totalTiles / 2);
    
    const tiles: MahjongTile[] = [];
    let tileId = 0;

    for (let i = 0; i < pairCount; i++) {
      const tileType = MAHJONG_TILE_TYPES[i % MAHJONG_TILE_TYPES.length];
      
      for (let j = 0; j < 2; j++) {
        const row = Math.floor(tileId / cols);
        const col = tileId % cols;
        
        tiles.push({
          id: tileId,
          type: tileType,
          row,
          col,
          selected: false,
          eliminated: false
        });
        
        tileId++;
      }
    }

    if (totalTiles % 2 !== 0) {
      tiles.push({
        id: tileId,
        type: 'zhong',
        row: Math.floor(tileId / cols),
        col: tileId % cols,
        selected: false,
        eliminated: true
      });
    }

    this.shuffleTiles(tiles, rows, cols);

    return tiles;
  }

  static shuffleTiles(tiles: MahjongTile[], rows: number, cols: number): void {
    const activeTiles = tiles.filter(t => !t.eliminated);
    
    for (let i = activeTiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tempType = activeTiles[i].type;
      activeTiles[i].type = activeTiles[j].type;
      activeTiles[j].type = tempType;
    }
  }

  static shuffleRemainingTiles(tiles: MahjongTile[], rows: number, cols: number): void {
    const activeTiles = tiles.filter(t => !t.eliminated);
    const types = activeTiles.map(t => t.type);
    
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    
    activeTiles.forEach((tile, index) => {
      tile.type = types[index];
    });
  }
}
