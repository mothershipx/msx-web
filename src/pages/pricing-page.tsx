import { Link } from "react-router-dom";

import { PageHeader } from "@/components/shared/page-header";
import { SignInPanel } from "@/features/auth/sign-in-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useBillingOptionsQuery } from "@/lib/api/hooks";
import { useAuth } from "@/lib/auth/auth-context";
import { formatCurrency } from "@/lib/utils";

export function PricingPage() {
  const { user } = useAuth();
  const { data, error, isLoading } = useBillingOptionsQuery(Boolean(user));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Pricing"
        title="Live billing terms stay on the API contract."
        description="The current slot and budget prices are loaded from the live billing options endpoint. Because checkout is bearer-gated, sign in is required before the frontend can read and start the real checkout flows."
      />

      {!user ? (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-msx-line-strong bg-msx-surface-strong">
            <CardHeader>
              <CardTitle>Public route, authenticated read</CardTitle>
              <CardDescription>
                `/pricing` stays public, but the real checkout terms come from `GET /v1/billing/options`, which currently requires a customer bearer token.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-msx-text-soft">
              <p>Sign in here to load the live pricing state from `api.msx.dev`, then continue into `/app/billing` to start checkout.</p>
              <p>MSX keeps this boundary explicit instead of duplicating pricing truth into a browser-only config.</p>
            </CardContent>
          </Card>
          <SignInPanel
            description="Use the same frontend sign-in flow that powers the authenticated product. Once the browser has a session, this page will read the live billing options."
            nextHref="/pricing"
            title="Load live pricing"
          />
        </div>
      ) : isLoading ? (
        <div className="rounded-2xl border border-dashed border-msx-line p-6 text-sm text-msx-text-soft">
          Loading live billing options from api.msx.dev.
        </div>
      ) : error || !data ? (
        <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-6 text-sm text-msx-danger">
          {error?.message || "Could not load billing options."}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Agent slot capacity</CardTitle>
              <CardDescription>Recurring capacity is separate from deploy and separate from usage budget.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="font-mono text-3xl text-msx-text">
                {formatCurrency(
                  data.options.slot_checkout.unit_amount_cents,
                  data.options.slot_checkout.currency,
                )}
                <span className="ml-2 text-base text-msx-text-soft">per {data.options.slot_checkout.billing_interval}</span>
              </p>
              <p className="text-sm leading-6 text-msx-text-soft">
                Minimum quantity {data.options.slot_checkout.minimum_quantity}, default checkout quantity {data.options.slot_checkout.default_quantity}.
              </p>
              <Button asChild variant="secondary">
                <Link to="/app/billing">Start slot checkout in app</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shared usage budget</CardTitle>
              <CardDescription>Budget tops up the shared company ledger that powers AI and runtime work after agents begin working.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="font-mono text-3xl text-msx-text">
                {formatCurrency(
                  data.options.budget_topup.minimum_amount_cents,
                  data.options.budget_topup.currency,
                )}
                <span className="ml-2 text-base text-msx-text-soft">minimum</span>
              </p>
              <p className="text-sm leading-6 text-msx-text-soft">
                Presets:{" "}
                {data.options.budget_topup.preset_amounts_cents
                  .map((amount) => formatCurrency(amount, data.options.budget_topup.currency))
                  .join(", ")}
              </p>
              <Button asChild variant="secondary">
                <Link to="/app/billing">Top up budget in app</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
