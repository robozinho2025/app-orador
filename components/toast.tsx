"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

export function Toast() {
  const { toastMessage } = useStore();

  if (!toastMessage) return null;

  return (
    <div 
      className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] 
        bg-[var(--bg4)] border border-[var(--border2)] text-[var(--text)] 
        text-sm px-4 py-2 rounded-full font-sans toast-enter"
    >
      {toastMessage}
    </div>
  );
}
