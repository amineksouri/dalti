import { defineTool } from "@lovable.dev/mcp-js";
import { wilayas } from "../../../data/wilayas";

export default defineTool({
  name: "list_wilayas",
  title: "List wilayas",
  description: "List all 69 Algerian wilayas (provinces) known to DALTI, with their id, name, and the cities/communes they contain.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const summary = wilayas.map((w) => ({
      id: w.id,
      name: w.name,
      cityCount: w.cities.length,
      cities: w.cities.slice(0, 20),
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(summary) }],
      structuredContent: { wilayas: summary },
    };
  },
});
