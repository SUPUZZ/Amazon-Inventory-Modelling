import { getDateForDay } from './utils.js';
import { getSalesCurve } from './sales.js';

// 库存计算
export function calcInventory(state) {
  const dailySales = getSalesCurve(state.salesModel, state.totalDays, state.baseDailySales, state.salesMultiplier);
  const stock = new Array(state.totalDays + 1).fill(0);
  stock[0] = state.initialStock;

  for (let d = 1; d <= state.totalDays; d++) {
    let inbound = 0;
    for (const batch of state.batches) {
      const transitEnd = batch.startDay + batch.transitDays;
      const warehouseEnd = transitEnd + batch.warehouseDays;
      if (d > transitEnd && d <= warehouseEnd && batch.warehouseDays > 0) {
        inbound += batch.quantity / batch.warehouseDays;
      }
    }
    stock[d] = Math.max(0, stock[d - 1] + inbound - dailySales[d - 1]);
  }
  return { stock, dailySales };
}

// 绘制库存图表
export function drawInventoryChart(state) {
  const { stock, dailySales } = calcInventory(state);
  const labels = Array.from({ length: state.totalDays + 1 }, (_, i) => i.toString());
  const ctx = document.getElementById('inventoryChart').getContext('2d');

  if (state.inventoryChart) state.inventoryChart.destroy();

  state.inventoryChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: '库存量',
          data: stock,
          borderColor: '#2e7d32',
          backgroundColor: 'rgba(46,125,50,.08)',
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          borderWidth: 2,
          order: 2,
        },
        {
          label: '日销量（动态）',
          data: [state.initialStock, ...dailySales],
          borderColor: '#ff9800',
          borderDash: [4, 3],
          borderWidth: 1,
          pointRadius: 0,
          fill: false,
          tension: 0.3,
          order: 1,
          yAxisID: 'y1',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 6 } },
        tooltip: {
          callbacks: {
            title(ctx) {
              const day = parseInt(ctx[0].label);
              return `${getDateForDay(day, state.startDate)} (第 ${day} 天)`;
            },
            label(ctx) {
              const v = Math.round(ctx.raw);
              return `${ctx.dataset.label}: ${v}`;
            },
          },
        },
      },
      scales: {
        x: { title: { display: true, text: '天数' }, grid: { color: '#f0f0f0' } },
        y: {
          title: { display: true, text: '库存量' },
          beginAtZero: true,
          grid: { color: '#f0f0f0' },
        },
        y1: {
          position: 'right',
          title: { display: true, text: '日销量' },
          beginAtZero: true,
          grid: { display: false },
        },
      },
    },
  });
}
