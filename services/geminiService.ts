
import { GoogleGenAI, Type } from "@google/genai";
import { TICKERS, BENCHMARK, TAIL_LENGTH } from '../constants';
import { RRGSeries } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchRRGData = async (): Promise<RRGSeries[]> => {
  const model = 'gemini-2.5-flash';

  const prompt = `
    Act as a quantitative financial analysis engine executing a Python script with 'yfinance'.
    
    Configuration:
    tickers = ${JSON.stringify(TICKERS)}
    benchmark = '${BENCHMARK}'
    tail = ${TAIL_LENGTH}
    
    Algorithm (JdK RRG Logic):
    1. Calculate Relative Strength (RS): (Price_Ticker / Price_${BENCHMARK}) * 100.
    2. Calculate RS-Ratio (X-Axis): Measure of the trend strength. Formula approx: (RS / MovingAverage(RS)) * 100.
       - Values > 100 indicate the sector is outperforming the benchmark.
    3. Calculate RS-Momentum (Y-Axis): Rate of change of the RS-Ratio. Formula approx: RateOfChange(RS_Ratio) * 100.
       - Values > 100 indicate the trend is accelerating.
    
    Task:
    1. Simulate fetching daily closing prices and applying the logic above.
    2. Generate ${TAIL_LENGTH} trailing daily data points for each ticker.
    3. Ensure the data reflects ACTUAL current market rotation dynamics:
       - Sectors with strong uptrends vs SPY goes to Leading (Ratio > 100, Mom > 100).
       - Sectors losing momentum goes to Weakening (Ratio > 100, Mom < 100).
       - Weak sectors goes to Lagging (Ratio < 100, Mom < 100).
       - Recovering sectors goes to Improving (Ratio < 100, Mom > 100).
    4. Ensure trajectories generally rotate CLOCKWISE around the benchmark (100, 100).
    5. Center ${BENCHMARK} at exactly 100, 100.
    
    Return the result as a JSON array.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            ticker: { type: Type.STRING },
            data: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ratio: { type: Type.NUMBER },
                  momentum: { type: Type.NUMBER },
                  date: { type: Type.STRING, description: "YYYY-MM-DD format" }
                },
                required: ["ratio", "momentum", "date"]
              }
            }
          },
          required: ["ticker", "data"]
        }
      }
    }
  });

  if (!response.text) {
    throw new Error("No data received from Gemini");
  }

  try {
    const rawData = JSON.parse(response.text);
    // Enrich with sector names if needed, though we map them in constants
    return rawData.map((item: any) => ({
      ...item,
      sector: item.ticker // We will look up sector name in the UI
    }));
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Invalid data format from Gemini");
  }
};
