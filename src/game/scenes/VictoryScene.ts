import Phaser from "phaser";
import { GameStorage } from "@/game/utils/GameStorage";

export class VictoryScene extends Phaser.Scene {
  private score!: number;
  private level!: number;
  private remainingTime!: number;
  private timeBonus!: number;
  private totalScore!: number;

  constructor() {
    super({ key: "VictoryScene" });
  }

  init(data: { score: number; level: number; time: number }): void {
    this.score = data.score || 0;
    this.level = data.level || 1;
    this.remainingTime = data.time || 0;
    this.timeBonus = this.remainingTime * 10;
    this.totalScore = this.score + this.timeBonus;

    GameStorage.saveHighScore(this.level, this.totalScore);
  }

  create(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    // 创建渐变背景
    const graphics = this.add.graphics();
    graphics.fillStyle(0x1a252f, 1);
    graphics.fillRect(0, 0, width, height);

    // 添加装饰性图案
    const pattern = this.add.graphics();
    pattern.fillStyle(0xFFD700, 0.1);
    for (let i = 0; i < 25; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 30 + Math.random() * 80;
      pattern.fillRect(x, y, size, size);
    }

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6);

    const titleText = this.add.text(width / 2, height / 5, "恭喜通关！", {
      fontSize: "72px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
      stroke: "#8B0000",
      strokeThickness: 6
    }).setOrigin(0.5);

    const levelText = this.add.text(width / 2, height / 3, `第 ${this.level} 关`, {
      fontSize: "36px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    const scorePanelBg = this.add.rectangle(width / 2, height / 2 - 30, 400, 250, 0x2c3e50, 0.9)
      .setStrokeStyle(3, 0xFFD700);

    this.add.text(width / 2, height / 2 - 100, "得分详情", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    this.add.text(width / 2 - 120, height / 2 - 50, "基础得分:", {
      fontSize: "24px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0, 0.5);

    this.add.text(width / 2 + 120, height / 2 - 50, `${this.score}`, {
      fontSize: "24px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(1, 0.5);

    this.add.text(width / 2 - 120, height / 2, "时间奖励:", {
      fontSize: "24px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#00FF00",
    }).setOrigin(0, 0.5);

    this.add.text(width / 2 + 120, height / 2, `+${this.timeBonus}`, {
      fontSize: "24px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#00FF00",
    }).setOrigin(1, 0.5);

    const divider = this.add.rectangle(width / 2, height / 2 + 35, 360, 2, 0xFFD700);

    this.add.text(width / 2 - 120, height / 2 + 60, "总分:", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
      fontStyle: "bold"
    }).setOrigin(0, 0.5);

    this.add.text(width / 2 + 120, height / 2 + 60, `${this.totalScore}`, {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
      fontStyle: "bold"
    }).setOrigin(1, 0.5);

    const highestScore = GameStorage.getHighestScore();
    const isNewRecord = this.totalScore >= highestScore;
    
    if (isNewRecord) {
      const newRecordText = this.add.text(width / 2, height / 2 + 130, "🎉 新纪录！", {
        fontSize: "32px",
        fontFamily: "Microsoft YaHei, sans-serif",
        color: "#FF69B4",
      }).setOrigin(0.5);
    } else {
      const highestScoreText = this.add.text(width / 2, height / 2 + 130, `历史最高: ${highestScore}`, {
        fontSize: "24px",
        fontFamily: "Microsoft YaHei, sans-serif",
        color: "#CCCCCC",
      }).setOrigin(0.5);
    }

    const nextLevelBtnBg = this.add.rectangle(width / 2 - 150, height - 120, 220, 70, 0x8B0000)
      .setStrokeStyle(3, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.nextLevel())
      .on("pointerover", () => nextLevelBtnBg.setFillStyle(0xA52A2A))
      .on("pointerout", () => nextLevelBtnBg.setFillStyle(0x8B0000));

    this.add.text(width / 2 - 150, height - 120, "下一关", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    const backBtnBg = this.add.rectangle(width / 2 + 150, height - 120, 220, 70, 0x2c3e50)
      .setStrokeStyle(2, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.goToStart())
      .on("pointerover", () => backBtnBg.setFillStyle(0x34495e))
      .on("pointerout", () => backBtnBg.setFillStyle(0x2c3e50));

    this.add.text(width / 2 + 150, height - 120, "返回主页", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0.5);
  }

  private nextLevel(): void {
    this.scene.start("GameScene", { level: this.level + 1 });
  }

  private goToStart(): void {
    this.scene.start("StartScene");
  }
}
