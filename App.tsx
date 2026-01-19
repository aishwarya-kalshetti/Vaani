import React, { useState, useEffect } from 'react';
import { AppView, AgentConfig, SessionData } from './types';
import Dashboard from './components/Dashboard';
import Session from './components/Session';
import ReportView from './components/ReportView';
import AdminPanel from './components/AdminPanel';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [currentAgent, setCurrentAgent] = useState<AgentConfig | null>(null);
  const [selectedSession, setSelectedSession] = useState<SessionData | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);
  const [checkingKey, setCheckingKey] = useState<boolean>(true);

  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio) {
        try {
          const selected = await (window as any).aistudio.hasSelectedApiKey();
          setHasApiKey(selected);
        } catch (e) {
          setHasApiKey(true); // Fallback to true if check fails to avoid blocking
        }
      } else {
        setHasApiKey(true);
      }
      setCheckingKey(false);
    };
    checkKey();
  }, []);

  const handleOpenKeyPicker = async () => {
    if ((window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleStartSession = (agent: AgentConfig) => {
    setCurrentAgent(agent);
    setView(AppView.SESSION);
  };

  const handleEndSession = (sessionData: SessionData) => {
    setSelectedSession(sessionData);
    setView(AppView.REPORT);
  };

  const handleViewReport = (sessionData: SessionData) => {
    setSelectedSession(sessionData);
    setView(AppView.REPORT);
  };

  const handleBackToDashboard = () => {
    setView(AppView.DASHBOARD);
    setCurrentAgent(null);
    setSelectedSession(null);
  };

  if (checkingKey) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-500/10 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-brand-500 selection:text-white">
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div 
              className="flex items-center cursor-pointer group" 
              onClick={handleBackToDashboard}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4 shadow-lg shadow-brand-500/30 group-hover:scale-110 transition-transform">
                <span className="text-white font-black text-2xl">V</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-white leading-none">Vaani</span>
                <span className="text-[10px] font-black text-brand-500 uppercase tracking-widest mt-1">AI Voice Studio</span>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
               {!hasApiKey && (
                 <button 
                   onClick={handleOpenKeyPicker}
                   className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest animate-pulse"
                 >
                   Select API Key
                 </button>
               )}
               <div className="hidden md:flex flex-col items-end">
                  <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Model Status</span>
                  <div className="flex items-center text-xs font-bold text-green-400">
                    <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
                    Gemini Live Ready
                  </div>
               </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto py-10 px-4 lg:px-8">
        {view === AppView.DASHBOARD && (
          <Dashboard 
            onStartSession={handleStartSession} 
            onViewReport={handleViewReport} 
            onOpenAdmin={() => setView(AppView.ADMIN)}
          />
        )}
        
        {view === AppView.ADMIN && (
          <AdminPanel 
            onBack={handleBackToDashboard} 
            onSave={handleBackToDashboard}
          />
        )}
        
        {view === AppView.SESSION && currentAgent && (
          <Session 
            agentConfig={currentAgent} 
            onEndSession={handleEndSession} 
          />
        )}
        
        {view === AppView.REPORT && selectedSession && (
          <ReportView 
            session={selectedSession} 
            onBack={handleBackToDashboard} 
          />
        )}
      </main>
    </div>
  );
};

export default App;