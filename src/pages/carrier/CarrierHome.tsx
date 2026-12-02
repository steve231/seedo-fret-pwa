import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ChevronRight, Loader2, Truck, MapPin } from "lucide-react";
import { api } from "../../lib/api";
import { formatFcfa } from "../../lib/pricing";
import { useAuth } from "../../state/AuthContext";
import { VehicleAvailabilityCard, type VehicleAvailability } from "../../components/VehicleAvailabilityCard";

const ACTIVE_STATUSES = new Set(["recherche", "transporteur_trouve", "en_route_chargement", "chargement", "en_transit", "arrive"]);

interface Order {
  id: string;
  status: string;
  origin_label: string;
  destination_label: string;
  price_final_fcfa: number;
  requires_carrier_confirmation: boolean;
  confirmed_at: string | null;
}

export default function CarrierHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [vehicles, setVehicles] = useState<VehicleAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedOnce = useRef(false);

  const load = () => {
    if (!user) return Promise.resolve();
    return Promise.all([
      api.get<Order[]>("/orders"),
      api.get<VehicleAvailability[]>(`/carriers/${user.id}/vehicles`),
    ])
      .then(([o, v]) => { setOrders(o); setVehicles(v); hasLoadedOnce.current = true; })
      .catch(err => { if (!hasLoadedOnce.current) setError(err instanceof Error ? err.message : "Chargement impossible."); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [user?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const current = orders.find(o => ACTIVE_STATUSES.has(o.status));
  const needsConfirmation = current && current.requires_carrier_confirmation && !current.confirmed_at;

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-slate-900 text-base" style={{ fontFamily: "Montserrat, sans-serif" }}>
        Bonjour, {user?.name?.split(" ")[0] ?? "transporteur"}
      </h2>

      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</div>
      )}

      {current ? (
        <button onClick={() => navigate(`/transporteur/mission/${current.id}`)}
          className="w-full text-left bg-gradient-to-br from-[#0B2A4A] to-[#14325C] rounded-3xl p-5 text-white relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-[#FF7A00]/20 rounded-full blur-2xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A00] mb-1">
                {needsConfirmation ? "Confirmation requise" : "Mission en cours"}
              </p>
              <p className="text-sm font-bold truncate">{current.origin_label} → {current.destination_label}</p>
              <p className="text-xs text-slate-300 mt-1">{formatFcfa(current.price_final_fcfa)}</p>
            </div>
            <ChevronRight className="h-5 w-5 text-white/70 shrink-0" />
          </div>
        </button>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 text-center">
          <Truck className="h-8 w-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-400">Aucune mission en cours pour le moment.</p>
        </div>
      )}

      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-[#FF7A00]" /> Mon véhicule
        </h3>
        {vehicles.length === 0 ? (
          <p className="text-xs text-slate-400">Aucun véhicule enregistré — contactez votre gestionnaire de flotte.</p>
        ) : (
          <div className="space-y-3">
            {vehicles.map(v => (
              <VehicleAvailabilityCard key={v.id} vehicle={v} onChange={load} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
