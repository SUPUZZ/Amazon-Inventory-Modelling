import { getDateForDay } from './utils.js';
import { t } from './i18n.js';

// 绘制甘特图
export function drawGantt(state) {
  const labelsEl = document.getElementById('ganttLabels');
  const timelineEl = document.getElementById('ganttTimeline');
  const totalWidth = (state.totalDays + 1) * state.PX_PER_DAY;

  labelsEl.innerHTML = `<div class="gantt-label-header">${t('batch')}</div>` +
    state.batches.map(b => `
      <div class="gantt-label-row">
        <span>${b.name}</span>
        <button class="batch-edit-btn" data-id="${b.id}" title="${t('edit')}">✎</button>
        <button class="batch-del-btn" data-id="${b.id}" title="${t('delete')}">×</button>
        <span class="batch-info">×${b.quantity} | 途${b.transitDays}d 入${b.warehouseDays}d</span>
      </div>
    `).join('');

  const step = state.totalDays <= 30 ? 5 : state.totalDays <= 60 ? 10 : 15;
  let headerHtml = '';
  for (let d = 0; d <= state.totalDays; d++) {
    if (d % step === 0) {
      headerHtml += `<span class="day-marker" style="left:${d * state.PX_PER_DAY + state.PX_PER_DAY/2}px">${d}</span>`;
    }
    headerHtml += `<span class="day-tick" style="left:${d * state.PX_PER_DAY + state.PX_PER_DAY/2}px"></span>`;
  }
  timelineEl.innerHTML = `<div class="gantt-timeline-header" style="width:${totalWidth}px">${headerHtml}</div>
    <div class="day-tooltip" id="dayTooltip">
      <span id="dayTooltipText"></span>
      <div class="day-tooltip-arrow"></div>
    </div>` +
    state.batches.map((b, ri) => {
      const left = b.startDay * state.PX_PER_DAY;
      const transitW = b.transitDays * state.PX_PER_DAY;
      const warehouseW = b.warehouseDays * state.PX_PER_DAY;
      return `
        <div class="gantt-row" style="width:${totalWidth}px" data-row="${ri}">
          <div class="bar-group" data-id="${b.id}"
               style="left:${left}px; width:${transitW + warehouseW}px;">
            <div class="bar-transit" style="width:${Math.max(transitW, 80)}px;">
              ${t('inTransit', { days: b.transitDays })}
            </div>
            <div class="bar-warehouse" style="width:${Math.max(warehouseW, 80)}px;">
              ${t('inWarehouse', { days: b.warehouseDays })}
            </div>
          </div>
        </div>`;
    }).join('');

  let gridHtml = '';
  for (let d = 0; d <= state.totalDays; d++) {
    const cls = d % step === 0 ? 'grid-line major' : 'grid-line';
    gridHtml += `<div class="${cls}" style="left:${d * state.PX_PER_DAY + state.PX_PER_DAY/2}px"></div>`;
  }
  const rowsEl = timelineEl.querySelectorAll('.gantt-row');
  rowsEl.forEach(row => {
    row.insertAdjacentHTML('afterbegin', gridHtml);
  });
}

// 设置甘特图事件
export function setupGanttEvents(state, updateAllCallback) {
  const timeline = document.getElementById('ganttTimeline');

  timeline.addEventListener('mousemove', e => {
    if (state.dragInfo) return;
    const rect = timeline.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const day = Math.round(x / state.PX_PER_DAY);
    if (day >= 0 && day <= state.totalDays) {
      const tooltip = document.getElementById('dayTooltip');
      const tooltipText = document.getElementById('dayTooltipText');
      const dateStr = getDateForDay(day, state.startDate);
      tooltipText.textContent = `${dateStr} (${t('day', { n: day })})`;
      tooltip.style.left = `${day * state.PX_PER_DAY + state.PX_PER_DAY/2}px`;
      tooltip.style.top = '36px';
      tooltip.style.transform = 'translateX(-50%)';
      tooltip.style.display = 'block';
    }
  });

  timeline.addEventListener('mouseleave', () => {
    const tooltip = document.getElementById('dayTooltip');
    tooltip.style.display = 'none';
  });

  timeline.addEventListener('mousedown', e => {
    const barGroup = e.target.closest('.bar-group');
    if (!barGroup) return;
    const batchId = parseInt(barGroup.dataset.id);
    const batch = state.batches.find(b => b.id === batchId);
    if (!batch) return;

    state.dragInfo = {
      batch,
      startMouseX: e.clientX,
      startDay: batch.startDay,
      barGroup,
    };
    barGroup.classList.add('dragging');
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!state.dragInfo) return;
    const dx = e.clientX - state.dragInfo.startMouseX;
    const dayDelta = Math.round(dx / state.PX_PER_DAY);
    const newStartDay = Math.max(0, state.dragInfo.startDay + dayDelta);
    if (newStartDay !== state.dragInfo.batch.startDay) {
      state.dragInfo.batch.startDay = newStartDay;
      drawGantt(state);
      setupGanttEvents(state, updateAllCallback);
    }
  });

  document.addEventListener('mouseup', () => {
    if (!state.dragInfo) return;
    state.dragInfo.barGroup.classList.remove('dragging');
    state.dragInfo = null;
    updateAllCallback();
  });

  document.querySelectorAll('.batch-del-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      state.batches = state.batches.filter(b => b.id !== id);
      updateAllCallback();
    });
  });

  document.querySelectorAll('.batch-edit-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      const batch = state.batches.find(b => b.id === id);
      if (!batch) return;
      document.getElementById('editBatchId').value = batch.id;
      document.getElementById('editQty').value = batch.quantity;
      document.getElementById('editTransit').value = batch.transitDays;
      document.getElementById('editWarehouse').value = batch.warehouseDays;
      document.getElementById('editModal').style.display = 'flex';
    });
  });
}
