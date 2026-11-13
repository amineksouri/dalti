import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import {reader} from "../business-reader";

export default defineTool({
  name: "list_agencies",
  title: "List agencies",
  description: "List approved DALTI private businesses, optionally filtered by wilaya, commune and category.",
  inputSchema: {
    wilaya: z.string().optional().describe("Wilaya (province) name filter, case-insensitive substring."),
    city: z.string().optional().describe("City / commune name filter, case-insensitive substring."),
    type: z.string().optional().describe("Agency type filter, case-insensitive substring."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ wilaya, city, type }) => {
    const {data,error}=await reader.from("businesses").select("id,name,category,address,wilaya_id,city").eq("status","approved").limit(500);
    if(error)return {content:[{type:"text",text:"Business data unavailable"}],isError:true};
    const agencies=(data??[]).filter(b=>(!wilaya||String(b.wilaya_id)===wilaya)&&(!city||b.city.toLowerCase().includes(city.toLowerCase()))&&(!type||b.category===type)).slice(0,50);
    return {content:[{type:"text",text:JSON.stringify({agencies})}],structuredContent:{agencies}};
  },
});
