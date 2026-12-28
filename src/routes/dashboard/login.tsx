import { createFileRoute } from "@tanstack/react-router";
import DashboardLogin from "@/pages/DashboardLogin";

export const Route = createFileRoute("/dashboard/login")({
  component: DashboardLogin,
});
