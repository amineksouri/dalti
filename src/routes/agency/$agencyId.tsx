import { createFileRoute } from "@tanstack/react-router";
import AgencyQueue from "@/pages/AgencyQueue";
import { CustomerOnly } from "@/components/AccessGuard";

export const Route = createFileRoute("/agency/$agencyId")({
  component: () => (
    <CustomerOnly>
      <AgencyQueue />
    </CustomerOnly>
  ),
});
