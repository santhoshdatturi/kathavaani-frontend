import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { CUSTOMERS_QUERY_KEY } from "@/hooks/use-customers";
import { ApiError } from "@/lib/api";
import { AppErrorCode, ERROR_MESSAGES } from "@/lib/errors";
import type { Transaction, TransactionCreatePayload } from "@/lib/validations/transaction";

export const TRANSACTIONS_QUERY_KEY = ["transactions"] as const;

export function useTransactions(customerId: string | undefined) {
  const api = useApi();

  return useQuery({
    queryKey: [...TRANSACTIONS_QUERY_KEY, customerId ?? "all"],
    queryFn: () => api.listTransactions(customerId),
    enabled: Boolean(customerId),
  });
}

export function useCreateTransaction(customerId: string) {
  const api = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TransactionCreatePayload) => api.createTransaction(payload),
    onSuccess: (created: Transaction) => {
      void queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: CUSTOMERS_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: [...CUSTOMERS_QUERY_KEY, "detail", created.customer_id],
      });
      void queryClient.invalidateQueries({
        queryKey: [...TRANSACTIONS_QUERY_KEY, customerId],
      });
    },
    onError: (error: unknown) => {
      const message =
        error instanceof ApiError ? error.message : ERROR_MESSAGES[AppErrorCode.REQUEST_FAILED];
      toast.error(message);
    },
  });
}
