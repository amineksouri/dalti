import { createFileRoute } from "@tanstack/react-router";
import OwnerLogin from "@/pages/OwnerLogin";

export const Route = createFileRoute("/control/login")({
  component: OwnerLogin,
});
