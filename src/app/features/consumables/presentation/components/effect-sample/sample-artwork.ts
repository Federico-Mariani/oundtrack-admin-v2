import { afterRenderEffect, Directive, ElementRef, inject, input } from '@angular/core';

function landscape(canvas: HTMLCanvasElement): void {
  const brush = canvas.getContext('2d');
  if (!brush) return;
  canvas.width = 360;
  canvas.height = 216;
  const sky = brush.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, '#1d2445');
  sky.addColorStop(0.55, '#ac5164');
  sky.addColorStop(1, '#ffb457');
  brush.fillStyle = sky;
  brush.fillRect(0, 0, 360, 216);
  brush.fillStyle = '#ffde9e';
  brush.beginPath();
  brush.arc(250, 91, 36, 0, 2 * Math.PI);
  brush.fill();
  for (let i = 1; i <= 38; i++) brush.fillRect((i * 97) % 358, (i * i * 11) % 80, (i % 3) + 1, 2);
  for (const [color, ridge] of [
    ['#79405b', [140, 115, 142, 86, 125, 99, 148, 125, 147, 97, 135]],
    ['#382c50', [146, 129, 117, 148, 165, 148, 159, 137, 102, 132, 147]],
    ['#151c35', [119, 159, 171, 157, 183, 187, 172, 196, 175, 134, 119]],
  ] as const) {
    brush.fillStyle = color;
    brush.beginPath();
    brush.moveTo(0, 216);
    ridge.forEach((y, i) => {
      brush.lineTo(i * 36, y);
    });
    brush.lineTo(360, 216);
    brush.fill();
  }
  brush.fillStyle = '#f6f1e9';
  brush.font = 'bold 34px sans-serif';
  brush.fillText('A', 22, 191);
}

@Directive({ selector: 'canvas[appSampleArtwork]' })
export class SampleArtwork {
  readonly columns = input(360);
  private readonly canvas = inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;
  constructor() {
    const scene = this.canvas.ownerDocument.createElement('canvas');
    scene.width = 0;
    afterRenderEffect(() => {
      const width = this.columns();
      if (!this.canvas.ownerDocument.defaultView?.CanvasRenderingContext2D) return;
      if (scene.width !== 360) landscape(scene);
      this.canvas.width = width;
      this.canvas.height = Math.max(1, Math.round(width * 0.6));
      this.canvas.getContext('2d')?.drawImage(scene, 0, 0, width, this.canvas.height);
    });
  }
}
