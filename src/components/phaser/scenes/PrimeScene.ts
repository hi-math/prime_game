import Phaser from "phaser";

type Cell = {
  r: number;
  c: number;
  value: number;
  alive: boolean;
  circle: Phaser.GameObjects.Arc;
  text: Phaser.GameObjects.Text;
};

function isPrime(n: number) {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export default class PrimeScene extends Phaser.Scene {
  private rows = 10;
  private cols = 16;

  private grid: Cell[][] = [];
  private cellSize = 42;
  private pad = 10;

  private dragStart?: Phaser.Math.Vector2;
  private selectionRect?: Phaser.GameObjects.Rectangle;

  private score = 0;
  private scoreText?: Phaser.GameObjects.Text;
  private hintText?: Phaser.GameObjects.Text;

  constructor() {
    super("PrimeScene");
  }

  create() {
    this.createUI();
    this.buildGrid();
    this.bindInput();
    this.scale.on("resize", () => this.layout());
    this.layout();
  }

  private createUI() {
    this.scoreText = this.add
      .text(16, 12, `Score: ${this.score}`, {
        color: "#e5e7eb",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto",
        fontSize: "16px",
        fontStyle: "700",
      })
      .setDepth(10);

    this.hintText = this.add
      .text(16, 34, `드래그로 선택 → 합이 소수면 제거`, {
        color: "rgba(229,231,235,0.8)",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto",
        fontSize: "12px",
      })
      .setDepth(10);
  }

  private buildGrid() {
    // 기존 제거(핫리로드 대비)
    for (const row of this.grid) {
      for (const cell of row) {
        cell.circle.destroy();
        cell.text.destroy();
      }
    }
    this.grid = [];

    for (let r = 0; r < this.rows; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < this.cols; c++) {
        const value = Phaser.Math.Between(1, 9);

        const circle = this.add.circle(0, 0, this.cellSize * 0.38, 0xff4d5a);
        const text = this.add
          .text(0, 0, String(value), {
            color: "#ffffff",
            fontFamily: "system-ui, -apple-system, Segoe UI, Roboto",
            fontSize: `${Math.floor(this.cellSize * 0.42)}px`,
            fontStyle: "700",
          })
          .setOrigin(0.5);

        row.push({ r, c, value, alive: true, circle, text });
      }
      this.grid.push(row);
    }
  }

  private bindInput() {
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      this.dragStart = new Phaser.Math.Vector2(p.worldX, p.worldY);

      if (!this.selectionRect) {
        this.selectionRect = this.add
          .rectangle(0, 0, 1, 1)
          .setOrigin(0)
          .setStrokeStyle(2, 0x22c55e, 1)
          .setFillStyle(0x22c55e, 0.12)
          .setDepth(9);
      }
      this.selectionRect.setVisible(true);
    });

    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (!this.dragStart || !this.selectionRect) return;

      const x1 = this.dragStart.x;
      const y1 = this.dragStart.y;
      const x2 = p.worldX;
      const y2 = p.worldY;

      const left = Math.min(x1, x2);
      const top = Math.min(y1, y2);
      const w = Math.abs(x2 - x1);
      const h = Math.abs(y2 - y1);

      this.selectionRect.setPosition(left, top).setSize(w, h);
    });

    this.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (!this.dragStart) return;

      const x1 = this.dragStart.x;
      const y1 = this.dragStart.y;
      const x2 = p.worldX;
      const y2 = p.worldY;

      this.dragStart = undefined;
      if (this.selectionRect) this.selectionRect.setVisible(false);

      const rect = new Phaser.Geom.Rectangle(
        Math.min(x1, x2),
        Math.min(y1, y2),
        Math.abs(x2 - x1),
        Math.abs(y2 - y1),
      );

      const selected = this.getCellsInWorldRect(rect);
      if (selected.length === 0) return;

      const sum = selected.reduce((acc, cell) => acc + cell.value, 0);

      if (isPrime(sum)) {
        this.removeCells(selected);
        this.addScore(selected.length * 10);
        this.flashMessage(`합 ${sum} = 소수! +${selected.length * 10}`);
      } else {
        this.flashMessage(`합 ${sum} (소수 아님)`);
        this.shakeSelected(selected);
      }
    });
  }

  private layout() {
    const w = this.scale.width;
    const h = this.scale.height;

    // 화면 크기에 맞춰 셀 크기 계산(너무 작아지지 않게)
    const usableW = w - this.pad * 2;
    const usableH = h - 70 - this.pad; // 상단 UI 공간
    const sizeW = Math.floor(usableW / this.cols);
    const sizeH = Math.floor(usableH / this.rows);
    this.cellSize = Math.max(26, Math.min(52, Math.min(sizeW, sizeH)));

    const gridW = this.cellSize * this.cols;
    const gridH = this.cellSize * this.rows;

    const originX = Math.floor((w - gridW) / 2);
    const originY = Math.floor((h - gridH) / 2) + 18;

    // 배치
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.grid[r][c];
        const cx = originX + c * this.cellSize + this.cellSize / 2;
        const cy = originY + r * this.cellSize + this.cellSize / 2;

        cell.circle.setPosition(cx, cy).setRadius(this.cellSize * 0.38);
        cell.text.setPosition(cx, cy).setFontSize(Math.floor(this.cellSize * 0.42));

        cell.circle.setVisible(cell.alive);
        cell.text.setVisible(cell.alive);
      }
    }
  }

  private worldToGrid(x: number, y: number) {
    // layout에서 계산한 기준을 다시 만들어야 하지만,
    // 간단히: 현재 셀들의 실제 위치를 기반으로 nearest로 잡는다(프로토타입용).
    // 더 정확히 하려면 originX/originY를 멤버로 저장하면 된다.
    const any = this.grid[0]?.[0];
    if (!any) return null;

    // 그리드의 좌상단을 cell(0,0) 기준으로 역산
    const left = any.circle.x - this.cellSize / 2;
    const top = any.circle.y - this.cellSize / 2;

    const c = Math.floor((x - left) / this.cellSize);
    const r = Math.floor((y - top) / this.cellSize);

    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return null;
    return { r, c };
  }

  private getCellsInWorldRect(rect: Phaser.Geom.Rectangle) {
    const a = this.worldToGrid(rect.left, rect.top);
    const b = this.worldToGrid(rect.right, rect.bottom);

    if (!a && !b) return [];

    // 부분 겹침 허용: 경계 값들을 clamp
    const any = this.grid[0][0];
    const left = any.circle.x - this.cellSize / 2;
    const top = any.circle.y - this.cellSize / 2;

    const c1 = Phaser.Math.Clamp(Math.floor((rect.left - left) / this.cellSize), 0, this.cols - 1);
    const r1 = Phaser.Math.Clamp(Math.floor((rect.top - top) / this.cellSize), 0, this.rows - 1);
    const c2 = Phaser.Math.Clamp(Math.floor((rect.right - left) / this.cellSize), 0, this.cols - 1);
    const r2 = Phaser.Math.Clamp(Math.floor((rect.bottom - top) / this.cellSize), 0, this.rows - 1);

    const selected: Cell[] = [];
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
        const cell = this.grid[r][c];
        if (cell.alive) selected.push(cell);
      }
    }
    return selected;
  }

  private removeCells(cells: Cell[]) {
    // 이펙트: 스케일 다운 + 페이드
    for (const cell of cells) {
      cell.alive = false;

      this.tweens.add({
        targets: [cell.circle, cell.text],
        scaleX: 0,
        scaleY: 0,
        alpha: 0,
        duration: 160,
        ease: "Back.easeIn",
        onComplete: () => {
          // 다음 라운드에서 재활용(값 리셋) – 일단은 “사라진 채” 유지
          cell.circle.setVisible(false).setAlpha(1).setScale(1);
          cell.text.setVisible(false).setAlpha(1).setScale(1);
        },
      });
    }
  }

  private shakeSelected(cells: Cell[]) {
    for (const cell of cells) {
      this.tweens.add({
        targets: [cell.circle, cell.text],
        x: cell.circle.x + Phaser.Math.Between(-3, 3),
        yoyo: true,
        repeat: 3,
        duration: 40,
      });
    }
  }

  private addScore(delta: number) {
    this.score += delta;
    this.scoreText?.setText(`Score: ${this.score}`);
  }

  private flashMessage(msg: string) {
    const t = this.add
      .text(this.scale.width / 2, 60, msg, {
        color: "#ffffff",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto",
        fontSize: "14px",
        backgroundColor: "rgba(0,0,0,0.35)",
        padding: { left: 10, right: 10, top: 6, bottom: 6 },
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.tweens.add({
      targets: t,
      alpha: 0,
      y: 48,
      duration: 650,
      ease: "Quad.easeOut",
      onComplete: () => t.destroy(),
    });
  }
}
