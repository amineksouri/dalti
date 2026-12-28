import { createFileRoute } from "@tanstack/react-router";
import QueueControl from "@/pages/QueueControl";
import AccessGuard from "@/components/AccessGuard";

export const Route = createFileRoute("/dashboard/queue")({
  component: () => (
    <AccessGuard>
      <QueueControl />
    </AccessGuard>
  ),
});
