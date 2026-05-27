import { create } from "zustand";

export interface Recording {
  id: number;
  url: string;
  date: string;
  transcript: string;
}

export interface Session {
  date: string;
  duration: number;
}

export interface Speech {
  id: number;
  title: string;
  text: string;
  goalSec: number;
  createdAt: string;
  sessions: Session[];
  bestTime: number | null;
}

interface ReadModeState {
  speechId: number | null;
  title: string;
  text: string;
  goalSec: number;
}

interface StoreState {
  // Data
  speeches: Speech[];
  recordings: Recording[];
  
  // Toast
  toastMessage: string;
  showToast: (message: string) => void;
  
  // Read Mode
  readModeOpen: boolean;
  readModeState: ReadModeState | null;
  openReadMode: (state: ReadModeState) => void;
  closeReadMode: (elapsedTime?: number) => void;
  
  // Speech form state (for new-speech page)
  speechFormTitle: string;
  speechFormText: string;
  speechFormGoalMin: number;
  speechFormGoalSec: number;
  setSpeechForm: (data: Partial<{ title: string; text: string; goalMin: number; goalSec: number }>) => void;
  clearSpeechForm: () => void;
  
  // Actions
  loadFromStorage: () => void;
  addSpeech: (speech: Omit<Speech, "id" | "createdAt" | "sessions" | "bestTime">) => void;
  updateSpeech: (id: number, data: Partial<Speech>) => void;
  deleteSpeech: (id: number) => void;
  loadSpeechToForm: (id: number) => void;
  
  addRecording: (recording: Omit<Recording, "id">) => void;
  deleteRecording: (id: number) => void;
}

const DB_SPEECHES = "orador_speeches_v1";
const DB_RECORDINGS = "orador_recordings_v1";

export const useStore = create<StoreState>((set, get) => ({
  // Initial state
  speeches: [],
  recordings: [],
  toastMessage: "",
  readModeOpen: false,
  readModeState: null,
  speechFormTitle: "",
  speechFormText: "",
  speechFormGoalMin: 5,
  speechFormGoalSec: 0,
  
  // Toast
  showToast: (message: string) => {
    set({ toastMessage: message });
    setTimeout(() => set({ toastMessage: "" }), 2400);
  },
  
  // Read Mode
  openReadMode: (state: ReadModeState) => {
    set({ readModeOpen: true, readModeState: state });
  },
  
  closeReadMode: (elapsedTime?: number) => {
    const { readModeState, speeches } = get();
    
    // Save session if it was a saved speech
    if (readModeState?.speechId && elapsedTime && elapsedTime > 0) {
      const updatedSpeeches = speeches.map(s => {
        if (s.id === readModeState.speechId) {
          const newSessions = [...s.sessions, { date: new Date().toISOString(), duration: elapsedTime }];
          const newBestTime = !s.bestTime || elapsedTime < s.bestTime ? elapsedTime : s.bestTime;
          return { ...s, sessions: newSessions, bestTime: newBestTime };
        }
        return s;
      });
      set({ speeches: updatedSpeeches });
      if (typeof window !== "undefined") {
        localStorage.setItem(DB_SPEECHES, JSON.stringify(updatedSpeeches));
      }
    }
    
    set({ readModeOpen: false, readModeState: null });
  },
  
  // Speech form
  setSpeechForm: (data) => {
    set(state => ({
      speechFormTitle: data.title ?? state.speechFormTitle,
      speechFormText: data.text ?? state.speechFormText,
      speechFormGoalMin: data.goalMin ?? state.speechFormGoalMin,
      speechFormGoalSec: data.goalSec ?? state.speechFormGoalSec,
    }));
  },
  
  clearSpeechForm: () => {
    set({
      speechFormTitle: "",
      speechFormText: "",
      speechFormGoalMin: 5,
      speechFormGoalSec: 0,
    });
  },
  
  // Load from storage
  loadFromStorage: () => {
    if (typeof window === "undefined") return;
    
    try {
      const speechesData = localStorage.getItem(DB_SPEECHES);
      const speeches = speechesData ? JSON.parse(speechesData) : [];
      set({ speeches });
    } catch {
      set({ speeches: [] });
    }
    
    try {
      const recordingsData = localStorage.getItem(DB_RECORDINGS);
      const recordings = recordingsData ? JSON.parse(recordingsData) : [];
      set({ recordings });
    } catch {
      set({ recordings: [] });
    }
  },
  
  // Speech actions
  addSpeech: (speechData) => {
    const newSpeech: Speech = {
      ...speechData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      sessions: [],
      bestTime: null,
    };
    
    const speeches = [newSpeech, ...get().speeches];
    set({ speeches });
    
    if (typeof window !== "undefined") {
      localStorage.setItem(DB_SPEECHES, JSON.stringify(speeches));
    }
    
    get().showToast("Salvo na biblioteca!");
  },
  
  updateSpeech: (id, data) => {
    const speeches = get().speeches.map(s => 
      s.id === id ? { ...s, ...data } : s
    );
    set({ speeches });
    
    if (typeof window !== "undefined") {
      localStorage.setItem(DB_SPEECHES, JSON.stringify(speeches));
    }
  },
  
  deleteSpeech: (id) => {
    const speeches = get().speeches.filter(s => s.id !== id);
    set({ speeches });
    
    if (typeof window !== "undefined") {
      localStorage.setItem(DB_SPEECHES, JSON.stringify(speeches));
    }
    
    get().showToast("Excluído");
  },
  
  loadSpeechToForm: (id) => {
    const speech = get().speeches.find(s => s.id === id);
    if (!speech) return;
    
    set({
      speechFormTitle: speech.title,
      speechFormText: speech.text,
      speechFormGoalMin: Math.floor(speech.goalSec / 60),
      speechFormGoalSec: speech.goalSec % 60,
    });
    
    get().showToast("Discurso carregado!");
  },
  
  // Recording actions
  addRecording: (recordingData) => {
    const newRecording: Recording = {
      ...recordingData,
      id: Date.now(),
    };
    
    const recordings = [newRecording, ...get().recordings];
    set({ recordings });
    
    if (typeof window !== "undefined") {
      localStorage.setItem(DB_RECORDINGS, JSON.stringify(recordings));
    }
  },
  
  deleteRecording: (id) => {
    const recordings = get().recordings.filter(r => r.id !== id);
    set({ recordings });
    
    if (typeof window !== "undefined") {
      localStorage.setItem(DB_RECORDINGS, JSON.stringify(recordings));
    }
  },
}));

// Utility function for formatting time
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
