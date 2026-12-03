"use client";

import { useEffect, useRef } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: "🎮",
    title: "Buat room",
    body: (
      <>
        Isi nama, pilih avatar, ketuk <b className="text-ink">Buat &amp; Masuk</b>. Atur mode dan timer, pilih room{" "}
        <b className="text-ink">terbuka</b> atau <b className="text-ink">privat</b>, lalu bagikan kode, link, atau QR.
      </>
    ),
  },
  {
    icon: "🔗",
    title: "Cara bergabung",
    body: (
      <>
        Tab <b className="text-ink">Gabung Room</b>: ketik kode, scan QR, atau buka link. Tanpa kode? Ketuk{" "}
        <b className="text-ink">🔍 Cari Lobi</b>.
      </>
    ),
  },
  {
    icon: "👤",
    title: "Punya akun (opsional)",
    body: (
      <>
        Main dulu sebagai tamu. Setelah game pertama, daftarkan perangkat sebagai akun agar skor 🏆 dan koin 🪙 tersimpan untuk
        Peringkat dan Toko. Maks. 3 akun per perangkat.
      </>
    ),
  },
];

/**
 * Pop-up sambutan di beranda: tiga langkah awal (buat room, cara bergabung, akun). Tampil otomatis
 * sekali pada kunjungan pertama; bisa dibuka lagi lewat tautan "Cara mulai". Esc, ketuk latar, atau
 * tombol menutupnya.
 */
export default function WelcomeModal({ open, onClose }: Props) {
  const okRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-sm animate-pop-in flex-col rounded-3xl bg-white p-5 shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="welcome-title" className="text-lg font-extrabold text-ink">
          👋 Selamat datang!
        </h2>
        <p className="mt-0.5 text-sm text-ink-soft">Sambung kata dari suku kata terakhir, bareng teman.</p>

        <ol className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-3 rounded-2xl bg-bg-end/60 p-3">
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-lg shadow-soft-sm"
              >
                {s.icon}
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-extrabold text-ink">
                  {i + 1}. {s.title}
                </p>
                <p className="mt-0.5 text-sm text-ink-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <button
          ref={okRef}
          onClick={onClose}
          className="sheen mt-3 min-h-[44px] w-full rounded-2xl bg-gradient-to-r from-accent-from to-accent-to py-3 font-bold text-ink shadow-soft-sm outline-none transition focus-visible:ring-4 focus-visible:ring-accent-deep/40 active:scale-95"
        >
          Mengerti, ayo main!
        </button>
        <p className="mt-2 text-center text-xs text-ink-soft">
          Buka lagi lewat <b className="text-ink">Cara mulai</b> di bawah halaman.
        </p>
      </div>
    </div>
  );
}
