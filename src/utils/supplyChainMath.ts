export interface InventoryMathInput {
  annualDemand: number; // D (units/year)
  orderingCost: number; // S ($/order)
  holdingCostPerUnit: number; // H ($/unit/year)
  avgDailyDemand: number; // d (units/day)
  leadTimeDays: number; // L (days)
  demandStdDevDaily: number; // sigma_d (units/day)
  leadTimeStdDevDays: number; // sigma_L (days)
  serviceLevelZ: number; // Z-score (e.g., 1.65 for 95%)
  averageInventoryUnits: number; // for Turnover & DOS
}

export interface InventoryMathResult {
  eoq: number;
  ordersPerYear: number;
  annualOrderingCost: number;
  annualHoldingCost: number;
  totalRelevantCost: number;
  safetyStock: number;
  reorderPoint: number;
  inventoryTurnover: number;
  daysOfSupply: number;
  steps: string[];
}

export function calculateInventoryMetrics(input: InventoryMathInput): InventoryMathResult {
  const D = Math.max(1, input.annualDemand);
  const S = Math.max(0.01, input.orderingCost);
  const H = Math.max(0.01, input.holdingCostPerUnit);
  const d = Math.max(0.01, input.avgDailyDemand);
  const L = Math.max(0.1, input.leadTimeDays);
  const sigmaD = Math.max(0, input.demandStdDevDaily);
  const sigmaL = Math.max(0, input.leadTimeStdDevDays);
  const Z = Math.max(0, input.serviceLevelZ);
  const avgInv = Math.max(1, input.averageInventoryUnits);

  const eoq = Math.sqrt((2 * D * S) / H);
  const ordersPerYear = D / eoq;
  const annualOrderingCost = ordersPerYear * S;
  const annualHoldingCost = (eoq / 2) * H;
  const totalRelevantCost = annualOrderingCost + annualHoldingCost;

  // Combined demand & lead-time variability formula: sigma_dLT = sqrt(L * sigma_d^2 + d^2 * sigma_L^2)
  const sigmaDLT = Math.sqrt(L * sigmaD * sigmaD + d * d * sigmaL * sigmaL);
  const safetyStock = Z * sigmaDLT;
  const reorderPoint = d * L + safetyStock;

  const inventoryTurnover = D / avgInv;
  const daysOfSupply = 365 / inventoryTurnover;

  const steps = [
    `1. EOQ = sqrt((2 × D × S) / H) = sqrt((2 × ${D.toLocaleString()} × $${S.toFixed(2)}) / $${H.toFixed(2)}) = ${Math.round(eoq).toLocaleString()} units`,
    `2. Orders/Year = D / EOQ = ${D.toLocaleString()} / ${Math.round(eoq).toLocaleString()} = ${ordersPerYear.toFixed(1)} orders`,
    `3. Combined Demand-Lead-Time Std Dev (σ_dLT) = sqrt(${L} × ${sigmaD}² + ${d}² × ${sigmaL}²) = ${sigmaDLT.toFixed(2)} units`,
    `4. Safety Stock = Z × σ_dLT = ${Z.toFixed(2)} × ${sigmaDLT.toFixed(2)} = ${Math.ceil(safetyStock).toLocaleString()} units`,
    `5. Reorder Point (ROP) = (d × L) + SS = (${d} × ${L}) + ${Math.ceil(safetyStock)} = ${Math.ceil(reorderPoint).toLocaleString()} units`,
    `6. Inventory Turnover = D / Avg Inventory = ${D.toLocaleString()} / ${avgInv.toLocaleString()} = ${inventoryTurnover.toFixed(2)}x → Days of Supply = 365 / ${inventoryTurnover.toFixed(2)} = ${daysOfSupply.toFixed(1)} days`,
  ];

  return {
    eoq: Math.round(eoq),
    ordersPerYear: Number(ordersPerYear.toFixed(2)),
    annualOrderingCost: Number(annualOrderingCost.toFixed(2)),
    annualHoldingCost: Number(annualHoldingCost.toFixed(2)),
    totalRelevantCost: Number(totalRelevantCost.toFixed(2)),
    safetyStock: Math.ceil(safetyStock),
    reorderPoint: Math.ceil(reorderPoint),
    inventoryTurnover: Number(inventoryTurnover.toFixed(2)),
    daysOfSupply: Number(daysOfSupply.toFixed(1)),
    steps,
  };
}

export interface AbcXyzItem {
  sku: string;
  annualDemand: number;
  unitCost: number;
  cv: number; // coefficient of variation = stdDev / mean
}

