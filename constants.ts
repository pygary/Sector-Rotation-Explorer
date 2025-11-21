
export const TICKERS = ['SPY', 'XLK', 'XLV', 'XLF', 'XLC', 'XLY', 'XLI', 'XLP', 'XLE', 'XLU', 'XLRE', 'XLB'];
export const BENCHMARK = 'SPY';
export const TAIL_LENGTH = 14;

export const SECTOR_MAP: Record<string, string> = {
  'SPY': 'S&P 500',
  'XLK': 'Technology',
  'XLV': 'Healthcare',
  'XLF': 'Financials',
  'XLC': 'Comm. Services',
  'XLY': 'Cons. Discretionary',
  'XLI': 'Industrials',
  'XLP': 'Cons. Staples',
  'XLE': 'Energy',
  'XLU': 'Utilities',
  'XLRE': 'Real Estate',
  'XLB': 'Materials'
};

export const QUADRANT_COLORS = {
  LEADING: '#10b981',    // Green
  WEAKENING: '#f59e0b',  // Yellow
  LAGGING: '#ef4444',    // Red
  IMPROVING: '#3b82f6'   // Blue
};