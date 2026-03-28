export interface AgencyAccount {
  agencyId: string;
  agencyName: string;
  email: string;
  password: string;
}

// Generate mock accounts for the first few agencies of select wilayas
import { allAgencies } from "./agencies";

function generateEmail(name: string): string {
  return name
    .toLowerCase()
    .replace(/[éèê]/g, "e")
    .replace(/[àâ]/g, "a")
    .replace(/[ïî]/g, "i")
    .replace(/[ùû]/g, "u")
    .replace(/[ô]/g, "o")
    .replace(/[ç]/g, "c")
    .replace(/\s+/g, ".")
    .replace(/[–—]/g, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+|\.+$/g, "")
    + "@dalti.dz";
}

// Create accounts for first 3 agencies per wilaya (up to first 10 wilayas)
export const agencyAccounts: AgencyAccount[] = allAgencies
  .filter((_, i) => i % 10 < 3) // first 3 of each wilaya's 10
  .slice(0, 30) // cap at 30 accounts
  .map((a) => ({
    agencyId: a.id,
    agencyName: a.name,
    email: generateEmail(a.name),
    password: "demo123",
  }));

export function authenticateAgency(email: string, password: string): AgencyAccount | null {
  return agencyAccounts.find((a) => a.email === email && a.password === password) ?? null;
}
