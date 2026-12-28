import { createFileRoute } from "@tanstack/react-router";
import BusinessSettings from "@/pages/BusinessSettings";
import AccessGuard from "@/components/AccessGuard";

export const Route = createFileRoute("/dashboard/settings")({
  component: () => (
    <AccessGuard>
      <BusinessSettings />
    </AccessGuard>
  ),
});