export interface AbcXyzClassified extends AbcXyzItem {
  annualUsageValue: number;
  cumulativeSharePct: number;
  abcClass: 'A' | 'B' | 'C';
  xyzClass: 'X' | 'Y' | 'Z';
  combinedClass: string;
}

export function classifyAbcXyz(items: AbcXyzItem[]): AbcXyzClassified[] {
  const withValue = items.map((item) => ({
    ...item,
    annualUsageValue: Math.max(0, item.annualDemand) * Math.max(0, item.unitCost),
  }));
  withValue.sort((a, b) => b.annualUsageValue - a.annualUsageValue);

  const totalValue = withValue.reduce((sum, i) => sum + i.annualUsageValue, 0) || 1;
  let running = 0;

  return withValue.map((item, idx) => {
    running += item.annualUsageValue;
    const prevShare = ((running - item.annualUsageValue) / totalValue) * 100;
    const cumulativeSharePct = Number(((running / totalValue) * 100).toFixed(1));

    let abcClass: 'A' | 'B' | 'C' = 'C';
    if (idx === 0 || prevShare < 80) {
      abcClass = 'A';
    } else if (prevShare < 95) {
      abcClass = 'B';
    }

    let xyzClass: 'X' | 'Y' | 'Z' = 'Z';
    if (item.cv <= 0.25) {
      xyzClass = 'X';
    } else if (item.cv <= 0.5) {
      xyzClass = 'Y';
    }

    return {
      ...item,
      annualUsageValue: Number(item.annualUsageValue.toFixed(2)),
      cumulativeSharePct,
      abcClass,
      xyzClass,
      combinedClass: `${abcClass}${xyzClass}`,
    };
  });
}

export interface FreightCalcInput {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  pieces: number;
  actualWeightKgPerPiece: number;
  mode: 'air' | 'courier' | 'ocean_lcl';
  freightCostUsd: number;
  distanceMiles: number;
  unitsShipped: number;
}

export interface FreightCalcResult {
  totalCbm: number;
  totalActualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  chargeableBasis: 'Actual Weight' | 'Volumetric / Dimensional Weight';
  densityLbsPerCuFt: number;
  estimatedNmfcClass: string;
  costPerUnit: number;
  costPerTonMile: number;
  steps: string[];
}

export function estimateFreightClassFromDensity(lbsPerCuFt: number): string {
  if (lbsPerCuFt >= 50) return 'Class 50';
  if (lbsPerCuFt >= 35) return 'Class 55';
  if (lbsPerCuFt >= 30) return 'Class 60';
  if (lbsPerCuFt >= 22.5) return 'Class 65';
  if (lbsPerCuFt >= 15) return 'Class 70';
  if (lbsPerCuFt >= 13.5) return 'Class 77.5';
  if (lbsPerCuFt >= 12) return 'Class 85';
  if (lbsPerCuFt >= 10.5) return 'Class 92.5';
  if (lbsPerCuFt >= 9) return 'Class 100';
  if (lbsPerCuFt >= 8) return 'Class 110';
  if (lbsPerCuFt >= 7) return 'Class 125';
  if (lbsPerCuFt >= 6) return 'Class 150';
  if (lbsPerCuFt >= 5) return 'Class 175';
  if (lbsPerCuFt >= 4) return 'Class 200';
  if (lbsPerCuFt >= 3) return 'Class 250';
  if (lbsPerCuFt >= 2) return 'Class 300';
  if (lbsPerCuFt >= 1) return 'Class 400';
  return 'Class 500';
}

