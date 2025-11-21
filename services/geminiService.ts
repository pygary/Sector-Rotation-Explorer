
import { GoogleGenAI, Type } from "@google/genai";
import { TICKERS, BENCHMARK, TAIL_LENGTH } from '../constants';
import { RRGSeries } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchRRGData = async (): Promise<RRGSeries[]> => {
  const model = 'gemini-2.5-flash';

  const prompt = `
    Act as a data processing engine running a Python script using the 'yfinance' library.
    
    Configuration:
    tickers = ${JSON.stringify(TICKERS)}
    benchmark = '${BENCHMARK}'
    tail = ${TAIL_LENGTH}
    
    Task:
    1. Simulate fetching historical daily closing prices for the provided tickers from Yahoo Finance.
    2. Calculate the Relative Rotation Graph (RRG) components:
       - RS-Ratio: The normalized relative strength vs ${BENCHMARK}.
       - RS-Momentum: The rate of change of the RS-Ratio.
    3. Generate the trailing ${TAIL_LENGTH} days of data for each ticker based on ACTUAL recent market trends and sector rotations (e.g., if Tech is strong, place it in Leading; if Energy is weak, place it in Lagging).
    4. SPY (Benchmark) should be centered near 100, 100.
    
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