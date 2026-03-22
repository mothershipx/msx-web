import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccountQuery, useBillingOptionsQuery, useBudgetTopupMutation, useSlotCheckoutMutation } from "@/lib/api/hooks";
import { buildReturnUrl, formatCurrency } from "@/lib/utils";

export function BillingPage() {
  const [searchParams] = useSearchParams();
  const { data: accountData } = useAccountQuery();
  const { data, error, isLoading } = useBillingOptionsQuery();
  const slotCheckout = useSlotCheckoutMutation();
  const budgetTopup = useBudgetTopupMutation();
  const [slotQuantity, setSlotQuantity] = useState("1");
  const [budgetCents, setBudgetCents] = useState("500");
  const [actionError, setActionError] = useState<string | null>(null);

  async function startSlotCheckout() {
    setActionError(null);
    const response = await slotCheckout.mutateAsync({
      cancel_url: buildReturnUrl("/app/billing?checkout=cancel"),
      quantity: Number(slotQuantity),
      success_url: buildReturnUrl("/app/billing?checkout=success"),
    });

    window.location.assign(response.slot_checkout.url);
  }

  async function startBudgetTopup() {
    setActionError(null);
    const response = await budgetTopup.mutateAsync({
      budget_cents: Number(budgetCents),
      cancel_url: buildReturnUrl("/app/billing?checkout=cancel"),
      success_url: buildReturnUrl("/app/billing?checkout=success"),
    });

    window.location.assign(response.budget_topup.url);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Billing"
        title="Start checkout without collapsing billing into deploy."
        description="Slots and prepaid budget stay explicit, inert purchases until Stripe confirmation lands through the backend webhook path."
      />

      {searchParams.get("checkout") === "success" ? (
        <div className="rounded-2xl border border-msx-success/20 bg-[#edf5ef] p-4 text-sm text-msx-success">
          Checkout returned successfully. Account state may take a moment to refresh after Stripe confirmation.
        </div>
      ) : null}

      {searchParams.get("checkout") === "cancel" ? (
        <div className="rounded-2xl border border-msx-warning/20 bg-[#faf1e6] p-4 text-sm text-msx-warning">
          Checkout was cancelled before confirmation.
        </div>
      ) : null}

      {actionError ? (
        <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-4 text-sm text-msx-danger">{actionError}</div>
      ) : null}

      <section className="data-grid">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle>Current account state</CardTitle>
            <CardDescription>Live values come from `GET /v1/account` on the API, not directly from Supabase browser reads.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
              <span className="text-msx-text-soft">Free slots</span>
              <span className="font-mono text-msx-text">{accountData?.account.slots.free ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
              <span className="text-msx-text-soft">Consumed slots</span>
              <span className="font-mono text-msx-text">{accountData?.account.slots.consumed ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
              <span className="text-msx-text-soft">Budget balance</span>
              <span className="font-mono text-msx-text">
                {accountData ? formatCurrency(accountData.account.budget.balance_cents, "usd") : "—"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle>Live checkout options</CardTitle>
            <CardDescription>Real amounts come from the current billing options endpoint on api.msx.dev.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-msx-text-soft">Loading billing options.</p>
            ) : error || !data ? (
              <p className="text-sm text-msx-danger">{error?.message || "Could not load billing options."}</p>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                <Card className="shadow-none">
                  <CardHeader>
                    <CardTitle>Slot checkout</CardTitle>
                    <CardDescription>
                      {formatCurrency(data.options.slot_checkout.unit_amount_cents, data.options.slot_checkout.currency)} per{" "}
                      {data.options.slot_checkout.billing_interval}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="slot-quantity">Quantity</Label>
                      <Input
                        id="slot-quantity"
                        min={data.options.slot_checkout.minimum_quantity}
                        onChange={(event) => setSlotQuantity(event.target.value)}
                        type="number"
                        value={slotQuantity}
                      />
                    </div>
                    <Button
                      className="w-full"
                      disabled={slotCheckout.isPending}
                      onClick={() => void startSlotCheckout().catch((error: Error) => setActionError(error.message))}
                      type="button"
                    >
                      Start slot checkout
                    </Button>
                  </CardContent>
                </Card>

                <Card className="shadow-none">
                  <CardHeader>
                    <CardTitle>Budget top-up</CardTitle>
                    <CardDescription>
                      Minimum{" "}
                      {formatCurrency(
                        data.options.budget_topup.minimum_amount_cents,
                        data.options.budget_topup.currency,
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="budget-topup">Amount in cents</Label>
                      <Input
                        id="budget-topup"
                        min={data.options.budget_topup.minimum_amount_cents}
                        onChange={(event) => setBudgetCents(event.target.value)}
                        type="number"
                        value={budgetCents}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.options.budget_topup.preset_amounts_cents.map((amount) => (
                        <Button key={amount} onClick={() => setBudgetCents(String(amount))} size="sm" type="button" variant="secondary">
                          {formatCurrency(amount, data.options.budget_topup.currency)}
                        </Button>
                      ))}
                    </div>
                    <Button
                      className="w-full"
                      disabled={budgetTopup.isPending}
                      onClick={() => void startBudgetTopup().catch((error: Error) => setActionError(error.message))}
                      type="button"
                    >
                      Start budget top-up
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <p className="text-sm leading-6 text-msx-text-soft">
        After checkout, return here or continue straight to <Link className="font-medium text-msx-accent" to="/app/deploy">deploy</Link>.
      </p>
    </div>
  );
}
