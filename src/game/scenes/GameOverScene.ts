import Phaser from "phaser";
import { GameStorage } from "@/game/utils/GameStorage";

export class GameOverScene extends Phaser.Scene {
  private score!: number;
  private level!: number;

  constructor() {
    super({ key: "GameOverScene" });
  }

  init(data: { score: number; level: number }): void {
    this.score = data.score || 0;
    this.level = data.level || 1;
  }

  create(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.add.image(width / 2, height / 2, "background").setDisplaySize(width, height);

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

    const titleText = this.add.text(width / 2, height / 4, "游戏结束", {
      fontSize: "72px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FF0000",
      stroke: "#8B0000",
      strokeThickness: 6
    }).setOrigin(0.5);

    const levelText = this.add.text(width / 2, height / 2 - 80, `关卡: ${this.level}`, {
      fontSize: "36px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    const scoreText = this.add.text(width / 2, height / 2 - 30, `得分: ${this.score}`, {
      fontSize: "48px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    const highestScore = GameStorage.getHighestScore();
    const highestScoreText = this.add.text(width / 2, height / 2 + 30, `历史最高: ${highestScore}`, {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#CCCCCC",
    }).setOrigin(0.5);

    const restartBtnBg = this.add.rectangle(width / 2 - 150, height / 2 + 120, 220, 70, 0x8B0000)
      .setStrokeStyle(3, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.restartGame())
      .on("pointerover", () => restartBtnBg.setFillStyle(0xA52A2A))
      .on("pointerout", () => restartBtnBg.setFillStyle(0x8B0000));

    this.add.text(width / 2 - 150, height / 2 + 120, "重新开始", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    const backBtnBg = this.add.rectangle(width / 2 + 150, height / 2 + 120, 220, 70, 0x2c3e50)
      .setStrokeStyle(2, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.goToStart())
      .on("pointerover", () => backBtnBg.setFillStyle(0x34495e))
      .on("pointerout", () => backBtnBg.setFillStyle(0x2c3e50));

    this.add.text(width / 2 + 150, height / 2 + 120, "返回主页", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0.5);
  }

  private restartGame(): void {
    this.scene.start("GameScene", { level: this.level });
  }

  private goToStart(): void {
    this.scene.start("StartScene");
  }
}
