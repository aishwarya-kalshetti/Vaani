
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  SESSION = 'SESSION',
  REPORT = 'REPORT',
  ADMIN = 'ADMIN'
}

export enum AgentRole {
  SUPERVISOR = 'Supervisor',
  TEACHER = 'Teacher',
  HEALTH_SURVEYOR = 'Health Surveyor',
  HR_EXECUTIVE = 'HR Executive'
}

export interface AgentConfig {
  id: string;
  name: string;
  language: string;
  objective: string;
  firstQuestion: string; 
  contextAndTone: string;
  questions: string[];
  knowledgeBase: string;
  customAnalysisRequirements?: string; // New: User specified requirements for the report
}

export interface SessionAnalysis {
  summary: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative' | 'Mixed';
  tone: string;
  speakingStyle: string;
  scores: {
    fluency: number;
    clarity: number;
    engagement: number;
    vocabulary: number;
  };
  feedback: string;
  customInsights?: string; // New: Field to hold results of custom requirements
}

export interface SessionData {
  id: string;
  agentId?: string;
  role: string;
  timestamp: number;
  transcript: TranscriptItem[];
  status: 'active' | 'completed';
  analysis?: SessionAnalysis;
}

export interface TranscriptItem {
  speaker: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface AudioVisualizerData {
  volume: number;
}
