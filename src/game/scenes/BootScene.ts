import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  preload(): void {
    this.load.image("background", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=麻将连连看游戏背景，传统中国风格，金色和红色调，优雅的图案背景&image_size=landscape_16_9");
    this.load.image("tile_wan", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=麻将万子牌，传统中国麻将牌，白色背景，清晰的万子图案&image_size=square_hd");
    this.load.image("tile_tong", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=麻将筒子牌，传统中国麻将牌，白色背景，清晰的筒子图案&image_size=square_hd");
    this.load.image("tile_tiao", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=麻将条子牌，传统中国麻将牌，白色背景，清晰的条子图案&image_size=square_hd");
    this.load.image("tile_feng", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=麻将风牌，东南西北风，传统中国麻将牌，白色背景&image_size=square_hd");
    this.load.image("tile_jian", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=麻将箭牌，中发白，传统中国麻将牌，白色背景&image_size=square_hd");
    this.load.image("button_start", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=开始游戏按钮，金色边框，红色背景，中国风设计&image_size=square");
    this.load.image("button_shuffle", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=重排按钮，麻将游戏道具按钮，中国风设计&image_size=square");
    this.load.image("button_hint", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=提示按钮，麻将游戏道具按钮，中国风设计&image_size=square");
    this.load.image("button_pause", "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=暂停按钮，麻将游戏道具按钮，中国风设计&image_size=square");
  }

  create(): void {
    this.scene.start("StartScene");
  }
}
