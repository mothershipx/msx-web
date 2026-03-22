import createClient from "openapi-fetch";

import type { paths } from "../src/lib/api/generated";

const apiBaseUrl = (process.env.VITE_API_BASE_URL || "https://api.msx.dev").replace(/\/$/, "");
const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
const email = process.env.SMOKE_USER_EMAIL?.trim();
const password = process.env.SMOKE_USER_PASSWORD?.trim();

function ensure(value: unknown, message: string): asserts value {
  if (!value) {
    throw new Error(message);
  }
}

async function signIn() {
  ensure(supabaseUrl, "VITE_SUPABASE_URL is required");
  ensure(supabasePublishableKey, "VITE_SUPABASE_PUBLISHABLE_KEY is required");
  ensure(email, "SMOKE_USER_EMAIL is required");
  ensure(password, "SMOKE_USER_PASSWORD is required");

  const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: supabasePublishableKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(`Supabase sign-in failed with HTTP ${response.status}`);
  }

  const payload = (await response.json()) as { access_token?: string };
  ensure(payload.access_token, "Supabase sign-in did not return an access token");
  return payload.access_token;
}

async function main() {
  const token = await signIn();
  const client = createClient<paths>({ baseUrl: apiBaseUrl });

  const templates = await client.GET("/v1/templates");
  if (!templates.data?.templates.length) {
    throw new Error("GET /v1/templates returned no templates");
  }

  const account = await client.GET("/v1/account", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!account.data?.account) {
    throw new Error("GET /v1/account returned no account payload");
  }

  const billing = await client.GET("/v1/billing/options", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!billing.data?.options) {
    throw new Error("GET /v1/billing/options returned no options payload");
  }

  const agents = await client.GET("/v1/agents", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!agents.data?.agents) {
    throw new Error("GET /v1/agents returned no agents array");
  }

  console.log(
    JSON.stringify(
      {
        account: {
          budget_balance_cents: account.data.account.budget.balance_cents,
          slots: account.data.account.slots,
        },
        api_base_url: apiBaseUrl,
        billing: {
          budget_minimum_cents: billing.data.options.budget_topup.minimum_amount_cents,
          slot_unit_amount_cents: billing.data.options.slot_checkout.unit_amount_cents,
        },
        template_ids: templates.data.templates.map((template) => template.id),
      },
      null,
      2,
    ),
  );
}

void main();
