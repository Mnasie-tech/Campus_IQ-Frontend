import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function Card({ children, className = "" }) {
  return (
    <div className={`bg-card border border-rule rounded-lg shadow-[0_1px_0_rgba(16,32,61,0.04)] ${className}`}>
      {children}
    </div>
  );
}
export function EmptyState({ title, hint }) {
  return (
    <div className="ledger-bg border border-dashed border-rule rounded-lg py-12 px-6 text-center">
      <p className="font-display text-lg text-ink">{title}</p>
      {hint && <p className="text-sm text-ink-soft/80 mt-1">{hint}</p>}
    </div>
  );
}
export function Badge({ children, tone = "brass" }) {
  const tones = {
    brass: "bg-brass-soft/60 text-ink border-brass/40",
    sage: "bg-sage-soft/60 text-sage border-sage/40",
    crimson: "bg-crimson-soft/60 text-crimson border-crimson/40",
    ink: "bg-ink text-paper border-ink",
  };
  return (
    <span className={`seal inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}
export function FieldLabel({ children }) {
  return <label className="block text-xs uppercase tracking-wide seal text-ink-soft/70 mb-1.5">{children}</label>;
}
export function Input(props) {
  return (
    <input
      {...props}
      className={`w-full rounded-md border border-rule bg-card px-3 py-2 text-sm text-ink placeholder:text-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-brass/50 focus:border-brass ${props.className || ""}`}
    />
  );
}
export function PasswordInput({ className = "", ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className={`pr-10 ${className}`} />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setVisible((v) => !v)}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-soft/50 hover:text-ink"
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}
export function Select(props) {
  return (
    <select
      {...props}
      className={`w-full rounded-md border border-rule bg-card px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brass/50 focus:border-brass ${props.className || ""}`}
    />
  );
}
export function TextArea(props) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-md border border-rule bg-card px-3 py-2 text-sm text-ink placeholder:text-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-brass/50 focus:border-brass ${props.className || ""}`}
    />
  );
}
export function Button({ children, variant = "primary", className = "", ...rest }) {
  const variants = {
    primary: "bg-ink text-paper hover:bg-ink-soft",
    brass: "bg-brass text-ink hover:brightness-95",
    ghost: "bg-transparent text-ink border border-rule hover:bg-paper-dim",
    danger: "bg-transparent text-crimson border border-crimson/40 hover:bg-crimson-soft/40",
  };
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}