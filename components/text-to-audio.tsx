"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { FileText, Settings, Volume2, Play, Pause, Square } from "lucide-react";
import { useStore } from "@/lib/store";
import { Card, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Waveform } from "./ui/waveform";

interface Voice {
  name: string;
  lang: string;
}

export function TextToAudio() {
  const { showToast } = useStore();
  
  const [text, setText] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Load voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const loadVoices = () => {
      const voiceList = speechSynthesis.getVoices();
      setVoices(voiceList);
      
      // Select first Portuguese voice by default
      const ptVoice = voiceList.find(v => v.lang.startsWith("pt"));
      if (ptVoice) {
        setSelectedVoice(ptVoice.name);
      } else if (voiceList.length > 0) {
        setSelectedVoice(voiceList[0].name);
      }
    };

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
    
    // Fallback for some browsers
    setTimeout(loadVoices, 300);

    return () => {
      speechSynthesis.cancel();
    };
  }, []);

  const play = useCallback(() => {
    if (!text.trim()) {
      showToast("Escreva um texto primeiro");
      return;
    }

    speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    speechSynthesis.speak(utterance);
  }, [text, voices, selectedVoice, rate, pitch, volume, showToast]);

  const togglePause = useCallback(() => {
    if (speechSynthesis.paused) {
      speechSynthesis.resume();
      setIsPaused(false);
    } else {
      speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const stop = useCallback(() => {
    speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, []);

  // Group voices by language
  const ptVoices = voices.filter(v => v.lang.startsWith("pt"));
  const otherVoices = voices.filter(v => !v.lang.startsWith("pt"));

  return (
    <div className="space-y-3.5">
      <Card>
        <CardTitle icon={FileText}>Texto para converter</CardTitle>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Cole ou escreva o texto que deseja ouvir..."
          className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg 
            px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text3)]
            outline-none focus:border-[var(--gold2)] transition-colors resize-y min-h-[140px] leading-relaxed"
        />
        <div className="text-right text-[11px] text-[var(--text3)] font-mono mt-1">
          {text.length} caracteres
        </div>
      </Card>

      <Card>
        <CardTitle icon={Settings}>Configurações de voz</CardTitle>
        
        <div className="mb-2.5">
          <label className="text-xs text-[var(--text3)] mb-1.5 block">Voz</label>
          <select
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg
              px-3 py-2 text-sm text-[var(--text)] outline-none cursor-pointer"
          >
            {ptVoices.length > 0 && (
              <optgroup label="Português">
                {ptVoices.map(v => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </optgroup>
            )}
            {otherVoices.length > 0 && (
              <optgroup label="Outros idiomas">
                {otherVoices.map(v => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </optgroup>
            )}
            {voices.length === 0 && (
              <option>Carregando...</option>
            )}
          </select>
        </div>

        <SliderRow
          label="Velocidade"
          value={rate}
          onChange={setRate}
          min={0.5}
          max={2}
          step={0.1}
          formatValue={(v) => `${v.toFixed(1)}x`}
        />
        
        <SliderRow
          label="Tom"
          value={pitch}
          onChange={setPitch}
          min={0}
          max={2}
          step={0.1}
          formatValue={(v) => v.toFixed(1)}
        />
        
        <SliderRow
          label="Volume"
          value={volume}
          onChange={setVolume}
          min={0}
          max={1}
          step={0.05}
          formatValue={(v) => `${Math.round(v * 100)}%`}
        />
      </Card>

      <Card>
        <CardTitle icon={Volume2}>Reprodução</CardTitle>
        
        <Waveform isActive={isPlaying && !isPaused} barCount={18} color="gold" />
        
        <div className="flex flex-wrap gap-2">
          <Button
            variant="gold"
            onClick={play}
            icon={Play}
          >
            {isPlaying ? "Reproduzindo..." : "Reproduzir"}
          </Button>
          <Button
            variant="outline"
            onClick={togglePause}
            disabled={!isPlaying}
            icon={isPaused ? Play : Pause}
          />
          <Button
            variant="outline"
            onClick={stop}
            disabled={!isPlaying}
            icon={Square}
          />
        </div>
      </Card>
    </div>
  );
}

interface SliderRowProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  formatValue: (value: number) => string;
}

function SliderRow({ label, value, onChange, min, max, step, formatValue }: SliderRowProps) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-[var(--text3)] mb-2">
      <span className="w-20">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1"
      />
      <span className="w-10 text-right font-mono text-xs text-[var(--text2)]">
        {formatValue(value)}
      </span>
    </div>
  );
}
