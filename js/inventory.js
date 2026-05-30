import { getDateForDay } from './utils.js';
import { getSalesCurve } from './sales.js';
import { t } from './i18n.js';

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
          label: t('inventory'),
          data: stock,
          borderColor: '#2e7d32',
          backgroundColor: 'rgba(46,125,50,.08)',
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          borderWidth: 2,
          order: 3,
        },
        {
          label: t('dailySalesDynamic'),
          data: [state.initialStock, ...dailySales],
          borderColor: '#ff9800',
          borderDash: [4, 3],
          borderWidth: 1,
          pointRadius: 0,
          fill: false,
          tension: 0.3,
          order: 2,
          yAxisID: 'y1',
        },
        {
          label: t('minStock'),
          data: Array(state.totalDays + 1).fill(state.minStock || 0),
          borderColor: '#e53935',
          borderDash: [6, 4],
          borderWidth: 2,
          pointRadius: 0,
          fill: false,
          tension: 0,
          order: 1,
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
              return `${getDateForDay(day, state.startDate)} (${t('day', { n: day })})`;
            },
            label(ctx) {
              const v = Math.round(ctx.raw);
              return `${ctx.dataset.label}: ${v}`;
            },
          },
        },
      },
      scales: {
        x: { title: { display: true, text: t('days') }, grid: { color: '#f0f0f0' } },
        y: {
          title: { display: true, text: t('inventory') },
          beginAtZero: true,
          grid: { color: '#f0f0f0' },
        },
        y1: {
          position: 'right',
          title: { display: true, text: t('dailySales') },
          beginAtZero: true,
          grid: { display: false },
        },
      },
    },
  });
}
