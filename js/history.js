// 保存当前模拟到历史记录
import { t, getLang } from './i18n.js';

export function saveToHistory(state) {
  const currentLang = getLang();
  const name = state.simulationName || `${t('simNum', { num: new Date().toLocaleString() })}`;
  const record = {
    id: Date.now(),
    name,
    savedAt: new Date().toISOString(),
    initialStock: state.initialStock,
    totalDays: state.totalDays,
    baseDailySales: state.baseDailySales,
    salesModel: state.salesModel,
    salesMultiplier: state.salesMultiplier,
    startDate: state.startDate,
    batches: JSON.parse(JSON.stringify(state.batches)),
    nextId: state.nextId,
  };
  state.history.unshift(record);
  localStorage.setItem('simulationHistory', JSON.stringify(state.history));
  renderHistory(state);
}

// 从历史记录加载
export function loadFromHistory(recordId, state, updateAllCallback) {
  const record = state.history.find(r => r.id === recordId);
  if (!record) return;
  state.initialStock = record.initialStock;
  state.totalDays = record.totalDays;
  state.baseDailySales = record.baseDailySales;
  state.salesModel = record.salesModel;
  state.salesMultiplier = record.salesMultiplier || 1.0;
  state.startDate = record.startDate;
  state.simulationName = record.name;
  state.batches = JSON.parse(JSON.stringify(record.batches));
  state.nextId = record.nextId;
  document.getElementById('initStock').value = state.initialStock;
  document.getElementById('totalDays').value = state.totalDays;
  document.getElementById('baseSales').value = state.baseDailySales;
  document.getElementById('salesMultiplier').value = state.salesMultiplier;
  document.getElementById('startDate').value = state.startDate;
  document.querySelectorAll('input[name="salesModel"]').forEach(radio => {
    radio.checked = radio.value === state.salesModel;
  });
  if (updateAllCallback) {
    updateAllCallback();
  }
}

// 删除历史记录
export function deleteFromHistory(recordId, state) {
  state.history = state.history.filter(r => r.id !== recordId);
  localStorage.setItem('simulationHistory', JSON.stringify(state.history));
  renderHistory(state);
}

// 渲染历史记录列表
export function renderHistory(state) {
  const container = document.getElementById('historyList');
  if (container) {
    container.innerHTML = state.history.map(record => `
      <div class="history-item" data-id="${record.id}">
        <span class="load-history">${record.name}</span>
        <span class="del-history" data-id="${record.id}">×</span>
      </div>
    `).join('');
  }
  // 同时渲染欢迎页面的历史记录
  renderWelcomeHistory(state);
}

// 渲染欢迎页面的历史记录
export function renderWelcomeHistory(state) {
  const container = document.getElementById('welcomeHistoryList');
  if (container) {
    if (state.history.length === 0) {
      container.innerHTML = `<div style="color:#999;font-size:13px;text-align:center;padding:16px;">${t('noHistoryYet')}</div>`;
    } else {
      container.innerHTML = state.history.map(record => {
        const savedDate = new Date(record.savedAt);
        const dateStr = `${savedDate.getMonth() + 1}/${savedDate.getDate()} ${savedDate.getHours().toString().padStart(2, '0')}:${savedDate.getMinutes().toString().padStart(2, '0')}`;
        return `
          <div class="welcome-history-item" data-id="${record.id}">
            <span class="welcome-history-name">${record.name}</span>
            <span class="welcome-history-date">${dateStr}</span>
          </div>
        `;
      }).join('');
    }
  }
}

// 加载保存的历史记录
export function loadSavedHistory(state) {
  const saved = localStorage.getItem('simulationHistory');
  if (saved) {
    try {
      state.history = JSON.parse(saved);
    } catch (e) {
      state.history = [];
    }
  }
  renderHistory(state);
}
