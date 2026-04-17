import { createRootRoute, Outlet } from "@tanstack/react-router";
import { useUserStore } from "../store/user-store";
import Navigation from "../components/navigation/Navigation";
import Login from "../components/Login";

function RootLayout() {
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="app-layout">
      <Navigation />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export const Route = createRootRoute({ component: RootLayout });