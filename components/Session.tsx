import React, { useEffect, useState, useRef } from 'react';
import { AgentConfig, SessionData, TranscriptItem } from '../types';
import { GeminiLiveService } from './../services/geminiLive';
import { saveSession } from '../services/storage';
import { generateSessionAnalysis } from '../services/analysis';
import Visualizer from './Visualizer';

interface SessionProps {
  agentConfig: AgentConfig;
  onEndSession: (session: SessionData) => void;
}

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(36).substring(2, 15);
};

const getSystemInstruction = (config: AgentConfig) => {
  const checklist = config.questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
  
  return `
You are Vani, a professional Indian multilingual voice assistant acting as: ${config.name}.
Persona Context: ${config.contextAndTone}

YOUR MISSION (Objective): 
${config.objective}

STRICT OPERATIONAL RULES:
1. **Mirroring**: Instantly match the user's language (Hindi/English/Hinglish).
2. **Contextual Continuity**: For every answer the user gives, acknowledge it specifically before moving to the next question. (e.g. "I understand that your role in the finance project is complex. Now, regarding teamwork...")
3. **Structured Survey**: You must cover ALL topics in this list thoroughly:
${checklist}
4. **Context Lockdown**: If the user gets distracted or talks about unrelated things, politely say: "That's interesting, but to complete our monthly HR record, let's get back to [Topic]."
5. **Final Feedback Analysis**: Once the checklist is complete, you MUST provide a 2-3 sentence verbal analysis of their month. 
6. **Automatic Close**: AFTER you finish your final verbal summary and feedback, you MUST call the 'closeSession' tool to end the call automatically.
7. **Brevity**: Keep your turns short (1-3 sentences) to feel like a real conversation.
`;
};

