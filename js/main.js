import AppState from './state.js';
import { drawSalesPreviews } from './sales.js';
import { drawInventoryChart } from './inventory.js';
import { drawGantt, setupGanttEvents } from './gantt.js';
import { saveToHistory, loadFromHistory, deleteFromHistory, loadSavedHistory, renderHistory, renderWelcomeHistory } from './history.js';
import { getDateForDay } from './utils.js';
import { t, setLang, getLang, updateAllTexts, toggleLang, setOnLanguageChange } from './i18n.js';
import { generateAIReplenishment } from './ai_replenishment.js';

// 显示欢迎页面
function showWelcomePage() {
  document.getElementById('welcomePage').style.display = 'flex';
  document.getElementById('simContainer').style.display = 'none';
  renderWelcomeHistory(AppState);
}

// 显示模拟页面
function showSimPage() {
  document.getElementById('welcomePage').style.display = 'none';
  document.getElementById('simContainer').style.display = 'block';
}

// 生成补货计划
function generateReplenishmentPlan() {
  const planContent = document.getElementById('planContent');
  const batches = AppState.batches;
  
  if (batches.length === 0) {
    planContent.innerHTML = `<div class="plan-no-data">${t('planNoData')}</div>`;
    document.getElementById('planModal').style.display = 'flex';
    return;
  }
  
  // 按开始时间排序
  const sortedBatches = [...batches].sort((a, b) => a.startDay - b.startDay);
  
  let tableHtml = `
    <table class="plan-table">
      <thead>
        <tr>
          <th>${t('seq')}</th>
          <th>${t('batchName')}</th>
          <th>${t('startTime')}</th>
          <th>${t('transitDays')}</th>
          <th>${t('arrivalTime')}</th>
          <th>${t('warehouseDays')}</th>
          <th>${t('qty')}</th>
        </tr>
      </thead>
      <tbody>
  `;
  
  sortedBatches.forEach((batch, index) => {
    const startDate = getDateForDay(batch.startDay, AppState.startDate);
    const arrivalDay = batch.startDay + batch.transitDays;
    const arrivalDate = getDateForDay(arrivalDay, AppState.startDate);
    
    tableHtml += `
      <tr>
        <td>${index + 1}</td>
        <td>${batch.name}</td>
        <td>${startDate}</td>
        <td>${batch.transitDays}</td>
        <td>${arrivalDate}</td>
        <td>${batch.warehouseDays}</td>
        <td>${batch.quantity}</td>
      </tr>
    `;
  });
  
  tableHtml += '</tbody></table>';
  
  // 添加汇总信息
  const totalQuantity = sortedBatches.reduce((sum, b) => sum + b.quantity, 0);
  const summaryHtml = `
    <div class="plan-summary">
      ${t('totalBatches', { count: sortedBatches.length, qty: totalQuantity })}
    </div>
  `;
  
  planContent.innerHTML = tableHtml + summaryHtml;
  document.getElementById('planModal').style.display = 'flex';
}

// 更新所有组件
function updateAll() {
  drawGantt(AppState);
  setupGanttEvents(AppState, updateAll);
  drawInventoryChart(AppState);
  drawSalesPreviews(AppState.salesModel);
}

// 新建模拟
function newSimulation(options = {}) {
  try {
    const { askConfirm = true, simName = '' } = options;
    if (askConfirm && !confirm(t('confirmNew'))) {
      return;
    }
    AppState.initialStock = 1000;
    AppState.totalDays = 60;
    AppState.baseDailySales = 50;
    AppState.salesModel = 'linear';
    AppState.salesMultiplier = 1.0;
    AppState.startDate = new Date().toISOString().split('T')[0];
    AppState.simulationName = simName;
    AppState.batches = [
      { id: 1, name: t('replenishmentBatch', { num: 1 }), startDay: 8, transitDays: 20, warehouseDays: 10, quantity: 60 },
      { id: 2, name: t('replenishmentBatch', { num: 2 }), startDay: 40, transitDays: 20, warehouseDays: 10, quantity: 60 },
    ];
    AppState.batches.sort((a, b) => a.startDay - b.startDay);
    AppState.batches.forEach((batch, index) => {
      batch.name = t('replenishmentBatch', { num: index + 1 });
    });
    AppState.nextId = 4;
    document.getElementById('initStock').value = AppState.initialStock;
    document.getElementById('totalDays').value = AppState.totalDays;
    document.getElementById('baseSales').value = AppState.baseDailySales;
    document.getElementById('salesMultiplier').value = AppState.salesMultiplier;
    document.getElementById('startDate').value = AppState.startDate;
    document.querySelectorAll('input[name="salesModel"]').forEach(radio => {
      radio.checked = radio.value === 'linear';
    });
    showSimPage();
    updateAll();
  } catch (e) {
    console.error('新建模拟错误:', e);
    alert('新建模拟时出错，请刷新页面重试。');
  }
}

