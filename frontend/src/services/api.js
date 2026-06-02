// Elegant api.js service for AuraVoice
// Simulates a robust backend or hooks up to the actual backend seamlessly

const API_BASE = '/api';

// Local storage fallback state to enable fully functional offline mode
const INITIAL_MEMOS = [
  {
    id: 'memo-1',
    title: 'Biochemistry Semester Prep',
    duration: '2:45',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    transcript: 'We need to review the citric acid cycle for the final exam. Make sure to focus on the key enzymes like citrate synthase, isocitrate dehydrogenase, and alpha-ketoglutarate dehydrogenase. These are the rate-limiting steps that are highly regulated. Also, prepare the slides on oxidative phosphorylation.',
    summary: 'Discussion centered on rate-limiting enzymes of the citric acid cycle (citrate synthase, isocitrate dehydrogenase, alpha-ketoglutarate dehydrogenase) and preparation for oxidative phosphorylation slides.',
    tags: ['Biochemistry', 'Study Group', 'Finals Prep'],
    assignments: [
      { id: 't-1', text: 'Create diagrams for the citric acid cycle rate-limiting enzymes', done: false, dueDate: '2026-06-05' },
      { id: 't-2', text: 'Review oxidative phosphorylation slides', done: true, dueDate: '2026-06-03' }
    ],
    audioUrl: ''
  },
  {
    id: 'memo-2',
    title: 'Product Design Standup & UI Feedback',
    duration: '1:12',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    transcript: 'The glassmorphic buttons look fantastic, but we need to increase the background blur filter to 16px to ensure high readability on colorful backgrounds. Let\'s also add vibrant glowing hover states using CSS shadow variables.',
    summary: 'Feedback on glassmorphic UI design. Requires increasing backdrop filter to 16px and adding glowing CSS box-shadow hover animations.',
    tags: ['Design System', 'UI/UX', 'AuraVoice'],
    assignments: [
      { id: 't-3', text: 'Increase backdrop filter to 16px on glass panels', done: false, dueDate: '2026-06-04' },
      { id: 't-4', text: 'Add glowing hover effects to neon buttons', done: false, dueDate: '2026-06-04' }
    ],
    audioUrl: ''
  }
];

const getLocalStorageState = () => {
  const data = localStorage.getItem('auravoice_data');
  if (!data) {
    const defaultData = { memos: INITIAL_MEMOS, user: null };
    localStorage.setItem('auravoice_data', JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(data);
};

const saveLocalStorageState = (state) => {
  localStorage.setItem('auravoice_data', JSON.stringify(state));
};

export const api = {
  // Authentication
  login: async (username, password) => {
    // Artificial delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    // Accept any login for demo, simulating a token
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummyToken';
    const user = {
      username,
      email: `${username.toLowerCase().replace(/\s+/g, '')}@auravoice.io`,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`,
      role: 'Premium Student'
    };
    
    const state = getLocalStorageState();
    state.user = user;
    saveLocalStorageState(state);
    
    localStorage.setItem('auravoice_jwt', token);
    return { user, token };
  },

  getCurrentUser: async () => {
    const token = localStorage.getItem('auravoice_jwt');
    if (!token) return null;
    const state = getLocalStorageState();
    return state.user || {
      username: 'Alex Carter',
      email: 'alex.carter@auravoice.io',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alex',
      role: 'Premium Student'
    };
  },

  logout: async () => {
    localStorage.removeItem('auravoice_jwt');
    const state = getLocalStorageState();
    state.user = null;
    saveLocalStorageState(state);
    return true;
  },

  // Memos CRUD
  getMemos: async () => {
    const state = getLocalStorageState();
    return state.memos;
  },

  createMemo: async (title, transcript, duration, tags = []) => {
    const state = getLocalStorageState();
    
    // Generate AI Summary
    const summary = `Voice memo regarding ${title || 'general discussion'}. Highlights include: ${transcript.substring(0, 100)}...`;
    
    // Auto-extract mock assignments from transcript
    const assignments = [];
    const lowerTranscript = transcript.toLowerCase();
    if (lowerTranscript.includes('need to') || lowerTranscript.includes('must') || lowerTranscript.includes('prepare') || lowerTranscript.includes('create')) {
      const sentences = transcript.split(/[.!?]/);
      sentences.forEach((s, idx) => {
        const text = s.trim();
        if (text.toLowerCase().includes('need to') || text.toLowerCase().includes('prepare') || text.toLowerCase().includes('create') || text.toLowerCase().includes('review')) {
          assignments.push({
            id: `t-${Date.now()}-${idx}`,
            text: text,
            done: false,
            dueDate: new Date(Date.now() + 3600000 * 48).toISOString().split('T')[0]
          });
        }
      });
    }

    const newMemo = {
      id: `memo-${Date.now()}`,
      title: title || `Recording #${state.memos.length + 1}`,
      duration: duration || '0:15',
      createdAt: new Date().toISOString(),
      transcript: transcript || 'No transcript generated.',
      summary,
      tags: tags.length ? tags : ['Voice Input'],
      assignments,
      audioUrl: ''
    };

    state.memos.unshift(newMemo);
    saveLocalStorageState(state);
    return newMemo;
  },

  deleteMemo: async (id) => {
    const state = getLocalStorageState();
    state.memos = state.memos.filter(m => m.id !== id);
    saveLocalStorageState(state);
    return true;
  },

  updateMemoAssignments: async (memoId, assignments) => {
    const state = getLocalStorageState();
    state.memos = state.memos.map(m => {
      if (m.id === memoId) {
        return { ...m, assignments };
      }
      return m;
    });
    saveLocalStorageState(state);
    return true;
  },

  // AI Chat with Memo Context
  askAI: async (memoId, question, chatHistory = []) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const state = getLocalStorageState();
    const memo = state.memos.find(m => m.id === memoId);
    
    if (!memo) {
      return 'I could not find the voice memo to analyze. Please try again.';
    }

    const q = question.toLowerCase();
    
    if (q.includes('summary') || q.includes('summarize')) {
      return `Here is a complete summary of "${memo.title}":\n\n${memo.summary}\n\nThe audio spans ${memo.duration} and discusses the core themes under tags: ${memo.tags.join(', ')}.`;
    }
    
    if (q.includes('todo') || q.includes('task') || q.includes('assignment')) {
      if (memo.assignments.length === 0) {
        return `I analyzed the transcript and couldn't find any explicit action items. However, I can help you create one! What would you like to assign?`;
      }
      const tasksStr = memo.assignments.map(a => `- [${a.done ? 'x' : ' '}] ${a.text} (Due: ${a.dueDate})`).join('\n');
      return `Here are the extracted action items from the memo:\n\n${tasksStr}\n\nYou can manage these in the "Assignments" panel.`;
    }

    if (q.includes('transcript') || q.includes('detail')) {
      return `Here is the full voice transcription of your session:\n\n"${memo.transcript}"`;
    }

    // Dynamic mock response
    return `Based on "${memo.title}", you discussed: "${memo.transcript.substring(0, 150)}...". \n\nI'm ready to answer deep questions about this. Feel free to ask me to extract dates, detail technical concepts, or design custom task lists!`;
  }
};
