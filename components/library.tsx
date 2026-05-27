"use client";

import { useState } from "react";
import { Search, BookOpen, Calendar, Target, Repeat, Trophy, Edit, Trash2 } from "lucide-react";
import { useStore, formatTime, type Speech } from "@/lib/store";
import { Card, CardTitle } from "./ui/card";

interface LibraryProps {
  onOpenSpeech: () => void;
}

export function Library({ onOpenSpeech }: LibraryProps) {
  const { speeches, deleteSpeech, loadSpeechToForm, openReadMode } = useStore();
  const [search, setSearch] = useState("");

  const filteredSpeeches = speeches.filter(s => 
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.text.toLowerCase().includes(search.toLowerCase())
  );

  // Stats
  const totalSessions = speeches.reduce((acc, s) => acc + (s.sessions?.length || 0), 0);
  const bestTimes = speeches.filter(s => s.bestTime).map(s => s.bestTime!);
  const overallBest = bestTimes.length > 0 ? Math.min(...bestTimes) : null;

  const handleEdit = (id: number) => {
    loadSpeechToForm(id);
    onOpenSpeech();
  };

  const handleOpenReadMode = (speech: Speech) => {
    openReadMode({
      speechId: speech.id,
      title: speech.title,
      text: speech.text,
      goalSec: speech.goalSec,
    });
  };

  return (
    <div className="space-y-3.5">
      <Card>
        <CardTitle icon={Search}>Buscar</CardTitle>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título ou conteúdo..."
          className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg
            px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text3)]
            outline-none focus:border-[var(--gold2)] transition-colors"
        />
      </Card>

      {speeches.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5">
          <StatCell value={speeches.length} label="discursos" />
          <StatCell value={totalSessions} label="sessões totais" />
          <StatCell value={overallBest ? formatTime(overallBest) : "—"} label="melhor tempo" />
        </div>
      )}

      <div className="space-y-2.5">
        {filteredSpeeches.length === 0 ? (
          <div className="text-center py-10 text-[var(--text3)]">
            <BookOpen className="w-9 h-9 mx-auto mb-2.5 opacity-50" />
            <p className="text-sm leading-relaxed">
              {speeches.length > 0 
                ? "Nenhum resultado" 
                : "Nenhum discurso salvo.\nCrie um novo para começar."}
            </p>
          </div>
        ) : (
          filteredSpeeches.map(speech => (
            <SpeechCard
              key={speech.id}
              speech={speech}
              onEdit={() => handleEdit(speech.id)}
              onDelete={() => deleteSpeech(speech.id)}
              onOpenReadMode={() => handleOpenReadMode(speech)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function StatCell({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="bg-[var(--bg3)] rounded-lg p-3 text-center">
      <div className="font-mono text-xl text-[var(--accent)]">{value}</div>
      <div className="text-[11px] text-[var(--text3)] mt-0.5">{label}</div>
    </div>
  );
}

interface SpeechCardProps {
  speech: Speech;
  onEdit: () => void;
  onDelete: () => void;
  onOpenReadMode: () => void;
}

function SpeechCard({ speech, onEdit, onDelete, onOpenReadMode }: SpeechCardProps) {
  const sessionCount = speech.sessions?.length || 0;
  const preview = speech.text.substring(0, 100) + (speech.text.length > 100 ? "..." : "");

  return (
    <div className="bg-[var(--bg2)] border border-[var(--border)] rounded-xl p-4 hover:border-[var(--border2)] hover:bg-[var(--bg3)] transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-[15px] font-medium text-[var(--accent)] mb-0.5 truncate">
            {speech.title}
          </h3>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-[var(--text3)]">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(speech.createdAt).toLocaleDateString("pt-BR")}
            </span>
            <span className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              meta: {speech.goalSec ? formatTime(speech.goalSec) : "—"}
            </span>
            <span className="flex items-center gap-1">
              <Repeat className="w-3 h-3" />
              {sessionCount} {sessionCount === 1 ? "sessão" : "sessões"}
            </span>
            <span className="flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              melhor: {speech.bestTime ? formatTime(speech.bestTime) : "—"}
            </span>
          </div>
        </div>
        
        <div className="flex gap-1.5 flex-shrink-0">
          <IconButton onClick={onEdit} title="Editar">
            <Edit className="w-4 h-4" />
          </IconButton>
          <IconButton onClick={onOpenReadMode} title="Modo leitura" highlight>
            <BookOpen className="w-4 h-4" />
          </IconButton>
          <IconButton onClick={onDelete} title="Excluir" danger>
            <Trash2 className="w-4 h-4" />
          </IconButton>
        </div>
      </div>
      
      <p className="text-[13px] text-[var(--text2)] mt-2 leading-snug line-clamp-2">
        {preview}
      </p>
    </div>
  );
}

interface IconButtonProps {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  danger?: boolean;
  highlight?: boolean;
}

function IconButton({ onClick, title, children, danger, highlight }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`
        w-7 h-7 rounded-lg border border-[var(--border)] 
        flex items-center justify-center transition-colors
        ${danger 
          ? "text-[var(--text3)] hover:bg-[var(--red-bg)] hover:text-[var(--red)] hover:border-[var(--red)]/30" 
          : highlight
            ? "text-[var(--gold)] hover:bg-[var(--bg4)]"
            : "text-[var(--text3)] hover:bg-[var(--bg4)] hover:text-[var(--text)]"
        }
      `}
    >
      {children}
    </button>
  );
}
