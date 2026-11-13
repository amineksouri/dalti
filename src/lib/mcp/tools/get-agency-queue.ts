import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import {reader} from "../business-reader";

export default defineTool({
  name: "get_agency_queue",
  title: "Get agency queue status",
  description: "Return live queue status for a specific DALTI agency: current number being served, number of people waiting, and estimated wait in minutes (3 min per ticket).",
  inputSchema: {
    agencyId: z.string().min(1).describe("Agency id from list_agencies."),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: false },
  handler: async ({agencyId})=>{
    const {data,error}=await reader.rpc("queue_summary",{_business:agencyId});
    if(error||!data)return {content:[{type:"text",text:"Business unavailable"}],isError:true};
    return {content:[{type:"text",text:JSON.stringify(data)}],structuredContent:{queue:data}};
  },
});
