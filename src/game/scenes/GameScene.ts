import Phaser from "phaser";
import { MahjongTile, GameState, GameConfig, Path } from "@/game/types/MahjongTile";
import { TileGenerator } from "@/game/utils/TileGenerator";
import { PathFinder } from "@/game/utils/PathFinder";

export class GameScene extends Phaser.Scene {
  private gameConfig!: GameConfig;
  private gameState!: GameState;
  private tiles: MahjongTile[] = [];
  private tileSprites: Map<number, Phaser.GameObjects.Sprite> = new Map();
  private pathFinder!: PathFinder;
  
  private scoreText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Rectangle;
  private pauseText!: Phaser.GameObjects.Text;
  private resumeBtnBg!: Phaser.GameObjects.Rectangle;
  private resumeText!: Phaser.GameObjects.Text;
  private backBtnBg!: Phaser.GameObjects.Rectangle;
  private backText!: Phaser.GameObjects.Text;
  private isPaused: boolean = false;
  private timerEvent!: Phaser.Time.TimerEvent;
  
  private tileWidth: number = 64;
  private tileHeight: number = 80;
  private gridOffsetX: number = 0;
  private gridOffsetY: number = 100;

  constructor() {
    super({ key: "GameScene" });
  }

  init(data: { level: number }): void {
    const level = data.level || 1;
    this.gameConfig = this.getLevelConfig(level);
  }

  private getLevelConfig(level: number): GameConfig {
    const baseRows = 6;
    const baseCols = 8;
    const baseTime = 180;

    return {
      rows: baseRows + Math.floor(level / 2),
      cols: baseCols + Math.floor(level / 3),
      level,
      timeLimit: Math.max(60, baseTime - (level - 1) * 10)
    };
  }

  create(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    // 创建渐变背景
    const graphics = this.add.graphics();
    graphics.fillStyle(0x2c3e50, 1);
    graphics.fillRect(0, 0, width, height);

    // 添加装饰性图案
    const pattern = this.add.graphics();
    pattern.fillStyle(0x8B0000, 0.05);
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 30 + Math.random() * 80;
      pattern.fillRect(x, y, size, size);
    }

