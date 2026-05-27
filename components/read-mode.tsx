"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X, Mic, MicOff, Play, Pause, Square } from "lucide-react";
import { useStore, formatTime } from "@/lib/store";
import { Button } from "./ui/button";
import { Pill } from "./ui/pill";

export function ReadMode() {
  const { readModeState, closeReadMode, addRecording, showToast } = useStore();
  
  // Timer state
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Status
  const [status, setStatus] = useState<"idle" | "training" | "recording">("idle");
  const [statusText, setStatusText] = useState("aguardando");

  const goalSec = readModeState?.goalSec || 0;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recTimerRef.current) clearInterval(recTimerRef.current);
      stopRecording();
    };
  }, []);

  // Timer logic
  const toggleTimer = useCallback(() => {
    if (timerRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      setTimerRunning(false);
      setStatus("idle");
      setStatusText("pausado");
    } else {
      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
      setTimerRunning(true);
      setStatus("training");
      setStatusText("treinando");
    }
  }, [timerRunning]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimerRunning(false);
    setStatus("idle");
    setStatusText("concluído");
    return timerSeconds;
  }, [timerSeconds]);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimerRunning(false);
    setTimerSeconds(0);
  }, []);

  // Recording logic
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        
        addRecording({
          url,
          date: new Date().toISOString(),
          transcript: `Gravação: ${readModeState?.title || "Discurso"}`,
        });
        
        showToast("Gravação salva!");
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecSeconds(0);
      setStatus("recording");
      setStatusText("gravando");
      
      recTimerRef.current = setInterval(() => {
        setRecSeconds(prev => prev + 1);
      }, 1000);
    } catch {
      showToast("Microfone não permitido");
    }
  };

  const stopRecording = () => {
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    
    if (mediaRecorderRef.current?.state !== "inactive") {
      mediaRecorderRef.current?.stop();
    }
    
    streamRef.current?.getTracks().forEach(track => track.stop());
    setIsRecording(false);
    
    if (timerRunning) {
      setStatus("training");
      setStatusText("treinando");
    } else {
      setStatus("idle");
      setStatusText("aguardando");
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // Handle close
  const handleClose = () => {
    const elapsed = stopTimer();
    stopRecording();
    closeReadMode(elapsed);
  };

  // Calculate timer display classes
  const getTimerClasses = () => {
    if (goalSec > 0 && timerSeconds >= goalSec) return "text-[var(--red)]";
    if (goalSec > 0 && timerSeconds >= goalSec * 0.8) return "text-[var(--amber)]";
    return "text-[var(--accent)]";
  };

  const getProgressPercent = () => {
    if (goalSec <= 0) return 0;
    return Math.min((timerSeconds / goalSec) * 100, 100);
  };

  const getProgressBarClass = () => {
    if (goalSec > 0 && timerSeconds >= goalSec) return "bg-[var(--red)]";
    if (goalSec > 0 && timerSeconds >= goalSec * 0.8) return "bg-[var(--amber)]";
    return "bg-[var(--gold)]";
  };

  if (!readModeState) return null;

  return (
    <div className="fixed inset-0 bg-[#09090a] z-[1000] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-7 py-4 border-b border-[var(--border)] flex-shrink-0">
        <h1 className="font-serif text-lg text-[var(--accent)] truncate">
          {readModeState.title}
        </h1>
        <div className="flex items-center gap-2">
          <Pill 
            variant={status === "recording" ? "rec" : status === "training" ? "play" : "idle"}
            text={statusText}
            showDot
            dotBlink={status !== "idle"}
          />
          <Button 
            variant="outline" 
            onClick={toggleRecording}
            icon={isRecording ? MicOff : Mic}
          >
            <span className="hidden sm:inline">{isRecording ? "Parar gravação" : "Gravar"}</span>
          </Button>
          <Button variant="outline" onClick={handleClose} icon={X}>
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-16 py-8 lg:py-10">
        <div className="max-w-[860px] mx-auto">
          <p className="font-serif text-lg sm:text-xl lg:text-2xl leading-relaxed lg:leading-[1.85] text-[var(--text)] tracking-wide">
            {readModeState.text}
          </p>
          <div className="h-32" />
        </div>
      </div>

      {/* Floating Timer */}
      <div className="fixed bottom-4 sm:bottom-7 right-4 sm:right-7 z-[2000]">
        <div className="bg-[var(--bg2)] border border-[var(--border2)] rounded-2xl p-3.5 sm:p-4 min-w-[140px] sm:min-w-[160px] shadow-2xl">
          <div className="text-[10px] text-[var(--text3)] uppercase tracking-wider text-center mb-1.5">
            cronômetro
          </div>
          <div className={`font-mono text-2xl sm:text-3xl font-medium text-center tracking-wider ${getTimerClasses()}`}>
            {formatTime(timerSeconds)}
          </div>
          {goalSec > 0 && (
            <div className="text-[11px] text-[var(--text3)] font-mono text-center mt-1">
              meta {formatTime(goalSec)}
            </div>
          )}
          <div className="h-0.5 bg-[var(--bg4)] rounded-full mt-2 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${getProgressBarClass()}`}
              style={{ width: `${getProgressPercent()}%` }}
            />
          </div>
          <div className="flex gap-1.5 mt-2.5">
            <button
              onClick={toggleTimer}
              className="flex-1 py-1.5 px-2.5 bg-[var(--bg4)] border border-[var(--border)] rounded-lg
                text-[var(--text2)] text-xs flex items-center justify-center gap-1
                hover:bg-[var(--bg3)] hover:text-[var(--text)] transition-colors"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{timerRunning ? "pausar" : timerSeconds > 0 ? "retomar" : "iniciar"}</span>
            </button>
            <button
              onClick={() => { stopTimer(); resetTimer(); }}
              disabled={timerSeconds === 0}
              className="py-1.5 px-2.5 bg-[var(--bg4)] border border-[var(--border)] rounded-lg
                text-[var(--text2)] text-xs flex items-center justify-center
                hover:bg-[var(--bg3)] hover:text-[var(--text)] transition-colors
                disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Recording Indicator */}
      {isRecording && (
        <div className="fixed bottom-4 sm:bottom-7 left-4 sm:left-7 z-[2000]">
          <div className="bg-[var(--bg2)] border border-[var(--border2)] rounded-2xl p-3 shadow-2xl">
            <div className="flex items-center gap-2 h-7">
              {Array.from({ length: 12 }).map((_, i) => (
                <div 
                  key={i}
                  className="w-0.5 bg-[var(--red)] rounded-full animate-pulse"
                  style={{ 
                    height: `${Math.random() * 20 + 4}px`,
                    animationDelay: `${i * 0.1}s`
                  }}
                />
              ))}
            </div>
            <div className="text-[11px] text-[var(--text3)] font-mono text-center mt-1">
              {formatTime(recSeconds)}
            </div>
            <Button 
              variant="danger" 
              onClick={stopRecording}
              className="w-full mt-2 text-xs py-1.5"
              icon={Square}
            >
              Parar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
