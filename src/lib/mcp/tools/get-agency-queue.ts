import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { allAgencies } from "../../../data/agencies";

export default defineTool({
  name: "get_agency_queue",
  title: "Get agency queue status",
  description: "Return live queue status for a specific DALTI agency: current number being served, number of people waiting, and estimated wait in minutes (3 min per ticket).",
  inputSchema: {
    agencyId: z.string().min(1).describe("Agency id from list_agencies."),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: false },
  handler: ({ agencyId }) => {
    const a = allAgencies.find((x) => x.id === agencyId);
    if (!a) {
      return {
        content: [{ type: "text", text: `Agency not found: ${agencyId}` }],
        isError: true,
      };
    }
    const info = {
      id: a.id,
      name: a.name,
      type: a.type,
      wilaya: a.wilayaName,
      city: a.cityName,
      status: a.status,
      currentNumber: a.currentNumber,
      queueLength: a.queueNumbers.length,
      estimatedWaitMinutes: a.queueNumbers.length * 3,
      nextTicketNumbers: a.queueNumbers.slice(0, 10),
    };
    return {
      content: [{ type: "text", text: JSON.stringify(info) }],
      structuredContent: info,
    };
  },
});
