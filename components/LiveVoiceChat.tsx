
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const LiveVoiceChat: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const nextStartTimeRef = useRef(0);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionPromiseRef = useRef<any>(null);

  const startSession = async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    inputCtxRef.current = new AudioContext({ sampleRate: 16000 });
    outputCtxRef.current = new AudioContext({ sampleRate: 24000 });
    
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    sessionPromiseRef.current = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          setIsActive(true);
          const source = inputCtxRef.current!.createMediaStreamSource(stream);
          const scriptProcessor = inputCtxRef.current!.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (e) => {
            if (!sessionPromiseRef.current) return;
            const inputData = e.inputBuffer.getChannelData(0);
            const l = inputData.length;
            const int16 = new Int16Array(l);
            for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
            const pcmBlob = {
              data: encode(new Uint8Array(int16.buffer)),
              mimeType: 'audio/pcm;rate=16000',
            };
            sessionPromiseRef.current.then((session: any) => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputCtxRef.current!.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.serverContent?.outputTranscription) {
            setTranscription(prev => [...prev, "AI: " + message.serverContent!.outputTranscription!.text]);
          }
          if (message.serverContent?.inputTranscription) {
            setTranscription(prev => [...prev, "You: " + message.serverContent!.inputTranscription!.text]);
          }

          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio && outputCtxRef.current) {
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtxRef.current.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtxRef.current, 24000, 1);
            const source = outputCtxRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputCtxRef.current.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
          }

          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onerror: (e) => console.error('Live API Error:', e),
        onclose: () => setIsActive(false),
      },
      config: {
        responseModalities: [Modality.AUDIO],
        outputAudioTranscription: {},
        inputAudioTranscription: {},
        systemInstruction: 'You are a professional medical assistant. Discuss the drug interactions in the current analysis. Be concise and accurate.',
      },
    });
  };

  const stopSession = () => {
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then((session: any) => session.close());
    }
    inputCtxRef.current?.close();
    outputCtxRef.current?.close();
    setIsActive(false);
  };

  return (
    <div className="bg-slate-900 text-white rounded-xl p-6 shadow-xl border border-blue-500/30 overflow-hidden relative">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-red-500 animate-pulse' : 'bg-slate-600'}`}></div>
          <h3 className="font-bold">Live AI Consultation</h3>
        </div>
        <button
          onClick={isActive ? stopSession : startSession}
          className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center space-x-2 ${
            isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          <i className={`fa-solid ${isActive ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
          <span>{isActive ? 'Stop' : 'Start Voice Chat'}</span>
        </button>
      </div>

      <div className="h-40 overflow-y-auto bg-black/40 rounded-lg p-3 space-y-2 font-mono text-xs">
        {transcription.length === 0 ? (
          <p className="text-slate-500 italic">No audio recorded yet. Start chat to speak with the assistant.</p>
        ) : (
          transcription.map((t, i) => (
            <div key={i} className={t.startsWith('You') ? 'text-blue-300' : 'text-emerald-300'}>
              {t}
            </div>
          ))
        )}
      </div>
      
      {isActive && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-500 overflow-hidden">
          <div className="w-full h-full bg-blue-300 animate-[shimmer_2s_infinite]"></div>
        </div>
      )}
    </div>
  );
};

export default LiveVoiceChat;
