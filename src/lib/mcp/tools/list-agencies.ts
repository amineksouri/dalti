import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { allAgencies } from "../../../data/agencies";

export default defineTool({
  name: "list_agencies",
  title: "List agencies",
  description: "List DALTI agencies, optionally filtered by wilaya name, city name, and/or agency type (e.g. 'Algérie Poste', 'CPA Bank'). Returns the first 50 matches with live queue info.",
  inputSchema: {
    wilaya: z.string().optional().describe("Wilaya (province) name filter, case-insensitive substring."),
    city: z.string().optional().describe("City / commune name filter, case-insensitive substring."),
    type: z.string().optional().describe("Agency type filter, case-insensitive substring."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ wilaya, city, type }) => {
    const w = wilaya?.toLowerCase();
    const c = city?.toLowerCase();
    const t = type?.toLowerCase();
    const results = allAgencies
      .filter((a) => (!w || a.wilayaName.toLowerCase().includes(w)))
      .filter((a) => (!c || a.cityName.toLowerCase().includes(c)))
      .filter((a) => (!t || a.type.toLowerCase().includes(t)))
      .slice(0, 50)
      .map((a) => ({
        id: a.id,
        name: a.name,
        type: a.type,
        address: a.address,
        wilaya: a.wilayaName,
        city: a.cityName,
        currentNumber: a.currentNumber,
        queueLength: a.queueNumbers.length,
        status: a.status,
      }));
    return {
      content: [{ type: "text", text: JSON.stringify({ count: results.length, agencies: results }) }],
      structuredContent: { agencies: results },
    };
  },
});
