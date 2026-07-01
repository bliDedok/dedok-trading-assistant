import Fastify from "fastify";
import { getKlines } from "./services/binance.service";
import {
  calculateEMA,
  calculateRSI,
  calculateSupportResistance,
  getLatestValue,
} from "./services/indicator.service";
import { generateTradingSignal } from "./services/strategy.service";
import { calculateRiskPlan } from "./services/risk.service";

const app = Fastify({
  logger: true,
});

app.get("/", async () => {
  return {
    app: "Dedok Trading Assistant API",
    status: "running",
    mode: "analysis-only",
    message: "Bot ini hanya untuk analisa, bukan auto trading uang asli.",
  };
});

app.get("/health", async () => {
  return {
    status: "ok",
  };
});

app.get("/candles", async (request, reply) => {
    const query = request.query as {
    symbol?: string;
    interval?: string;
    limit?: string;
    capital?: string;
    riskPercent?: string;
    };

  const symbol = query.symbol || "BTCUSDT";
  const interval = query.interval || "1h";
  const limit = Number(query.limit || 100);

  try {
    const candles = await getKlines({
      symbol,
      interval,
      limit,
    });

    return {
      symbol,
      interval,
      limit,
      candles,
      disclaimer:
        "Data ini hanya untuk edukasi dan analisa. Bukan ajakan beli atau jual.",
    };
  } catch (error) {
    request.log.error(error);

    const message = error instanceof Error ? error.message : "Unknown error";

    return reply.status(500).send({
      error: "Gagal mengambil data candle.",
      detail: message,
    });
  }
});

app.get("/analysis", async (request, reply) => {

  const query = request.query as {
    symbol?: string;
    interval?: string;
    limit?: string;
    capital?: string;
    riskPercent?: string;
  };

  const symbol = query.symbol || "BTCUSDT";
  const interval = query.interval || "1h";
  const limit = Number(query.limit || 250);
  const capital = Number(query.capital || 1000);
  const riskPercent = Number(query.riskPercent || 1);

  try {
    const candles = await getKlines({
      symbol,
      interval,
      limit,
    });

    const closes = candles.map((candle) => candle.close);
    const highs = candles.map((candle) => candle.high);
    const lows = candles.map((candle) => candle.low);

    const currentPrice = closes[closes.length - 1];

    const ema20 = getLatestValue(calculateEMA(closes, 20));
    const ema50 = getLatestValue(calculateEMA(closes, 50));
    const ema200 = getLatestValue(calculateEMA(closes, 200));
    const rsi = calculateRSI(closes, 14);

    const { support, resistance } = calculateSupportResistance(highs, lows, 50);

    let trend: "Bullish" | "Bearish" | "Sideways" = "Sideways";

    if (ema20 !== null && ema50 !== null && ema200 !== null) {
    if (currentPrice > ema20 && ema20 > ema50 && ema50 > ema200) {
        trend = "Bullish";
    } else if (currentPrice < ema20 && ema20 < ema50 && ema50 < ema200) {
        trend = "Bearish";
    }
    }

    const signalResult = generateTradingSignal({
    currentPrice,
    trend,
    ema20,
    ema50,
    ema200,
    rsi,
    support,
    resistance,
    });

    const riskPlan = calculateRiskPlan({
    currentPrice,
    support,
    resistance,
    capital,
    riskPercent,
    });

    const analysisSummary = `${symbol} saat ini berada dalam kondisi ${trend}. Signal sistem adalah ${signalResult.signal}. Harga saat ini berada di ${currentPrice}, dengan RSI ${rsi?.toFixed(
    2
    )}. Sistem menyarankan status "${signalResult.status}" karena belum semua syarat entry terpenuhi dan risk/reward perlu diperhatikan.`;

    return {
    asset: symbol,
    timeframe: interval,
    currentPrice,
    trend,
    signal: signalResult.signal,
    status: signalResult.status,
    analysisSummary,
    indicators: {
        ema20,
        ema50,
        ema200,
        rsi,
    },
    levels: {
        support,
        resistance,
    },
    riskManagement: riskPlan,
    reasons: signalResult.reasons,
    riskNotes: signalResult.riskNotes,
    disclaimer:
        "Hasil analisa ini hanya untuk edukasi dan bukan ajakan beli atau jual. Gunakan stop loss, position sizing, dan paper trading terlebih dahulu.",
    };
  } catch (error) {
    request.log.error(error);

    const message = error instanceof Error ? error.message : "Unknown error";

    return reply.status(500).send({
      error: "Gagal membuat analisa.",
      detail: message,
    });
  }
});

