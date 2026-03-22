import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAccountQuery, useDeployAgentMutation, useTemplatesQuery } from "@/lib/api/hooks";

export function DeployPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTemplate = searchParams.get("template");
  const { data: accountData } = useAccountQuery();
  const { data, error, isLoading } = useTemplatesQuery();
  const deployAgent = useDeployAgentMutation();
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplate || "");
  const [subdomain, setSubdomain] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeTemplateId = selectedTemplateId || data?.templates[0]?.id || "";
  const selectedTemplate = data?.templates.find((template) => template.id === activeTemplateId);
  const hasFreeSlot = (accountData?.account.slots.free || 0) > 0;

  async function handleDeploy(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeTemplateId) {
      setErrorMessage("Choose a template before deploy.");
      return;
    }

    setErrorMessage(null);
    const response = await deployAgent.mutateAsync({
      subdomain: subdomain.trim(),
      template_id: activeTemplateId,
    });

    navigate(`/app/agents/${response.agent.id}`);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Deploy"
        title="Choose the template, then claim capacity and the subdomain."
        description="Deploy is the first resource-claiming action. The form stays generic even when founder is selected."
      />

      {errorMessage ? (
        <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-4 text-sm text-msx-danger">{errorMessage}</div>
      ) : null}

      {!hasFreeSlot ? (
        <EmptyState
          action={
            <Button asChild>
              <Link to="/app/billing">Buy slot capacity</Link>
            </Button>
          }
          description="The current account has no free slot capacity. Billing stays separate from deploy."
          title="No free slots available"
        />
      ) : null}

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle>Choose a template</CardTitle>
            <CardDescription>The public catalog remains the only user-facing template surface.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-msx-text-soft">Loading templates.</p>
            ) : error || !data ? (
              <p className="text-sm text-msx-danger">{error?.message || "Could not load templates."}</p>
            ) : (
              <div className="space-y-3">
                {data.templates.map((template) => (
                  <button
                    className={`w-full rounded-2xl border px-4 py-4 text-left transition-colors ${
                      activeTemplateId === template.id
                        ? "border-msx-accent bg-msx-accent-soft"
                        : "border-msx-line bg-white hover:border-msx-line-strong"
                    }`}
                    key={template.id}
                    onClick={() => setSelectedTemplateId(template.id)}
                    type="button"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-msx-text">{template.name}</p>
                        <p className="mt-1 text-sm leading-6 text-msx-text-soft">{template.purpose}</p>
                      </div>
                      <span className="section-label">{template.id}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-msx-line-strong bg-msx-surface-strong">
          <CardHeader>
            <CardTitle>Deploy request</CardTitle>
            <CardDescription>Minimum input for the current public contract: template and subdomain.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {selectedTemplate ? (
              <div className="rounded-2xl border border-msx-line bg-white p-4">
                <p className="font-medium text-msx-text">{selectedTemplate.name}</p>
                <p className="mt-1 text-sm leading-6 text-msx-text-soft">{selectedTemplate.description}</p>
              </div>
            ) : null}

            <form className="space-y-4" onSubmit={handleDeploy}>
              <div className="space-y-2">
                <Label htmlFor="subdomain">Subdomain label</Label>
                <Input
                  id="subdomain"
                  onChange={(event) => setSubdomain(event.target.value.toLowerCase())}
                  placeholder="teamlaunch"
                  required
                  value={subdomain}
                />
              </div>
              <Button className="w-full" disabled={deployAgent.isPending || !hasFreeSlot} type="submit">
                Deploy agent
              </Button>
            </form>
            <p className="text-sm leading-6 text-msx-text-soft">
              Deploying founder or concierge follows the same public product shape. Later workflow differences stay inside the office conversation.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
