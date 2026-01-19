import { SessionData, AgentConfig } from '../types';

const API_URL = "http://localhost:5000/api";

// Track backend status to avoid redundant failed requests
let isBackendReachable = true;

const getLocalItem = <T>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

const setLocalItem = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("LocalStorage save failed", e);
  }
};

/**
 * Helper to handle fetch with timeout and error handling.
 */
const silentSync = async (url: string, options: RequestInit) => {
  if (!isBackendReachable || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return null;
  }
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) return null;
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    isBackendReachable = false;
    console.info("Backend sync paused: Server unreachable. Using local storage.");
    return null;
  }
};

export const saveSession = async (session: SessionData): Promise<void> => {
  const sessions = getLocalItem<SessionData[]>('vani_sessions', []);
  const index = sessions.findIndex(s => s.id === session.id);
  if (index >= 0) {
    sessions[index] = session;
  } else {
    sessions.push(session);
  }
  setLocalItem('vani_sessions', sessions);

  await silentSync(`${API_URL}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(session)
  });
};

export const getSessions = async (): Promise<SessionData[]> => {
  const localSessions = getLocalItem<SessionData[]>('vani_sessions', []);
  
  if (!isBackendReachable) return localSessions;

  const res = await silentSync(`${API_URL}/sessions`, { method: 'GET' });
  if (res) {
    try {
      const remoteSessions = await res.json();
      return Array.isArray(remoteSessions) && remoteSessions.length > 0 ? remoteSessions : localSessions;
    } catch {
      return localSessions;
    }
  }
  return localSessions;
};

export const getSessionById = async (id: string): Promise<SessionData | undefined> => {
  const sessions = await getSessions();
  return sessions.find(s => s.id === id);
};

const DEFAULT_AGENTS: AgentConfig[] = [
  {
    id: 'hr_supervisor_fixed',
    name: 'HR Supervisor',
    language: 'Multilingual',
    objective: 'Conduct a thorough Monthly Survey. Collect ID, Project, Role, Team Dynamics, Blockers, and Future Goals. End with a summary and automatic closure.',
    firstQuestion: "Namaste! I am your HR Supervisor. I'm here for our monthly check-in. To start, could you please tell me your Employee ID and which Project you are leading or supporting currently?",
    contextAndTone: 'Professional, friendly, and highly structured. You must link each question to the previous answer. If the user goes off-topic, bring them back. Mirror their language.',
  questions: [
  "Employee Details (Optional): Please confirm your Employee ID and current project name. You may skip this to remain anonymous.",

  "Role & Responsibilities: Briefly describe your role and list your top 3 priorities or deliverables for this month.",

  "Team Collaboration: On a scale of 1–5, how would you rate your collaboration with cross-functional teams? Please explain your rating.",

  "Productivity Blockers: What challenges, dependencies, tools, or processes are preventing you from being 100% productive this month?",

  "Workload & Balance: How manageable has your workload been over the past 30 days? Please share any concerns related to stress or overtime.",

  "Key Wins & Achievements: What was your most significant achievement or contribution in the last 30 days? What impact did it create?",

  "Manager & Leadership Support: Do you feel adequately supported by your manager or leadership team? What could be improved?",

  "Growth & Development: What new skill, training, or experience would you like to develop in the coming month?",

  "Career Direction: Do you feel your current role aligns with your long-term career goals? Why or why not?",

  "HR & Workplace Feedback: Is there anything HR, company policies, benefits, or workplace culture can improve to better support you?",

  "Open Concerns (Optional): Are there any issues, risks, or concerns you would like to confidentially raise with HR?",

  "FINAL SUMMARY: The agent should provide a neutral, high-level verbal summary of key themes (without judgment or advice), confirm submission, thank the employee, and close the session."
],

    knowledgeBase: "HR Policy: All monthly data is used for the 'Quarterly Performance Intel'. Survey sequence: ID -> Work -> People -> Blockers -> Growth -> Summary."
  },
  {
    id: 'default_supervisor',
    name: 'Operational Lead',
    language: 'English',
    objective: 'Uncover hidden blockers, celebrate wins, and assess morale.',
    firstQuestion: "Hello! I'm the Operational Lead. To get started, could you please tell me how your week has been going so far?",
    contextAndTone: 'Supportive yet professional. Tone: Collaborative, mentorship-focused.',
    questions: [
      "Target achievement status",
      "Challenges faced recently",
      "Support requirements"
    ],
    knowledgeBase: "Company Policies: Remote work 2 days a week. Annual leave is 20 days."
  },
  {
    id: 'default_teacher',
    name: 'Teacher',
    language: 'Hindi',
    objective: 'Discuss student progress, homework habits, and emotional well-being.',
    firstQuestion: "नमस्ते! मैं आपके बच्चे का शिक्षक हूँ। क्या आप मुझे अपना नाम और बच्चे की कक्षा बता सकते हैं?",
    contextAndTone: 'Caring Teacher speaking to a parent. Tone: Nurturing, patient, clear.',
    questions: [
      "Homework management",
      "Subjects of concern",
      "Social behavior in class"
    ],
    knowledgeBase: "School opens at 8:00 AM. Quarterly parent-teacher meetings."
  }
];

export const getAgents = async (): Promise<AgentConfig[]> => {
  const localAgents = getLocalItem<AgentConfig[]>('vani_agents', []);
  
  if (!isBackendReachable) {
    return localAgents.length > 0 ? localAgents : DEFAULT_AGENTS;
  }

  const res = await silentSync(`${API_URL}/agents`, { method: 'GET' });
  if (res) {
    try {
      const agents = await res.json();
      if (Array.isArray(agents) && agents.length > 0) return agents;
    } catch {}
  }

  return localAgents.length > 0 ? localAgents : DEFAULT_AGENTS;
};

export const saveAgent = async (agent: AgentConfig): Promise<void> => {
  const agents = getLocalItem<AgentConfig[]>('vani_agents', []);
  const idx = agents.findIndex(a => a.id === agent.id);
  if (idx >= 0) {
    agents[idx] = agent;
  } else {
    agents.push(agent);
  }
  setLocalItem('vani_agents', agents);

  await silentSync(`${API_URL}/agents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(agent)
  });
};

export const deleteAgent = async (id: string): Promise<void> => {
  const agents = getLocalItem<AgentConfig[]>('vani_agents', []);
  const filtered = agents.filter(a => a.id !== id);
  setLocalItem('vani_agents', filtered);

  await silentSync(`${API_URL}/agents/${id}`, { method: 'DELETE' });
};