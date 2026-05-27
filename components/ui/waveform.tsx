"use client";

import { useEffect, useState, useRef } from "react";

interface WaveformProps {
  isActive: boolean;
  barCount?: number;
  color?: "gold" | "red";
}

export function Waveform({ isActive, barCount = 18, color = "gold" }: WaveformProps) {
  const [heights, setHeights] = useState<number[]>(Array(barCount).fill(4));
  const animationRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive) {
      const animate = () => {
        setHeights(prev => 
          prev.map(() => Math.floor(Math.random() * 30) + 4)
        );
      };
      
      animationRef.current = setInterval(animate, 85);
      return () => {
        if (animationRef.current) clearInterval(animationRef.current);
      };
    } else {
      setHeights(Array(barCount).fill(4));
      if (animationRef.current) clearInterval(animationRef.current);
    }
  }, [isActive, barCount]);

  const colorClass = color === "red" ? "bg-[var(--red)]" : "bg-[var(--gold)]";

  return (
    <div className="bg-[var(--bg3)] rounded-lg flex items-center justify-center gap-0.5 h-[52px] mb-3 overflow-hidden px-3">
      {heights.map((height, i) => (
        <div
          key={i}
          className={`w-[3px] rounded-sm ${colorClass} opacity-50 transition-[height] duration-75`}
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
}
