import { createBrowserRouter } from "react-router-dom";

import { SiteShell } from "@/components/layout/site-shell";
import { ProtectedOutlet } from "@/features/auth/protected-outlet";
import { AgentDetailPage } from "@/pages/agent-detail-page";
import { AgentsPage } from "@/pages/agents-page";
import { AppOverviewPage } from "@/pages/app-overview-page";
import { AuthCallbackPage } from "@/pages/auth-callback-page";
import { BillingPage } from "@/pages/billing-page";
import { DeployPage } from "@/pages/deploy-page";
import { DocsPage } from "@/pages/docs-page";
import { HomePage } from "@/pages/home-page";
import { NotFoundPage } from "@/pages/not-found-page";
import { PricingPage } from "@/pages/pricing-page";
import { TemplateDetailPage } from "@/pages/template-detail-page";
import { TemplatesPage } from "@/pages/templates-page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SiteShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "templates", element: <TemplatesPage /> },
      { path: "templates/:templateId", element: <TemplateDetailPage /> },
      { path: "pricing", element: <PricingPage /> },
      { path: "docs", element: <DocsPage /> },
      { path: "auth/callback", element: <AuthCallbackPage /> },
      {
        path: "app",
        element: <ProtectedOutlet />,
        children: [
          { index: true, element: <AppOverviewPage /> },
          { path: "billing", element: <BillingPage /> },
          { path: "deploy", element: <DeployPage /> },
          { path: "agents", element: <AgentsPage /> },
          { path: "agents/:agentId", element: <AgentDetailPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
