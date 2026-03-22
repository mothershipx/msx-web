import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ExternalLink, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useAccountQuery,
  useAgentMessagesQuery,
  useAgentQuery,
  useAgentSiteQuery,
  useDeleteAgentMutation,
  usePostAgentMessageMutation,
} from "@/lib/api/hooks";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export function AgentDetailPage() {
  const navigate = useNavigate();
  const { agentId } = useParams();
  const { data: accountData } = useAccountQuery();
  const { data: agentData, error: agentError, isLoading: agentLoading } = useAgentQuery(agentId);
  const { data: siteData } = useAgentSiteQuery(agentId);
  const { data: messagesData, isLoading: messagesLoading } = useAgentMessagesQuery(agentId);
  const postMessage = usePostAgentMessageMutation(agentId || "");
  const deleteAgent = useDeleteAgentMutation();
  const [draft, setDraft] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (agentLoading || !agentId) {
    return <div className="rounded-2xl border border-dashed border-msx-line p-6 text-sm text-msx-text-soft">Loading agent detail.</div>;
  }

  if (agentError || !agentData) {
    return (
      <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-6 text-sm text-msx-danger">
        {agentError?.message || "Could not load this agent."}
      </div>
    );
  }

  const agent = agentData.agent;
  const site = siteData?.site || agent.site;
  const messages = messagesData?.messages || [];

  async function handleSendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) {
      return;
    }

    setErrorMessage(null);

    try {
      await postMessage.mutateAsync({ content: draft.trim() });
      setDraft("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not send message.");
    }
  }

  async function handleDeleteAgent() {
    setErrorMessage(null);
    try {
      await deleteAgent.mutateAsync(agent.id);
      navigate("/app/agents");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not delete agent.");
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="secondary">
              <a href={site.url} rel="noreferrer" target="_blank">
                Visit site
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="danger">
                  <Trash2 className="h-4 w-4" />
                  Delete agent
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>Delete this agent?</DialogTitle>
                <DialogDescription>
                  This releases the claimed slot and subdomain. The office will no longer appear in your owned agents list.
                </DialogDescription>
                <div className="mt-6 flex justify-end gap-3">
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button onClick={() => void handleDeleteAgent()} type="button" variant="danger">
                    Confirm delete
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        }
        eyebrow={agent.id}
        title={`${agent.template_id} office`}
        description="Lifecycle, site state, and conversation stay on one agent detail surface. The product-owned chat remains the default conversation boundary."
      />

      {errorMessage ? (
        <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-4 text-sm text-msx-danger">{errorMessage}</div>
      ) : null}

      <section className="data-grid">
        {[
          { label: "Activation", value: agent.activation_status },
          { label: "Lifecycle", value: agent.lifecycle_stage },
          { label: "Readiness", value: agent.readiness },
        ].map((item) => (
          <Card className="shadow-none" key={item.label}>
            <CardHeader>
              <CardDescription>{item.label}</CardDescription>
              <div className="pt-2">
                <StatusBadge value={item.value} />
              </div>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Site</CardTitle>
              <CardDescription>The canonical public output for this agent.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-2xl border border-msx-line bg-white p-4">
                <p className="font-medium text-msx-text">{site.subdomain}</p>
                <p className="mt-1 text-msx-text-soft">{site.url}</p>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
                <span className="text-msx-text-soft">Site status</span>
                <StatusBadge value={site.status} />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
                <span className="text-msx-text-soft">Telegram binding</span>
                <StatusBadge value={agent.telegram.binding_status} />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Lifecycle detail</CardTitle>
              <CardDescription>These values come directly from the current agent read endpoints.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
                <span className="text-msx-text-soft">Office status</span>
                <StatusBadge value={agent.office_status} />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
                <span className="text-msx-text-soft">Created</span>
                <span className="font-medium text-msx-text">{formatDateTime(agent.created_at)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
                <span className="text-msx-text-soft">Updated</span>
                <span className="font-medium text-msx-text">{formatDateTime(agent.updated_at)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-msx-line bg-white px-4 py-3">
                <span className="text-msx-text-soft">Budget balance</span>
                <span className="font-medium text-msx-text">
                  {accountData ? formatCurrency(accountData.account.budget.balance_cents, "usd") : "—"}
                </span>
              </div>
              {agent.failure ? (
                <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-4 text-sm text-msx-danger">
                  {agent.failure.code}: {agent.failure.message}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle>History and conversation</CardTitle>
            <CardDescription>Non-streaming message send stays on the API surface and joins the same continuous conversation for the agent.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="conversation">
              <TabsList>
                <TabsTrigger value="conversation">Conversation</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>
              <TabsContent className="mt-4 space-y-4" value="conversation">
                <Card className="min-h-[24rem] shadow-none">
                  <CardContent className="p-0">
                    <ScrollArea className="h-[20rem]">
                      <div className="space-y-3 p-5">
                        {messagesLoading ? (
                          <p className="text-sm text-msx-text-soft">Loading messages.</p>
                        ) : messages.length === 0 ? (
                          <EmptyState
                            description="Send the first message through the product-owned API chat route."
                            title="No conversation yet"
                          />
                        ) : (
                          messages.map((message, index) => (
                            <div
                              className={`rounded-2xl border p-4 ${
                                message.role === "assistant"
                                  ? "border-msx-line bg-msx-surface-strong"
                                  : "border-msx-accent/20 bg-msx-accent-soft"
                              }`}
                              key={`${message.created_at}-${index}`}
                            >
                              <div className="flex items-center justify-between gap-3 text-[0.72rem] uppercase tracking-[0.16em] text-msx-text-soft">
                                <span>{message.role}</span>
                                <span>{formatDateTime(message.created_at)}</span>
                              </div>
                              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-msx-text">{message.content}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                <form className="space-y-3" onSubmit={handleSendMessage}>
                  <Textarea
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Ask the office what is live, what it still needs, or what to publish next."
                    value={draft}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-msx-text-soft">
                      If budget is exhausted or the office is not ready, the API will return a truthful conflict.
                      {accountData?.account.budget.balance_cents === 0 ? (
                        <>
                          {" "}
                          Add funds in <Link className="font-medium text-msx-accent" to="/app/billing">billing</Link>.
                        </>
                      ) : null}
                    </p>
                    <Button disabled={postMessage.isPending || !draft.trim()} type="submit">
                      Send message
                    </Button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent className="mt-4" value="history">
                <div className="space-y-3">
                  {[
                    { label: "Template", value: agent.template_id },
                    { label: "Activation status", value: agent.activation_status },
                    { label: "Readiness", value: agent.readiness },
                    { label: "Site URL", value: site.url },
                  ].map((item) => (
                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-msx-line bg-white px-4 py-3 text-sm" key={item.label}>
                      <span className="text-msx-text-soft">{item.label}</span>
                      <span className="font-medium text-msx-text">{item.value}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
