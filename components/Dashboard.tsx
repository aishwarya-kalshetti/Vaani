import React, { useEffect, useState } from 'react';
import { AgentConfig, SessionData } from '../types';
import { getSessions, getAgents } from '../services/storage';

interface DashboardProps {
  onStartSession: (agent: AgentConfig) => void;
  onViewReport: (session: SessionData) => void;
  onOpenAdmin: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onStartSession, onViewReport, onOpenAdmin }) => {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [agents, setAgents] = useState<AgentConfig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // storage.ts now handles backend failure gracefully
        const [fetchedSessions, fetchedAgents] = await Promise.all([
          getSessions(),
          getAgents()
        ]);
        setSessions(fetchedSessions);
        setAgents(fetchedAgents);
      } catch (e) {
        console.error("Error loading dashboard data:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
          <div className="text-brand-400 font-bold uppercase tracking-widest text-xs">Initializing Vaani...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-10 animate-in fade-in duration-700">
      
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-800 pb-8 gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-5xl font-black text-white tracking-tight">
              Vaani
            </h1>
            <span className="bg-brand-500/10 text-brand-400 text-[10px] font-black uppercase px-2 py-0.5 rounded border border-brand-500/20">v2.5 Live</span>
          </div>
          <p className="text-lg text-slate-400 max-w-xl">
            Universal Indian Multilingual Voice AI Agent. Lead conversations, collect structured data, and generate instant reports.
          </p>
        </div>
        <div className="flex items-center gap-3">
           <button 
             onClick={onOpenAdmin}
             className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-2xl border border-slate-700 transition-all shadow-xl hover:-translate-y-0.5"
           >
             <span className="text-lg">⚙️</span>
             <span className="font-bold text-sm">Agent Studio</span>
           </button>
        </div>
      </div>

      {/* Role Selection */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
           <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
             <span className="w-2 h-2 bg-brand-500 rounded-full"></span>
             Active Personas
           </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Create New Card */}
          <button
              onClick={onOpenAdmin}
              className="group relative flex flex-col items-center justify-center min-h-[220px] bg-slate-900/30 hover:bg-slate-800/50 border-2 border-dashed border-slate-800 hover:border-brand-500/50 rounded-[32px] p-8 transition-all duration-500"
            >
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-brand-500 transition-all duration-500">
                 <span className="text-3xl text-slate-500 group-hover:text-white">+</span>
              </div>
              <h3 className="text-lg font-black text-slate-400 group-hover:text-white">Create Agent</h3>
              <p className="text-xs text-slate-600 mt-2 text-center">Design a custom voice persona with specific objectives</p>
          </button>

          {/* Dynamic Agents */}
          {agents.map((agent) => (
            <button
              key={agent.id}
              onClick={() => onStartSession(agent)}
              className="group relative overflow-hidden bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-brand-500 rounded-[32px] p-8 transition-all duration-500 text-left shadow-2xl"
            >
              <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor" className="text-brand-500"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5z"/></svg>
              </div>
              
              <div className="flex flex-col h-full">
                <div className="mb-4">
                  <span className="text-[10px] font-black text-brand-400 bg-brand-400/10 px-2.5 py-1 rounded-lg uppercase tracking-widest border border-brand-400/20">
                    {agent.language}
                  </span>
                </div>
                
                <h3 className="text-xl font-black text-white group-hover:text-brand-400 transition-colors mb-2 truncate">
                  {agent.name}
                </h3>
                <p className="text-sm text-slate-400 line-clamp-3 mb-6 flex-1">
                  {agent.objective}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Live Voice Mode</span>
                  <div className="w-8 h-8 rounded-full bg-brand-500/10 flex items-center justify-center text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-all">
                    →
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* History */}
      <div className="space-y-6">
         <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-3">
           <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
           Recent Session Intelligence
         </h2>
         {sessions.length === 0 ? (
           <div className="text-center py-20 bg-slate-900/20 rounded-[40px] border border-dashed border-slate-800">
             <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
             </div>
             <p className="text-slate-500 font-medium">No session history found. Start your first AI-led conversation above.</p>
           </div>
         ) : (
           <div className="bg-slate-900/40 rounded-[40px] border border-slate-800 overflow-hidden shadow-2xl backdrop-blur-sm">
             <div className="overflow-x-auto">
               <table className="w-full text-left text-sm text-slate-400">
                 <thead className="bg-slate-900/60 text-slate-500 uppercase font-black text-[10px] tracking-widest">
                   <tr>
                     <th className="px-8 py-5">Timestamp</th>
                     <th className="px-8 py-5">Persona</th>
                     <th className="px-8 py-5">Interaction</th>
                     <th className="px-8 py-5">Sentiment</th>
                     <th className="px-8 py-5 text-right">Action</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-800/50">
                   {sessions.map((session) => (
                     <tr key={session.id} className="hover:bg-slate-800/30 transition-colors group">
                       <td className="px-8 py-6">
                         <div className="flex flex-col">
                           <span className="text-white font-bold">{new Date(session.timestamp).toLocaleDateString()}</span>
                           <span className="text-[10px] text-slate-500">{new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                         </div>
                       </td>
                       <td className="px-8 py-6 text-white font-black">{session.role}</td>
                       <td className="px-8 py-6">
                         <div className="flex items-center gap-2">
                           <div className="flex gap-0.5">
                             {[1, 2, 3].map(i => <div key={i} className="w-1 h-3 bg-brand-500/40 rounded-full"></div>)}
                           </div>
                           <span>{session.transcript.length} turns</span>
                         </div>
                       </td>
                       <td className="px-8 py-6">
                         <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                           session.analysis?.sentiment === 'Positive' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 
                           session.analysis?.sentiment === 'Negative' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                           'bg-slate-800 text-slate-400 border border-slate-700'
                         }`}>
                           {session.analysis?.sentiment || 'Processing'}
                         </span>
                       </td>
                       <td className="px-8 py-6 text-right">
                         <button 
                           onClick={() => onViewReport(session)}
                           className="bg-brand-600/10 hover:bg-brand-600 text-brand-400 hover:text-white px-5 py-2 rounded-xl text-xs font-black transition-all"
                         >
                           View Intel
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </div>
         )}
      </div>
    </div>
  );
};export default Dashboard;