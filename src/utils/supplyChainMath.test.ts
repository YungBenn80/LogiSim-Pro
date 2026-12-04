import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateContainerLoad,
  calculateFreightMetrics,
  calculateInventoryMetrics,
  calculateLandedCost,
  calculateProcurementMetrics,
  calculateWarehouseMetrics,
  classifyAbcXyz,
  generateDemandForecastSeries,
  generateInventoryTurnoverSeries,
  simulateBullwhip,
} from './supplyChainMath';

test('EOQ, Safety Stock, ROP, Turnover & DOS calculations are exact', () => {
  const res = calculateInventoryMetrics({
    annualDemand: 10000,
    orderingCost: 200,
    holdingCostPerUnit: 4,
    avgDailyDemand: 50,
    leadTimeDays: 10,
    demandStdDevDaily: 10,
    leadTimeStdDevDays: 0,
    serviceLevelZ: 1.65,
    averageInventoryUnits: 1000,
  });

  // EOQ = sqrt(2 * 10000 * 200 / 4) = sqrt(1,000,000) = 1000
  assert.equal(res.eoq, 1000);
  assert.equal(res.ordersPerYear, 10);
  // sigma_dLT = sqrt(10 * 100) = 31.622 -> SS = ceil(1.65 * 31.622) = 53
  assert.equal(res.safetyStock, 53);
  // ROP = 50 * 10 + 53 = 553
  assert.equal(res.reorderPoint, 553);
  assert.equal(res.inventoryTurnover, 10);
  assert.equal(res.daysOfSupply, 36.5);
});

test('ABC-XYZ classification ranks highest spend as A and classifies volatility CV', () => {
  const res = classifyAbcXyz([
    { sku: 'LOW', annualDemand: 100, unitCost: 5, cv: 0.8 },
    { sku: 'HIGH', annualDemand: 1000, unitCost: 200, cv: 0.1 },
    { sku: 'MID', annualDemand: 500, unitCost: 30, cv: 0.4 },
  ]);

  assert.equal(res[0].sku, 'HIGH');
  assert.equal(res[0].combinedClass, 'AX');
  assert.equal(res[2].sku, 'LOW');
  assert.equal(res[2].xyzClass, 'Z');
});

test('Freight Dimensional Weight selects higher of actual vs air volumetric weight', () => {
  const res = calculateFreightMetrics({
    lengthCm: 60,
    widthCm: 50,
    heightCm: 40,
    pieces: 1,
    actualWeightKgPerPiece: 14,
    mode: 'air',
    freightCostUsd: 1200,
    distanceMiles: 500,
    unitsShipped: 100,
  });

  // 60*50*40 / 6000 = 20 kg > 14 kg actual
  assert.equal(res.volumetricWeightKg, 20);
  assert.equal(res.chargeableWeightKg, 20);
  assert.equal(res.chargeableBasis, 'Volumetric / Dimensional Weight');
  assert.equal(res.costPerUnit, 12);
});

test('Container Load Optimizer detects Weigh-Out vs Cube-Out accurately', () => {
  const heavy = calculateContainerLoad('40hc', 50, 50, 50, 500);
  assert.equal(heavy.limitingFactor, 'Weigh-Out (Weight)');
  assert.equal(heavy.loadableCartons, Math.floor(26500 / 500));

  const light = calculateContainerLoad('20ft', 100, 100, 100, 10);
  assert.equal(light.limitingFactor, 'Cube-Out (Volume)');
});

test('Landed Cost computes CIF, Duty, and compound VAT on (CIF + Duty)', () => {
  const res = calculateLandedCost({
    fobValueUsd: 50000,
    internationalFreightUsd: 4000,
    insuranceUsd: 1000,
    dutyRatePct: 10,
    vatRatePct: 20,
    brokerageAndLocalUsd: 1000,
    units: 1000,
  });

  assert.equal(res.cifValueUsd, 55000);
  assert.equal(res.customsDutyUsd, 5500);
  // VAT = 20% of (55,000 + 5,500) = 12,100
  assert.equal(res.vatTaxUsd, 12100);
  assert.equal(res.totalLandedCostUsd, 73600);
  assert.equal(res.landedCostPerUnitUsd, 73.6);
});

