"use client";

import { useCallback, useEffect, useState } from "react";
import { listOpenRooms, type OpenRoom } from "@/lib/gameActions";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Dipanggil saat pemain memilih room; pemanggil yang menjalankan proses gabung. */
  onJoin: (code: string) => void;
  /** Mengunci tombol Gabung saat proses gabung berjalan. */
  busy?: boolean;
}

const REFRESH_MS = 5000;

/**
 * Find Lobby: daftar room terbuka (host aktif, masih di lobi, belum penuh) agar pemain bisa
 * langsung masuk tanpa kode. Daftar diperbarui tiap 5 detik selama modal terbuka.
 */
export default function FindLobbyModal({ open, onClose, onJoin, busy }: Props) {
  const [rooms, setRooms] = useState<OpenRoom[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      setRooms(await listOpenRooms());
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    setRooms(null);
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => clearInterval(t);
  }, [open, load]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Cari lobi"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-sm animate-pop-in flex-col rounded-3xl bg-white p-5 shadow-soft"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-ink">🔍 Cari Lobi</h2>
          <button
            onClick={load}
            className="min-h-[44px] rounded-xl bg-bg-end px-3 text-xs font-bold text-ink transition active:scale-95"
            aria-label="Muat ulang daftar lobi"
          >
            ↻ Muat ulang
          </button>
        </div>
        <p className="mt-0.5 text-xs text-ink-soft">Lobi terbuka yang belum mulai. Diperbarui otomatis.</p>

        <div className="mt-3 min-h-[120px] flex-1 overflow-y-auto overscroll-contain">
          {error && rooms === null ? (
            <p className="py-8 text-center text-sm font-medium text-coral-text" role="alert">
              Gagal memuat daftar lobi. Coba muat ulang.
            </p>
          ) : rooms === null ? (
            <p className="animate-pulse-soft py-8 text-center text-sm text-ink-soft">Mencari lobi…</p>
          ) : rooms.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-soft">
              Belum ada lobi terbuka. Buat room sendiri, atau minta kode dari temanmu.
            </p>
          ) : (
            <ul className="space-y-2">
              {rooms.map((r) => (
                <li key={r.code} className="flex items-center gap-3 rounded-2xl bg-bg-end/60 p-3">
                  <span className="text-2xl" aria-hidden>
                    {r.host_avatar}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-ink">Lobi {r.host_name}</p>
                    <p className="text-xs text-ink-soft">
                      👥 {r.player_count}/16 · {r.mode === "team" ? "Tim" : "FFA"} · {r.timer_seconds} dtk · ❤️ {r.max_lives}
                    </p>
                  </div>
                  <button
                    onClick={() => onJoin(r.code)}
                    disabled={busy}
                    className="sheen min-h-[44px] shrink-0 rounded-xl bg-gradient-to-r from-accent-from to-accent-to px-4 text-sm font-bold text-ink shadow-soft-sm transition active:scale-95 disabled:opacity-50"
                  >
                    Gabung
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-3 min-h-[44px] w-full rounded-2xl bg-bg-end text-sm font-bold text-ink transition active:scale-95"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