export function calculateFreightMetrics(input: FreightCalcInput): FreightCalcResult {
  const pieces = Math.max(1, input.pieces);
  const volCm3Total = Math.max(1, input.lengthCm * input.widthCm * input.heightCm) * pieces;
  const totalCbm = volCm3Total / 1_000_000;
  const totalActualWeightKg = Math.max(0.1, input.actualWeightKgPerPiece) * pieces;

  // Standard dimensional divisors: Air = 6000 cm3/kg (1 CBM = 166.67 kg), Courier = 5000 cm3/kg (1 CBM = 200 kg), Ocean LCL W/M = 1000 kg/CBM
  const divisor = input.mode === 'air' ? 6000 : input.mode === 'courier' ? 5000 : 1000;
  const volumetricWeightKg = volCm3Total / divisor;
  const chargeableWeightKg = Math.max(totalActualWeightKg, volumetricWeightKg);
  const chargeableBasis =
    volumetricWeightKg > totalActualWeightKg ? 'Volumetric / Dimensional Weight' : 'Actual Weight';

  const totalLbs = totalActualWeightKg * 2.20462;
  const totalCuFt = totalCbm * 35.3147;
  const densityLbsPerCuFt = totalLbs / Math.max(0.01, totalCuFt);
  const estimatedNmfcClass = estimateFreightClassFromDensity(densityLbsPerCuFt);

  const costPerUnit = input.freightCostUsd / Math.max(1, input.unitsShipped);
  const shortTons = totalLbs / 2000;
  const tonMiles = Math.max(0.01, shortTons * Math.max(1, input.distanceMiles));
  const costPerTonMile = input.freightCostUsd / tonMiles;

  const steps = [
    `1. Total Volume = (${input.lengthCm} × ${input.widthCm} × ${input.heightCm} cm) × ${pieces} pcs / 1,000,000 = ${totalCbm.toFixed(3)} CBM`,
    `2. Volumetric Weight (${input.mode.toUpperCase()}, divisor ${divisor}) = ${volCm3Total.toLocaleString()} / ${divisor} = ${volumetricWeightKg.toFixed(1)} kg`,
    `3. Chargeable Weight = max(Actual ${totalActualWeightKg.toFixed(1)} kg, Volumetric ${volumetricWeightKg.toFixed(1)} kg) = ${chargeableWeightKg.toFixed(1)} kg (${chargeableBasis})`,
    `4. Density = ${totalLbs.toFixed(1)} lbs / ${totalCuFt.toFixed(2)} cu ft = ${densityLbsPerCuFt.toFixed(2)} PCF → ${estimatedNmfcClass}`,
    `5. Freight Cost/Unit = $${input.freightCostUsd.toLocaleString()} / ${input.unitsShipped} = $${costPerUnit.toFixed(2)} | Cost/Ton-Mile = $${costPerTonMile.toFixed(3)}`,
  ];

  return {
    totalCbm: Number(totalCbm.toFixed(3)),
    totalActualWeightKg: Number(totalActualWeightKg.toFixed(1)),
    volumetricWeightKg: Number(volumetricWeightKg.toFixed(1)),
    chargeableWeightKg: Number(chargeableWeightKg.toFixed(1)),
    chargeableBasis,
    densityLbsPerCuFt: Number(densityLbsPerCuFt.toFixed(2)),
    estimatedNmfcClass,
    costPerUnit: Number(costPerUnit.toFixed(2)),
    costPerTonMile: Number(costPerTonMile.toFixed(3)),
    steps,
  };
}

export interface ContainerSpec {
  id: '20ft' | '40ft' | '40hc';
  label: string;
  internalLengthCm: number;
  internalWidthCm: number;
  internalHeightCm: number;
  maxPayloadKg: number;
  maxCbm: number;
}

export const CONTAINER_SPECS: Record<'20ft' | '40ft' | '40hc', ContainerSpec> = {
  '20ft': {
    id: '20ft',
    label: "20' Standard Dry",
    internalLengthCm: 590,
    internalWidthCm: 235,
    internalHeightCm: 239,
    maxPayloadKg: 28200,
    maxCbm: 33.1,
  },
  '40ft': {
    id: '40ft',
    label: "40' Standard Dry",
    internalLengthCm: 1203,
    internalWidthCm: 235,
    internalHeightCm: 239,
    maxPayloadKg: 26700,
    maxCbm: 67.5,
  },
  '40hc': {
    id: '40hc',
    label: "40' High Cube (HC)",
    internalLengthCm: 1203,
    internalWidthCm: 235,
    internalHeightCm: 269,
    maxPayloadKg: 26500,
    maxCbm: 76.2,
  },
};

export interface ContainerLoadResult {
  maxCartonsByVolume: number;
  maxCartonsByWeight: number;
  loadableCartons: number;
  limitingFactor: 'Cube-Out (Volume)' | 'Weigh-Out (Weight)';
  volumeUtilizationPct: number;
  weightUtilizationPct: number;
  totalLoadWeightKg: number;
  totalLoadCbm: number;
}

