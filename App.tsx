
import React, { useState, useEffect, useCallback } from 'react';
import { AnalysisResult, Comment, Severity } from './types';
import { analyzePrescriptionAI, editImageAI } from './services/geminiService';
import { OFFLINE_DB, COMMON_SIDE_EFFECTS } from './constants';
import Header from './components/Header';
import StatusBanner from './components/StatusBanner';
import PrescriptionInput from './components/PrescriptionInput';
import InteractionResults from './components/InteractionResults';
import DoctorDiscussion from './components/DoctorDiscussion';
import LiveVoiceChat from './components/LiveVoiceChat';

const App: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [prescription, setPrescription] = useState<string>('');
  const [image, setImage] = useState<string | null>(null);
  const [useThinking, setUseThinking] = useState<boolean>(false);
  const [isEditingImage, setIsEditingImage] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }
    setDeferredPrompt(null);
    setShowInstallBtn(false);
  };

  const runOfflineAnalysis = (text: string): AnalysisResult => {
    const words = text.toLowerCase().match(/\b(\w+)\b/g) || [];
    const foundDrugs = Array.from(new Set(words.filter(w => 
      Object.keys(OFFLINE_DB).includes(w) || 
      Object.values(OFFLINE_DB).some(d => Object.keys(d).includes(w)) ||
      Object.keys(COMMON_SIDE_EFFECTS).includes(w)
    )));

    const interactions: any[] = [];
    const sideEffects: string[] = [];

    for (let i = 0; i < foundDrugs.length; i++) {
      const drugA = foundDrugs[i];
      if (COMMON_SIDE_EFFECTS[drugA]) {
        sideEffects.push(...COMMON_SIDE_EFFECTS[drugA].map(se => `${drugA}: ${se}`));
      }
      for (let j = i + 1; j < foundDrugs.length; j++) {
        const drugB = foundDrugs[j];
        if (OFFLINE_DB[drugA]?.[drugB]) {
          interactions.push({ drugs: [drugA, drugB], ...OFFLINE_DB[drugA][drugB] });
        } else if (OFFLINE_DB[drugB]?.[drugA]) {
          interactions.push({ drugs: [drugB, drugA], ...OFFLINE_DB[drugB][drugA] });
        }
      }
    }

    return {
      interactions,
      sideEffects: Array.from(new Set(sideEffects)),
      contraindications: ["Offline mode limited - consult physician."],
      personalizedCautions: ["Rule-based interaction detected."],
      summary: `Analyzed ${foundDrugs.length} identifiable compounds offline.`
    };
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      if (isOnline) {
        const aiResult = await analyzePrescriptionAI(prescription, image || undefined, useThinking);
        setResult(aiResult);
      } else {
        const localResult = runOfflineAnalysis(prescription);
        setResult(localResult);
      }
    } catch (err: any) {
      console.error(err);
      setError("AI analysis failed. Using offline check.");
      setResult(runOfflineAnalysis(prescription));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleEditImage = async (prompt: string) => {
    if (!image) return;
    setIsEditingImage(true);
    try {
      const newImage = await editImageAI(image, prompt);
      if (newImage) {
        setImage(newImage.split(',')[1]);
      }
    } catch (err) {
      console.error(err);
      setError("Image editing failed.");
    } finally {
      setIsEditingImage(false);
    }
  };

  const handleAddComment = (text: string) => {
    const newComment: Comment = {
      id: Date.now().toString(),
      author: "Dr. Smith",
      role: "Internal Medicine",
      content: text,
      timestamp: new Date()
    };
    setComments([newComment, ...comments]);
  };

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <Header />
      <StatusBanner isOnline={isOnline} />
      
      {showInstallBtn && (
        <div className="bg-blue-600 text-white p-3 text-center text-sm font-bold flex items-center justify-center space-x-4 animate-bounce">
          <span>Add MedCheck AI to your home screen for offline access</span>
          <button 
            onClick={handleInstallClick}
            className="bg-white text-blue-600 px-3 py-1 rounded-full text-xs uppercase"
          >
            Install
          </button>
          <button onClick={() => setShowInstallBtn(false)} className="text-white/70">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
      )}

      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center space-x-2 mb-4">
            <i className="fa-solid fa-file-medical text-blue-600 text-xl"></i>
            <h2 className="text-xl font-bold text-slate-800">Prescription Intake</h2>
          </div>
          <PrescriptionInput 
            value={prescription} 
            onChange={setPrescription} 
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            image={image}
            setImage={setImage}
            useThinking={useThinking}
            setUseThinking={setUseThinking}
            onEditImage={handleEditImage}
            isEditingImage={isEditingImage}
          />
          {error && <p className="mt-2 text-red-500 text-sm font-medium">{error}</p>}
        </section>

        {isOnline && <LiveVoiceChat />}

        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <InteractionResults result={result} isOffline={!isOnline} />
          </div>
        )}

        {result && (
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center space-x-2 mb-4">
              <i className="fa-solid fa-comments text-blue-600 text-xl"></i>
              <h2 className="text-xl font-bold text-slate-800">Secure Consultation</h2>
            </div>
            <DoctorDiscussion comments={comments} onAddComment={handleAddComment} />
          </section>
        )}
      </main>

      <footer className="mt-auto text-center py-6 text-slate-400 text-xs border-t border-slate-200">
        <p>© 2024 MedCheck AI - Professional Decision Support Tool. HIPAA Compliant.</p>
      </footer>
    </div>
  );
};

export default App;
