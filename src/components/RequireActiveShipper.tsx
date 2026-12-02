import { Navigate } from "react-router";
import { useAuth } from "../state/AuthContext";
import { SuspendedScreen } from "./SuspendedScreen";

/** Comme RequireRole, mais bloque un expéditeur suspendu par l'admin
 * avec un écran de suspension (motif affiché) plutôt que de le laisser
 * utiliser l'espace expéditeur normalement. */
export function RequireActiveShipper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/connexion" replace />;
  if (user.role !== "shipper") return <Navigate to="/" replace />;
  if (user.shipperVerificationStatus === "suspended") {
    return <SuspendedScreen title="Compte expéditeur suspendu" reason={user.shipperSuspensionReason} />;
  }

  return <>{children}</>;
}
