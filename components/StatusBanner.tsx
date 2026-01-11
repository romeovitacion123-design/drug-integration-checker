
import React from 'react';

interface Props {
  isOnline: boolean;
}

const StatusBanner: React.FC<Props> = ({ isOnline }) => {
  return (
    <div className={`transition-colors duration-300 py-1.5 px-4 text-center text-xs font-bold uppercase tracking-wider ${isOnline ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
      <div className="container mx-auto flex items-center justify-center space-x-2">
        <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'}`}></span>
        <span>
          {isOnline ? 'Online: Gemini AI Semantic Analysis Active' : 'Offline Mode: Local Rule-Based Analysis Active'}
        </span>
      </div>
    </div>
  );
};

export default StatusBanner;
