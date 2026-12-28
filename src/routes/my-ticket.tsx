import { createFileRoute } from "@tanstack/react-router";
import MyTicket from "@/pages/MyTicket";
import { CustomerOnly } from "@/components/AccessGuard";

export const Route = createFileRoute("/my-ticket")({
  component: () => (
    <CustomerOnly>
      <MyTicket />
    </CustomerOnly>
  ),
});
