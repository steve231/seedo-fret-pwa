import { useEffect, useRef, useState } from "react";
import { Loader2, CalendarClock } from "lucide-react";
import { api } from "../../lib/api";
import { VehicleAvailabilityCard, type VehicleAvailability } from "../../components/VehicleAvailabilityCard";

interface Carrier {
  id: string;
  full_name: string;
}

interface CarrierWithVehicles extends Carrier {
  vehicles: VehicleAvailability[];
}

/**
 * Disponibilité simplifiée : une bascule par véhicule (plus de créneau à
 * programmer), modifiable ici par le gestionnaire ou directement par le
 * transporteur depuis son propre espace — même état, visible des deux côtés.
 */
export default function FleetAvailability() {
  const [carriers, setCarriers] = useState<CarrierWithVehicles[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedOnce = useRef(false);

  const load = async () => {
    setError(null);
    try {
      const list = await api.get<Carrier[]>("/carriers");
      const withVehicles = await Promise.all(
        list.map(async c => ({ ...c, vehicles: await api.get<VehicleAvailability[]>(`/carriers/${c.id}/vehicles`) })),
      );
      setCarriers(withVehicles);
      hasLoadedOnce.current = true;
    } catch (err) {
      if (!hasLoadedOnce.current) setError(err instanceof Error ? err.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const carriersWithVehicles = carriers.filter(c => c.vehicles.length > 0);

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-slate-900 text-base flex items-center gap-2" style={{ fontFamily: "Montserrat, sans-serif" }}>
        <CalendarClock className="h-5 w-5 text-[#FF7A00]" /> Disponibilité
      </h2>
      <p className="text-xs text-slate-500 -mt-2">
        Activez un véhicule quand il est prêt à prendre une course — vos transporteurs peuvent aussi le faire eux-mêmes depuis leur espace.
      </p>

      {error && (
        <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</div>
      )}

      {carriersWithVehicles.length === 0 ? (
        <p className="text-xs text-slate-400">Aucun véhicule validé pour le moment — faites valider un véhicule par l'admin avant de déclarer une disponibilité.</p>
      ) : (
        <div className="space-y-5">
          {carriersWithVehicles.map(c => (
            <div key={c.id}>
              <p className="text-xs font-bold text-slate-700 mb-2">{c.full_name}</p>
              <div className="space-y-3">
                {c.vehicles.map(v => (
                  <VehicleAvailabilityCard key={v.id} vehicle={v} onChange={load} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
