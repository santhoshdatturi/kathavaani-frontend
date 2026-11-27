import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { AppErrorCode, ERROR_MESSAGES } from "@/lib/errors";
import { useApi } from "@/hooks/use-api";
import type { UserPreferences, UserPreferencesUpdate } from "@/lib/validations/preferences";
import { useAppStore } from "@/stores/app-store";

export const PREFERENCES_QUERY_KEY = ["me", "preferences"] as const;

export function usePreferences(enabled = true) {
  const api = useApi();
  const setCachedPreferredLanguage = useAppStore((state) => state.setCachedPreferredLanguage);

  const query = useQuery({
    queryKey: PREFERENCES_QUERY_KEY,
    queryFn: () => api.getMyPreferences(),
    enabled,
  });

  useEffect(() => {
    if (query.data?.preferred_language) {
      setCachedPreferredLanguage(query.data.preferred_language);
    }
  }, [query.data?.preferred_language, setCachedPreferredLanguage]);

  return query;
}

export function useUpdatePreferences() {
  const api = useApi();
  const queryClient = useQueryClient();
  const setCachedPreferredLanguage = useAppStore((state) => state.setCachedPreferredLanguage);

  return useMutation({
    mutationFn: (payload: UserPreferencesUpdate) => api.updateMyPreferences(payload),
    onSuccess: (updated: UserPreferences) => {
      queryClient.setQueryData(PREFERENCES_QUERY_KEY, updated);
      setCachedPreferredLanguage(updated.preferred_language);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError ? error.message : ERROR_MESSAGES[AppErrorCode.REQUEST_FAILED];
      toast.error(message);
    },
  });
}