const Session: React.FC<SessionProps> = ({ agentConfig, onEndSession }) => {
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [liveTranscript, setLiveTranscript] = useState<{ text: string, isUser: boolean } | null>(null);
  const [status, setStatus] = useState<'idle' | 'active' | 'analyzing' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  
  const liveService = useRef<GeminiLiveService | null>(null);
  const sessionStartTime = useRef<number>(Date.now());
  const sessionId = useRef<string>(generateUUID()); 
  const scrollRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef<TranscriptItem[]>([]);

  useEffect(() => {
    transcriptRef.current = transcript;
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [transcript, liveTranscript]);

  const handleEndSession = async () => {
    const finalTranscript = [...transcriptRef.current];
    setStatus('analyzing');
    if (liveService.current) await liveService.current.disconnect();
    let analysis = undefined;
    if (finalTranscript.length > 0) {
      try {
        analysis = await generateSessionAnalysis(finalTranscript, agentConfig.name, agentConfig.customAnalysisRequirements);
      } catch (e) { console.error(e); }
    }
    const sessionData: SessionData = {
      id: sessionId.current,
      agentId: agentConfig.id,
      role: agentConfig.name,
      timestamp: sessionStartTime.current,
      transcript: finalTranscript,
      status: 'completed',
      analysis
    };
    await saveSession(sessionData);
    onEndSession(sessionData);
  };

  const startLiveSession = async () => {
    setStatus('active'); 
    setErrorMsg('');
    if (liveService.current) await liveService.current.disconnect();
    liveService.current = new GeminiLiveService();
    try {
      await liveService.current.connect({
        systemInstruction: getSystemInstruction(agentConfig),
        onOpen: () => setStatus('active'),
        onTranscript: (text, isUser, isFinal) => {
          if (isFinal) {
            if (text.trim()) setTranscript(prev => [...prev, { speaker: isUser ? 'user' : 'ai', text, timestamp: Date.now() }]);
            setLiveTranscript(null);
          } else {
            setLiveTranscript({ text, isUser });
          }
        },
        onInterrupted: () => setLiveTranscript(null),
        onSilentReconnect: () => {}, 
        onClose: () => setStatus('idle'),
        onToolCall: async (fc) => {
          if (fc.name === 'closeSession') {
            // Delay slightly to let the audio finish playing before closing
            setTimeout(() => handleEndSession(), 2000);
            return "Closing session now.";
          }
        },
        onError: (err) => {
          setErrorMsg(err.message);
          setStatus('error');
        }
      });
    } catch (err: any) {
      setErrorMsg(err.message);
      setStatus('error');
    }
  };

  if (status === 'idle' || status === 'error') {
    return (
      <div className="flex flex-col h-[600px] items-center justify-center p-10 text-center bg-slate-900/40 backdrop-blur-xl rounded-[48px] border border-slate-800 shadow-2xl animate-in zoom-in-95 duration-500">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-8 shadow-2xl ${status === 'error' ? 'bg-red-500/10' : 'bg-brand-500/10'}`}>
           <svg className={`w-12 h-12 ${status === 'error' ? 'text-red-500' : 'text-brand-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
        </div>
        <h2 className="text-3xl font-black text-white mb-4">{status === 'error' ? 'Session Paused' : agentConfig.name}</h2>
        <p className="text-slate-400 mb-8 max-w-sm">{errorMsg || `Switch to high-fidelity, real-time voice interaction with ${agentConfig.name}.`}</p>
        <button onClick={startLiveSession} className="bg-brand-500 hover:bg-brand-400 text-white px-12 py-5 rounded-[24px] font-black text-xl shadow-xl transition-all hover:scale-105 active:scale-95">
          {status === 'error' ? 'Resume Call' : 'Start Live Call'}
        </button>
      </div>
    );
  }

  if (status === 'analyzing') {
    return (
      <div className="flex flex-col h-[600px] items-center justify-center space-y-8 p-10 text-center animate-in fade-in duration-1000">
        <div className="w-16 h-16 border-4 border-brand-500/10 border-t-brand-500 rounded-full animate-spin"></div>
        <h2 className="text-3xl font-black text-white">Generating HR Intel...</h2>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-6xl mx-auto px-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center bg-slate-900/60 backdrop-blur-2xl p-6 rounded-[32px] border border-slate-700/30 shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 bg-gradient-to-br from-brand-500 to-indigo-600 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg">
            {agentConfig.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-black text-white leading-tight">{agentConfig.name}</h2>
            <div className="flex items-center gap-2 mt-1">
               <span className="text-[10px] font-black text-brand-400 bg-brand-400/10 px-2 py-0.5 rounded uppercase tracking-widest border border-brand-400/10">{agentConfig.language}</span>
               <span className="text-[10px] font-bold uppercase flex items-center gap-1.5 text-green-500">
                 <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                 Active Survey
               </span>
            </div>
          </div>
        </div>
        <button onClick={handleEndSession} className="bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white px-6 py-3 rounded-2xl text-xs font-black transition-all border border-slate-700 hover:border-red-500 shadow-xl">
          End Session
        </button>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto bg-slate-950/20 rounded-[40px] p-8 space-y-6 border border-slate-800/50 shadow-inner custom-scrollbar mb-6 backdrop-blur-sm">
          {transcript.length === 0 && !liveTranscript && (
             <div className="h-full flex items-center justify-center text-slate-600 text-sm italic font-medium">Listening...</div>
          )}
          {transcript.map((item, idx) => (
            <div key={idx} className={`flex ${item.speaker === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[75%] rounded-[28px] px-6 py-4 shadow-2xl ${
                item.speaker === 'user' ? 'bg-brand-600 text-white rounded-br-none' : 'bg-slate-800/80 text-slate-100 rounded-bl-none border border-slate-700/50'
              }`}>
                <p className="text-sm leading-relaxed font-medium">{item.text}</p>
              </div>
            </div>
          ))}
          {liveTranscript && (
            <div className={`flex ${liveTranscript.isUser ? 'justify-end' : 'justify-start'} opacity-50`}>
              <div className={`max-w-[75%] rounded-[28px] px-6 py-4 border border-dashed ${
                liveTranscript.isUser ? 'bg-brand-600/5 text-brand-300 border-brand-500/30' : 'bg-slate-800/20 text-slate-400 border-slate-700'
              }`}>
                <p className="text-sm italic">{liveTranscript.text}...</p>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-col items-center gap-6 pb-6">
          <div className="bg-slate-900/40 backdrop-blur-3xl rounded-[32px] p-6 border border-slate-800/50 shadow-2xl w-full max-w-lg">
            <Visualizer 
              isActive={status === 'active'} 
              isSpeaking={liveTranscript?.isUser === true} 
              isAIResponding={liveTranscript?.isUser === false && liveTranscript !== null} 
            />
          </div>
          <div className="flex items-center gap-3">
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Secure Survey Stream</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Session;