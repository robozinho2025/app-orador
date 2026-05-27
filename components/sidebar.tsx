"use client";

import { Presentation, Mic, Volume2, Plus, BookOpen } from "lucide-react";

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: "audio-to-text" | "text-to-audio" | "new-speech" | "library") => void;
  speechCount: number;
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { 
    group: "Transcrição",
    items: [
      { id: "audio-to-text", label: "Áudio para Texto", icon: Mic },
      { id: "text-to-audio", label: "Texto para Áudio", icon: Volume2 },
    ]
  },
  {
    group: "Treino",
    items: [
      { id: "new-speech", label: "Novo Discurso", icon: Plus },
      { id: "library", label: "Biblioteca", icon: BookOpen, showBadge: true },
    ]
  }
];

export function Sidebar({ currentPage, onPageChange, speechCount, isOpen, onClose }: SidebarProps) {
  return (
    <aside 
      className={`
        fixed lg:sticky top-0 left-0 z-50 h-screen w-[220px]
        bg-[var(--bg2)] border-r border-[var(--border)]
        flex flex-col transition-transform duration-200 ease-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
    >
      {/* Logo */}
      <div className="p-5 pb-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 bg-[var(--gold)] rounded-lg flex items-center justify-center">
            <Presentation className="w-4 h-4 text-[var(--bg)]" />
          </div>
          <span className="font-serif text-xl text-[var(--accent)] tracking-wide">Orador</span>
        </div>
        <div className="text-[11px] text-[var(--text3)] uppercase tracking-widest">Voz & Discurso</div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2.5 overflow-y-auto">
        {navItems.map((group) => (
          <div key={group.group} className="mb-2">
            <div className="text-[10px] font-medium text-[var(--text3)] uppercase tracking-wider px-2.5 pb-1.5">
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onPageChange(item.id as "audio-to-text" | "text-to-audio" | "new-speech" | "library");
                    onClose();
                  }}
                  className={`
                    w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13.5px]
                    transition-all duration-150 text-left
                    ${isActive 
                      ? "bg-[var(--bg4)] text-[var(--accent)]" 
                      : "text-[var(--text2)] hover:bg-[var(--bg3)] hover:text-[var(--text)]"
                    }
                  `}
                >
                  <Icon className="w-[17px] h-[17px]" />
                  <span>{item.label}</span>
                  {item.showBadge && (
                    <span className="ml-auto bg-[var(--gold2)] text-[var(--gold)] text-[10px] font-mono px-1.5 py-0.5 rounded-full">
                      {speechCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-[var(--border)]">
        <div className="flex items-center text-[11.5px] text-[var(--text3)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)] mr-1.5" />
          Web Speech API ativa
        </div>
      </div>
    </aside>
  );
}
