// 全局状态管理
const AppState = {
  initialStock: 1000,
  totalDays: 60,
  baseDailySales: 50,
  salesModel: 'linear',
  salesMultiplier: 1.0,
  startDate: new Date().toISOString().split('T')[0],
  simulationName: '',
  batches: [
    { id: 1, name: '补货批次1', startDay: 8, transitDays: 20, warehouseDays: 10, quantity: 60 },
    { id: 2, name: '补货批次2', startDay: 40, transitDays: 20, warehouseDays: 10, quantity: 60 },
  ],
  nextId: 4,
  history: [],
  
  PX_PER_DAY: 36,
  GANTT_ROW_H: 52,
  inventoryChart: null,
  dragInfo: null
};

export default AppState;
