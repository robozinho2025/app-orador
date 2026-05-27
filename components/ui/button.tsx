import { LucideIcon } from "lucide-react";

type ButtonVariant = "gold" | "outline" | "danger" | "green";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: LucideIcon;
  children?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  gold: "bg-[var(--gold)] text-[var(--bg)] hover:bg-[#d4b47f]",
  outline: "bg-transparent border border-[var(--border2)] text-[var(--text2)] hover:bg-[var(--bg3)] hover:text-[var(--text)]",
  danger: "bg-[var(--red-bg)] border border-[var(--red)]/30 text-[var(--red)] hover:bg-[var(--red)]/20",
  green: "bg-[var(--green-bg)] border border-[var(--green)]/30 text-[var(--green)] hover:bg-[var(--green)]/20",
};

export function Button({ 
  variant = "outline", 
  icon: Icon, 
  children, 
  className = "",
  disabled,
  ...props 
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-1.5
        px-4 py-2.5 rounded-lg font-medium text-[13.5px]
        transition-all duration-150
        active:scale-[0.97]
        disabled:opacity-35 disabled:cursor-not-allowed disabled:active:scale-100
        ${variantStyles[variant]}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
}
