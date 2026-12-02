import { useNavigate } from "react-router";
import { Ban, LogOut } from "lucide-react";
import { useAuth } from "../state/AuthContext";

interface SuspendedScreenProps {
  title: string;
  reason?: string | null;
}

/** Écran bloquant affiché à un compte suspendu (gestionnaire de flotte,
 * transporteur, expéditeur) — distinct de l'écran "en attente de
 * validation" : le motif fourni par l'admin est toujours affiché. */
export function SuspendedScreen({ title, reason }: SuspendedScreenProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/connexion", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-slate-50">
      <div className="max-w-sm text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto">
          <Ban className="h-10 w-10 text-red-500" />
        </div>
        <div>
          <h2 className="font-extrabold text-slate-900 text-lg" style={{ fontFamily: "Montserrat, sans-serif" }}>
            {title}
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Votre compte a été suspendu par l'équipe SEEDO. Contactez le support si vous pensez qu'il s'agit d'une erreur.
          </p>
          <div className="mt-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-left">
            <p className="text-[10px] font-bold text-red-600 uppercase tracking-wider mb-1">Motif</p>
            <p className="text-sm text-red-700">{reason || "Aucun motif précisé."}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 border border-slate-200 bg-white rounded-2xl px-5 py-3">
          <LogOut className="h-4 w-4" /> Déconnexion
        </button>
      </div>
    </div>
  );
}