export function calculateContainerLoad(
  containerId: '20ft' | '40ft' | '40hc',
  cartonLengthCm: number,
  cartonWidthCm: number,
  cartonHeightCm: number,
  cartonWeightKg: number
): ContainerLoadResult {
  const spec = CONTAINER_SPECS[containerId];
  const l = Math.max(1, cartonLengthCm);
  const w = Math.max(1, cartonWidthCm);
  const h = Math.max(1, cartonHeightCm);
  const wt = Math.max(0.1, cartonWeightKg);

  // Check both horizontal orientations (L along length vs W along length)
  const fitA =
    Math.floor(spec.internalLengthCm / l) *
    Math.floor(spec.internalWidthCm / w) *
    Math.floor(spec.internalHeightCm / h);
  const fitB =
    Math.floor(spec.internalLengthCm / w) *
    Math.floor(spec.internalWidthCm / l) *
    Math.floor(spec.internalHeightCm / h);

  const maxCartonsByVolume = Math.max(fitA, fitB);
  const maxCartonsByWeight = Math.floor(spec.maxPayloadKg / wt);
  const loadableCartons = Math.min(maxCartonsByVolume, maxCartonsByWeight);
  const limitingFactor =
    maxCartonsByWeight < maxCartonsByVolume ? 'Weigh-Out (Weight)' : 'Cube-Out (Volume)';

  const cartonCbm = (l * w * h) / 1_000_000;
  const totalLoadCbm = Number((loadableCartons * cartonCbm).toFixed(2));
  const totalLoadWeightKg = Number((loadableCartons * wt).toFixed(1));
  const volumeUtilizationPct = Number(Math.min(100, (totalLoadCbm / spec.maxCbm) * 100).toFixed(1));
  const weightUtilizationPct = Number(
    Math.min(100, (totalLoadWeightKg / spec.maxPayloadKg) * 100).toFixed(1)
  );

  return {
    maxCartonsByVolume,
    maxCartonsByWeight,
    loadableCartons,
    limitingFactor,
    volumeUtilizationPct,
    weightUtilizationPct,
    totalLoadWeightKg,
    totalLoadCbm,
  };
}

export interface LandedCostInput {
  fobValueUsd: number;
  internationalFreightUsd: number;
  insuranceUsd: number;
  dutyRatePct: number;
  vatRatePct: number;
  brokerageAndLocalUsd: number;
  units: number;
}

export interface LandedCostResult {
  cifValueUsd: number;
  customsDutyUsd: number;
  vatTaxUsd: number;
  totalLandedCostUsd: number;
  landedCostPerUnitUsd: number;
  markupOverFobPct: number;
  steps: string[];
}

export function calculateLandedCost(input: LandedCostInput): LandedCostResult {
  const fob = Math.max(0, input.fobValueUsd);
  const freight = Math.max(0, input.internationalFreightUsd);
  const insurance = Math.max(0, input.insuranceUsd);
  const cifValueUsd = fob + freight + insurance;
  const customsDutyUsd = cifValueUsd * (Math.max(0, input.dutyRatePct) / 100);
  // Standard international VAT/GST base = CIF + Customs Duty
  const vatBase = cifValueUsd + customsDutyUsd;
  const vatTaxUsd = vatBase * (Math.max(0, input.vatRatePct) / 100);
  const brokerage = Math.max(0, input.brokerageAndLocalUsd);
  const totalLandedCostUsd = cifValueUsd + customsDutyUsd + vatTaxUsd + brokerage;
  const units = Math.max(1, input.units);
  const landedCostPerUnitUsd = totalLandedCostUsd / units;
  const markupOverFobPct = fob > 0 ? ((totalLandedCostUsd - fob) / fob) * 100 : 0;

  const steps = [
    `1. Customs CIF Value = FOB ($${fob.toLocaleString()}) + Freight ($${freight.toLocaleString()}) + Insurance ($${insurance.toLocaleString()}) = $${cifValueUsd.toLocaleString()}`,
    `2. Customs Duty = CIF × ${input.dutyRatePct}% = $${customsDutyUsd.toFixed(2)}`,
    `3. Import VAT/GST = (CIF + Duty) × ${input.vatRatePct}% = $${vatBase.toFixed(2)} × ${input.vatRatePct}% = $${vatTaxUsd.toFixed(2)}`,
    `4. Total Landed Cost = CIF + Duty + VAT + Brokerage ($${brokerage.toLocaleString()}) = $${totalLandedCostUsd.toFixed(2)}`,
    `5. Landed Cost per Unit = $${totalLandedCostUsd.toFixed(2)} / ${units.toLocaleString()} = $${landedCostPerUnitUsd.toFixed(2)} (+${markupOverFobPct.toFixed(1)}% over FOB)`,
  ];

  return {
    cifValueUsd: Number(cifValueUsd.toFixed(2)),
    customsDutyUsd: Number(customsDutyUsd.toFixed(2)),
    vatTaxUsd: Number(vatTaxUsd.toFixed(2)),
    totalLandedCostUsd: Number(totalLandedCostUsd.toFixed(2)),
    landedCostPerUnitUsd: Number(landedCostPerUnitUsd.toFixed(2)),
    markupOverFobPct: Number(markupOverFobPct.toFixed(1)),
    steps,
  };
}