// 从欢迎页面创建模拟
function createSimulation() {
  const nameInput = document.getElementById('welcomeNameInput');
  const simName = nameInput.value.trim();
  if (!simName) {
    alert(t('enterSimName'));
    nameInput.focus();
    return;
  }
  newSimulation({ askConfirm: false, simName: simName, focusName: true });
}

// 更新所有批次名称
function updateAllBatchNames() {
  AppState.batches.forEach((batch, index) => {
    batch.name = t('replenishmentBatch', { num: index + 1 });
  });
}

// 初始化事件绑定
function initEventBindings() {
  // 设置语言切换回调
  setOnLanguageChange(() => {
    updateAllBatchNames();
    updateAll();
  });
  
  // 语言切换按钮
  const langBtn = document.getElementById('langBtn');
  langBtn.textContent = getLang() === 'zh' ? 'EN' : '中';
  langBtn.addEventListener('click', () => {
    const newLang = toggleLang();
    langBtn.textContent = newLang === 'zh' ? 'EN' : '中';
  });
  
  // 欢迎页面事件
  document.getElementById('welcomeNameInput').addEventListener('keypress', e => {
    if (e.key === 'Enter') {
      createSimulation();
    }
  });
  document.getElementById('createSimBtn').addEventListener('click', createSimulation);
  
  // 欢迎页面历史记录点击事件
  document.getElementById('welcomeHistoryList').addEventListener('click', e => {
    const historyItem = e.target.closest('.welcome-history-item');
    if (historyItem) {
      const id = parseInt(historyItem.dataset.id);
      const record = AppState.history.find(r => r.id === id);
      if (record) {
        loadFromHistory(id, AppState, () => {
          showSimPage();
          updateAll();
        });
      }
    }
  });

  // 模拟页面事件
  document.getElementById('startDate').value = AppState.startDate;
  document.getElementById('salesMultiplier').value = AppState.salesMultiplier;
  document.getElementById('startDate').addEventListener('change', e => {
    AppState.startDate = e.target.value;
    updateAll();
  });
  document.getElementById('initStock').addEventListener('input', e => {
    AppState.initialStock = parseInt(e.target.value) || 0;
    updateAll();
  });
  document.getElementById('totalDays').addEventListener('input', e => {
    AppState.totalDays = parseInt(e.target.value) || 60;
    updateAll();
  });
  document.getElementById('baseSales').addEventListener('input', e => {
    AppState.baseDailySales = parseInt(e.target.value) || 0;
    updateAll();
  });
  document.getElementById('salesMultiplier').addEventListener('input', e => {
    AppState.salesMultiplier = parseFloat(e.target.value) || 1;
    updateAll();
  });

  document.querySelectorAll('input[name="salesModel"]').forEach(radio => {
    radio.addEventListener('change', e => {
      AppState.salesModel = e.target.value;
      updateAll();
    });
  });

  document.getElementById('saveBtn').addEventListener('click', () => saveToHistory(AppState));

  // 输出补货计划按钮
  document.getElementById('exportPlanBtn').addEventListener('click', generateReplenishmentPlan);
  document.getElementById('planModalClose').addEventListener('click', () => {
    document.getElementById('planModal').style.display = 'none';
  });
  document.getElementById('planModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      document.getElementById('planModal').style.display = 'none';
    }
  });

  document.getElementById('addBatchBtn').addEventListener('click', () => {
    document.getElementById('addQty').value = 60;
    document.getElementById('addTransit').value = 20;
    document.getElementById('addWarehouse').value = 10;
    document.getElementById('addModal').style.display = 'flex';
  });

  document.getElementById('addModalCancel').addEventListener('click', () => {
    document.getElementById('addModal').style.display = 'none';
  });
  document.getElementById('addModalSave').addEventListener('click', () => {
    const id = AppState.nextId++;
    const quantity = parseInt(document.getElementById('addQty').value) || 60;
    const transitDays = parseInt(document.getElementById('addTransit').value) || 20;
    const warehouseDays = parseInt(document.getElementById('addWarehouse').value) || 10;
    AppState.batches.push({
      id,
      name: t('replenishmentBatch', { num: AppState.batches.length + 1 }),
      startDay: Math.min(Math.floor(AppState.totalDays * 0.3), AppState.totalDays - transitDays - warehouseDays - 1),
      transitDays,
      warehouseDays,
      quantity,
    });
    document.getElementById('addModal').style.display = 'none';
    updateAll();
  });
  document.getElementById('addModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      document.getElementById('addModal').style.display = 'none';
    }
  });

  document.getElementById('modalCancel').addEventListener('click', () => {
    document.getElementById('editModal').style.display = 'none';
  });
  document.getElementById('modalSave').addEventListener('click', () => {
    const id = parseInt(document.getElementById('editBatchId').value);
    const batch = AppState.batches.find(b => b.id === id);
    if (!batch) return;
    batch.quantity = parseInt(document.getElementById('editQty').value) || 60;
    batch.transitDays = parseInt(document.getElementById('editTransit').value) || 20;
    batch.warehouseDays = parseInt(document.getElementById('editWarehouse').value) || 10;
    document.getElementById('editModal').style.display = 'none';
    updateAll();
  });
  document.getElementById('editModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      document.getElementById('editModal').style.display = 'none';
    }
  });
  
  // AI 补货功能
  document.getElementById('aiReplenishBtn').addEventListener('click', () => {
    document.getElementById('aiReplenishModal').style.display = 'flex';
  });
  document.getElementById('aiReplenishCancel').addEventListener('click', () => {
    document.getElementById('aiReplenishModal').style.display = 'none';
  });
  document.getElementById('aiReplenishModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      document.getElementById('aiReplenishModal').style.display = 'none';
    }
  });
  document.getElementById('aiReplenishGenerate').addEventListener('click', () => {
    const minStock = parseInt(document.getElementById('minStockInput').value) || 0;
    const result = generateAIReplenishment(AppState, minStock);
    
    if (result.success) {
      AppState.batches = result.batches;
      AppState.nextId = result.nextId;
      document.getElementById('aiReplenishModal').style.display = 'none';
      updateAll();
      
      if (result.addedCount > 0) {
        alert(`成功添加 ${result.addedCount} 个补货批次！`);
      } else {
        alert('库存已经满足最低要求，无需额外补货！');
      }
    } else {
      alert(result.message);
    }
  });
  
  // 清空补货按钮
  document.getElementById('clearBatchesBtn').addEventListener('click', () => {
    if (AppState.batches.length === 0) return;
    if (confirm(t('confirmNew'))) {
      AppState.batches = [];
      updateAll();
    }
  });

  const historyList = document.getElementById('historyList');
  historyList.addEventListener('click', e => {
    const loadEl = e.target.closest('.load-history');
    const delEl = e.target.closest('.del-history');
    if (loadEl) {
      const id = parseInt(loadEl.closest('.history-item').dataset.id);
      loadFromHistory(id, AppState, updateAll);
    }
    if (delEl) {
      const id = parseInt(delEl.dataset.id);
      deleteFromHistory(id, AppState);
    }
  });

  // 点击新建模拟按钮时，显示欢迎页面
  document.getElementById('newSimBtn').addEventListener('click', () => {
    document.getElementById('welcomeNameInput').value = '';
    showWelcomePage();
    setTimeout(() => {
      document.getElementById('welcomeNameInput').focus();
    }, 100);
  });
}

// 初始化应用
window.addEventListener('DOMContentLoaded', () => {
  try {
    initEventBindings();
    drawSalesPreviews(AppState.salesModel);
    loadSavedHistory(AppState);
    // 页面加载时显示欢迎页面
    showWelcomePage();
    setTimeout(() => {
      document.getElementById('welcomeNameInput').focus();
    }, 100);
    // 更新所有文本（根据保存的语言偏好）
    updateAllTexts();
  } catch (e) {
    console.error('初始化错误:', e);
  }
});
