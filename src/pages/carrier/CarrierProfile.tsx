import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { User, Phone, MapPin, Star, LogOut, Loader2, Globe2 } from "lucide-react";
import { api } from "../../lib/api";
import { useAuth } from "../../state/AuthContext";
import { countryFlagEmoji } from "../../lib/phone";

interface CoverageZone {
  id: string;
  zone_type: "country" | "corridor";
  country_code: string | null;
  origin_hub_name: string | null;
  destination_hub_name: string | null;
}

interface CarrierProfileData {
  full_name: string;
  phone: string;
  city: string | null;
  rating: number;
  total_trips: number;
  coverage_zones: CoverageZone[];
}

export default function CarrierProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CarrierProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get<CarrierProfileData>(`/carriers/${user.id}`).then(setProfile).finally(() => setLoading(false));
  }, [user?.id]);

  const handleLogout = async () => {
    await logout();
    navigate("/connexion-transporteur", { replace: true });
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
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
        <div className="w-14 h-14 rounded-full bg-[#0B2A4A] flex items-center justify-center shrink-0">
          <User className="h-7 w-7 text-white" />
        </div>
        <div>
          <h2 className="font-bold text-slate-900 text-sm" style={{ fontFamily: "Montserrat, sans-serif" }}>
            {profile?.full_name ?? user?.name}
          </h2>
          <p className="text-xs font-bold text-amber-500 flex items-center gap-1 mt-0.5">
            <Star className="h-3.5 w-3.5 fill-amber-500" /> {profile?.rating ?? "—"} • {profile?.total_trips ?? 0} missions
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y divide-slate-100">
        <div className="flex items-center gap-3 px-4 py-3">
          <Phone className="h-4 w-4 text-[#FF7A00] shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-slate-400">Téléphone</p>
            <p className="text-xs font-semibold text-slate-800">{profile?.phone ?? user?.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-3">
          <MapPin className="h-4 w-4 text-[#FF7A00] shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-slate-400">Ville</p>
            <p className="text-xs font-semibold text-slate-800">{profile?.city ?? "—"}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <p className="text-xs font-bold text-slate-900 flex items-center gap-2 mb-2.5">
          <Globe2 className="h-4 w-4 text-[#FF7A00]" /> Zone d'action
        </p>
        {!profile || profile.coverage_zones.length === 0 ? (
          <p className="text-xs text-slate-400">Aucune zone déclarée.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {profile.coverage_zones.map(z => (
              <span key={z.id} className="text-[10px] font-semibold bg-orange-50 text-[#FF7A00] px-2.5 py-1 rounded-full">
                {z.zone_type === "country"
                  ? `${countryFlagEmoji(z.country_code ?? "")} ${z.country_code}`
                  : `${z.origin_hub_name ?? "?"} ↔ ${z.destination_hub_name ?? "?"}`}
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="text-[10px] text-slate-400 text-center px-4">
        Vos informations sont gérées par votre gestionnaire de flotte — contactez-le pour toute correction.
      </p>

      <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-sm font-bold text-red-500 bg-white border border-red-100 rounded-2xl py-3">
        <LogOut className="h-4 w-4" /> Déconnexion
      </button>
    </div>
  );
}
