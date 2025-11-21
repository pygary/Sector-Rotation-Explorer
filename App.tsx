
import React, { useState, useEffect, useCallback } from 'react';
import RRGChart from './components/RRGChart';
import Header from './components/Header';
import { fetchRRGData } from './services/geminiService';
import { RRGSeries, LoadingState } from './types';
import { TICKERS, BENCHMARK, TAIL_LENGTH } from './constants';

const App: React.FC = () => {
  const [data, setData] = useState<RRGSeries[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoadingState(LoadingState.LOADING);
    setError(null);
    try {
      const rrgData = await fetchRRGData();
      setData(rrgData);
      setLoadingState(LoadingState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate RRG data.");
      setLoadingState(LoadingState.ERROR);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12 selection:bg-blue-500 selection:text-white">
      <div className="max-w-7xl mx-auto">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar / Controls */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-100">Configuration</h3>
                <span className="text-[10px] bg-purple-900/50 text-purple-300 border border-purple-700 px-2 py-0.5 rounded">
                  yfinance
                </span>
              </div>
              
              <div className="mb-6">
                <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Benchmark</label>
                <div className="bg-slate-800 text-blue-400 px-3 py-2 rounded font-mono text-sm border border-slate-700">
                  {BENCHMARK}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Tickers</label>
                <div className="flex flex-wrap gap-2">
                  {TICKERS.map(t => (
                    <span key={t} className="text-xs bg-slate-800 border border-slate-700 text-slate-300 px-2 py-1 rounded">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              
               <div className="mb-6">
                <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Tail Length</label>
                <div className="text-slate-300 text-sm">{TAIL_LENGTH} days</div>
              </div>

              <button
                onClick={loadData}
                disabled={loadingState === LoadingState.LOADING}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2
                  ${loadingState === LoadingState.LOADING 
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg shadow-blue-500/20'
                  }`}
              >
                {loadingState === LoadingState.LOADING ? (
                   <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Simulating yfinance...</span>
                   </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Fetch Market Data</span>
                  </>
                )}
              </button>
              
              {error && (
                <div className="mt-4 p-3 bg-red-900/30 border border-red-800 rounded text-sm text-red-200">
                  {error}
                </div>
              )}
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 backdrop-blur-sm text-xs text-slate-400">
              <h4 className="font-medium text-slate-200 mb-3 text-sm">RRG Logic & Quadrants</h4>
              
              <div className="space-y-3">
                <div>
                  <strong className="text-slate-300 block">X-Axis: RS-Ratio</strong>
                  <span className="opacity-70">Trend Strength. {'>'}100 means outperforming {BENCHMARK}.</span>
                </div>
                <div>
                  <strong className="text-slate-300 block">Y-Axis: RS-Momentum</strong>
                  <span className="opacity-70">Trend Momentum. {'>'}100 means trend is accelerating.</span>
                </div>
              </div>
              
              <hr className="my-3 border-slate-700/50" />

              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 mt-1 shrink-0" />
                  <div><strong className="text-green-400">Leading (NE):</strong> Strong trend + High momentum. Buy/Hold.</div>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-yellow-400 mt-1 shrink-0" />
                  <div><strong className="text-yellow-400">Weakening (SE):</strong> Strong trend + Losing momentum. Caution.</div>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-400 mt-1 shrink-0" />
                  <div><strong className="text-red-400">Lagging (SW):</strong> Weak trend + Low momentum. Avoid.</div>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400 mt-1 shrink-0" />
                  <div><strong className="text-blue-400">Improving (NW):</strong> Weak trend + Gaining momentum. Watch.</div>
                </li>
              </ul>
            </div>
          </div>

          {/* Main Chart Area */}
          <div className="lg:col-span-3 min-h-[600px]">
            {loadingState === LoadingState.SUCCESS || data.length > 0 ? (
               <RRGChart data={data} />
            ) : (
               <div className="w-full h-full min-h-[500px] bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center">
                 <div className="text-center">
                   {loadingState === LoadingState.ERROR ? (
                      <div className="text-red-400">Unable to load chart data.</div>
                   ) : (
                      <div className="text-slate-500 animate-pulse">Simulating Yahoo Finance Data retrieval...</div>
                   )}
                 </div>
               </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
