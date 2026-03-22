import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { KeyRound, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth/auth-context";

export function SignInPanel({
  description = "Sign in with your Supabase-backed account to read account state, start checkout, deploy templates, and use agent chat.",
  nextHref,
  title = "Sign in to continue",
}: {
  description?: string;
  nextHref?: string;
  title?: string;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { configError, signInWithPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const destination = nextHref || `${location.pathname}${location.search}`;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    const error = await signInWithPassword(email, password);
    setSubmitting(false);

    if (error) {
      setErrorMessage(error);
      return;
    }

    navigate(destination === "/auth/callback" ? "/app" : destination);
  }

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-msx-line bg-msx-surface-strong">
          <KeyRound className="h-5 w-5 text-msx-accent" />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              autoComplete="email"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="operator@company.com"
              type="email"
              value={email}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              autoComplete="current-password"
              id="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              type="password"
              value={password}
            />
          </div>
          {configError ? <p className="text-sm text-msx-danger">{configError}</p> : null}
          {errorMessage ? <p className="text-sm text-msx-danger">{errorMessage}</p> : null}
          <Button className="w-full" disabled={submitting} type="submit">
            {submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            Continue to MSX
          </Button>
        </form>
        <p className="text-sm leading-6 text-msx-text-soft">
          Public catalog and docs stay open at{" "}
          <Link className="font-medium text-msx-accent" to="/templates">
            /templates
          </Link>{" "}
          and{" "}
          <Link className="font-medium text-msx-accent" to="/docs">
            /docs
          </Link>
          .
        </p>
      </CardContent>
    </Card>
  );
}
