import { LucideIcon } from "lucide-react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div className={`bg-[var(--bg2)] border border-[var(--border)] rounded-xl p-4 sm:p-5 ${className}`}>
      {children}
    </div>
  );
}

interface CardTitleProps {
  children: React.ReactNode;
  icon?: LucideIcon;
}

export function CardTitle({ children, icon: Icon }: CardTitleProps) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text3)] mb-3">
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </div>
  );
}
