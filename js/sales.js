import { bezier } from './utils.js';

// 销量曲线计算
export function getSalesCurve(model, totalDays, baseDailySales, multiplier = 1) {
  const sales = new Array(totalDays);
  for (let i = 0; i < totalDays; i++) {
    const t = (i + 0.5) / totalDays;
    let factor;
    switch (model) {
      case 'linear':
        factor = 1;
        break;
      case 'slow-fast':
        factor = bezier(t, 0.3, 0.3, 1.7, 1.7);
        break;
      case 'fast-slow':
        factor = bezier(t, 1.7, 1.7, 0.3, 0.3);
        break;
      case 'middle-bulge':
        factor = bezier(t, 0.2, 1.8, 1.8, 0.2);
        break;
      default:
        factor = 1;
    }
    sales[i] = Math.round(baseDailySales * factor * multiplier);
  }
  return sales;
}

// 销量曲线预览绘制
export function drawSalesPreviews(salesModel) {
  document.querySelectorAll('.model-preview').forEach(canvas => {
    const model = canvas.dataset.model;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, w, h);

    const points = 40;
    ctx.beginPath();
    ctx.strokeStyle = '#1a73e8';
    ctx.lineWidth = 2;
    for (let i = 0; i <= points; i++) {
      const t = i / points;
      let y;
      switch (model) {
        case 'linear': y = 1; break;
        case 'slow-fast': y = bezier(t, 0.3, 0.3, 1.7, 1.7); break;
        case 'fast-slow': y = bezier(t, 1.7, 1.7, 0.3, 0.3); break;
        case 'middle-bulge': y = bezier(t, 0.2, 1.8, 1.8, 0.2); break;
        default: y = 1;
      }
      const px = (t * w * 0.85) + w * 0.075;
      const py = h - 6 - (y / 1.8) * (h - 12);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.moveTo(w * 0.075, h - 6 - (1 / 3) * (h - 12));
    ctx.lineTo(w * 0.925, h - 6 - (1 / 3) * (h - 12));
    ctx.stroke();
    ctx.setLineDash([]);
  });
}
