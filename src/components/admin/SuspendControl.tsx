import { useState } from "react";
import { Ban, Check, Loader2 } from "lucide-react";

interface SuspendControlProps {
  suspended: boolean;
  onSuspend: (reason: string) => Promise<void>;
  onReactivate: () => Promise<void>;
}

/** Bouton Suspendre/Réactiver partagé par les écrans admin — exige
 * toujours un motif écrit avant de confirmer une suspension. */
export function SuspendControl({ suspended, onSuspend, onReactivate }: SuspendControlProps) {
  const [prompting, setPrompting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  if (suspended) {
    return (
      <button onClick={async () => { setBusy(true); try { await onReactivate(); } finally { setBusy(false); } }} disabled={busy}
        className="flex items-center gap-1.5 bg-[#FF7A00] hover:bg-[#ff8c1a] text-white text-xs font-bold px-3 py-1.5 rounded-xl transition">
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Réactiver
      </button>
    );
  }

  if (prompting) {
    return (
      <div className="w-full space-y-2 mt-1">
        <textarea value={reason} onChange={e => setReason(e.target.value)} rows={2}
          placeholder="Motif de la suspension (obligatoire)"
          className="w-full bg-white border border-red-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-red-300 outline-none resize-none" />
        <div className="flex gap-2">
          <button onClick={() => { setPrompting(false); setReason(""); }} disabled={busy}
            className="flex-1 text-xs font-bold text-slate-500 border border-slate-200 rounded-xl py-1.5">
            Annuler
          </button>
          <button
            onClick={async () => {
              if (!reason.trim()) return;
              setBusy(true);
              try { await onSuspend(reason.trim()); setPrompting(false); setReason(""); } finally { setBusy(false); }
            }}
            disabled={busy || !reason.trim()}
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-red-500 rounded-xl py-1.5 disabled:opacity-50">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Confirmer la suspension
          </button>
        </div>
      </div>
    );
  }

  return (
    <button onClick={() => setPrompting(true)}
      className="flex items-center gap-1.5 bg-white border border-red-200 text-red-500 text-xs font-bold px-3 py-1.5 rounded-xl transition">
      <Ban className="h-3.5 w-3.5" /> Suspendre
    </button>
  );
}
