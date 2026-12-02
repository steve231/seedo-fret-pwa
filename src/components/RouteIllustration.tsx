import { motion } from "motion/react";
import { Package, Truck as TruckIcon } from "lucide-react";

/** Petite illustration décorative (pas de dépendance à une image externe) :
 * un point orange qui parcourt en boucle une ligne en pointillés entre
 * un colis et un camion — évoque le trajet sans texte supplémentaire. */
export function RouteIllustration() {
  return (
    <div className="flex items-center gap-2 opacity-90">
      <Package className="h-4 w-4 text-white/70 shrink-0" />
      <svg viewBox="0 0 120 8" className="flex-1 h-2" preserveAspectRatio="none">
        <line x1="2" y1="4" x2="118" y2="4" stroke="white" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="3 5" />
        <motion.circle
          cy="4" r="3" fill="#FF7A00"
          animate={{ cx: [4, 116] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
        />
      </svg>
      <TruckIcon className="h-4 w-4 text-[#FF7A00] shrink-0" />
    </div>
  );
}
