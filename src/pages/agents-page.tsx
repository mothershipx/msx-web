import { Link } from "react-router-dom";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAgentsQuery } from "@/lib/api/hooks";
import { formatDateTime } from "@/lib/utils";

export function AgentsPage() {
  const { data, error, isLoading } = useAgentsQuery();

  return (
    <div className="space-y-8">
      <PageHeader
        actions={
          <Button asChild>
            <Link to="/app/deploy">Deploy agent</Link>
          </Button>
        }
        eyebrow="Agents"
        title="Each office keeps its own lifecycle, site, and conversation."
        description="The list stays generic across templates. Capacity, site state, and conversation stay scoped to the owned agent."
      />

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-msx-line p-6 text-sm text-msx-text-soft">Loading owned agents.</div>
      ) : error || !data ? (
        <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-6 text-sm text-msx-danger">
          {error?.message || "Could not load agents."}
        </div>
      ) : data.agents.length === 0 ? (
        <EmptyState
          action={
            <Button asChild>
              <Link to="/app/deploy">Choose a template</Link>
            </Button>
          }
          description="Once deployed, each agent gets a durable identity, claimed capacity, and a canonical site."
          title="No deployed agents"
        />
      ) : (
        <div className="space-y-4">
          {data.agents.map((agent) => (
            <Card className="shadow-none" key={agent.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="section-label">{agent.id}</p>
                    <CardTitle>{agent.template_id}</CardTitle>
                    <CardDescription>{agent.site.url}</CardDescription>
                  </div>
                  <StatusBadge value={agent.activation_status} />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-4 text-sm text-msx-text-soft">
                  <span>Lifecycle: {agent.lifecycle_stage}</span>
                  <span>Readiness: {agent.readiness}</span>
                  <span>Created {formatDateTime(agent.created_at)}</span>
                </div>
                <Button asChild size="sm" variant="secondary">
                  <Link to={`/app/agents/${agent.id}`}>Open detail</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