app.get("/analysis/report", async (request, reply) => {
  const query = request.query as {
    symbol?: string;
    interval?: string;
    limit?: string;
    capital?: string;
    riskPercent?: string;
  };

  const symbol = query.symbol || "BTCUSDT";
  const interval = query.interval || "1h";
  const limit = Number(query.limit || 250);
  const capital = Number(query.capital || 1000);
  const riskPercent = Number(query.riskPercent || 1);

  try {
    const candles = await getKlines({
      symbol,
      interval,
      limit,
    });

    const closes = candles.map((candle) => candle.close);
    const highs = candles.map((candle) => candle.high);
    const lows = candles.map((candle) => candle.low);

    const currentPrice = closes[closes.length - 1];

    const ema20 = getLatestValue(calculateEMA(closes, 20));
    const ema50 = getLatestValue(calculateEMA(closes, 50));
    const ema200 = getLatestValue(calculateEMA(closes, 200));
    const rsi = calculateRSI(closes, 14);

    const { support, resistance } = calculateSupportResistance(highs, lows, 50);

    let trend: "Bullish" | "Bearish" | "Sideways" = "Sideways";

    if (ema20 !== null && ema50 !== null && ema200 !== null) {
      if (currentPrice > ema20 && ema20 > ema50 && ema50 > ema200) {
        trend = "Bullish";
      } else if (currentPrice < ema20 && ema20 < ema50 && ema50 < ema200) {
        trend = "Bearish";
      }
    }

    const signalResult = generateTradingSignal({
      currentPrice,
      trend,
      ema20,
      ema50,
      ema200,
      rsi,
      support,
      resistance,
    });

    const riskPlan = calculateRiskPlan({
      currentPrice,
      support,
      resistance,
      capital,
      riskPercent,
    });

    const formatNumber = (value: number | null) => {
      if (value === null) return "-";
      return value.toFixed(2);
    };

    const formatPositionSize = (value: number | null) => {
    if (value === null) return "-";
    return value.toFixed(6);
    };

    const report = `
DEDOK TRADING ASSISTANT
========================

Asset: ${symbol}
Timeframe: ${interval}
Harga saat ini: ${formatNumber(currentPrice)}
Trend: ${trend}
Signal: ${signalResult.signal}
Status: ${signalResult.status}

INDIKATOR
---------
EMA 20: ${formatNumber(ema20)}
EMA 50: ${formatNumber(ema50)}
EMA 200: ${formatNumber(ema200)}
RSI: ${formatNumber(rsi)}

LEVEL HARGA
-----------
Support: ${formatNumber(support)}
Resistance: ${formatNumber(resistance)}

RISK MANAGEMENT
---------------
Entry area: ${
      riskPlan.entryArea
        ? `${formatNumber(riskPlan.entryArea.min)} - ${formatNumber(
            riskPlan.entryArea.max
          )}`
        : "-"
    }
Stop loss: ${formatNumber(riskPlan.stopLoss)}
Take profit 1: ${formatNumber(riskPlan.takeProfit1)}
Take profit 2: ${formatNumber(riskPlan.takeProfit2)}
Risk/reward: ${formatNumber(riskPlan.riskRewardRatio)}
Risk amount: ${formatNumber(riskPlan.riskAmount)}
Position size: ${formatPositionSize(riskPlan.positionSize)}

ALASAN ANALISA
--------------
${signalResult.reasons.map((reason) => `- ${reason}`).join("\n")}

CATATAN RISIKO
--------------
${[...signalResult.riskNotes, ...riskPlan.notes]
  .map((note) => `- ${note}`)
  .join("\n")}

DISCLAIMER
----------
Hasil analisa ini hanya untuk edukasi dan bukan ajakan beli atau jual.
Gunakan stop loss, position sizing, dan paper trading terlebih dahulu.
`;

    reply.header("Content-Type", "text/plain; charset=utf-8");
    return report;
  } catch (error) {
    request.log.error(error);

    const message = error instanceof Error ? error.message : "Unknown error";

    return reply.status(500).send({
      error: "Gagal membuat laporan analisa.",
      detail: message,
    });
  }
});

const start = async () => {
  try {
    await app.listen({
      port: 4000,
      host: "0.0.0.0",
    });

    console.log("API running on http://localhost:4000");
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

start();