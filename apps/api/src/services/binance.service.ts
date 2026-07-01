export type Candle = {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
};

type GetKlinesParams = {
  symbol: string;
  interval: string;
  limit: number;
};

export async function getKlines(params: GetKlinesParams): Promise<Candle[]> {
  const symbol = params.symbol.toUpperCase();
  const interval = params.interval;
  const limit = params.limit;

  const url = new URL("https://data-api.binance.vision/api/v3/klines");

  url.searchParams.set("symbol", symbol);
  url.searchParams.set("interval", interval);
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Binance API error. Status: ${response.status}. Response: ${errorText}`
    );
  }

  const data = await response.json();

  return data.map((item: unknown[]) => {
    return {
      openTime: Number(item[0]),
      open: Number(item[1]),
      high: Number(item[2]),
      low: Number(item[3]),
      close: Number(item[4]),
      volume: Number(item[5]),
      closeTime: Number(item[6]),
    };
  });
}