export interface WarehouseMetricsInput {
  totalOrders: number;
  onTimeOrders: number;
  inFullOrders: number;
  bothOnTimeAndInFull: number;
  dockToStockHoursTotal: number;
  receiptsCount: number;
  usedPalletSlots: number;
  totalPalletSlots: number;
  linesPickedPerHourDiscrete: number;
  pickingMethod: 'discrete' | 'batch' | 'zone' | 'wave';
}

export interface WarehouseMetricsResult {
  onTimePct: number;
  inFullPct: number;
  otifPct: number;
  avgDockToStockHours: number;
  spaceUtilizationPct: number;
  spaceStatus: 'Underutilized' | 'Optimal (75–85%)' | 'Congested (>85%)';
  projectedLinesPerHour: number;
  pickingGainPct: number;
  steps: string[];
}

export function calculateWarehouseMetrics(input: WarehouseMetricsInput): WarehouseMetricsResult {
  const total = Math.max(1, input.totalOrders);
  const onTimePct = (Math.min(total, input.onTimeOrders) / total) * 100;
  const inFullPct = (Math.min(total, input.inFullOrders) / total) * 100;
  const otifPct = (Math.min(total, input.bothOnTimeAndInFull) / total) * 100;
  const avgDockToStockHours = input.dockToStockHoursTotal / Math.max(1, input.receiptsCount);
  const spaceUtilizationPct =
    (Math.max(0, input.usedPalletSlots) / Math.max(1, input.totalPalletSlots)) * 100;

  let spaceStatus: WarehouseMetricsResult['spaceStatus'] = 'Optimal (75–85%)';
  if (spaceUtilizationPct < 75) spaceStatus = 'Underutilized';
  else if (spaceUtilizationPct > 85) spaceStatus = 'Congested (>85%)';

  const multiplierMap = {
    discrete: 1.0,
    batch: 1.38,
    zone: 1.45,
    wave: 1.52,
  };
  const multiplier = multiplierMap[input.pickingMethod];
  const projectedLinesPerHour = input.linesPickedPerHourDiscrete * multiplier;
  const pickingGainPct = (multiplier - 1) * 100;

  const steps = [
    `1. On-Time Rate = ${input.onTimeOrders} / ${total} = ${onTimePct.toFixed(1)}% | In-Full Rate = ${input.inFullOrders} / ${total} = ${inFullPct.toFixed(1)}%`,
    `2. True OTIF = Orders BOTH On-Time AND In-Full (${input.bothOnTimeAndInFull}) / ${total} = ${otifPct.toFixed(1)}%`,
    `3. Avg Dock-to-Stock Cycle Time = ${input.dockToStockHoursTotal} hrs / ${input.receiptsCount} receipts = ${avgDockToStockHours.toFixed(1)} hrs (World-class benchmark: < 12 hrs)`,
    `4. Space Utilization = ${input.usedPalletSlots} / ${input.totalPalletSlots} slots = ${spaceUtilizationPct.toFixed(1)}% (${spaceStatus})`,
    `5. Picking Productivity (${input.pickingMethod.toUpperCase()}) = ${input.linesPickedPerHourDiscrete} × ${multiplier.toFixed(2)} = ${projectedLinesPerHour.toFixed(0)} lines/hr (+${pickingGainPct.toFixed(0)}%)`,
  ];

  return {
    onTimePct: Number(onTimePct.toFixed(1)),
    inFullPct: Number(inFullPct.toFixed(1)),
    otifPct: Number(otifPct.toFixed(1)),
    avgDockToStockHours: Number(avgDockToStockHours.toFixed(1)),
    spaceUtilizationPct: Number(spaceUtilizationPct.toFixed(1)),
    spaceStatus,
    projectedLinesPerHour: Math.round(projectedLinesPerHour),
    pickingGainPct: Math.round(pickingGainPct),
    steps,
  };
}

export interface ProcurementTcoInput {
  annualVolume: number;
  unitPriceA: number;
  freightPerUnitA: number;
  defectRatePctA: number;
  reworkCostPerDefectA: number;
  unitPriceB: number;
  freightPerUnitB: number;
  defectRatePctB: number;
  reworkCostPerDefectB: number;
  makeFixedCost: number;
  makeVariableCost: number;
  buyUnitCost: number;
}

