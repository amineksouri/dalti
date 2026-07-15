import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listWilayasTool from "./tools/list-wilayas";
import listAgenciesTool from "./tools/list-agencies";
import getAgencyQueueTool from "./tools/get-agency-queue";

// Build the OAuth issuer from the Supabase project ref (never from SUPABASE_URL,
// which is the .lovable.cloud proxy on managed Cloud). Vite inlines this
// literal at build time, so no runtime env read at module top-level.
const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "dalti-mcp",
  title: "DALTI Queue Platform",
  version: "0.1.0",
  instructions:
    "Tools for DALTI, a smart queue management platform for Algeria. Use list_wilayas to discover provinces and cities, list_agencies to find banks, post offices, telecoms, hospitals, and municipal offices (optionally filtered by wilaya/city/type), and get_agency_queue for live queue length, current number, and estimated wait for a specific agency.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listWilayasTool, listAgenciesTool, getAgencyQueueTool],
});
