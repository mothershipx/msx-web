import { Link, useParams } from "react-router-dom";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTemplateQuery } from "@/lib/api/hooks";
import { sentenceCase } from "@/lib/utils";

export function TemplateDetailPage() {
  const { templateId } = useParams();
  const { data, error, isLoading } = useTemplateQuery(templateId);

  if (isLoading) {
    return <div className="rounded-2xl border border-dashed border-msx-line p-6 text-sm text-msx-text-soft">Loading template detail.</div>;
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-6 text-sm text-msx-danger">
        {error?.message || "Template not found."}
      </div>
    );
  }

  const { template } = data;

  return (
    <div className="space-y-8">
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to={`/app/deploy?template=${template.id}`}>Deploy template</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/templates">Back to catalog</Link>
            </Button>
          </div>
        }
        eyebrow={template.id}
        title={template.name}
        description={template.purpose}
      />

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>What this template does</CardTitle>
            <CardDescription>{template.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 text-sm leading-6 text-msx-text-soft">
              <div className="flex items-start justify-between gap-5 border-t border-msx-line pt-3">
                <span>Public output</span>
                <span className="max-w-sm text-right text-msx-text">{template.public_output}</span>
              </div>
              <div className="flex items-center justify-between gap-5 border-t border-msx-line pt-3">
                <span>Spend profile</span>
                <span className="font-medium text-msx-text">{sentenceCase(template.spend_profile)}</span>
              </div>
              <div className="flex items-center justify-between gap-5 border-t border-msx-line pt-3">
                <span>Autonomy style</span>
                <span className="font-medium text-msx-text">{sentenceCase(template.autonomy_style)}</span>
              </div>
              <div className="flex items-start justify-between gap-5 border-t border-msx-line pt-3">
                <span>Supported channels</span>
                <span className="max-w-sm text-right text-msx-text">{template.supported_channels.join(", ")}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-msx-surface-strong">
          <CardHeader>
            <CardTitle>Deploy-time inputs</CardTitle>
            <CardDescription>MSX exposes the minimum input surface declared by the template metadata.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {template.deploy_inputs.map((input) => (
              <div className="rounded-2xl border border-msx-line bg-white p-4" key={input.field}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-msx-text">{input.field}</p>
                    <p className="mt-1 text-sm text-msx-text-soft">{input.description}</p>
                  </div>
                  <span className="rounded-full border border-msx-line px-2 py-1 text-[0.7rem] uppercase tracking-[0.14em] text-msx-text-soft">
                    {input.type}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