export interface ProcurementTcoResult {
  tcoTotalA: number;
  tcoPerUnitA: number;
  tcoTotalB: number;
  tcoPerUnitB: number;
  winner: 'Supplier A' | 'Supplier B' | 'Tie';
  annualSavings: number;
  makeVsBuyBreakEvenUnits: number;
  makeVsBuyRecommendation: 'Make In-House' | 'Buy / Outsource' | 'Indifferent';
  steps: string[];
}

export function calculateProcurementMetrics(input: ProcurementTcoInput): ProcurementTcoResult {
  const vol = Math.max(1, input.annualVolume);
  const defectCostA = (input.defectRatePctA / 100) * input.reworkCostPerDefectA;
  const tcoPerUnitA = input.unitPriceA + input.freightPerUnitA + defectCostA;
  const tcoTotalA = tcoPerUnitA * vol;

  const defectCostB = (input.defectRatePctB / 100) * input.reworkCostPerDefectB;
  const tcoPerUnitB = input.unitPriceB + input.freightPerUnitB + defectCostB;
  const tcoTotalB = tcoPerUnitB * vol;

  const winner =
    Math.abs(tcoTotalA - tcoTotalB) < 1
      ? 'Tie'
      : tcoTotalA < tcoTotalB
      ? 'Supplier A'
      : 'Supplier B';
  const annualSavings = Math.abs(tcoTotalA - tcoTotalB);

  const contributionGap = input.buyUnitCost - input.makeVariableCost;
  const makeVsBuyBreakEvenUnits =
    contributionGap > 0 ? Math.ceil(input.makeFixedCost / contributionGap) : Infinity;

  let makeVsBuyRecommendation: ProcurementTcoResult['makeVsBuyRecommendation'] = 'Buy / Outsource';
  if (contributionGap > 0) {
    if (vol > makeVsBuyBreakEvenUnits) makeVsBuyRecommendation = 'Make In-House';
    else if (vol === makeVsBuyBreakEvenUnits) makeVsBuyRecommendation = 'Indifferent';
  }

  const steps = [
    `1. Supplier A TCO/Unit = $${input.unitPriceA.toFixed(2)} + $${input.freightPerUnitA.toFixed(2)} freight + $${defectCostA.toFixed(2)} quality risk = $${tcoPerUnitA.toFixed(2)} ($${tcoTotalA.toLocaleString(undefined, { maximumFractionDigits: 0 })}/yr)`,
    `2. Supplier B TCO/Unit = $${input.unitPriceB.toFixed(2)} + $${input.freightPerUnitB.toFixed(2)} freight + $${defectCostB.toFixed(2)} quality risk = $${tcoPerUnitB.toFixed(2)} ($${tcoTotalB.toLocaleString(undefined, { maximumFractionDigits: 0 })}/yr)`,
    `3. TCO Winner: ${winner} (Saves $${annualSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/year vs alternative)`,
    `4. Make-vs-Buy Break-Even = Fixed Cost ($${input.makeFixedCost.toLocaleString()}) / (Buy $${input.buyUnitCost.toFixed(2)} − Make Var $${input.makeVariableCost.toFixed(2)}) = ${Number.isFinite(makeVsBuyBreakEvenUnits) ? makeVsBuyBreakEvenUnits.toLocaleString() + ' units' : 'Never (Make Var ≥ Buy)'}`,
  ];

  return {
    tcoTotalA: Number(tcoTotalA.toFixed(2)),
    tcoPerUnitA: Number(tcoPerUnitA.toFixed(2)),
    tcoTotalB: Number(tcoTotalB.toFixed(2)),
    tcoPerUnitB: Number(tcoPerUnitB.toFixed(2)),
    winner,
    annualSavings: Number(annualSavings.toFixed(2)),
    makeVsBuyBreakEvenUnits,
    makeVsBuyRecommendation,
    steps,
  };
}

export interface BullwhipPoint {
  tier: string;
  orderQty: number;
  varianceMultiplier: number;
}

export function simulateBullwhip(
  customerShockPct: number,
  leadTimeWeeks: number,
  batchingEnabled: boolean,
  infoSharingEnabled: boolean
): BullwhipPoint[] {
  const baseDemand = 100;
  const shock = 1 + customerShockPct / 100;
  const ltFactor = 1 + Math.max(0, leadTimeWeeks - 1) * (infoSharingEnabled ? 0.08 : 0.22);
  const batchAmp = batchingEnabled ? (infoSharingEnabled ? 1.08 : 1.24) : 1.0;

  const customer = Math.round(baseDemand * shock);
  const retailerAmp = Math.max(1, ltFactor * batchAmp);
  const retailer = Math.round(baseDemand + (customer - baseDemand) * retailerAmp);
  const distributorAmp = Number((retailerAmp * (infoSharingEnabled ? 1.12 : 1.48)).toFixed(2));
  const distributor = Math.round(baseDemand + (customer - baseDemand) * distributorAmp);
  const factoryAmp = Number((distributorAmp * (infoSharingEnabled ? 1.15 : 1.55)).toFixed(2));
  const factory = Math.round(baseDemand + (customer - baseDemand) * factoryAmp);

  return [
    { tier: 'End Customer', orderQty: customer, varianceMultiplier: 1.0 },
    { tier: 'Retailer', orderQty: retailer, varianceMultiplier: Number(retailerAmp.toFixed(2)) },
    { tier: 'Distributor', orderQty: distributor, varianceMultiplier: distributorAmp },
    { tier: 'Factory / Tier-1', orderQty: factory, varianceMultiplier: factoryAmp },
  ];
}

