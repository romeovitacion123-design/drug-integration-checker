
import React from 'react';
import { AnalysisResult, Severity } from '../types';

interface Props {
  result: AnalysisResult;
  isOffline: boolean;
}

const InteractionResults: React.FC<Props> = ({ result, isOffline }) => {
  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case Severity.HIGH:
        return 'bg-red-50 border-red-200 text-red-800';
      case Severity.MODERATE:
        return 'bg-orange-50 border-orange-200 text-orange-800';
      case Severity.LOW:
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-green-50 border-green-200 text-green-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case Severity.HIGH:
        return 'fa-triangle-exclamation';
      case Severity.MODERATE:
        return 'fa-circle-exclamation';
      case Severity.LOW:
        return 'fa-circle-info';
      default:
        return 'fa-check-circle';
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Section */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
        <div className="flex items-start space-x-3">
          <i className="fa-solid fa-lightbulb text-blue-500 mt-1"></i>
          <div>
            <h3 className="font-bold text-blue-900">Analysis Summary</h3>
            <p className="text-blue-800 text-sm mt-1">{result.summary}</p>
          </div>
        </div>
      </div>

      {/* Interactions */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-800 flex items-center space-x-2">
          <span>Found Interactions</span>
          <span className="text-xs bg-slate-200 px-2 py-0.5 rounded-full text-slate-600 font-normal">
            {result.interactions.length} Total
          </span>
        </h3>
        
        {result.interactions.length === 0 ? (
          <div className="text-center py-8 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-slate-500">
            <i className="fa-solid fa-shield-halved text-2xl mb-2 opacity-50"></i>
            <p>No major interactions detected in current list.</p>
          </div>
        ) : (
          result.interactions.map((interaction, idx) => (
            <div key={idx} className={`p-4 border rounded-xl shadow-sm ${getSeverityStyles(interaction.severity)}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-2 font-bold uppercase tracking-wide text-xs">
                  <i className={`fa-solid ${getSeverityIcon(interaction.severity)}`}></i>
                  <span>{interaction.severity} Risk Interaction</span>
                </div>
                <div className="text-xs font-medium px-2 py-0.5 bg-white/50 rounded">
                  {interaction.drugs.join(' + ')}
                </div>
              </div>
              <p className="font-semibold mb-2">{interaction.description}</p>
              <div className="text-sm mt-2 pt-2 border-t border-black/5">
                <span className="font-bold">Clinical Advice: </span>
                {interaction.recommendation}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Side Effects & Contraindications Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-3 flex items-center space-x-2">
            <i className="fa-solid fa-vial-virus text-purple-500"></i>
            <span>Key Side Effects</span>
          </h4>
          <ul className="space-y-2">
            {result.sideEffects.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-600 flex items-start space-x-2">
                <span className="w-1.5 h-1.5 bg-slate-300 rounded-full mt-1.5 shrink-0"></span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-3 flex items-center space-x-2">
            <i className="fa-solid fa-hand-dots text-orange-500"></i>
            <span>Contraindications</span>
          </h4>
          <ul className="space-y-2">
            {result.contraindications.map((item, idx) => (
              <li key={idx} className="text-sm text-slate-600 flex items-start space-x-2">
                <span className="w-1.5 h-1.5 bg-orange-300 rounded-full mt-1.5 shrink-0"></span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Personalized Cautions */}
      {result.personalizedCautions.length > 0 && (
        <div className="bg-slate-800 text-slate-200 p-5 rounded-xl">
          <h4 className="font-bold mb-3 flex items-center space-x-2">
            <i className="fa-solid fa-clipboard-user text-blue-400"></i>
            <span>Dosage & Care Suggestions</span>
          </h4>
          <div className="grid sm:grid-cols-2 gap-4">
            {result.personalizedCautions.map((caution, idx) => (
              <div key={idx} className="bg-slate-700/50 p-3 rounded-lg text-sm border border-slate-600/50">
                {caution}
              </div>
            ))}
          </div>
        </div>
      )}

      {isOffline && (
        <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded border border-orange-100 italic">
          <i className="fa-solid fa-triangle-exclamation mr-1"></i>
          Results generated using local database. Some advanced drug-drug synergies may not be captured.
        </div>
      )}
    </div>
  );
};

export default InteractionResults;
