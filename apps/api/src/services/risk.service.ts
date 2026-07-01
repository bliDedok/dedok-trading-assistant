type CalculateRiskParams = {
  currentPrice: number;
  support: number | null;
  resistance: number | null;
  capital: number;
  riskPercent: number;
};

type RiskPlan = {
  entryArea: {
    min: number;
    max: number;
  } | null;
  stopLoss: number | null;
  takeProfit1: number | null;
  takeProfit2: number | null;
  riskRewardRatio: number | null;
  riskAmount: number;
  positionSize: number | null;
  notes: string[];
};

function roundPrice(value: number): number {
  return Number(value.toFixed(2));
}

export function calculateRiskPlan(params: CalculateRiskParams): RiskPlan {
  const { currentPrice, support, resistance, capital, riskPercent } = params;

  const riskAmount = capital * (riskPercent / 100);
  const notes: string[] = [];

  if (support === null || resistance === null) {
    return {
      entryArea: null,
      stopLoss: null,
      takeProfit1: null,
      takeProfit2: null,
      riskRewardRatio: null,
      riskAmount: roundPrice(riskAmount),
      positionSize: null,
      notes: ["Support dan resistance belum tersedia."],
    };
  }

  const entryMin = currentPrice * 0.995;
  const entryMax = currentPrice * 1.005;

  const stopLoss = support * 0.99;
  const riskPerUnit = currentPrice - stopLoss;

  if (riskPerUnit <= 0) {
    return {
      entryArea: {
        min: roundPrice(entryMin),
        max: roundPrice(entryMax),
      },
      stopLoss: roundPrice(stopLoss),
      takeProfit1: null,
      takeProfit2: null,
      riskRewardRatio: null,
      riskAmount: roundPrice(riskAmount),
      positionSize: null,
      notes: [
        "Stop loss tidak valid karena berada di atas atau sama dengan harga saat ini.",
      ],
    };
  }

  const takeProfit1 = resistance;
  const takeProfit2 = currentPrice + riskPerUnit * 2;

  const rewardPerUnit = takeProfit1 - currentPrice;
  const riskRewardRatio = rewardPerUnit / riskPerUnit;
  const positionSize = riskAmount / riskPerUnit;

  if (riskRewardRatio < 1.5) {
    notes.push(
      "Risk/reward kurang menarik. Sebaiknya tunggu setup yang lebih bagus."
    );
  }

  notes.push("Gunakan risiko maksimal 1-2% dari modal.");
  notes.push("Gunakan paper trading dulu sebelum memakai uang asli.");

  return {
    entryArea: {
      min: roundPrice(entryMin),
      max: roundPrice(entryMax),
    },
    stopLoss: roundPrice(stopLoss),
    takeProfit1: roundPrice(takeProfit1),
    takeProfit2: roundPrice(takeProfit2),
    riskRewardRatio: Number(riskRewardRatio.toFixed(2)),
    riskAmount: roundPrice(riskAmount),
    positionSize: Number(positionSize.toFixed(6)),
    notes,
  };
}