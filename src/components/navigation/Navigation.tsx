import { useState, useEffect } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useUserStore } from "../../store/user-store";

function getInitialTheme(): "light" | "dark" {
  const stored = localStorage.getItem("theme");
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function Navigation() {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);
  const logout = useUserStore((s) => s.logout);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }

  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>
      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <rect y="3" width="20" height="2" rx="1" fill="currentColor" />
          <rect y="9" width="20" height="2" rx="1" fill="currentColor" />
          <rect y="15" width="20" height="2" rx="1" fill="currentColor" />
        </svg>
      </button>

      <nav className="sidebar-nav">
        <Link
          to="/daily-diff"
          className={`sidebar-link ${location.pathname.startsWith("/daily-diff") ? "sidebar-link--active" : ""}`}
          title="Daily Diff"
        >
          <svg
            className="sidebar-icon"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M4 4h5v2H6v8h8v-3h2v5H4V4z"
              fill="currentColor"
            />
            <path
              d="M10 2h6v6l-2.3-2.3L10 9.4 8.6 8l3.7-3.7L10 2z"
              fill="currentColor"
            />
          </svg>
          {!collapsed && <span className="sidebar-label">Daily Diff</span>}
        </Link>
      </nav>

      <div className="sidebar-footer">
        <button
          className="sidebar-link"
          onClick={toggleTheme}
          title={theme === "light" ? "Dark mode" : "Light mode"}
        >
          {theme === "light" ? (
            <svg
              className="sidebar-icon"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M10 14a4 4 0 100-8 4 4 0 000 8zm0-10V2m0 16v-2m8-6h-2M4 10H2m13.07-4.07l-1.42-1.42M6.34 15.07l-1.41-1.42m10.14 0l-1.42 1.42M6.34 4.93L4.93 6.34"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              className="sidebar-icon"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M17.29 13.73A8 8 0 116.27 2.71 6 6 0 0017.29 13.73z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {!collapsed && <span className="sidebar-label">{theme === "light" ? "Dark mode" : "Light mode"}</span>}
        </button>

        <button
          className="sidebar-link sidebar-link--danger"
          onClick={logout}
          title="Sign out"
        >
          <svg
            className="sidebar-icon"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
          >
            <path
              d="M7 17H4a1 1 0 01-1-1V4a1 1 0 011-1h3m6 12l4-4m0 0l-4-4m4 4H7"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {!collapsed && <span className="sidebar-label">Sign out</span>}
        </button>
      </div>
    </aside>
  );
}