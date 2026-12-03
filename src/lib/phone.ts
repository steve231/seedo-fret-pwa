// Indicatifs téléphoniques des pays couverts (référentiel countries/zones) —
// pas de table dédiée côté backend, juste une petite table de correspondance
// client, étendue au fil de l'expansion géographique.
export const CALLING_CODES: Record<string, string> = {
  BJ: "229",
  CI: "225",
  TG: "228",
  GH: "233",
  NG: "234",
  BF: "226",
  NE: "227",
  ML: "223",
  SN: "221",
};

/** Emoji drapeau à partir d'un code pays ISO 3166-1 alpha-2 (ex: "BJ" → 🇧🇯). */
export function countryFlagEmoji(isoCode: string): string {
  return isoCode
    .toUpperCase()
    .replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

/** Découpe un numéro stocké (ex: "+22912345678") en pays + reste local, pour pré-remplir un PhoneInput. */
export function splitPhone(value: string): { countryCode: string; localNumber: string } {
  for (const [countryCode, callingCode] of Object.entries(CALLING_CODES)) {
    if (value.startsWith(`+${callingCode}`)) {
      return { countryCode, localNumber: value.slice(callingCode.length + 1) };
    }
  }
  return { countryCode: "BJ", localNumber: value.replace(/^\+/, "") };
}
