import createClient from "openapi-fetch";

import type { components, paths } from "@/lib/api/generated";

export type ApiSchemas = components["schemas"];
export type Account = ApiSchemas["Account"];
export type Agent = ApiSchemas["Agent"];
export type BillingOptions = ApiSchemas["BillingOptions"];
export type ChatMessage = ApiSchemas["ChatMessage"];
export type CheckoutSession = ApiSchemas["CheckoutSession"];
export type ConversationMessage = ApiSchemas["ConversationMessage"];
export type DeployAgentRequest = ApiSchemas["DeployAgentRequest"];
export type PostAgentMessageRequest = ApiSchemas["PostAgentMessageRequest"];
export type SiteState = ApiSchemas["SiteState"];
export type SlotCheckoutRequest = ApiSchemas["SlotCheckoutRequest"];
export type BudgetTopupRequest = ApiSchemas["BudgetTopupRequest"];
export type Template = ApiSchemas["Template"];

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL?.trim() || "https://api.msx.dev").replace(/\/$/, "");
const docsEmbedUrl = (import.meta.env.VITE_DOCS_EMBED_URL?.trim() || `${apiBaseUrl}/docs`).replace(/\/$/, "");

const client = createClient<paths>({ baseUrl: apiBaseUrl });

type FetchResult<T> = Promise<{
  data?: T;
  error?: unknown;
  response: Response;
}>;

export class ApiError extends Error {
  status: number;
  code?: string;
  field?: string;

  constructor(response: Response, payload: unknown) {
    const body = payload as { error?: { code?: string; field?: string; message?: string } } | undefined;
    super(body?.error?.message || `API request failed with HTTP ${response.status}`);
    this.name = "ApiError";
    this.status = response.status;
    this.code = body?.error?.code;
    this.field = body?.error?.field;
  }
}

function authHeaders(token?: string | null) {
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}

async function unwrap<T>(request: FetchResult<T>) {
  const { data, error, response } = await request;

  if (error) {
    throw new ApiError(response, error);
  }

  if (typeof data === "undefined") {
    throw new ApiError(response, undefined);
  }

  return data;
}

export function getApiBaseUrl() {
  return apiBaseUrl;
}

export function getDocsEmbedUrl() {
  return docsEmbedUrl;
}

export const publicApi = {
  getHealth: () => unwrap(client.GET("/v1/health")),
  getOpenApiUrl: () => `${apiBaseUrl}/openapi.yaml`,
  listTemplates: () => unwrap(client.GET("/v1/templates")),
  getTemplate: (templateId: string) =>
    unwrap(
      client.GET("/v1/templates/{templateId}", {
        params: { path: { templateId } },
      }),
    ),
};

export const authedApi = {
  getAccount: (token: string) =>
    unwrap(
      client.GET("/v1/account", {
        headers: authHeaders(token),
      }),
    ),
  getBillingOptions: (token: string) =>
    unwrap(
      client.GET("/v1/billing/options", {
        headers: authHeaders(token),
      }),
    ),
  createSlotCheckout: (token: string, body: SlotCheckoutRequest) =>
    unwrap(
      client.POST("/v1/billing/slot-checkouts", {
        headers: authHeaders(token),
        body,
      }),
    ),
  createBudgetTopup: (token: string, body: BudgetTopupRequest) =>
    unwrap(
      client.POST("/v1/billing/budget-topups", {
        headers: authHeaders(token),
        body,
      }),
    ),
  listAgents: (token: string) =>
    unwrap(
      client.GET("/v1/agents", {
        headers: authHeaders(token),
      }),
    ),
  deployAgent: (token: string, body: DeployAgentRequest) =>
    unwrap(
      client.POST("/v1/agents", {
        headers: authHeaders(token),
        body,
      }),
    ),
  getAgent: (token: string, agentId: string) =>
    unwrap(
      client.GET("/v1/agents/{agentId}", {
        headers: authHeaders(token),
        params: { path: { agentId } },
      }),
    ),
  deleteAgent: async (token: string, agentId: string) => {
    const { error, response } = await client.DELETE("/v1/agents/{agentId}", {
      headers: authHeaders(token),
      params: { path: { agentId } },
    });

    if (error) {
      throw new ApiError(response, error);
    }
  },
  getAgentSite: (token: string, agentId: string) =>
    unwrap(
      client.GET("/v1/agents/{agentId}/site", {
        headers: authHeaders(token),
        params: { path: { agentId } },
      }),
    ),
  listAgentMessages: (token: string, agentId: string) =>
    unwrap(
      client.GET("/v1/agents/{agentId}/messages", {
        headers: authHeaders(token),
        params: { path: { agentId } },
      }),
    ),
  postAgentMessage: (token: string, agentId: string, body: PostAgentMessageRequest) =>
    unwrap(
      client.POST("/v1/agents/{agentId}/messages", {
        headers: authHeaders(token),
        params: { path: { agentId } },
        body,
      }),
    ),
};