export interface DemandForecastInput {
  annualDemand: number;
  demandStdDevDaily: number;
  serviceLevelZ: number;
  seasonalityPct: number; // 0 to 50
  annualTrendPct: number; // -20 to 40
  smoothingAlpha: number; // 0.1 to 0.9
}

export interface DemandForecastPoint {
  month: string;
  actualDemand: number;
  expSmoothingForecast: number;
  movingAvgForecast: number;
  upperBand: number;
  lowerBand: number;
  absErrorPct: number;
}

export interface DemandForecastResult {
  series: DemandForecastPoint[];
  mapePct: number;
  madUnits: number;
  forecastBiasPct: number;
  peakMonth: string;
  peakDemand: number;
}

const FORECAST_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Normalized seasonal pattern (mean = 0) peaking in Q4 retail surge and dipping in late winter
const SEASONAL_WAVE = [-0.65, -0.82, -0.32, 0.04, 0.22, 0.12, -0.1, 0.18, 0.42, 0.72, 1.0, -0.81];
// Subtle deterministic operational variance (mean ~ 0) so actuals aren't a sterile sine wave
const NOISE_WAVE = [0.02, -0.03, 0.04, -0.02, 0.03, -0.04, 0.02, -0.01, 0.03, -0.02, 0.04, -0.03];

export function generateDemandForecastSeries(input: DemandForecastInput): DemandForecastResult {
  const annual = Math.max(120, input.annualDemand);
  const baseMonthly = annual / 12;
  const amp = Math.max(0, Math.min(0.6, input.seasonalityPct / 100));
  const trendRate = Math.max(-0.3, Math.min(0.5, input.annualTrendPct / 100));
  const alpha = Math.max(0.05, Math.min(0.95, input.smoothingAlpha));
  const monthlySigma = Math.max(1, input.demandStdDevDaily * Math.sqrt(30));
  const bandHalfWidth = Math.round(Math.max(1, input.serviceLevelZ) * monthlySigma);

  // Build raw monthly weights then normalize so 12-month sum tracks annualDemand closely
  const rawFactors = FORECAST_MONTHS.map((_, i) => {
    const trendFactor = 1 + trendRate * ((i - 5.5) / 11);
    const seasonalFactor = 1 + amp * SEASONAL_WAVE[i] + NOISE_WAVE[i];
    return Math.max(0.25, trendFactor * seasonalFactor);
  });
  const meanFactor = rawFactors.reduce((acc, v) => acc + v, 0) / rawFactors.length;
  const actuals = rawFactors.map((f) => Math.max(10, Math.round((baseMonthly * f) / meanFactor)));

  const series: DemandForecastPoint[] = [];
  let sesForecast = Math.round(baseMonthly);
  let totalAbsError = 0;
  let totalAbsPctError = 0;
  let totalSignedError = 0;

  for (let i = 0; i < FORECAST_MONTHS.length; i++) {
    const actual = actuals[i];
    if (i === 0) {
      sesForecast = Math.round(actual * 0.96);
    } else {
      sesForecast = Math.round(alpha * actuals[i - 1] + (1 - alpha) * sesForecast);
    }

    const smaWindow =
      i === 0
        ? [actual]
        : i === 1
        ? [actuals[0], actual]
        : i === 2
        ? [actuals[0], actuals[1], actual]
        : [actuals[i - 3], actuals[i - 2], actuals[i - 1]];
    const movingAvgForecast = Math.round(
      smaWindow.reduce((sum, v) => sum + v, 0) / smaWindow.length
    );

    const err = actual - sesForecast;
    const absErr = Math.abs(err);
    const absErrorPct = Number(((absErr / Math.max(1, actual)) * 100).toFixed(1));

    totalAbsError += absErr;
    totalAbsPctError += absErrorPct;
    totalSignedError += err;

    series.push({
      month: FORECAST_MONTHS[i],
      actualDemand: actual,
      expSmoothingForecast: sesForecast,
      movingAvgForecast,
      upperBand: sesForecast + bandHalfWidth,
      lowerBand: Math.max(0, sesForecast - bandHalfWidth),
      absErrorPct,
    });
  }

  let peakIdx = 0;
  for (let i = 1; i < series.length; i++) {
    if (series[i].actualDemand > series[peakIdx].actualDemand) peakIdx = i;
  }

  const totalActual = actuals.reduce((s, v) => s + v, 0) || 1;

  return {
    series,
    mapePct: Number((totalAbsPctError / series.length).toFixed(1)),
    madUnits: Math.round(totalAbsError / series.length),
    forecastBiasPct: Number(((totalSignedError / totalActual) * 100).toFixed(1)),
    peakMonth: series[peakIdx].month,
    peakDemand: series[peakIdx].actualDemand,
  };
}

