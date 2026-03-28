export interface Agency {
  id: string;
  name: string;
  type: string;
  address: string;
  cityName: string;
  wilayaId: number;
  currentNumber: number;
  queueNumbers: number[];
  status: "open" | "closed" | "paused";
}

const agencyTypes = [
  "Algérie Poste",
  "Algérie Télécom",
  "CPA Bank",
  "BNA Bank",
  "BEA Bank",
  "Public Hospital",
  "Municipality Service Center",
  "Water Utility Office",
  "Electricity Office",
  "Insurance Office",
];

function generateAgenciesForWilaya(wilayaId: number, wilayaName: string, cities: string[]): Agency[] {
  const agencies: Agency[] = [];
  for (let i = 0; i < agencyTypes.length; i++) {
    const city = cities[i % cities.length];
    const type = agencyTypes[i];
    const id = `${wilayaId}-${i + 1}`;
    const queueStart = 100 + Math.floor(Math.random() * 50);
    const queueLen = 5 + Math.floor(Math.random() * 10);
    const currentNum = queueStart;
    const queueNumbers: number[] = [];
    for (let j = 1; j <= queueLen; j++) {
      queueNumbers.push(queueStart + j);
    }
    agencies.push({
      id,
      name: `${type} – ${city}`,
      type,
      address: `${city}, ${wilayaName}`,
      cityName: city,
      wilayaId,
      currentNumber: currentNum,
      queueNumbers,
      status: "open",
    });
  }
  return agencies;
}

import { wilayas } from "./wilayas";

export const allAgencies: Agency[] = wilayas.flatMap((w) =>
  generateAgenciesForWilaya(w.id, w.name, w.cities)
);

export function getAgenciesByWilayaAndCity(wilayaId: number, cityName: string): Agency[] {
  return allAgencies.filter((a) => a.wilayaId === wilayaId && a.cityName === cityName);
}

export function getAgencyById(id: string): Agency | undefined {
  return allAgencies.find((a) => a.id === id);
}
