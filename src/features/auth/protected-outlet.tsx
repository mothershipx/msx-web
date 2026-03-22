import { Outlet, useLocation } from "react-router-dom";

import { SignInPanel } from "@/features/auth/sign-in-panel";
import { useAuth } from "@/lib/auth/auth-context";

export function ProtectedOutlet() {
  const location = useLocation();
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-msx-line bg-msx-surface p-8 text-center">
        <p className="section-label">Session</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-msx-text">Checking access</h1>
        <p className="mt-3 text-sm leading-6 text-msx-text-soft">
          MSX is restoring the current browser session before loading product state.
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-6">
        <SignInPanel nextHref={`${location.pathname}${location.search}`} />
      </div>
    );
  }

  return <Outlet />;
}
