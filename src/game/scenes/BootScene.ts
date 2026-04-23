import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  preload(): void {
    // 不使用外部图片，避免 CORS 问题
    // 我们将在游戏场景中使用 Phaser 的图形绘制功能
  }

  create(): void {
    this.scene.start("StartScene");
  }
}
