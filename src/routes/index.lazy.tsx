import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-description">
        Welcome to Dev Tools. Select a service from the sidebar to get started.
      </p>
    </div>
  );
}