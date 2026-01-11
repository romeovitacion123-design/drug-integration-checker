
import React, { useState } from 'react';

interface Props {
  value: string;
  onChange: (val: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  image: string | null;
  setImage: (img: string | null) => void;
  useThinking: boolean;
  setUseThinking: (val: boolean) => void;
  onEditImage: (prompt: string) => void;
  isEditingImage: boolean;
}

const PrescriptionInput: React.FC<Props> = ({ 
  value, onChange, onAnalyze, isAnalyzing, 
  image, setImage, useThinking, setUseThinking,
  onEditImage, isEditingImage
}) => {
  const [editPrompt, setEditPrompt] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste prescription text here (e.g., Warfarin 5mg daily)..."
          className="w-full h-32 p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-slate-700 placeholder:text-slate-400"
        />
        <div className="absolute bottom-3 right-3 flex space-x-2">
          <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center space-x-2">
            <i className="fa-solid fa-camera"></i>
            <span>Add Scan</span>
            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      {image && (
        <div className="bg-slate-50 border rounded-lg p-4 space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-slate-700">Attached Scan</h4>
            <button onClick={() => setImage(null)} className="text-red-500 hover:text-red-700 text-xs font-bold uppercase">Remove</button>
          </div>
          <div className="flex items-center space-x-4">
            <img src={`data:image/jpeg;base64,${image}`} className="w-24 h-24 object-cover rounded-lg shadow-sm border" alt="Prescription Scan" />
            <div className="flex-1 space-y-2">
              <input 
                type="text" 
                value={editPrompt} 
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="e.g., Add a retro filter, brighten image..."
                className="w-full p-2 text-xs border rounded focus:ring-1 focus:ring-blue-500"
              />
              <button 
                onClick={() => onEditImage(editPrompt)}
                disabled={isEditingImage || !editPrompt}
                className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded font-bold hover:bg-slate-900 disabled:opacity-50"
              >
                {isEditingImage ? 'Editing...' : 'Apply Image Edit'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
        <input 
          type="checkbox" 
          id="thinking" 
          checked={useThinking} 
          onChange={(e) => setUseThinking(e.target.checked)}
          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
        />
        <label htmlFor="thinking" className="text-sm text-blue-800 font-medium cursor-pointer flex items-center space-x-2">
          <i className="fa-solid fa-brain"></i>
          <span>Enable Deep Reasoning (Thinking Mode)</span>
        </label>
      </div>

      <button
        onClick={onAnalyze}
        disabled={isAnalyzing || (!value.trim() && !image)}
        className={`w-full py-3 rounded-lg font-bold text-white transition-all shadow-md active:scale-[0.98] ${
          isAnalyzing || (!value.trim() && !image)
            ? 'bg-slate-300 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        {isAnalyzing ? (
          <span className="flex items-center justify-center space-x-2">
            <i className="fa-solid fa-spinner animate-spin"></i>
            <span>{useThinking ? 'Deeply Thinking...' : 'Analyzing Pharmacokinetics...'}</span>
          </span>
        ) : (
          'Analyze Prescription'
        )}
      </button>
    </div>
  );
};

export default PrescriptionInput;
