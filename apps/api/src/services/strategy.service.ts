type Trend = "Bullish" | "Bearish" | "Sideways";
type Signal = "BUY WATCH" | "WAIT" | "AVOID";

type GenerateSignalParams = {
  currentPrice: number;
  trend: Trend;
  ema20: number | null;
  ema50: number | null;
  ema200: number | null;
  rsi: number | null;
  support: number | null;
  resistance: number | null;
};

type GenerateSignalResult = {
  signal: Signal;
  status: string;
  reasons: string[];
  riskNotes: string[];
};

export function generateTradingSignal(
  params: GenerateSignalParams
): GenerateSignalResult {
  const {
    currentPrice,
    trend,
    ema20,
    ema50,
    ema200,
    rsi,
    support,
    resistance,
  } = params;

  const reasons: string[] = [];
  const riskNotes: string[] = [];

  if (
    ema20 === null ||
    ema50 === null ||
    ema200 === null ||
    rsi === null ||
    support === null ||
    resistance === null
  ) {
    return {
      signal: "WAIT",
      status: "Data belum cukup",
      reasons: ["Indikator belum lengkap untuk membuat analisa."],
      riskNotes: [
        "Tunggu data candle lebih banyak sebelum mengambil keputusan.",
      ],
    };
  }

  const distanceFromSupportPercent =
    ((currentPrice - support) / currentPrice) * 100;

  const distanceToResistancePercent =
    ((resistance - currentPrice) / currentPrice) * 100;

  const isAboveEma20 = currentPrice > ema20;
  const isAboveEma50 = currentPrice > ema50;
  const isAboveEma200 = currentPrice > ema200;

  const isEma20AboveEma50 = ema20 > ema50;
  const isHealthyRsi = rsi >= 45 && rsi <= 70;
  const isWeakRsi = rsi < 40;
  const isNearSupport = distanceFromSupportPercent <= 3;
  const isNearResistance = distanceToResistancePercent <= 2;
  const isBreakdownSupport = currentPrice < support;
  const isClearlyWeak = currentPrice < ema50 && ema20 < ema50;

  if (isAboveEma20) {
    reasons.push("Harga berada di atas EMA20.");
  }

  if (isAboveEma50) {
    reasons.push("Harga berada di atas EMA50.");
  }

  if (isAboveEma200) {
    reasons.push("Harga berada di atas EMA200.");
  } else {
    reasons.push("Harga masih berada di bawah EMA200.");
  }

  if (isHealthyRsi) {
    reasons.push("RSI berada di area sehat 45-70.");
  }

  if (isNearSupport) {
    reasons.push("Harga masih relatif dekat dengan area support.");
  }

  if (isNearResistance) {
    reasons.push("Harga sudah dekat dengan resistance, sehingga rawan tertahan.");
    riskNotes.push("Jangan entry agresif tepat di bawah resistance.");
  }

    if (trend === "Bearish" || isClearlyWeak || isWeakRsi || isBreakdownSupport) {
    return {
        signal: "AVOID",
        status: "Risiko tinggi",
        reasons: [
        ...reasons,
        "Struktur market masih lemah berdasarkan EMA, RSI, atau breakdown support.",
        ],
        riskNotes: [
        ...riskNotes,
        "Hindari entry saat trend belum mendukung.",
        "Prioritaskan menunggu struktur market membaik.",
        ],
    };
    }

  if (
    isAboveEma20 &&
    isAboveEma50 &&
    isAboveEma200 &&
    isEma20AboveEma50 &&
    isHealthyRsi &&
    !isNearResistance
  ) {
    return {
      signal: "BUY WATCH",
      status: "Layak dipantau",
      reasons: [
        ...reasons,
        "Kondisi trend following mulai mendukung untuk dipantau.",
      ],
      riskNotes: [
        ...riskNotes,
        "Tetap tunggu konfirmasi candle dan gunakan stop loss.",
        "Risiko per trade maksimal 1-2% dari modal.",
      ],
    };
  }

  return {
    signal: "WAIT",
    status: "Tunggu konfirmasi",
    reasons: [
      ...reasons,
      "Belum semua syarat BUY WATCH terpenuhi.",
    ],
    riskNotes: [
      ...riskNotes,
      "Lebih aman menunggu breakout atau pullback ke area support.",
      "Gunakan paper trading terlebih dahulu sebelum memakai uang asli.",
    ],
  };
}