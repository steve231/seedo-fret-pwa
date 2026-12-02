import { useEffect, useState } from "react";
import { Building2, User, Mail, Phone, MapPin, Clock3, Loader2, Pencil, Check, X } from "lucide-react";
import { api, ApiError } from "../../lib/api";
import { SuspendControl } from "../../components/admin/SuspendControl";
import type { AccountType } from "../../state/AuthContext";

interface Shipper {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  city: string | null;
  account_type: AccountType;
  payment_terms_days: number;
  verification_status: "not_applicable" | "pending" | "verified" | "suspended";
  suspension_reason: string | null;
  created_at: string;
}

interface EditForm {
  full_name: string;
  email: string;
  city: string;
  account_type: AccountType;
  payment_terms_days: string;
}

function ShipperCard({ shipper, onSave, onSuspend, onReactivate, error }: {
  shipper: Shipper;
  onSave: (form: EditForm) => Promise<void>;
  onSuspend: (reason: string) => Promise<void>;
  onReactivate: () => Promise<void>;
  error?: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditForm>({
    full_name: shipper.full_name,
    email: shipper.email ?? "",
    city: shipper.city ?? "",
    account_type: shipper.account_type,
    payment_terms_days: String(shipper.payment_terms_days),
  });
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    setForm({
      full_name: shipper.full_name,
      email: shipper.email ?? "",
      city: shipper.city ?? "",
      account_type: shipper.account_type,
      payment_terms_days: String(shipper.payment_terms_days),
    });
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    try { await onSave(form); setEditing(false); } finally { setSaving(false); }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-start gap-3">
      <div className="w-11 h-11 rounded-xl bg-[#0B2A4A] flex items-center justify-center shrink-0">
        {shipper.account_type === "business" ? <Building2 className="h-5 w-5 text-white" /> : <User className="h-5 w-5 text-white" />}
      </div>
      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="space-y-2">
            <input type="text" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              placeholder="Nom complet"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none" />
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="Email"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none" />
            <input type="text" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
              placeholder="Ville"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none" />
            <div className="grid grid-cols-2 gap-2">
              {(["individual", "business"] as const).map(t => (
                <button key={t} type="button" onClick={() => setForm(f => ({ ...f, account_type: t }))}
                  className={`py-2 rounded-xl text-xs font-bold border-2 transition ${form.account_type === t ? "border-[#FF7A00] bg-orange-50 text-[#FF7A00]" : "border-slate-200 text-slate-500"}`}>
                  {t === "individual" ? "Individuel" : "Entreprise"}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 mb-1">Délai de paiement (jours, 0 = immédiat)</label>
              <input type="number" min={0} value={form.payment_terms_days}
                onChange={e => setForm(f => ({ ...f, payment_terms_days: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none" />
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={() => setEditing(false)} disabled={saving}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-500 border border-slate-200 rounded-xl py-2">
                <X className="h-3.5 w-3.5" /> Annuler
              </button>
              <button onClick={save} disabled={saving}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-[#FF7A00] rounded-xl py-2 disabled:opacity-60">
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Enregistrer
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{shipper.full_name}</p>
                <span className="text-[9px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full shrink-0">
                  {shipper.account_type === "business" ? "Entreprise" : "Individuel"}
                </span>
              </div>
              <button onClick={startEditing} className="flex items-center gap-1 text-[10px] font-bold text-[#FF7A00] shrink-0">
                <Pencil className="h-3 w-3" /> Modifier
              </button>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-1"><Phone className="h-3 w-3" /> {shipper.phone}</p>
            {shipper.email && <p className="text-[11px] text-slate-500 flex items-center gap-1.5"><Mail className="h-3 w-3" /> {shipper.email}</p>}
            {shipper.city && <p className="text-[11px] text-slate-500 flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {shipper.city}</p>}
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-1">
              <Clock3 className="h-3 w-3" />
              {shipper.payment_terms_days > 0 ? `Paiement différé : ${shipper.payment_terms_days} jours` : "Paiement immédiat"}
            </p>

            {shipper.verification_status === "suspended" && (
              <div className="mt-2 bg-red-50 border border-red-100 rounded-lg px-2.5 py-1.5">
                <p className="text-[9px] font-bold text-red-600 uppercase tracking-wider">Motif de suspension</p>
                <p className="text-[11px] text-red-700">{shipper.suspension_reason || "Aucun motif précisé."}</p>
              </div>
            )}

            {error && <p className="text-[10px] text-red-600 mt-2">{error}</p>}

            <div className="mt-3">
              <SuspendControl suspended={shipper.verification_status === "suspended"} onSuspend={onSuspend} onReactivate={onReactivate} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminShippers() {
  const [active, setActive] = useState<Shipper[]>([]);
  const [suspended, setSuspended] = useState<Shipper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [a, s] = await Promise.all([
        api.get<Shipper[]>("/admin/shippers?status=active"),
        api.get<Shipper[]>("/admin/shippers?status=suspended"),
      ]);
      setActive(a);
      setSuspended(s);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (id: string, form: EditForm) => {
    setActionErrors(prev => ({ ...prev, [id]: "" }));
    try {
      await api.patch(`/admin/shippers/${id}`, {
        full_name: form.full_name,
        email: form.email || null,
        city: form.city || null,
        account_type: form.account_type,
        payment_terms_days: Number(form.payment_terms_days) || 0,
      });
      await load();
    } catch (err) {
      setActionErrors(prev => ({ ...prev, [id]: err instanceof ApiError ? err.message : "Mise à jour impossible." }));
    }
  };

  const setStatus = async (id: string, status: "active" | "suspended", reason?: string) => {
    setActionErrors(prev => ({ ...prev, [id]: "" }));
    try {
      await api.patch(`/admin/shippers/${id}/status`, { status, reason });
      await load();
    } catch (err) {
      setActionErrors(prev => ({ ...prev, [id]: err instanceof ApiError ? err.message : "Action impossible." }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-bold text-slate-900 text-base" style={{ fontFamily: "Montserrat, sans-serif" }}>Expéditeurs</h2>
        <p className="text-xs text-slate-500 mt-0.5">Consultez, modifiez (délai de paiement, coordonnées) ou suspendez un compte expéditeur.</p>
      </div>

      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</div>
      )}

      <div>
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">Actifs ({active.length})</h3>
        {active.length === 0 ? (
          <p className="text-xs text-slate-400">Aucun expéditeur pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {active.map(s => (
              <ShipperCard key={s.id} shipper={s} error={actionErrors[s.id]}
                onSave={form => save(s.id, form)}
                onSuspend={reason => setStatus(s.id, "suspended", reason)}
                onReactivate={() => setStatus(s.id, "active")} />
            ))}
          </div>
        )}
      </div>

      {suspended.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">Suspendus ({suspended.length})</h3>
          <div className="space-y-3">
            {suspended.map(s => (
              <ShipperCard key={s.id} shipper={s} error={actionErrors[s.id]}
                onSave={form => save(s.id, form)}
                onSuspend={reason => setStatus(s.id, "suspended", reason)}
                onReactivate={() => setStatus(s.id, "active")} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
