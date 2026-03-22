import { CreditCard, Layers2, MessageSquareText, Rocket } from "lucide-react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAccountQuery, useAgentsQuery, useTemplatesQuery } from "@/lib/api/hooks";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export function AppOverviewPage() {
  const { data: accountData, isLoading: accountLoading } = useAccountQuery();
  const { data: agentData, isLoading: agentsLoading } = useAgentsQuery();
  const { data: templateData } = useTemplatesQuery();

  if (accountLoading || agentsLoading || !accountData || !agentData) {
    return <div className="rounded-2xl border border-dashed border-msx-line p-6 text-sm text-msx-text-soft">Loading account overview.</div>;
  }

  const account = accountData.account;
  const agents = agentData.agents;

  return (
    <div className="space-y-8">
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/app/deploy">Deploy an agent</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/app/billing">Manage billing</Link>
            </Button>
          </div>
        }
        eyebrow="Account"
        title="One customer surface for capacity, deploy, and live offices."
        description="The frontend stays intentionally close to the current public API: read account state, start billing checkout, deploy a template, inspect lifecycle, chat, and delete."
      />

      <section className="data-grid">
        {[
          {
            label: "Free slots",
            value: account.slots.free,
            description: `${account.slots.consumed} consumed of ${account.slots.total} total`,
            icon: Layers2,
          },
          {
            label: "Budget balance",
            value: formatCurrency(account.budget.balance_cents, "usd"),
            description: "Shared company usage ledger",
            icon: CreditCard,
          },
          {
            label: "Active agents",
            value: agents.length,
            description: "Durable offices under this account",
            icon: Rocket,
          },
        ].map((item) => (
          <Card className="shadow-none" key={item.label}>
            <CardHeader>
              <item.icon className="h-5 w-5 text-msx-accent" />
              <CardTitle>{item.label}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-3xl text-msx-text">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle>Recent agents</CardTitle>
            <CardDescription>Lifecycle, readiness, site state, and conversation all stay scoped to one durable agent resource.</CardDescription>
          </CardHeader>
          <CardContent>
            {agents.length === 0 ? (
              <EmptyState
                action={
                  <Button asChild>
                    <Link to="/app/deploy">Choose a template</Link>
                  </Button>
                }
                description="Deploying is the moment capacity and the subdomain claim are consumed."
                title="No agents yet"
              />
            ) : (
              <div className="space-y-3">
                {agents.slice(0, 3).map((agent) => (
                  <Link
                    className="flex flex-col gap-3 rounded-2xl border border-msx-line bg-white p-4 transition-colors hover:border-msx-line-strong"
                    key={agent.id}
                    to={`/app/agents/${agent.id}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-msx-text">{agent.template_id}</p>
                        <p className="mt-1 text-sm text-msx-text-soft">{agent.site.url}</p>
                      </div>
                      <StatusBadge value={agent.activation_status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-msx-text-soft">
                      <span>Ready: {agent.readiness}</span>
                      <span>Created {formatDateTime(agent.created_at)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-msx-line-strong bg-msx-surface-strong">
          <CardHeader>
            <CardTitle>Current catalog</CardTitle>
            <CardDescription>Public templates stay visible on the same site instead of splitting founder into a separate flow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {templateData?.templates.map((template) => (
              <div className="rounded-2xl border border-msx-line bg-white p-4" key={template.id}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-msx-text">{template.name}</p>
                    <p className="mt-1 text-sm text-msx-text-soft">{template.purpose}</p>
                  </div>
                  <Button asChild size="sm" variant="secondary">
                    <Link to={`/app/deploy?template=${template.id}`}>Deploy</Link>
                  </Button>
                </div>
              </div>
            ))}
            <div className="rounded-2xl border border-msx-line bg-white p-4 text-sm leading-6 text-msx-text-soft">
              <p className="font-medium text-msx-text">Conversation surface</p>
              <p className="mt-1 flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-msx-accent" />
                Product-owned non-streaming agent chat stays on the public API surface.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
