import { Navigate } from "react-router";
import { useAuth } from "../state/AuthContext";
import { SuspendedScreen } from "./SuspendedScreen";

/** Comme RequireRole, mais bloque un transporteur suspendu par l'admin
 * avec un écran de suspension (motif affiché) plutôt que de le laisser
 * utiliser son espace normalement. */
export function RequireActiveCarrier({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/connexion-transporteur" replace />;
  if (user.role !== "carrier") return <Navigate to="/" replace />;
  if (user.carrierStatus === "suspended") {
    return <SuspendedScreen title="Compte transporteur suspendu" reason={user.carrierSuspensionReason} />;
  }

  return <>{children}</>;
}
