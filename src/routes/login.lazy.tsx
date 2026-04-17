import { createLazyFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/login")({
  component: () => <Navigate to="/" />,
});
