export const i18n = {
  zh: {
    // Header
    systemName: '备货模拟系统',
    newSimulation: '+ 新建模拟',
    
    // Welcome Page
    welcomeTitle: '备货模拟系统',
    welcomeDesc: '快速创建您的库存模拟计划，优化备货策略',
    welcomePlaceholder: '请输入模拟名称，比如：618备货计划',
    createBtn: '创建模拟',
    orSelectHistory: '或选择历史模拟',
    noHistory: '暂无历史模拟',
    
    // Module 1
    basicSettings: '基础设置 & 销量曲线模型',
    startDate: '模拟开始日期',
    initialStock: '初始库存',
    totalDays: '总周期（天）',
    baseSales: '日均销量基准',
    salesMultiplier: '销量倍数',
    salesModel: '销量变化模型',
    linear: '匀速',
    slowFast: '慢 → 快',
    fastSlow: '快 → 慢',
    middleBulge: '中间凸起',
    
    // History
    historySim: '历史模拟：',
    saveCurrent: '保存当前模拟',
    
    // Module 2
    ganttTitle: '多批次补货甘特图（可拖动）',
    transit: '在途（无入库）',
    warehouse: '入库（每日加库存）',
    dragTip: '💡 拖动色块调整补货开始时间',
    addBatch: '+ 新增补货批次',
    exportPlan: '📋 输出补货计划',
    
    // Module 3
    inventoryTitle: '实时库存折线图',
    inventoryFormula: '公式：当日库存 = MAX(前一天库存 + 当日入库总量 − 当日动态销量, 0)',
    
    // Modals
    addBatchTitle: '新增补货批次',
    editBatchTitle: '编辑补货批次',
    qty: '补货数量',
    transitDays: '在途天数',
    warehouseDays: '入库天数',
    cancel: '取消',
    save: '保存',
    
    // Plan Modal
    planTitle: '📋 补货计划',
    planNoData: '暂无补货计划，请先添加补货批次',
    seq: '序号',
    batchName: '补货名称',
    startTime: '开始时间',
    arrivalTime: '到货时间',
    close: '关闭',
    totalBatches: '共 {count} 个补货批次，总计 {qty} 件货物',
    
    // New Sim Confirm
    confirmNew: '确定要新建模拟吗？当前未保存的内容将丢失。',
    enterSimName: '请输入模拟名称',
    
    // Gantt
    batch: '批次',
    edit: '编辑',
    delete: '删除',
    transitDaysShort: '途{d}d 入{d2}d',
    inTransit: '在途 {days}天',
    inWarehouse: '入库 {days}天',
    day: '第 {n} 天',
    
    // History
    noHistoryYet: '暂无历史模拟',
    simNum: '模拟 {num}',
    
    // Inventory Chart
    inventory: '库存量',
    dailySales: '日销量',
    dailySalesDynamic: '日销量（动态）',
    days: '天数',
    
    // Batch
    replenishmentBatch: '补货批次{num}',
    
    // AI Replenishment
    aiReplenishment: 'AI补货',
    aiReplenishmentTitle: 'AI智能补货',
    minStock: '最低库存',
    generate: '生成补货计划',
    clearAll: '清空补货',
  },
  en: {
    // Header
    systemName: 'Inventory Simulation',
    newSimulation: '+ New Simulation',
    
    // Welcome Page
    welcomeTitle: 'Inventory Simulation',
    welcomeDesc: 'Create inventory simulation plans and optimize replenishment strategy',
    welcomePlaceholder: 'Enter simulation name, e.g., 618 Replenishment Plan',
    createBtn: 'Create Simulation',
    orSelectHistory: 'Or select from history',
    noHistory: 'No simulation history',
    
    // Module 1
    basicSettings: 'Basic Settings & Sales Curve Model',
    startDate: 'Start Date',
    initialStock: 'Initial Stock',
    totalDays: 'Total Days',
    baseSales: 'Base Daily Sales',
    salesMultiplier: 'Sales Multiplier',
    salesModel: 'Sales Model',
    linear: 'Linear',
    slowFast: 'Slow → Fast',
    fastSlow: 'Fast → Slow',
    middleBulge: 'Middle Bulge',
    
    // History
    historySim: 'Simulation History:',
    saveCurrent: 'Save Current Simulation',
    
    // Module 2
    ganttTitle: 'Multi-Batch Replenishment Gantt (Draggable)',
    transit: 'In Transit (No Stock)',
    warehouse: 'In Warehouse (Add Stock Daily)',
    dragTip: '💡 Drag blocks to adjust replenishment start time',
    addBatch: '+ Add Batch',
    exportPlan: '📋 Export Plan',
    
    // Module 3
    inventoryTitle: 'Real-time Inventory Chart',
    inventoryFormula: 'Formula: Today Stock = MAX(Yesterday Stock + Today Inbound - Today Sales, 0)',
    
    // Modals
    addBatchTitle: 'Add Replenishment Batch',
    editBatchTitle: 'Edit Replenishment Batch',
    qty: 'Quantity',
    transitDays: 'Transit Days',
    warehouseDays: 'Warehouse Days',
    cancel: 'Cancel',
    save: 'Save',
    
    // Plan Modal
    planTitle: '📋 Replenishment Plan',
    planNoData: 'No replenishment plan yet. Please add batches first.',
    seq: '#',
    batchName: 'Batch Name',
    startTime: 'Start Date',
    arrivalTime: 'Arrival Date',
    close: 'Close',
    totalBatches: '{count} batches total, {qty} units',
    
    // New Sim Confirm
    confirmNew: 'Create new simulation? Unsaved changes will be lost.',
    enterSimName: 'Please enter simulation name',
    
    // Gantt
    batch: 'Batch',
    edit: 'Edit',
    delete: 'Delete',
    transitDaysShort: '×{qty} | Tr.{d}d In.{d2}d',
    inTransit: 'In Transit {days}d',
    inWarehouse: 'In Warehouse {days}d',
    day: 'Day {n}',
    
    // History
    noHistoryYet: 'No simulation history',
    simNum: 'Simulation {num}',
    
    // Inventory Chart
    inventory: 'Inventory',
    dailySales: 'Daily Sales',
    dailySalesDynamic: 'Daily Sales (Dynamic)',
    days: 'Days',
    
    // Batch
    replenishmentBatch: 'Replenishment Batch {num}',
    
    // AI Replenishment
    aiReplenishment: 'AI Replenishment',
    aiReplenishmentTitle: 'AI Smart Replenishment',
    minStock: 'Minimum Stock',
    generate: 'Generate Replenishment Plan',
    clearAll: 'Clear All',
  }
};

let currentLang = localStorage.getItem('lang') || 'zh';
let onLanguageChangeCallback = null;

export function setOnLanguageChange(callback) {
  onLanguageChangeCallback = callback;
}

export function t(key, params = {}) {
  const text = i18n[currentLang][key] || key;
  return text.replace(/\{(\w+)\}/g, (match, param) => params[param] || match);
}

export function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  updateAllTexts();
  if (onLanguageChangeCallback) {
    onLanguageChangeCallback();
  }
}

export function getLang() {
  return currentLang;
}

export function toggleLang() {
  setLang(currentLang === 'zh' ? 'en' : 'zh');
  return currentLang;
}

export function updateAllTexts() {
  const els = document.querySelectorAll('[data-i18n]');
  els.forEach(el => {
    const key = el.getAttribute('data-i18n');
    const params = JSON.parse(el.getAttribute('data-params') || '{}');
    el.textContent = t(key, params);
  });
  
  const placeholderEls = document.querySelectorAll('[data-i18n-placeholder]');
  placeholderEls.forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
}
