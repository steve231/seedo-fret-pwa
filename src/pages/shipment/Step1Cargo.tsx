import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Package2, Truck, ArrowRight } from "lucide-react";
import { StepHeader } from "../../components/StepHeader";
import { useShipment } from "../../state/ShipmentContext";
import { CATEGORIES, dimensionVehicle, vehicleCount } from "../../lib/pricing";
import { FadeIn } from "../../components/FadeIn";

export default function Step1Cargo() {
  const navigate = useNavigate();
  const { draft, update } = useShipment();
  // Texte brut de l'input, distinct de draft.weight : permet de passer par
  // un champ vide ou un "12." intermédiaire pendant la saisie sans que
  // chaque frappe ne retombe sur une valeur par défaut forcée.
  const [weightText, setWeightText] = useState(String(draft.weight));

  const { type, capacity } = dimensionVehicle(draft.weight);
  const count = vehicleCount(draft.weight, capacity);

  return (
    <div className="space-y-4">
      <FadeIn className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <StepHeader icon={Package2} title="Que voulez-vous transporter ?" step={1} total={3} />

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Marchandise / Catégorie</label>
            <select value={draft.category} onChange={e => update({ category: e.target.value as typeof draft.category })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none">
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Poids (Tonnes)</label>
            <input type="number" value={weightText} min={0.5} max={40} step={0.5}
              onChange={e => {
                const text = e.target.value;
                setWeightText(text);
                const parsed = Number(text);
                if (text !== "" && !Number.isNaN(parsed) && parsed > 0) update({ weight: parsed });
              }}
              onBlur={() => {
                const parsed = Number(weightText);
                const clamped = weightText === "" || Number.isNaN(parsed) || parsed <= 0 ? 0.5 : Math.min(40, parsed);
                setWeightText(String(clamped));
                update({ weight: clamped });
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-[#FF7A00] outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Détails (optionnel)</label>
            <textarea value={draft.details} onChange={e => update({ details: e.target.value })}
              placeholder="Ex: fragile, prévenir avant arrivée, colis empilables…" rows={3}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none resize-none" />
            <p className="text-[10px] text-slate-400 mt-1">Visible par le transporteur qui prendra en charge votre course.</p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={type}
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
              className="bg-blue-50 border border-blue-100 p-2.5 rounded-xl flex items-center justify-between text-xs text-blue-900">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="font-bold text-[11px]">{type}</p>
                  <p className="text-[10px] text-blue-700">Dimensionnement : {count} véhicule{count > 1 ? "s" : ""} requis</p>
                </div>
              </div>
              <span className="bg-blue-600 text-white font-bold text-[9px] px-2 py-0.5 rounded-full shrink-0">Auto</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </FadeIn>

      <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/nouvelle-demande/trajet")}
        className="w-full bg-[#FF7A00] hover:bg-[#ff8c1a] text-white font-bold py-3.5 rounded-2xl shadow-lg transition flex items-center justify-center gap-2 text-sm">
        Suivant : Itinéraire & option <ArrowRight className="h-4 w-4" />
      </motion.button>
    </div>
  );
}
