import { clsx } from "clsx";
import { ReactNode } from "react";

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <button
      className={clsx(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-gold text-ink hover:bg-gold-soft",
        variant === "secondary" && "border border-white/15 bg-white/10 text-white hover:bg-white/15",
        variant === "ghost" && "text-steel hover:bg-black/5",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-500",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  children
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-medium text-steel">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="min-h-11 w-full min-w-0 rounded-md border border-black/10 bg-white px-3 text-sm text-ink shadow-sm"
      {...props}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className="min-h-11 w-full min-w-0 rounded-md border border-black/10 bg-white px-3 text-sm text-ink shadow-sm"
      {...props}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className="min-h-24 w-full min-w-0 rounded-md border border-black/10 bg-white px-3 py-3 text-sm text-ink shadow-sm"
      {...props}
    />
  );
}

export function Stat({
  label,
  value,
  tone = "light"
}: {
  label: string;
  value: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className={clsx("rounded-lg p-4", tone === "dark" ? "bg-white/8" : "bg-white shadow-sm")}>
      <p className={clsx("text-xs uppercase tracking-wide", tone === "dark" ? "text-white/55" : "text-steel/60")}>
        {label}
      </p>
      <p className={clsx("mt-1 text-2xl font-semibold", tone === "dark" ? "text-white" : "text-ink")}>{value}</p>
    </div>
  );
}

export function Badge({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={clsx("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", className)}>
      {children}
    </span>
  );
}
