import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Code2, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../context/authContext";

export default function AppShell() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
          "Logout nahi ho saka. Connection check karke phir try karein."
      );
    }
  }

  return (
    <div className="min-h-screen bg-arena-bg text-white">
      <header className="sticky top-0 z-20 border-b border-arena-border bg-arena-bg/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <NavLink
            to="/problems"
            className="flex items-center gap-2.5 font-bold tracking-tight"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-green-400 text-gray-950">
              <Code2 size={20} strokeWidth={2.5} />
            </span>
            <span className="text-lg">CodeArena</span>
          </NavLink>

          <nav className="flex items-center gap-1 sm:gap-2">
            <NavLink
              to="/problems"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-arena-muted hover:bg-white/5 hover:text-white"
                }`
              }
            >
              Problems
            </NavLink>
            <NavLink
              to="/my-submissions"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-arena-muted hover:bg-white/5 hover:text-white"
                }`
              }
            >
              Submissions
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-sm text-arena-muted md:flex">
              <UserRound size={16} />
              <span>{session?.name || session?.email}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
              className="flex size-9 items-center justify-center rounded-lg border border-arena-border text-arena-muted transition hover:border-red-400/40 hover:text-red-300"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
        {logoutError && (
          <p role="alert" className="border-t border-red-500/20 px-4 py-2 text-center text-xs text-red-300">
            {logoutError}
          </p>
        )}
      </header>
      <Outlet />
    </div>
  );
}
