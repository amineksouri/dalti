import { allAgencies, type Agency } from "./agencies";

export interface AgencyAccount {
  agencyId: string;
  agencyName: string;
  email: string;
  password: string;
}

const UNIVERSAL_PASSWORD = "demo123";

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
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+|\.+$/g, "");
}

function emailFor(a: Agency): string {
  // Short, predictable form: <type>.<city>.<id>@dalti.dz (id keeps it unique)
  return `${slug(a.type)}.${slug(a.cityName)}.${a.id}@dalti.dz`;
}

// Build a lookup so ANY agency can be logged into with the universal password.
const emailToAgencyId = new Map<string, string>();
export const agencyAccounts: AgencyAccount[] = allAgencies.map((a) => {
  const email = emailFor(a);
  emailToAgencyId.set(email.toLowerCase(), a.id);
  return {
    agencyId: a.id,
    agencyName: a.name,
    email,
    password: UNIVERSAL_PASSWORD,
  };
});

// Highlighted demo accounts for major wilayas (used in the login UI hint).
const FAMOUS_WILAYA_IDS = [16, 9, 15, 6, 31, 25, 13, 19, 23, 5, 22, 21, 27, 35, 47, 30];
export const featuredAccounts: AgencyAccount[] = FAMOUS_WILAYA_IDS.flatMap((wid) => {
  const wAgencies = allAgencies.filter((a) => a.wilayaId === wid).slice(0, 2);
  return wAgencies.map((a) => ({
    agencyId: a.id,
    agencyName: a.name,
    email: emailFor(a),
    password: UNIVERSAL_PASSWORD,
  }));
});

export function authenticateAgency(email: string, password: string): AgencyAccount | null {
  if (password !== UNIVERSAL_PASSWORD) return null;
  const id = emailToAgencyId.get(email.trim().toLowerCase());
  if (!id) return null;
  const agency = allAgencies.find((a) => a.id === id);
  if (!agency) return null;
  return { agencyId: agency.id, agencyName: agency.name, email: email.trim().toLowerCase(), password };
}

export { UNIVERSAL_PASSWORD };
