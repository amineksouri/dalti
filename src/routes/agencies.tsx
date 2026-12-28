import { createFileRoute } from "@tanstack/react-router";
import AgencyList from "@/pages/AgencyList";
import { CustomerOnly } from "@/components/AccessGuard";

export const Route = createFileRoute("/agencies")({
  component: () => (
    <CustomerOnly>
      <AgencyList />
    </CustomerOnly>
  ),
});
