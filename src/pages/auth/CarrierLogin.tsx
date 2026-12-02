import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { LogIn, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import { AuthLayout } from "../../components/AuthLayout";
import { PhoneInput } from "../../components/PhoneInput";
import { useAuth, roleHome } from "../../state/AuthContext";

/** Connexion transporteur — téléphone + code PIN fixé par son
 * gestionnaire de flotte. Un transporteur ne crée jamais son propre
 * compte : il est enregistré par son gestionnaire, qui lui communique
 * son PIN de connexion. */
export default function CarrierLogin() {
  const navigate = useNavigate();
  const { loginCarrier } = useAuth();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await loginCarrier(phone, pin);
    setSubmitting(false);
    if (!result.ok || !result.user) {
      setError(result.error ?? "Connexion impossible.");
      return;
    }
    navigate(roleHome(result.user.role), { replace: true });
  };

  return (
    <AuthLayout>
      <h2 className="font-extrabold text-slate-900 text-lg mb-1" style={{ fontFamily: "Montserrat, sans-serif" }}>
        Connexion transporteur
      </h2>
      <p className="text-xs text-slate-500 mb-5">
        Utilisez le numéro de téléphone et le code PIN communiqués par votre gestionnaire de flotte.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Téléphone</label>
          <PhoneInput value={phone} onChange={setPhone} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Code PIN</label>
          <div className="relative">
            <input type={showPin ? "text" : "password"} required inputMode="numeric" value={pin}
              onChange={e => setPin(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="••••"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 pr-10 text-sm font-medium tracking-widest focus:ring-2 focus:ring-[#FF7A00] outline-none" />
            <button type="button" onClick={() => setShowPin(v => !v)} className="absolute right-3 top-2.5 text-slate-400">
              {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <button type="submit" disabled={submitting}
          className="w-full bg-[#FF7A00] hover:bg-[#ff8c1a] disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 text-sm">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Se connecter
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 mt-5">
        Vous êtes expéditeur ou gestionnaire de flotte ? <Link to="/connexion" className="font-bold text-[#FF7A00]">Connexion classique</Link>
      </p>
    </AuthLayout>
  );
}