    this.createUI();
    this.initGame();
    this.createPauseOverlay();
  }

  private createUI(): void {
    const width = this.scale.width;

    const uiBg = this.add.rectangle(width / 2, 40, width, 80, 0x2c3e50, 0.9);

    this.levelText = this.add.text(100, 40, `关卡: 1`, {
      fontSize: "24px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    this.timeText = this.add.text(width / 2, 40, `时间: 180秒`, {
      fontSize: "24px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    this.scoreText = this.add.text(width - 100, 40, `分数: 0`, {
      fontSize: "24px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    this.createButtons();
  }

  private createButtons(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const buttonY = height - 60;

    const shuffleBtnBg = this.add.rectangle(width / 2 - 200, buttonY, 140, 50, 0x8B0000)
      .setStrokeStyle(2, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.shuffleTiles())
      .on("pointerover", () => shuffleBtnBg.setFillStyle(0xA52A2A))
      .on("pointerout", () => shuffleBtnBg.setFillStyle(0x8B0000));

    this.add.text(width / 2 - 200, buttonY, "重排", {
      fontSize: "22px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    const hintBtnBg = this.add.rectangle(width / 2, buttonY, 140, 50, 0x8B0000)
      .setStrokeStyle(2, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.showHint())
      .on("pointerover", () => hintBtnBg.setFillStyle(0xA52A2A))
      .on("pointerout", () => hintBtnBg.setFillStyle(0x8B0000));

    this.add.text(width / 2, buttonY, "提示", {
      fontSize: "22px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    const pauseBtnBg = this.add.rectangle(width / 2 + 200, buttonY, 140, 50, 0x8B0000)
      .setStrokeStyle(2, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.togglePause())
      .on("pointerover", () => pauseBtnBg.setFillStyle(0xA52A2A))
      .on("pointerout", () => pauseBtnBg.setFillStyle(0x8B0000));

    this.add.text(width / 2 + 200, buttonY, "暂停", {
      fontSize: "22px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);
  }

  private createPauseOverlay(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.pauseOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
    this.pauseOverlay.setVisible(false);
    this.pauseOverlay.setDepth(100);

    this.pauseText = this.add.text(width / 2, height / 2 - 100, "游戏暂停", {
      fontSize: "64px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5).setVisible(false).setDepth(101);

    this.resumeBtnBg = this.add.rectangle(width / 2, height / 2, 200, 60, 0x8B0000)
      .setStrokeStyle(3, 0xFFD700)
      .setInteractive()
      .setVisible(false)
      .setDepth(101)
      .on("pointerdown", () => this.togglePause())
      .on("pointerover", () => this.resumeBtnBg.setFillStyle(0xA52A2A))
      .on("pointerout", () => this.resumeBtnBg.setFillStyle(0x8B0000));

    this.resumeText = this.add.text(width / 2, height / 2, "继续游戏", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5).setVisible(false).setDepth(102);

    this.backBtnBg = this.add.rectangle(width / 2, height / 2 + 100, 200, 60, 0x2c3e50)
      .setStrokeStyle(2, 0xFFD700)
      .setInteractive()
      .setVisible(false)
      .setDepth(101)
      .on("pointerdown", () => {
        this.goToStart();
      })
      .on("pointerover", () => this.backBtnBg.setFillStyle(0x34495e))
      .on("pointerout", () => this.backBtnBg.setFillStyle(0x2c3e50));

    this.backText = this.add.text(width / 2, height / 2 + 100, "返回主页", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0.5).setVisible(false).setDepth(102);
  }

  private goToStart(): void {
    if (this.timerEvent) {
      this.timerEvent.destroy();
    }
    this.scene.start("StartScene");
  }

  private togglePause(): void {
    this.isPaused = !this.isPaused;
    
    this.pauseOverlay.setVisible(this.isPaused);
    this.pauseText.setVisible(this.isPaused);
    this.resumeBtnBg.setVisible(this.isPaused);
    this.resumeText.setVisible(this.isPaused);
    this.backBtnBg.setVisible(this.isPaused);
    this.backText.setVisible(this.isPaused);

    if (this.timerEvent) {
      if (this.isPaused) {
        this.timerEvent.paused = true;
      } else {
        this.timerEvent.paused = false;
      }
    }
  }

  private initGame(): void {
    this.gameState = {
      score: 0,
      time: this.gameConfig.timeLimit,
      level: this.gameConfig.level,
      isPaused: false,
      isGameOver: false,
      isVictory: false,
      selectedTiles: [],
      tiles: [],
      shuffleCount: 3,
      hintCount: 3
    };

    this.tiles = TileGenerator.generateTiles(this.gameConfig.rows, this.gameConfig.cols);
    this.pathFinder = new PathFinder(this.tiles, this.gameConfig.rows, this.gameConfig.cols);

    this.calculateGridOffset();
    this.createTileSprites();
    this.updateUI();
    this.startTimer();
  }

  private calculateGridOffset(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    const gridWidth = this.gameConfig.cols * this.tileWidth;
    const gridHeight = this.gameConfig.rows * this.tileHeight;

    this.gridOffsetX = (width - gridWidth) / 2 + this.tileWidth / 2;
    this.gridOffsetY = (height - gridHeight) / 2 + this.tileHeight / 2;
  }

  private createTileSprites(): void {
    this.tileSprites.clear();

    this.tiles.forEach(tile => {
      if (!tile.eliminated) {
        const x = this.gridOffsetX + tile.col * this.tileWidth;
        const y = this.gridOffsetY + tile.row * this.tileHeight;

        // 创建容器
        const container = this.add.container(x, y);
        
        // 在容器本地坐标 (0, 0) 处创建元素
        const tileBg = this.add.rectangle(0, 0, this.tileWidth - 4, this.tileHeight - 4, 0xFFFFFF)
          .setStrokeStyle(2, 0x8B4513);

        const tileText = this.getTileDisplayText(tile.type);
        const textColor = this.getTileColor(tile.type);

        const text = this.add.text(0, 0, tileText, {
          fontSize: "24px",
          fontFamily: "Microsoft YaHei, sans-serif",
          color: textColor,
        }).setOrigin(0.5);

        // 将元素添加到容器
        container.add([tileBg, text]);
        container.setSize(this.tileWidth, this.tileHeight);
        container.setInteractive({ useHandCursor: true });
        container.setData("tileId", tile.id);

        container.on("pointerdown", () => {
          if (!this.isPaused && !this.gameState.isGameOver && !this.gameState.isVictory) {
            this.onTileClick(tile);
          }
        });

        this.tileSprites.set(tile.id, {
          container,
          tileBg,
          text
        } as any);
      }
    });
  }

  private getTileDisplayText(type: string): string {
    const match = type.match(/(wan|tong|tiao)(\d)/);
    if (match) {
      const prefixMap: Record<string, string> = {
        'wan': '万',
        'tong': '筒',
        'tiao': '条'
      };
      return `${match[2]}${prefixMap[match[1]]}`;
    }

    const fengMap: Record<string, string> = {
      'dong': '东',
      'nan': '南',
      'xi': '西',
      'bei': '北'
    };
    if (fengMap[type]) {
      return fengMap[type];
    }

    const jianMap: Record<string, string> = {
      'zhong': '中',
      'fa': '发',
      'bai': '白'
    };
    if (jianMap[type]) {
      return jianMap[type];
    }

    return type;
  }

  private getTileColor(type: string): string {
    if (type.startsWith('wan')) return '#FF0000';
    if (type.startsWith('tong')) return '#0000FF';
    if (type.startsWith('tiao')) return '#008000';
    if (['dong', 'nan', 'xi', 'bei'].includes(type)) return '#8B0000';
    if (['zhong', 'fa', 'bai'].includes(type)) return '#FF0000';
    return '#000000';
  }

  private onTileClick(tile: MahjongTile): void {
    if (tile.eliminated || tile.selected) {
      return;
    }

    if (this.gameState.selectedTiles.length === 0) {
      this.selectTile(tile);
    } else if (this.gameState.selectedTiles.length === 1) {
      const firstTile = this.gameState.selectedTiles[0];
      
      if (firstTile.id === tile.id) {
        return;
      }

      if (firstTile.type === tile.type) {
        const path = this.pathFinder.canConnect(firstTile, tile);
        
        if (path) {
          this.eliminateTiles(firstTile, tile, path);
        } else {
          this.deselectAllTiles();
          this.selectTile(tile);
        }
      } else {
        this.deselectAllTiles();
        this.selectTile(tile);
      }
    }
  }

  private selectTile(tile: MahjongTile): void {
    tile.selected = true;
    this.gameState.selectedTiles.push(tile);

    const sprite = this.tileSprites.get(tile.id);
    if (sprite) {
      (sprite as any).tileBg.setStrokeStyle(4, 0xFFD700);
      (sprite as any).container.setScale(1.1);
    }
  }

  private deselectAllTiles(): void {
    this.gameState.selectedTiles.forEach(tile => {
      tile.selected = false;
      const sprite = this.tileSprites.get(tile.id);
      if (sprite) {
        (sprite as any).tileBg.setStrokeStyle(2, 0x8B4513);
        (sprite as any).container.setScale(1);
      }
    });
    this.gameState.selectedTiles = [];
  }

  private eliminateTiles(tile1: MahjongTile, tile2: MahjongTile, path: Path): void {
    this.deselectAllTiles();

    tile1.eliminated = true;
    tile2.eliminated = true;

    const points = path.points.map(p => ({
      x: this.gridOffsetX + (p.x - 1) * this.tileWidth,
      y: this.gridOffsetY + (p.y - 1) * this.tileHeight
    }));

    const graphics = this.add.graphics();
    graphics.lineStyle(4, 0xFFD700, 1);
    
    if (points.length > 0) {
      graphics.beginPath();
      graphics.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        graphics.lineTo(points[i].x, points[i].y);
      }
      graphics.strokePath();
    }

    this.gameState.score += 100;
    this.updateUI();

    this.tweens.add({
      targets: [this.tileSprites.get(tile1.id)?.container, this.tileSprites.get(tile2.id)?.container],
      alpha: 0,
      scale: 0.5,
      duration: 300,
      onComplete: () => {
        const sprite1 = this.tileSprites.get(tile1.id);
        const sprite2 = this.tileSprites.get(tile2.id);
        
        if (sprite1) (sprite1 as any).container.destroy();
        if (sprite2) (sprite2 as any).container.destroy();
        
        this.tileSprites.delete(tile1.id);
        this.tileSprites.delete(tile2.id);
        
        graphics.destroy();

        this.pathFinder = new PathFinder(this.tiles, this.gameConfig.rows, this.gameConfig.cols);
        this.checkGameState();
      }
    });
  }

  private checkGameState(): void {
    const remainingTiles = this.tiles.filter(t => !t.eliminated);
    
    if (remainingTiles.length === 0) {
      this.gameState.isVictory = true;
      this.timerEvent?.destroy();
      this.time.delayedCall(500, () => {
        this.scene.start("VictoryScene", {
          score: this.gameState.score,
          level: this.gameState.level,
          time: this.gameState.time
        });
      });
      return;
    }

    if (!this.pathFinder.hasValidMoves(this.tiles)) {
      this.showNoMovesNotification();
    }
  }

  private showNoMovesNotification(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    const notification = this.add.text(width / 2, height / 2, "没有可消除的牌了！\n请使用重排功能", {
      fontSize: "36px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
      backgroundColor: "#2c3e50",
      padding: { x: 20, y: 20 },
      align: "center"
    }).setOrigin(0.5).setDepth(50);

    this.time.delayedCall(3000, () => {
      notification.destroy();
    });
  }

  private shuffleTiles(): void {
    if (this.gameState.shuffleCount <= 0) {
      this.showNotification("重排次数已用完！");
      return;
    }

    this.gameState.shuffleCount--;
    this.deselectAllTiles();

    TileGenerator.shuffleRemainingTiles(this.tiles, this.gameConfig.rows, this.gameConfig.cols);

    this.tiles.forEach(tile => {
      if (!tile.eliminated) {
        const sprite = this.tileSprites.get(tile.id);
        if (sprite) {
          const newText = this.getTileDisplayText(tile.type);
          const newColor = this.getTileColor(tile.type);
          (sprite as any).text.setText(newText);
          (sprite as any).text.setColor(newColor);
        }
      }
    });

    this.pathFinder = new PathFinder(this.tiles, this.gameConfig.rows, this.gameConfig.cols);
    this.showNotification("牌已重排！");
  }

  private showHint(): void {
    if (this.gameState.hintCount <= 0) {
      this.showNotification("提示次数已用完！");
      return;
    }

    const hint = this.pathFinder.findHint(this.tiles);
    if (!hint) {
      this.showNotification("没有可消除的牌！");
      return;
    }

    this.gameState.hintCount--;

    const sprite1 = this.tileSprites.get(hint.tile1.id);
    const sprite2 = this.tileSprites.get(hint.tile2.id);

    if (sprite1 && sprite2) {
      this.tweens.add({
        targets: [(sprite1 as any).tileBg, (sprite2 as any).tileBg],
        strokeColor: { from: 0x8B4513, to: 0x00FF00 },
        duration: 500,
        yoyo: true,
        repeat: 2
      });
    }
  }

  private showNotification(message: string): void {
    const width = this.scale.width;
    const height = this.scale.height;

    const notification = this.add.text(width / 2, height / 2 - 150, message, {
      fontSize: "32px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
      backgroundColor: "#2c3e50",
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setDepth(50);

    this.time.delayedCall(2000, () => {
      notification.destroy();
    });
  }

  private startTimer(): void {
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: () => {
        if (!this.isPaused && !this.gameState.isGameOver && !this.gameState.isVictory) {
          this.gameState.time--;
          this.updateUI();

          if (this.gameState.time <= 0) {
            this.gameState.isGameOver = true;
            this.timerEvent?.destroy();
            this.scene.start("GameOverScene", {
              score: this.gameState.score,
              level: this.gameState.level
            });
          }
        }
      },
      loop: true
    });
  }

  private updateUI(): void {
    this.levelText.setText(`关卡: ${this.gameState.level}`);
    this.timeText.setText(`时间: ${this.gameState.time}秒`);
    this.scoreText.setText(`分数: ${this.gameState.score}`);

    if (this.gameState.time <= 30) {
      this.timeText.setColor("#FF0000");
    } else {
      this.timeText.setColor("#FFFFFF");
    }
  }
}
