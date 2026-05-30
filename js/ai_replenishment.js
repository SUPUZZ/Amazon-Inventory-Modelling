import { getSalesCurve } from './sales.js';
import { t } from './i18n.js';

// 计算库存
function calcStock(state, batches) {
  const sales = getSalesCurve(state.salesModel, state.totalDays, state.baseDailySales, state.salesMultiplier);
  const stock = [state.initialStock];
  
  for (let d = 1; d <= state.totalDays; d++) {
    let inbound = 0;
    batches.forEach(b => {
      const tEnd = b.startDay + b.transitDays;
      const wEnd = tEnd + b.warehouseDays;
      if (d > tEnd && d <= wEnd) inbound += b.quantity / b.warehouseDays;
    });
    stock[d] = Math.max(0, stock[d-1] + inbound - sales[d-1]);
  }
  return stock;
}

// AI补货
export function generateAIReplenishment(state, minStock) {
  if (state.batches.length === 0) {
    return { success: false, message: '请先添加至少一个补货批次' };
  }
  
  const qty = state.batches[0].quantity;
  const transit = state.batches[0].transitDays;
  const warehouse = state.batches[0].warehouseDays;
  const leadTime = transit + warehouse; // 总提前期
  let nextId = state.nextId;
  
  const sales = getSalesCurve(state.salesModel, state.totalDays, state.baseDailySales, state.salesMultiplier);
  
  // 收集现有批次的入库
  const inbound = Array(state.totalDays + 1).fill(0);
  state.batches.forEach(b => {
    const tEnd = b.startDay + transit;
    const wEnd = tEnd + warehouse;
    for (let d = tEnd; d < wEnd && d <= state.totalDays; d++) {
      inbound[d] += qty / warehouse;
    }
  });
  
  const newBatches = [];
  
  // 动态规划：从头模拟每天的库存
  // 当发现库存不足时，检查是否来得及补货
  // 如果来不及，就让库存自然降低，不堆积补货
  
  let stock = state.initialStock;
  
  for (let day = 0; day <= state.totalDays; day++) {
    // 更新库存
    if (day > 0) {
      stock = Math.max(0, stock + inbound[day] - sales[day - 1]);
    }
    
    // 计算当天及未来的总入库量
    let futureInbound = 0;
    for (let d = day; d < Math.min(day + warehouse, state.totalDays + 1); d++) {
      futureInbound += inbound[d];
    }
    
    // 检查是否需要补货
    if (stock + futureInbound < minStock) {
      // 计算需要提前多少天发补货
      // 从发补货到开始入库需要 transit 天
      // 从开始入库到完全入库需要 warehouse 天
      
      const startDay = Math.max(0, day - transit);
      
      // 检查是否已经有入库覆盖这个点
      let hasInbound = false;
      for (let d = day; d < Math.min(day + warehouse, state.totalDays + 1); d++) {
        if (inbound[d] > 0) { hasInbound = true; break; }
      }
      
      if (!hasInbound) {
        // 添加补货
        newBatches.push({
          id: nextId++,
          startDay,
          transitDays: transit,
          warehouseDays: warehouse,
          quantity: qty
        });
        
        // 更新入库计划
        const tEnd = startDay + transit;
        const wEnd = tEnd + warehouse;
        for (let d = tEnd; d < wEnd && d <= state.totalDays; d++) {
          inbound[d] += qty / warehouse;
        }
      }
    }
  }
  
  // 合并批次
  const allBatches = [...state.batches, ...newBatches];
  
  // 检查最终是否满足最低库存
  const finalStock = calcStock(state, allBatches);
  
  // 如果某些天仍低于最低库存（来不及补货的情况），这是正常的
  // 不再尝试添加更多补货，因为那样会堆积
  let belowMinDays = 0;
  for (let d = 0; d <= state.totalDays; d++) {
    if (finalStock[d] < minStock) belowMinDays++;
  }
  
  // 排序
  allBatches.sort((a, b) => a.startDay - b.startDay);
  allBatches.forEach((b, i) => b.name = t('replenishmentBatch', { num: i + 1 }));
  
  return {
    success: true,
    batches: allBatches,
    nextId,
    addedCount: newBatches.length,
    info: belowMinDays > 0 ? `有${belowMinDays}天库存低于最低线(来不及补货)` : null
  };
}