test('Warehouse OTIF uses strict both-on-time-and-in-full count and flags congestion >85%', () => {
  const res = calculateWarehouseMetrics({
    totalOrders: 200,
    onTimeOrders: 190,
    inFullOrders: 188,
    bothOnTimeAndInFull: 180,
    dockToStockHoursTotal: 120,
    receiptsCount: 10,
    usedPalletSlots: 900,
    totalPalletSlots: 1000,
    linesPickedPerHourDiscrete: 50,
    pickingMethod: 'wave',
  });

  assert.equal(res.otifPct, 90);
  assert.equal(res.avgDockToStockHours, 12);
  assert.equal(res.spaceStatus, 'Congested (>85%)');
  assert.equal(res.projectedLinesPerHour, 76);
});

test('Procurement TCO & Make-vs-Buy break-even math', () => {
  const res = calculateProcurementMetrics({
    annualVolume: 10000,
    unitPriceA: 10,
    freightPerUnitA: 1.5,
    defectRatePctA: 6,
    reworkCostPerDefectA: 20, // 0.06 * 20 = 1.20 -> A = 12.70
    unitPriceB: 11.8,
    freightPerUnitB: 0.4,
    defectRatePctB: 0.5,
    reworkCostPerDefectB: 20, // 0.005 * 20 = 0.10 -> B = 12.30
    makeFixedCost: 40000,
    makeVariableCost: 6,
    buyUnitCost: 10,
  });

  assert.equal(res.tcoPerUnitA, 12.7);
  assert.equal(res.tcoPerUnitB, 12.3);
  assert.equal(res.winner, 'Supplier B');
  assert.equal(res.annualSavings, 4000);
  assert.equal(res.makeVsBuyBreakEvenUnits, 10000);
});

test('Bullwhip Effect shrinks significantly when POS info sharing is enabled', () => {
  const blind = simulateBullwhip(20, 5, true, false);
  const shared = simulateBullwhip(20, 5, false, true);

  assert.ok(blind[3].orderQty > shared[3].orderQty);
  assert.ok(blind[3].varianceMultiplier > shared[3].varianceMultiplier);
});

test('Demand forecasting series tracks annual demand and responds to smoothing alpha', () => {
  const slowAlpha = generateDemandForecastSeries({
    annualDemand: 12000,
    demandStdDevDaily: 8,
    serviceLevelZ: 1.65,
    seasonalityPct: 25,
    annualTrendPct: 10,
    smoothingAlpha: 0.15,
  });
  const fastAlpha = generateDemandForecastSeries({
    annualDemand: 12000,
    demandStdDevDaily: 8,
    serviceLevelZ: 1.65,
    seasonalityPct: 25,
    annualTrendPct: 10,
    smoothingAlpha: 0.85,
  });

  assert.equal(slowAlpha.series.length, 12);
  const sumActual = slowAlpha.series.reduce((acc, pt) => acc + pt.actualDemand, 0);
  assert.ok(Math.abs(sumActual - 12000) <= 25, `Expected sum near 12000, got ${sumActual}`);
  assert.ok(slowAlpha.mapePct >= 0 && slowAlpha.madUnits >= 0);
  assert.ok(fastAlpha.series[11].expSmoothingForecast !== slowAlpha.series[11].expSmoothingForecast);
  assert.ok(slowAlpha.series.every((pt) => pt.upperBand >= pt.expSmoothingForecast && pt.lowerBand <= pt.expSmoothingForecast));
});

test('Inventory turnover series links turns inversely with DOS and flags current stock level', () => {
  const res = generateInventoryTurnoverSeries({
    annualDemand: 12000,
    averageInventoryUnits: 1500,
    holdingCostPerUnit: 5,
    benchmarkTurns: 8,
  });

  assert.equal(res.currentTurnover, 8);
  assert.equal(res.gapToBenchmark, 0);
  assert.equal(res.quarterly.length, 4);
  assert.equal(res.sensitivity.length, 6);

  const currentPoint = res.sensitivity.find((s) => s.isCurrent);
  assert.ok(currentPoint);
  assert.equal(currentPoint.turnoverRate, 8);
  assert.equal(currentPoint.annualHoldingCostUsd, 7500);

  // Lean stock (-40%) must yield higher turns and lower DOS than bloated stock (+60%)
  assert.ok(res.sensitivity[0].turnoverRate > res.sensitivity[5].turnoverRate);
  assert.ok(res.sensitivity[0].daysOfSupply < res.sensitivity[5].daysOfSupply);
});

