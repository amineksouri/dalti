import { createFileRoute } from "@tanstack/react-router";
import BusinessApply from "@/pages/BusinessApply";

export const Route = createFileRoute("/business/apply")({
  component: BusinessApply,
});
