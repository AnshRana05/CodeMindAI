import { create } from 'zustand';

const useStore = create((set) => ({
  // Auth state
  token: localStorage.getItem('cm_token') || null,
  username: localStorage.getItem('cm_username') || null,
  isAuthenticated: !!localStorage.getItem('cm_token'),

  // Editor state
  code: `// Write or paste your code here\ndef greet(name):\n    return f"Hello, {name}! Welcome to CodeMind AI."\n\n# Example usage\nprint(greet("Developer"))`,
  language: 'python',
  output: null,
  isProcessing: false,

  // Sidebar
  sidebarOpen: window.innerWidth >= 1024,
  mobileSidebarOpen: false,

  // History
  history: [],

  setCode: (code) => set({ code }),
  setLanguage: (language) => set({ language }),
  setOutput: (output) => set({ output }),
  setProcessing: (isProcessing) => set({ isProcessing }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleMobileSidebar: () => set((s) => ({ mobileSidebarOpen: !s.mobileSidebarOpen })),
  closeMobileSidebar: () => set({ mobileSidebarOpen: false }),

  login: (token, username) => {
    localStorage.setItem('cm_token', token);
    localStorage.setItem('cm_username', username);
    set({ token, username, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('cm_token');
    localStorage.removeItem('cm_username');
    set({ token: null, username: null, isAuthenticated: false });
  },
  setHistory: (history) => set({ history }),
}));

export default useStore;
