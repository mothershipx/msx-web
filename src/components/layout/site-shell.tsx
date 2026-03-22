import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth/auth-context";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/templates", label: "Templates" },
  { to: "/pricing", label: "Pricing" },
  { to: "/docs", label: "Docs" },
];

const appLinks = [
  { to: "/app", label: "Overview" },
  { to: "/app/billing", label: "Billing" },
  { to: "/app/deploy", label: "Deploy" },
  { to: "/app/agents", label: "Agents" },
];

function headerLinkClass(isActive: boolean) {
  return cn(
    "rounded-full px-3 py-2 text-sm transition-colors",
    isActive ? "bg-msx-surface-strong text-msx-text" : "text-msx-text-soft hover:text-msx-text",
  );
}

export function SiteShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, signOut, user } = useAuth();
  const isAppRoute = location.pathname.startsWith("/app");

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-msx-line/80 bg-[rgba(247,245,240,0.92)] backdrop-blur-sm">
        <div className="page-shell flex min-h-16 flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link className="flex items-center gap-3" to="/">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-msx-line bg-msx-surface text-sm font-semibold tracking-[0.26em] text-msx-text">
                MSX
              </div>
              <div>
                <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-msx-text-soft">
                  Quiet Infrastructure
                </p>
                <p className="text-sm font-medium text-msx-text">Public API and durable agent offices</p>
              </div>
            </Link>
          </div>

          <div className="flex flex-col gap-3 sm:items-end">
            <nav className="flex flex-wrap items-center gap-1">
              {publicLinks.map((link) => (
                <NavLink
                  className={({ isActive }) => headerLinkClass(isActive)}
                  end={link.to === "/"}
                  key={link.to}
                  to={link.to}
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex flex-wrap items-center gap-2">
              <a
                className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-msx-text-soft transition-colors hover:text-msx-text"
                href="https://api.msx.dev"
                rel="noreferrer"
                target="_blank"
              >
                api.msx.dev
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {loading ? (
                <span className="rounded-full border border-msx-line px-3 py-2 text-sm text-msx-text-soft">Session</span>
              ) : user ? (
                <>
                  <Link className="rounded-full border border-msx-line px-3 py-2 text-sm text-msx-text" to="/app">
                    {user.email}
                  </Link>
                  <Button onClick={handleSignOut} size="sm" type="button" variant="ghost">
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </>
              ) : (
                <Button asChild size="sm" variant="secondary">
                  <Link to="/app">Sign in</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
        {isAppRoute ? (
          <div className="border-t border-msx-line/80 bg-msx-surface/70">
            <div className="page-shell flex flex-wrap items-center gap-2 py-3">
              {appLinks.map((link) => (
                <NavLink
                  className={({ isActive }) =>
                    cn(
                      "rounded-full px-3 py-1.5 text-sm transition-colors",
                      isActive ? "bg-msx-accent text-white" : "text-msx-text-soft hover:text-msx-text",
                    )
                  }
                  end={link.to === "/app"}
                  key={link.to}
                  to={link.to}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      <main className="page-shell py-10 sm:py-14">
        <Outlet />
      </main>

      <footer className="border-t border-msx-line/80 py-6">
        <div className="page-shell flex flex-col gap-3 text-sm text-msx-text-soft sm:flex-row sm:items-center sm:justify-between">
          <p>MSX keeps public routes and product state on one restrained operating surface.</p>
          <div className="flex items-center gap-4">
            <a href="https://api.msx.dev/openapi.yaml" rel="noreferrer" target="_blank">
              OpenAPI
            </a>
            <a href="https://api.msx.dev/docs" rel="noreferrer" target="_blank">
              API Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