export interface InventoryTurnoverChartInput {
  annualDemand: number;
  averageInventoryUnits: number;
  holdingCostPerUnit: number;
  benchmarkTurns: number;
}

export interface QuarterlyTurnoverPoint {
  quarter: string;
  turnoverRate: number;
  daysOfSupply: number;
  benchmarkTurns: number;
  avgStockUnits: number;
}

export interface TurnoverSensitivityPoint {
  scenarioLabel: string;
  stockDeltaPct: number;
  avgInventoryUnits: number;
  turnoverRate: number;
  daysOfSupply: number;
  annualHoldingCostUsd: number;
  isCurrent: boolean;
}

export interface InventoryTurnoverChartResult {
  quarterly: QuarterlyTurnoverPoint[];
  sensitivity: TurnoverSensitivityPoint[];
  currentTurnover: number;
  currentDos: number;
  gapToBenchmark: number;
}

export function generateInventoryTurnoverSeries(
  input: InventoryTurnoverChartInput
): InventoryTurnoverChartResult {
  const D = Math.max(1, input.annualDemand);
  const avgInv = Math.max(1, input.averageInventoryUnits);
  const H = Math.max(0.01, input.holdingCostPerUnit);
  const benchmark = Math.max(1, input.benchmarkTurns);

  const currentTurnover = Number((D / avgInv).toFixed(2));
  const currentDos = Number((365 / currentTurnover).toFixed(1));
  const gapToBenchmark = Number((currentTurnover - benchmark).toFixed(2));

  // Quarterly profile reflecting Q1 post-holiday excess -> Q4 peak velocity
  const quarterProfiles = [
    { quarter: 'Q1', demandMult: 0.88, stockMult: 1.08 },
    { quarter: 'Q2', demandMult: 0.98, stockMult: 1.0 },
    { quarter: 'Q3', demandMult: 1.04, stockMult: 0.97 },
    { quarter: 'Q4', demandMult: 1.14, stockMult: 0.94 },
  ];

  const quarterly: QuarterlyTurnoverPoint[] = quarterProfiles.map((qp) => {
    const qStock = Math.max(1, Math.round(avgInv * qp.stockMult));
    const annualizedDemand = D * qp.demandMult;
    const turnoverRate = Number((annualizedDemand / qStock).toFixed(2));
    const daysOfSupply = Number((365 / Math.max(0.01, turnoverRate)).toFixed(1));
    return {
      quarter: qp.quarter,
      turnoverRate,
      daysOfSupply,
      benchmarkTurns: benchmark,
      avgStockUnits: qStock,
    };
  });

  const deltas = [-40, -20, 0, 20, 40, 60];
  const sensitivity: TurnoverSensitivityPoint[] = deltas.map((deltaPct) => {
    const factor = 1 + deltaPct / 100;
    const stock = Math.max(1, Math.round(avgInv * factor));
    const turnoverRate = Number((D / stock).toFixed(2));
    const daysOfSupply = Number((365 / Math.max(0.01, turnoverRate)).toFixed(1));
    const annualHoldingCostUsd = Math.round(stock * H);
    return {
      scenarioLabel: deltaPct === 0 ? 'Current' : `${deltaPct > 0 ? '+' : ''}${deltaPct}% Stock`,
      stockDeltaPct: deltaPct,
      avgInventoryUnits: stock,
      turnoverRate,
      daysOfSupply,
      annualHoldingCostUsd,
      isCurrent: deltaPct === 0,
    };
  });

  return {
    quarterly,
    sensitivity,
    currentTurnover,
    currentDos,
    gapToBenchmark,
  };
}

