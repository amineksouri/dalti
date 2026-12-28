import { createFileRoute } from "@tanstack/react-router";
import Dashboard from "@/pages/Dashboard";
import AccessGuard from "@/components/AccessGuard";

export const Route = createFileRoute("/dashboard/")({
  component: () => (
    <AccessGuard>
      <Dashboard />
    </AccessGuard>
  ),
});
