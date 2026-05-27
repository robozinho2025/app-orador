"use client";

import { Menu } from "lucide-react";

interface TopbarProps {
  title: string;
  meta: string;
  onMenuClick: () => void;
}

export function Topbar({ title, meta, onMenuClick }: TopbarProps) {
  return (
    <div className="px-4 sm:px-6 lg:px-7 py-4 border-b border-[var(--border)] bg-[var(--bg)] sticky top-0 z-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-2 rounded-lg text-[var(--text2)] hover:bg-[var(--bg3)] hover:text-[var(--text)] transition-colors"
            aria-label="Abrir menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-serif text-lg text-[var(--accent)]">{title}</h1>
            <p className="text-xs text-[var(--text3)] mt-0.5">{meta}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
