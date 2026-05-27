"use client";

import { useEffect } from "react";
import { Pencil, Clock, Save, BookOpen, Eraser } from "lucide-react";
import { useStore, formatTime } from "@/lib/store";
import { Card, CardTitle } from "./ui/card";
import { Button } from "./ui/button";

export function NewSpeech() {
  const { 
    speechFormTitle, 
    speechFormText, 
    speechFormGoalMin, 
    speechFormGoalSec,
    setSpeechForm,
    clearSpeechForm,
    addSpeech,
    openReadMode,
    showToast
  } = useStore();

  const charCount = speechFormText.length;
  const wordCount = speechFormText.trim() ? speechFormText.trim().split(/\s+/).length : 0;
  const goalSeconds = speechFormGoalMin * 60 + speechFormGoalSec;

  const handleSave = () => {
    if (!speechFormText.trim()) {
      showToast("Escreva o texto do discurso");
      return;
    }

    addSpeech({
      title: speechFormTitle.trim() || `Discurso ${Date.now()}`,
      text: speechFormText.trim(),
      goalSec: goalSeconds,
    });

    clearSpeechForm();
  };

  const handleOpenReadMode = () => {
    if (!speechFormText.trim()) {
      showToast("Escreva o texto antes de abrir o modo leitura");
      return;
    }

    openReadMode({
      speechId: null,
      title: speechFormTitle.trim() || "Discurso",
      text: speechFormText.trim(),
      goalSec: goalSeconds,
    });
  };

  return (
    <div className="space-y-3.5">
      <Card>
        <CardTitle icon={Pencil}>Escreva seu discurso</CardTitle>
        
        <input
          type="text"
          value={speechFormTitle}
          onChange={(e) => setSpeechForm({ title: e.target.value })}
          placeholder="Título do discurso (ex: Formatura 2025)"
          className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg
            px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text3)]
            outline-none focus:border-[var(--gold2)] transition-colors mb-2.5"
        />
        
        <textarea
          value={speechFormText}
          onChange={(e) => setSpeechForm({ text: e.target.value })}
          placeholder={"Cole ou escreva o texto completo do discurso aqui...\n\nDica: inclua pausas com (...) ou — para simular a fala natural."}
          className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg 
            px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text3)]
            outline-none focus:border-[var(--gold2)] transition-colors resize-y min-h-[200px] leading-relaxed"
        />
        
        <div className="text-right text-[11px] text-[var(--text3)] font-mono mt-1">
          {charCount} caracteres - ~{wordCount} palavras
        </div>
      </Card>

      <Card>
        <CardTitle icon={Clock}>Meta de tempo</CardTitle>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <SliderRow
              label="Minutos"
              value={speechFormGoalMin}
              onChange={(v) => setSpeechForm({ goalMin: v })}
              min={0}
              max={60}
              step={1}
            />
            <SliderRow
              label="Segundos"
              value={speechFormGoalSec}
              onChange={(v) => setSpeechForm({ goalSec: v })}
              min={0}
              max={59}
              step={1}
              formatValue={(v) => String(v).padStart(2, "0")}
            />
          </div>
          
          <div className="flex flex-col items-center justify-center gap-1">
            <span className="text-[11px] text-[var(--text3)] uppercase tracking-wider">Meta</span>
            <span className="font-mono text-4xl text-[var(--gold)]">
              {formatTime(goalSeconds)}
            </span>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button variant="gold" onClick={handleSave} icon={Save}>
          Salvar na biblioteca
        </Button>
        <Button variant="outline" onClick={handleOpenReadMode} icon={BookOpen}>
          Abrir modo leitura
        </Button>
        <Button variant="outline" onClick={clearSpeechForm} icon={Eraser}>
          Limpar
        </Button>
      </div>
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
  formatValue?: (value: number) => string;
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
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="flex-1"
      />
      <span className="w-8 text-right font-mono text-xs text-[var(--text2)]">
        {formatValue ? formatValue(value) : value}
      </span>
    </div>
  );
}
