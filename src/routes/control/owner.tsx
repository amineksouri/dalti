import { createFileRoute } from "@tanstack/react-router";
import OwnerAdmin from "@/pages/OwnerAdmin";
import AccessGuard from "@/components/AccessGuard";

export const Route = createFileRoute("/control/owner")({
  component: () => (
    <AccessGuard owner>
      <OwnerAdmin />
    </AccessGuard>
  ),
});
