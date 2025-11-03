import React from 'react';

interface SidebarProps {
  onExampleClick: (query: string) => void;
  onCompareClick: () => void;
  onDataUploadClick: () => void;
  isCustomDataActive: boolean;
  onResetChat: () => void;
}

const exampleQueries = [
  "Forecast waste for Rice in Punjab for Kharif 2027",
  "Predict sugarcane waste in Uttar Pradesh for 2026 with drought conditions",
  "What is the waste forecast for Cotton in Gujarat for Kharif 2027?",
];


const Sidebar: React.FC<SidebarProps> = ({ onExampleClick, onCompareClick, onDataUploadClick, isCustomDataActive, onResetChat }) => {
  return (
    <aside className="w-1/5 max-w-xs bg-slate-800 text-slate-50 p-6 flex-col hidden md:flex rounded-2xl shadow-2xl">
      <h1 className="text-4xl font-bold mb-2 text-shadow text-white">🌱 Agri-Intel</h1>
      <p className="text-slate-300 mb-8 font-light text-lg">
        Your AI assistant for sustainable agriculture.
      </p>

      {isCustomDataActive && (
        <div className="bg-yellow-400 text-yellow-900 text-sm font-bold p-2 rounded-lg text-center mb-6 shadow-md">
          CUSTOM DATASET ACTIVE
        </div>
      )}

      <div className="mb-6 space-y-3">
        <h2 className="text-xl font-semibold mb-2 text-slate-200">Manage Session</h2>
         <button
          onClick={onDataUploadClick}
          title="Upload your own custom dataset in CSV format or revert to the default sample data."
          className="w-full text-left font-sans text-lg bg-slate-700 hover:bg-slate-600/80 p-3 rounded-lg flex items-center justify-center space-x-2 transition-colors duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          <span>Manage Dataset</span>
        </button>
        <button
          onClick={onResetChat}
          title="Clear the chat history and reset all filters to their default state."
          className="w-full text-left font-sans text-lg bg-slate-700 hover:bg-slate-600/80 p-3 rounded-lg flex items-center justify-center space-x-2 transition-colors duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm1 14a1 1 0 011-1h5a1 1 0 010 2H6a1 1 0 01-1-1zm6.207-3.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span>Reset Chat</span>
        </button>
      </div>

      <h2 className="text-xl font-semibold mb-3 text-slate-200">Try an example:</h2>
      <ul className="space-y-3 flex-1 overflow-y-auto">
        {exampleQueries.map((query) => (
          <li key={query}>
            <button
              onClick={() => onExampleClick(query)}
              title="Click to run this example analysis. This will reset any custom data and filters."
              className="w-full text-left font-mono text-base bg-slate-700 hover:bg-slate-600/80 p-3 rounded-lg transition-all duration-300 transform hover:scale-102"
            >
              {query}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-auto border-t border-slate-600 pt-6">
        <h2 className="text-xl font-semibold mb-3 text-slate-200">Advanced Tools</h2>
        <button
          onClick={onCompareClick}
          title="Open a tool to compare yield and waste metrics across multiple crops and locations."
          className="w-full text-left font-sans text-lg bg-accent/90 hover:bg-accent p-4 rounded-lg flex items-center justify-center space-x-2 accent-glow-on-hover"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
          <span>Compare Predictions</span>
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;
