import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Compass, Menu, Moon, Plus, Sun, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import { api } from "../../services/api";

export default function Header() {
  const { user, loading, setUser } = useAuth();
  const toast = useToast();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function logout() {
    setOpen(false);
    try {
      await api.logout();
      setUser(null);
      toast.success("You are signed out.");
      navigate("/");
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ef476f] via-fuchsia-500 to-violet-600 text-white">
            <Compass className="h-5 w-5" />
          </span>
          Wanderlust
        </Link>

        <nav className="ml-auto hidden items-center gap-2 md:flex">
          <ThemeToggle isDark={isDark} onClick={toggleTheme} />
          <NavLink
            to="/listings/new"
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-ink hover:bg-sand"
          >
            <Plus className="h-4 w-4" />
            Add listing
          </NavLink>
          {loading ? (
            <span className="h-9 w-32 animate-pulse rounded-full bg-sand" aria-hidden="true" />
          ) : user ? (
            <>
              <span className="max-w-40 truncate rounded-full bg-sand px-3 py-1.5 text-sm text-ink">Hi, {user.username}</span>
              <button
                type="button"
                onClick={logout}
                className="rounded-full px-3 py-2 text-sm font-medium text-muted hover:bg-sand hover:text-ink"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="rounded-full px-3 py-2 text-sm font-medium text-ink hover:bg-sand">
                Log in
              </NavLink>
              <NavLink
                to="/signup"
                className="rounded-full bg-gradient-to-r from-btn via-fuchsia-700 to-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
              >
                Sign up
              </NavLink>
            </>
          )}
        </nav>

        <button
          type="button"
          aria-expanded={open}
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="space-y-3 animate-rise border-t border-line px-4 py-4 md:hidden">
          <ThemeToggle isDark={isDark} onClick={toggleTheme} />
          <Link to="/listings/new" onClick={() => setOpen(false)} className="block rounded-2xl bg-sand px-4 py-3 font-medium">
            Add listing
          </Link>
          {user ? (
            <button type="button" onClick={logout} className="block w-full rounded-2xl px-4 py-3 text-left font-medium">
              Log out
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link to="/login" onClick={() => setOpen(false)} className="rounded-2xl bg-surface px-4 py-3 text-center font-medium">
                Log in
              </Link>
              <Link to="/signup" onClick={() => setOpen(false)} className="rounded-2xl bg-gradient-to-r from-btn via-fuchsia-700 to-violet-600 px-4 py-3 text-center font-medium text-white">
                Sign up
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </header>
  );
}

function ThemeToggle({ isDark, onClick }) {
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sand"
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
