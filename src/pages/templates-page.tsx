import { Link } from "react-router-dom";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTemplatesQuery } from "@/lib/api/hooks";
import { sentenceCase } from "@/lib/utils";

export function TemplatesPage() {
  const { data, error, isLoading } = useTemplatesQuery();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Templates"
        title="Curated templates, one common product core."
        description="Users browse public template metadata. Deploy-time release pinning, runtime bundles, and vendor boundaries remain internal to MSX."
      />

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-msx-line p-6 text-sm text-msx-text-soft">
          Loading template metadata from the live API.
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-msx-danger/20 bg-[#f8eaea] p-6 text-sm text-msx-danger">
          {error.message}
        </div>
      ) : (
        <div className="data-grid">
          {data?.templates.map((template) => (
            <Card className="h-full shadow-none" key={template.id}>
              <CardHeader>
                <p className="section-label">{template.id}</p>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription>{template.purpose}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <p className="text-sm leading-6 text-msx-text-soft">{template.description}</p>
                <dl className="grid gap-3 text-sm">
                  <div className="flex items-center justify-between gap-4 border-t border-msx-line pt-3">
                    <dt className="text-msx-text-soft">Spend profile</dt>
                    <dd className="font-medium text-msx-text">{sentenceCase(template.spend_profile)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-msx-line pt-3">
                    <dt className="text-msx-text-soft">Autonomy</dt>
                    <dd className="font-medium text-msx-text">{sentenceCase(template.autonomy_style)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-t border-msx-line pt-3">
                    <dt className="text-msx-text-soft">Channels</dt>
                    <dd className="text-right font-medium text-msx-text">{template.supported_channels.join(", ")}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="sm">
                    <Link to={`/templates/${template.id}`}>Inspect</Link>
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <Link to={`/app/deploy?template=${template.id}`}>Deploy in app</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
