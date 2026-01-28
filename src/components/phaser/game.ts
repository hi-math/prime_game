import Phaser from "phaser";
import PrimeScene from "./scenes/PrimeScene";

export function createPrimeGame(parent: HTMLElement) {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#0b1220",
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: parent.clientWidth,
      height: parent.clientHeight,
    },
    fps: { target: 60, forceSetTimeOut: true },
    scene: [PrimeScene],
  };

  return new Phaser.Game(config);
}
