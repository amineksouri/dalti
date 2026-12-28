import { createFileRoute } from "@tanstack/react-router";
import BusinessConfirmation from "@/components/BusinessConfirmation";

export const Route = createFileRoute("/business/confirmation")({
  component: BusinessConfirmation,
});
