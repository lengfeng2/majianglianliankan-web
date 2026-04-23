import Phaser from "phaser";
import { GameStorage } from "@/game/utils/GameStorage";

export class StartScene extends Phaser.Scene {
  private startButton!: Phaser.GameObjects.Image;
  private highScoreText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: "StartScene" });
  }

  create(): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.add.image(width / 2, height / 2, "background").setDisplaySize(width, height);

    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.5);

    this.titleText = this.add.text(width / 2, height / 4, "麻将连连看", {
      fontSize: "72px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
      stroke: "#8B0000",
      strokeThickness: 6
    }).setOrigin(0.5);

    const subtitleText = this.add.text(width / 2, height / 4 + 80, "经典消除游戏", {
      fontSize: "28px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFA500",
    }).setOrigin(0.5);

    const highestScore = GameStorage.getHighestScore();
    this.highScoreText = this.add.text(width / 2, height / 2 - 50, `历史最高分: ${highestScore}`, {
      fontSize: "32px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFFFFF",
    }).setOrigin(0.5);

    const startButtonBg = this.add.rectangle(width / 2, height / 2 + 50, 280, 80, 0x8B0000)
      .setStrokeStyle(4, 0xFFD700)
      .setInteractive()
      .on("pointerdown", () => this.startGame())
      .on("pointerover", () => {
        startButtonBg.setFillStyle(0xA52A2A);
      })
      .on("pointerout", () => {
        startButtonBg.setFillStyle(0x8B0000);
      });

    const startText = this.add.text(width / 2, height / 2 + 50, "开始游戏", {
      fontSize: "36px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#FFD700",
    }).setOrigin(0.5);

    const instructionText = this.add.text(width / 2, height - 100, "点击两个相同的麻将牌进行消除\n牌与牌之间需要能通过直线连接（最多2次转弯）", {
      fontSize: "20px",
      fontFamily: "Microsoft YaHei, sans-serif",
      color: "#CCCCCC",
      align: "center"
    }).setOrigin(0.5);
  }

  private startGame(): void {
    this.scene.start("GameScene", { level: 1 });
  }
}
