import { wilayas } from "./wilayas";

export interface Agency {
  id: string;
  name: string;
  type: string;
  address: string;
  cityName: string;
  wilayaId: number;
  wilayaName: string;
  currentNumber: number;
  queueNumbers: number[];
  status: "open" | "closed" | "paused";
}

// Realistic mix of agency categories. Order matters: ensures every city
// gets a diverse set covering the 12 most common service types.
const baseAgencyTypes: { type: string; nameTemplate: (city: string) => string }[] = [
  { type: "Algérie Poste", nameTemplate: (c) => `Algérie Poste – Agence Centrale ${c}` },
  { type: "Algérie Télécom", nameTemplate: (c) => `Algérie Télécom – Agence Commerciale ${c}` },
  { type: "Ooredoo", nameTemplate: (c) => `Ooredoo – Espace Service ${c}` },
  { type: "Mobilis", nameTemplate: (c) => `Mobilis – Agence ${c}` },
  { type: "Djezzy", nameTemplate: (c) => `Djezzy – Service Client ${c}` },
  { type: "Public Hospital", nameTemplate: (c) => `Hôpital Public de ${c}` },
  { type: "Public Clinic", nameTemplate: (c) => `Clinique Publique ${c}` },
  { type: "Private Clinic", nameTemplate: (c) => `Clinique Privée El Amel – ${c}` },
  { type: "CPA Bank", nameTemplate: (c) => `CPA – Agence ${c}` },
  { type: "BNA Bank", nameTemplate: (c) => `BNA – Agence ${c}` },
  { type: "BEA Bank", nameTemplate: (c) => `BEA – Agence ${c}` },
  { type: "BADR Bank", nameTemplate: (c) => `BADR – Agence ${c}` },
  { type: "Insurance Office", nameTemplate: (c) => `SAA Assurances – ${c}` },
  { type: "CNAS Office", nameTemplate: (c) => `CNAS – Antenne ${c}` },
  { type: "CASNOS Office", nameTemplate: (c) => `CASNOS – Bureau ${c}` },
  { type: "Municipality Service Center", nameTemplate: (c) => `APC ${c} – Service État Civil` },
  { type: "Water Utility Office", nameTemplate: (c) => `ADE – Agence ${c}` },
  { type: "Electricity Office", nameTemplate: (c) => `Sonelgaz – Agence ${c}` },
  { type: "Transport Office", nameTemplate: (c) => `Gare Routière ${c} – Billetterie` },
  { type: "Administrative Service Office", nameTemplate: (c) => `Daïra de ${c} – Guichet` },
];

function generateAgenciesForCity(
  wilayaId: number,
  wilayaName: string,
  city: string,
  cityIndex: number
): Agency[] {
  const agencies: Agency[] = [];
  // Generate at least 12 diverse agencies per city
  const count = baseAgencyTypes.length; // 20 categories
  for (let i = 0; i < count; i++) {
    const tpl = baseAgencyTypes[i];
    const id = `${wilayaId}-${cityIndex}-${i + 1}`;
    const queueStart = 100 + Math.floor(Math.random() * 50);
    const queueLen = 3 + Math.floor(Math.random() * 10);
    const queueNumbers: number[] = [];
    for (let j = 1; j <= queueLen; j++) queueNumbers.push(queueStart + j);
    agencies.push({
      id,
      name: tpl.nameTemplate(city),
      type: tpl.type,
      address: `${city}, ${wilayaName}`,
      cityName: city,
      wilayaId,
      wilayaName,
      currentNumber: queueStart,
      queueNumbers,
      status: "open",
    });
  }
  return agencies;
}

export const allAgencies: Agency[] = wilayas.flatMap((w) =>
  w.cities.flatMap((city, idx) => generateAgenciesForCity(w.id, w.name, city, idx))
);

export function getAgenciesByWilayaAndCity(wilayaId: number, cityName: string): Agency[] {
  return allAgencies.filter((a) => a.wilayaId === wilayaId && a.cityName === cityName);
}

export function getAgencyById(id: string): Agency | undefined {
  return allAgencies.find((a) => a.id === id);
}
