"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";

type Variant = "primary" | "gold" | "navy" | "ghost" | "danger" | "soft";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-growth text-navy shadow-[0_4px_0_#3fae80] hover:brightness-105 active:translate-y-[2px] active:shadow-[0_2px_0_#3fae80]",
  gold: "bg-gold text-navy shadow-[0_4px_0_#c99236] hover:brightness-105 active:translate-y-[2px] active:shadow-[0_2px_0_#c99236]",
  navy: "bg-navy text-cream shadow-[0_4px_0_#0b1a21] hover:bg-navy-light active:translate-y-[2px] active:shadow-[0_2px_0_#0b1a21]",
  ghost: "bg-transparent text-navy hover:bg-navy/5",
  danger: "bg-coral text-white shadow-[0_4px_0_#c95a40] hover:brightness-105 active:translate-y-[2px] active:shadow-[0_2px_0_#c95a40]",
  soft: "bg-navy/5 text-navy hover:bg-navy/10",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl px-4 py-2 font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none disabled:active:translate-y-0 ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  // A background passed in className replaces the default paper background.
  const bg = /(^|\s)bg-/.test(className) ? "" : "bg-paper";
  return <div className={`rounded-3xl border border-navy/8 shadow-card ${bg} ${className}`}>{children}</div>;
}

export function ProgressBar({
  value,
  className = "",
  color = "bg-growth",
  label,
}: {
  value: number; // 0..1
  className?: string;
  color?: string;
  label?: string;
}) {
  const pct = Math.round(Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0)) * 100);
  return (
    <div
      className={`h-2.5 w-full overflow-hidden rounded-full bg-navy/10 ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
    >
      <div className={`h-full rounded-full ${color} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Pill({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${className}`}>{children}</span>
  );
}

/**
 * Accessible modal built on the native <dialog> element (focus trapping and Escape for free).
 * On phones it becomes a bottom sheet; on larger screens a centered card or a side drawer.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  variant = "center",
  closeLabel,
  headerExtra,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  variant?: "center" | "drawer";
  closeLabel: string;
  headerExtra?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const layout =
    variant === "drawer"
      ? "m-0 mt-auto h-[92dvh] max-h-[92dvh] w-full max-w-full rounded-t-[2rem] sm:ms-auto sm:me-0 sm:mt-0 sm:h-dvh sm:max-h-dvh sm:w-[min(560px,100vw)] sm:rounded-none sm:rounded-s-[2rem]"
      : "m-0 mt-auto w-full max-w-full rounded-t-[2rem] sm:m-auto sm:w-[min(440px,calc(100vw-2rem))] sm:rounded-[2rem]";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (e.target === e.currentTarget) onClose();
      }}
      className={`max-h-[92dvh] overflow-hidden bg-cream p-0 shadow-2xl backdrop:bg-navy/50 open:animate-slide-up ${layout}`}
    >
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <div className="flex items-center gap-3 border-b border-navy/10 bg-paper px-5 pb-3 pt-4">
            <div className="min-w-0 flex-1 text-lg font-extrabold leading-tight">{title}</div>
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-navy/5 hover:bg-navy/10 focus-visible:outline-3 focus-visible:outline-navy"
              aria-label={closeLabel}
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-5">
            {children}
          </div>
        </div>
      )}
    </dialog>
  );
}

/** A label with a small "?" explanation shown on tap/hover (beginner-friendly finance terms). */
export function InfoTip({ text }: { text: string }) {
  return (
    <details className="group relative inline-block align-middle">
      <summary
        className="grid size-5 cursor-pointer list-none place-items-center rounded-full bg-navy/10 text-[11px] font-black text-navy-soft [&::-webkit-details-marker]:hidden"
        aria-label={text}
      >
        ?
      </summary>
      <span className="absolute start-0 top-6 z-20 w-56 rounded-2xl bg-navy p-3 text-xs font-medium leading-snug text-cream shadow-xl">
        {text}
      </span>
    </details>
  );
}
