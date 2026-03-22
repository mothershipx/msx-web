import { ExternalLink } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDocsEmbedUrl, publicApi } from "@/lib/api/client";

export function DocsPage() {
  const docsUrl = getDocsEmbedUrl();

  return (
    <div className="space-y-8">
      <PageHeader
        actions={
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <a href={docsUrl} rel="noreferrer" target="_blank">
                Open live docs
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="secondary">
              <a href={publicApi.getOpenApiUrl()} rel="noreferrer" target="_blank">
                Raw OpenAPI
              </a>
            </Button>
          </div>
        }
        eyebrow="Docs"
        title="Branded shell, live contract."
        description="The first docs page stays intentionally simple: a restrained MSX shell around the current live Swagger UI served from api.msx.dev."
      />

      <Card className="overflow-hidden">
        <div className="border-b border-msx-line bg-msx-surface-strong px-5 py-4 text-sm text-msx-text-soft sm:px-6">
          Embedded from {docsUrl}
        </div>
        <iframe className="min-h-[70vh] w-full bg-white" src={docsUrl} title="MSX API Docs" />
      </Card>
    </div>
  );
}
