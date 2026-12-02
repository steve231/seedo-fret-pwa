import { useState } from "react";
import { MapPin, Loader2 } from "lucide-react";
import { Toggle } from "./Toggle";
import { PlaceAutocomplete } from "./PlaceAutocomplete";
import { api, ApiError } from "../lib/api";

export interface VehicleAvailability {
  id: string;
  label: string | null;
  carrosserie: string;
  capacity_weight_kg: number;
  is_available: boolean;
  position_label: string | null;
}

interface VehicleAvailabilityCardProps {
  vehicle: VehicleAvailability;
  /** Recharge la liste parente après une mise à jour réussie. */
  onChange: () => void;
}

/**
 * Bascule disponible/indisponible + position actuelle d'un véhicule —
 * partagée entre l'espace transporteur et l'espace gestionnaire de
 * flotte : l'un ou l'autre peut l'actionner, et ça se reflète aussitôt
 * des deux côtés (même état en base, pas de synchronisation à gérer).
 */
export function VehicleAvailabilityCard({ vehicle, onChange }: VehicleAvailabilityCardProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleAvailability = async () => {
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/vehicles/${vehicle.id}/availability`, { is_available: !vehicle.is_available });
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Action impossible.");
    } finally {
      setSaving(false);
    }
  };

  const updatePosition = async (place: { label: string; lat: number; lng: number }) => {
    setError(null);
    try {
      await api.patch(`/vehicles/${vehicle.id}/position`, {
        position_label: place.label, position_lat: place.lat, position_lng: place.lng,
      });
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Action impossible.");
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 truncate">
            {vehicle.label || `${vehicle.carrosserie} ${vehicle.capacity_weight_kg}kg`}
          </p>
          <p className={`text-[10px] font-semibold mt-0.5 ${vehicle.is_available ? "text-emerald-600" : "text-slate-400"}`}>
            {vehicle.is_available ? "Disponible" : "Indisponible"}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
          <Toggle checked={vehicle.is_available} onChange={toggleAvailability} disabled={saving} />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 mb-1">
          <MapPin className="h-3 w-3 text-emerald-500" /> Position actuelle
        </label>
        <PlaceAutocomplete
          value={vehicle.position_label ?? ""}
          placeholder="Indiquer la position actuelle"
          dotClassName="bg-emerald-500"
          onSelect={updatePosition}
        />
      </div>

      {error && <p className="text-[10px] text-red-600">{error}</p>}
    </div>
  );
}
