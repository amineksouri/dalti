import { allAgencies, type Agency } from "./agencies";

export const UNIVERSAL_PASSWORD = "demo123";

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[éèêë]/g, "e")
    .replace(/[àâä]/g, "a")
    .replace(/[ïî]/g, "i")
    .replace(/[ùûü]/g, "u")
    .replace(/[ôö]/g, "o")
    .replace(/[ç]/g, "c")
    .replace(/[–—'`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Generated demo email for an agency, e.g.
 * "algeria-telecom-bab-ezzouar@demo.dz"
 */
export function emailForAgency(a: Agency): string {
  return `${slug(a.type)}-${slug(a.cityName)}@demo.dz`;
}

export interface AgencyAccount {
  agencyId: string;
  agencyName: string;
  email: string;
  password: string;
}

export function accountForAgencyId(id: string): AgencyAccount | null {
  const a = allAgencies.find((x) => x.id === id);
  if (!a) return null;
  return {
    agencyId: a.id,
    agencyName: a.name,
    email: emailForAgency(a),
    password: UNIVERSAL_PASSWORD,
  };
}
