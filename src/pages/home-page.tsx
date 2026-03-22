import { ArrowRight, Blocks, Bot, Cable, Globe } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTemplatesQuery } from "@/lib/api/hooks";

const systemPanels = [
  {
    title: "Recurring slots, not throwaway chats",
    description: "Account capacity stays explicit. Buying slots or budget never silently deploys work.",
    icon: Blocks,
  },
  {
    title: "Pinned template releases",
    description: "Users pick a public template. MSX resolves the hidden release and keeps each agent pinned to it.",
    icon: Cable,
  },
  {
    title: "Durable offices on stable sites",
    description: "Every deployed agent gets its own durable identity, lifecycle, conversation, and public subdomain.",
    icon: Globe,
  },
];

export function HomePage() {
  const { data, isLoading } = useTemplatesQuery();

  return (
    <div className="space-y-12">
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/templates">
                Browse templates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/app">Open app</Link>
            </Button>
          </div>
        }
        eyebrow="MothershipX"
        title="Durable agent offices through one public API."
        description="MSX keeps marketing, docs, billing, deploy, and live operator control on one restrained surface while the backend remains the single product truth."
      />

      <section className="grid gap-4 lg:grid-cols-[1.25fr_0.9fr]">
        <Card className="bg-msx-surface">
          <CardHeader>
            <p className="section-label">Control Plane</p>
            <CardTitle className="text-3xl sm:text-4xl">One route split. One contract. No browser drift.</CardTitle>
            <CardDescription className="max-w-2xl text-base">
              Public routes stay on <span className="font-medium text-msx-text">msx.dev</span>. Product reads and mutations stay behind{" "}
              <span className="font-medium text-msx-text">api.msx.dev</span>. Supabase is used only for browser session acquisition.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Public", value: "/", meta: "Marketing, templates, pricing, docs" },
              { label: "Product", value: "/app", meta: "Account, billing, deploy, agents" },
              { label: "Contract", value: "OpenAPI", meta: "Generated types + typed client" },
            ].map((item) => (
              <div className="rounded-2xl border border-msx-line bg-white p-4" key={item.label}>
                <p className="section-label">{item.label}</p>
                <p className="mt-2 font-mono text-lg text-msx-text">{item.value}</p>
                <p className="mt-3 text-sm leading-6 text-msx-text-soft">{item.meta}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-msx-line-strong bg-msx-surface-strong">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-msx-line bg-white">
              <Bot className="h-5 w-5 text-msx-accent" />
            </div>
            <CardTitle>Current frontend scope</CardTitle>
            <CardDescription>
              The first public frontend keeps the generic product model intact: browse templates, start billing, deploy one agent, inspect lifecycle, chat, and delete.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-msx-text-soft">
            <p>Templates stay visible and generic. Founder is not hidden behind a separate control panel.</p>
            <p>Docs stay in a branded shell around the live Swagger surface instead of a custom renderer.</p>
            <p>Conversation is the product-owned non-streaming route, not a raw vendor runtime gateway.</p>
          </CardContent>
        </Card>
      </section>

      <section className="data-grid">
        {systemPanels.map((panel) => (
          <Card className="shadow-none" key={panel.title}>
            <CardHeader>
              <panel.icon className="h-5 w-5 text-msx-accent" />
              <CardTitle>{panel.title}</CardTitle>
              <CardDescription>{panel.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-msx-line pb-4">
          <div>
            <p className="section-label">Live Catalog</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-msx-text">Current curated templates</h2>
          </div>
          <Button asChild size="sm" variant="ghost">
            <Link to="/templates">See all templates</Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-dashed border-msx-line p-6 text-sm text-msx-text-soft">
            Loading the live template catalog from api.msx.dev.
          </div>
        ) : (
          <div className="data-grid">
            {data?.templates.map((template) => (
              <Card className="shadow-none" key={template.id}>
                <CardHeader>
                  <p className="section-label">{template.id}</p>
                  <CardTitle>{template.name}</CardTitle>
                  <CardDescription>{template.purpose}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-6 text-msx-text-soft">{template.description}</p>
                  <div className="flex flex-wrap gap-2 text-[0.72rem] uppercase tracking-[0.16em] text-msx-text-soft">
                    {template.supported_channels.map((channel) => (
                      <span className="rounded-full border border-msx-line px-2 py-1" key={channel}>
                        {channel}
                      </span>
                    ))}
                  </div>
                  <Button asChild size="sm" variant="secondary">
                    <Link to={`/templates/${template.id}`}>Open template</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
