import React from 'react';

const Header: React.FC = () => {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
        Sector Rotation Explorer
      </h1>
      <p className="text-slate-400 mt-2">
        Relative Rotation Graph (RRG) visualization powered by Gemini.
        Analyzes sector trends relative to SPY benchmark.
      </p>
    </div>
  );
};

export default Header;