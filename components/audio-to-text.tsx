"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Mic, Square, Copy, ArrowRight, Eraser, Trash2, MicOff } from "lucide-react";
import { useStore } from "@/lib/store";
import { Card, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Waveform } from "./ui/waveform";
import { Pill } from "./ui/pill";

export function AudioToText() {
  const { recordings, addRecording, deleteRecording, showToast, setSpeechForm } = useStore();
  
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const finalTextRef = useRef("");

  // Check for browser support
  const [isSupported, setIsSupported] = useState(true);
  
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "pt-BR";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = "";
      let final = finalTextRef.current;
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + " ";
          finalTextRef.current = final;
        } else {
          interim += result[0].transcript;
        }
      }
      
      setTranscript(final.trim());
      setInterimTranscript(interim);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      if (event.error !== "no-speech") {
        showToast(`Erro no reconhecimento: ${event.error}`);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [showToast]);

  const startRecording = useCallback(async () => {
    if (!recognitionRef.current) {
      showToast("Navegador sem suporte a reconhecimento de fala (tente Chrome)");
      return;
    }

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
          transcript: finalTextRef.current.trim(),
        });
      };

      mediaRecorder.start();
      finalTextRef.current = "";
      setTranscript("");
      setInterimTranscript("");
      recognitionRef.current.start();
      setIsRecording(true);
    } catch {
      showToast("Microfone não permitido");
    }
  }, [addRecording, showToast]);

  const stopRecording = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    
    if (mediaRecorderRef.current?.state !== "inactive") {
      mediaRecorderRef.current?.stop();
    }
    
    streamRef.current?.getTracks().forEach(track => track.stop());
    setIsRecording(false);
  }, []);

  const copyTranscript = () => {
    if (transcript) {
      navigator.clipboard.writeText(transcript);
      showToast("Copiado!");
    }
  };

  const sendToSpeech = () => {
    if (!transcript) {
      showToast("Nada para enviar");
      return;
    }
    setSpeechForm({ text: transcript });
    showToast("Texto enviado para novo discurso!");
  };

  const clearTranscript = () => {
    setTranscript("");
    setInterimTranscript("");
    finalTextRef.current = "";
  };

  if (!isSupported) {
    return (
      <Card>
        <CardTitle icon={MicOff}>Navegador não suportado</CardTitle>
        <p className="text-[var(--text2)] text-sm">
          Seu navegador não suporta a API de reconhecimento de fala. 
          Por favor, use o Google Chrome ou Microsoft Edge.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3.5">
      <Card>
        <CardTitle icon={Mic}>Gravar e transcrever</CardTitle>
        
        <Waveform isActive={isRecording} barCount={18} />
        
        <div className="flex flex-wrap items-center gap-2 mb-3.5">
          <Button
            variant="gold"
            onClick={startRecording}
            disabled={isRecording}
            icon={Mic}
          >
            Iniciar gravação
          </Button>
          <Button
            variant="danger"
            onClick={stopRecording}
            disabled={!isRecording}
            icon={Square}
          >
            Parar
          </Button>
          <Pill 
            variant={isRecording ? "rec" : "idle"} 
            text={isRecording ? "gravando" : "pronto"} 
            showDot 
            dotBlink={isRecording}
          />
        </div>

        <CardTitle icon={Copy}>Transcrição</CardTitle>
        <div 
          className={`
            bg-[var(--bg3)] border border-[var(--border)] rounded-lg p-3.5
            min-h-[80px] text-sm leading-relaxed whitespace-pre-wrap break-words
            ${!transcript && !interimTranscript ? "text-[var(--text3)] italic" : "text-[var(--text)]"}
          `}
        >
          {transcript || interimTranscript || "A transcrição aparecerá aqui..."}
          {interimTranscript && <span className="text-[var(--text3)]"> {interimTranscript}</span>}
        </div>
        
        <div className="flex flex-wrap gap-2 mt-2.5">
          <Button variant="outline" onClick={copyTranscript} icon={Copy} disabled={!transcript}>
            Copiar
          </Button>
          <Button variant="outline" onClick={sendToSpeech} icon={ArrowRight} disabled={!transcript}>
            Usar como discurso
          </Button>
          <Button variant="outline" onClick={clearTranscript} icon={Eraser} disabled={!transcript}>
            Limpar
          </Button>
        </div>
      </Card>

      <Card>
        <CardTitle icon={Mic}>Gravações salvas</CardTitle>
        {recordings.length === 0 ? (
          <div className="text-center py-10 text-[var(--text3)]">
            <MicOff className="w-9 h-9 mx-auto mb-2.5 opacity-50" />
            <p className="text-sm">Nenhuma gravação ainda</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recordings.map((rec) => (
              <div 
                key={rec.id}
                className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg p-3 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--bg4)] flex items-center justify-center flex-shrink-0">
                  <Mic className="w-4 h-4 text-[var(--gold)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-[var(--text)] truncate">
                    {new Date(rec.date).toLocaleString("pt-BR")}
                  </div>
                  <div className="text-[11px] text-[var(--text3)] font-mono mt-0.5 truncate">
                    {rec.transcript || "Sem transcrição"}
                  </div>
                  <audio src={rec.url} controls className="mt-1.5 h-8" />
                </div>
                <button
                  onClick={() => deleteRecording(rec.id)}
                  className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--text3)] hover:bg-[var(--red-bg)] hover:text-[var(--red)] hover:border-[var(--red)]/30 transition-colors"
                  title="Excluir"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// Add types for Web Speech API
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    SpeechRecognition: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    webkitSpeechRecognition: any;
  }
}
