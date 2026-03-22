import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  authedApi,
  publicApi,
  type BudgetTopupRequest,
  type DeployAgentRequest,
  type PostAgentMessageRequest,
  type SlotCheckoutRequest,
} from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";

const queryKeys = {
  account: (userId: string | null) => ["account", userId] as const,
  agent: (userId: string | null, agentId: string) => ["agent", userId, agentId] as const,
  agentMessages: (userId: string | null, agentId: string) => ["agent-messages", userId, agentId] as const,
  agentSite: (userId: string | null, agentId: string) => ["agent-site", userId, agentId] as const,
  agents: (userId: string | null) => ["agents", userId] as const,
  billingOptions: (userId: string | null) => ["billing-options", userId] as const,
  template: (templateId: string) => ["template", templateId] as const,
  templates: ["templates"] as const,
};

export function useTemplatesQuery() {
  return useQuery({
    queryKey: queryKeys.templates,
    queryFn: publicApi.listTemplates,
  });
}

export function useTemplateQuery(templateId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.template(templateId || ""),
    enabled: Boolean(templateId),
    queryFn: () => publicApi.getTemplate(templateId || ""),
  });
}

export function useAccountQuery(enabled = true) {
  const { accessToken, user } = useAuth();

  return useQuery({
    queryKey: queryKeys.account(user?.id || null),
    enabled: enabled && Boolean(accessToken),
    queryFn: () => authedApi.getAccount(accessToken || ""),
  });
}

export function useBillingOptionsQuery(enabled = true) {
  const { accessToken, user } = useAuth();

  return useQuery({
    queryKey: queryKeys.billingOptions(user?.id || null),
    enabled: enabled && Boolean(accessToken),
    queryFn: () => authedApi.getBillingOptions(accessToken || ""),
  });
}

export function useAgentsQuery() {
  const { accessToken, user } = useAuth();

  return useQuery({
    queryKey: queryKeys.agents(user?.id || null),
    enabled: Boolean(accessToken),
    queryFn: () => authedApi.listAgents(accessToken || ""),
  });
}

export function useAgentQuery(agentId: string | undefined) {
  const { accessToken, user } = useAuth();

  return useQuery({
    queryKey: queryKeys.agent(user?.id || null, agentId || ""),
    enabled: Boolean(accessToken && agentId),
    queryFn: () => authedApi.getAgent(accessToken || "", agentId || ""),
    refetchInterval: (query) => {
      const agent = query.state.data?.agent;
      if (!agent) {
        return false;
      }

      if (agent.activation_status === "completed" || agent.activation_status === "failed") {
        return false;
      }

      return 5_000;
    },
  });
}

export function useAgentSiteQuery(agentId: string | undefined) {
  const { accessToken, user } = useAuth();

  return useQuery({
    queryKey: queryKeys.agentSite(user?.id || null, agentId || ""),
    enabled: Boolean(accessToken && agentId),
    queryFn: () => authedApi.getAgentSite(accessToken || "", agentId || ""),
    refetchInterval: 10_000,
  });
}

export function useAgentMessagesQuery(agentId: string | undefined) {
  const { accessToken, user } = useAuth();

  return useQuery({
    queryKey: queryKeys.agentMessages(user?.id || null, agentId || ""),
    enabled: Boolean(accessToken && agentId),
    queryFn: () => authedApi.listAgentMessages(accessToken || "", agentId || ""),
    refetchInterval: 10_000,
  });
}

export function useSlotCheckoutMutation() {
  const { accessToken, user } = useAuth();

  return useMutation({
    mutationFn: (body: SlotCheckoutRequest) => authedApi.createSlotCheckout(accessToken || "", body),
    meta: { userId: user?.id || null },
  });
}

export function useBudgetTopupMutation() {
  const { accessToken, user } = useAuth();

  return useMutation({
    mutationFn: (body: BudgetTopupRequest) => authedApi.createBudgetTopup(accessToken || "", body),
    meta: { userId: user?.id || null },
  });
}

export function useDeployAgentMutation() {
  const { accessToken, user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: DeployAgentRequest) => authedApi.deployAgent(accessToken || "", body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.account(user?.id || null) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.agents(user?.id || null) });
    },
  });
}

export function usePostAgentMessageMutation(agentId: string) {
  const { accessToken, user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: PostAgentMessageRequest) => authedApi.postAgentMessage(accessToken || "", agentId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.account(user?.id || null) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.agent(user?.id || null, agentId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.agentMessages(user?.id || null, agentId) });
    },
  });
}

export function useDeleteAgentMutation() {
  const { accessToken, user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (agentId: string) => authedApi.deleteAgent(accessToken || "", agentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.account(user?.id || null) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.agents(user?.id || null) });
    },
  });
}
