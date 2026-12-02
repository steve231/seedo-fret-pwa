import { useEffect, useState } from "react";
import { Truck, Hash, Loader2, Eye, FileCheck2, FileX2 } from "lucide-react";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";

interface Vehicle {
  id: string;
  gabarit: string;
  carrosserie: string;
  capacity_weight_kg: number;
  license_plate: string | null;
  label: string | null;
  status: "pending" | "active" | "suspended";
  has_gps: boolean;
  photo_uploaded: boolean;
  registration_doc_uploaded: boolean;
}

const GABARIT_LABELS: Record<string, string> = {
  leger: "Léger (≤ 3,5t)",
  moyen: "Moyen (3,5t – 19t)",
  lourd: "Lourd (> 19t)",
};

function DocBadge({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${ok ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
      {ok ? <FileCheck2 className="h-2.5 w-2.5" /> : <FileX2 className="h-2.5 w-2.5" />} {label}
    </span>
  );
}

export default function CarrierVehicle() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api.get<Vehicle[]>(`/carriers/${user.id}/vehicles`).then(setVehicles).finally(() => setLoading(false));
  }, [user?.id]);

  const viewDocument = async (vehicleId: string, kind: "photo" | "registration") => {
    setViewing(`${vehicleId}-${kind}`);
    try {
      const blob = await api.getBlob(`/vehicles/${vehicleId}/documents/${kind}`);
      window.open(URL.createObjectURL(blob), "_blank");
    } finally {
      setViewing(null);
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
    <div className="space-y-4">
      <h2 className="font-bold text-slate-900 text-base" style={{ fontFamily: "Montserrat, sans-serif" }}>Mon véhicule</h2>
      <p className="text-xs text-slate-500 -mt-2">
        Informations fournies par votre gestionnaire de flotte — seul lui peut les modifier.
      </p>

      {vehicles.length === 0 ? (
        <p className="text-xs text-slate-400">Aucun véhicule enregistré pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {vehicles.map(v => (
            <div key={v.id} className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#0B2A4A] flex items-center justify-center shrink-0">
                  <Truck className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{v.label || `${v.carrosserie} ${v.capacity_weight_kg}kg`}</p>
                  <p className="text-[11px] text-slate-500">{GABARIT_LABELS[v.gabarit] ?? v.gabarit} • {v.carrosserie} • {v.capacity_weight_kg.toLocaleString("fr-FR")} kg</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5"><Hash className="h-3 w-3" /> {v.license_plate ?? "—"}</p>
                </div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  v.status === "active" ? "bg-emerald-50 text-emerald-600"
                  : v.status === "pending" ? "bg-amber-50 text-amber-600"
                  : "bg-red-50 text-red-600"
                }`}>
                  {v.status === "active" ? "Validé" : v.status === "pending" ? "En validation" : "Suspendu"}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100">
                <DocBadge label="Photo véhicule" ok={v.photo_uploaded} />
                {v.photo_uploaded && (
                  <button onClick={() => viewDocument(v.id, "photo")} disabled={viewing !== null}
                    className="flex items-center gap-1 text-[9px] font-semibold text-[#FF7A00]">
                    {viewing === `${v.id}-photo` ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <Eye className="h-2.5 w-2.5" />} Voir
                  </button>
                )}
                <DocBadge label="Carte grise" ok={v.registration_doc_uploaded} />
                {v.registration_doc_uploaded && (
                  <button onClick={() => viewDocument(v.id, "registration")} disabled={viewing !== null}
                    className="flex items-center gap-1 text-[9px] font-semibold text-[#FF7A00]">
                    {viewing === `${v.id}-registration` ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <Eye className="h-2.5 w-2.5" />} Voir
                  </button>
                )}
                {v.has_gps && <span className="text-[9px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full">Équipé GPS</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
