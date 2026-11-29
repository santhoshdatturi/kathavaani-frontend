import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { ApiError } from "@/lib/api";
import { AppErrorCode, ERROR_MESSAGES } from "@/lib/errors";
import type {
  Supplier,
  SupplierCreatePayload,
  SupplierUpdatePayload,
} from "@/lib/validations/customer";

export const SUPPLIERS_QUERY_KEY = ["suppliers"] as const;

function showSafeMutationError(error: unknown) {
  const message =
    error instanceof ApiError ? error.message : ERROR_MESSAGES[AppErrorCode.REQUEST_FAILED];
  toast.error(message);
}

export function useSuppliers(query?: string, enabled = true) {
  const api = useApi();
  const normalizedQuery = query?.trim() ?? "";

  return useQuery({
    queryKey: [...SUPPLIERS_QUERY_KEY, normalizedQuery],
    queryFn: () => api.listSuppliers(normalizedQuery),
    enabled,
  });
}

export function useSupplier(supplierId: string | undefined) {
  const api = useApi();

  return useQuery({
    queryKey: [...SUPPLIERS_QUERY_KEY, "detail", supplierId],
    queryFn: () => api.getSupplier(supplierId ?? ""),
    enabled: Boolean(supplierId),
  });
}

export function useCreateSupplier() {
  const api = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SupplierCreatePayload) => api.createSupplier(payload),
    onSuccess: (created: Supplier) => {
      void queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY });
      queryClient.setQueryData([...SUPPLIERS_QUERY_KEY, "detail", created.id], created);
    },
    onError: showSafeMutationError,
  });
}

export function useUpdateSupplier(supplierId: string) {
  const api = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SupplierUpdatePayload) => api.updateSupplier(supplierId, payload),
    onSuccess: (updated: Supplier) => {
      void queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY });
      queryClient.setQueryData([...SUPPLIERS_QUERY_KEY, "detail", updated.id], updated);
    },
    onError: showSafeMutationError,
  });
}

export function useArchiveSupplier() {
  const api = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (supplierId: string) => api.archiveSupplier(supplierId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY });
    },
    onError: showSafeMutationError,
  });
}
