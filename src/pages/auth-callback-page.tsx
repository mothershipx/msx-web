import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/auth-context";

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { exchangeCodeForSession, loading, user } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const redirectTo = searchParams.get("redirectTo") || "/app";

    async function finishAuth() {
      if (code) {
        const error = await exchangeCodeForSession(code);
        if (error) {
          setErrorMessage(error);
          return;
        }
      }

      navigate(redirectTo);
    }

    if (!loading && (code || user)) {
      void finishAuth();
    }
  }, [exchangeCodeForSession, loading, navigate, searchParams, user]);

  return (
    <div className="mx-auto max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Finishing sign-in</CardTitle>
          <CardDescription>MSX is restoring the browser session and returning you to the authenticated product.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6 text-msx-text-soft">
          {errorMessage ? <p className="text-msx-danger">{errorMessage}</p> : <p>Waiting for Supabase auth to finish.</p>}
          <Button asChild variant="secondary">
            <Link to="/app">Return to app</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
