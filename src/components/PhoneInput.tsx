import { useEffect, useState } from "react";
import { getCountries, type Country } from "../lib/zones";
import { CALLING_CODES, countryFlagEmoji, splitPhone } from "../lib/phone";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Numéro de téléphone saisi comme pays (drapeau + indicatif, référentiel
 * des pays couverts) + numéro local — plutôt qu'un champ libre où taper
 * soi-même "+229" est une source d'erreurs de saisie.
 */
export function PhoneInput({ value, onChange }: PhoneInputProps) {
  const [countries, setCountries] = useState<Country[]>([]);
  const initial = splitPhone(value);
  const [countryCode, setCountryCode] = useState(initial.countryCode);
  const [localNumber, setLocalNumber] = useState(initial.localNumber);

  useEffect(() => {
    getCountries().then(setCountries).catch(() => {});
  }, []);

  const emit = (nextCountryCode: string, nextLocal: string) => {
    const callingCode = CALLING_CODES[nextCountryCode];
    onChange(callingCode ? `+${callingCode}${nextLocal}` : nextLocal);
  };

  return (
    <div className="flex gap-2">
      <select value={countryCode}
        onChange={e => { setCountryCode(e.target.value); emit(e.target.value, localNumber); }}
        className="w-[96px] shrink-0 bg-slate-50 border border-slate-200 rounded-xl px-2 py-2.5 text-sm font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none">
        {countries.map(c => (
          <option key={c.code} value={c.code}>
            {countryFlagEmoji(c.code)} +{CALLING_CODES[c.code] ?? "?"}
          </option>
        ))}
      </select>
      <input type="tel" required value={localNumber}
        onChange={e => {
          const digits = e.target.value.replace(/[^0-9]/g, "");
          setLocalNumber(digits);
          emit(countryCode, digits);
        }}
        placeholder="XX XX XX XX"
        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-[#FF7A00] outline-none" />
    </div>
  );
}
