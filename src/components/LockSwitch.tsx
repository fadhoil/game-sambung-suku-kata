"use client";

import { useState } from "react";

interface Props {
  /** true = terbuka (gembok terbuka), false = privat (gembok terkunci). */
  open: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

/**
 * Switch terbuka/privat dengan gembok beranimasi: saat privat gembok "menutup" (kait turun,
 * badan gembok memadat sekejap seperti terkunci); saat terbuka kait terangkat dan terayun,
 * ada riak singkat di sekitar tombol. Geraknya hanya `transform`/`opacity` (lihat .lock-* di
 * globals.css). Animasi tidak dimainkan saat pertama tampil, hanya setelah pengguna menekan.
 */
export default function LockSwitch({ open, onToggle, disabled }: Props) {
  const [touched, setTouched] = useState(false);

  return (
    <button
      role="switch"
      aria-checked={open}
      aria-label="Room terbuka untuk umum"
      onClick={() => {
        setTouched(true);
        onToggle();
      }}
      disabled={disabled}
      data-open={open}
      data-touched={touched}
      className="lock-switch flex h-11 w-[76px] shrink-0 items-center justify-center transition-transform active:scale-95 disabled:opacity-50"
    >
      <span className="relative block h-9 w-[72px] rounded-full bg-ink/15">
        {/* Latar "terbuka": gradien yang memudar masuk (opacity), bukan berganti warna. */}
        <span
          aria-hidden
          className="lock-track-on absolute inset-0 rounded-full bg-gradient-to-r from-accent-from to-accent-to"
          style={{ opacity: open ? 1 : 0 }}
        />
        <span aria-hidden className="lock-ring absolute inset-0 rounded-full border-2 border-accent-to opacity-0" />

        {/* Bulatan yang bergeser; di dalamnya gembok. */}
        <span
          aria-hidden
          className="lock-thumb absolute left-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-soft-sm"
          style={{ transform: open ? "translateX(36px)" : "translateX(0)" }}
        >
          <svg
            className={`lock-icon h-[18px] w-[18px] ${open ? "text-accent-deep" : "text-ink"}`}
            viewBox="0 0 24 24"
            fill="none"
          >
            <g className="lock-shackle">
              <path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            <rect className="lock-body" x="4.5" y="11" width="15" height="10.5" rx="3" fill="currentColor" />
            <circle cx="12" cy="15.4" r="1.4" fill="#fff" />
            <rect x="11.4" y="16" width="1.2" height="2.8" rx=".6" fill="#fff" />
          </svg>
        </span>
      </span>
    </button>
  );
}
