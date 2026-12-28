import { createFileRoute } from "@tanstack/react-router";
import Search from "@/pages/Search";
import { CustomerOnly } from "@/components/AccessGuard";

export const Route = createFileRoute("/search")({
  component: () => (
    <CustomerOnly>
      <Search />
    </CustomerOnly>
  ),
});
