import { z } from "zod";
import { env } from "@/lib/env";
import { AppErrorCode, ERROR_MESSAGES, resolveSafeErrorMessage } from "@/lib/errors";
import {
  customerSchema,
  entityResolutionResultSchema,
  type Customer,
  type CustomerCreatePayload,
  type CustomerUpdatePayload,
  type EntityResolutionResult,
} from "@/lib/validations/customer";
import {
  transactionSchema,
  type Transaction,
  type TransactionCreatePayload,
} from "@/lib/validations/transaction";
import {
  voiceCustomerExtractionSchema,
  voiceHomeResponseSchema,
  type VoiceCustomerExtraction,
  type VoiceHomeResponse,
} from "@/lib/validations/voice";
import {
  downloadUrlResponseSchema,
  storedFileSchema,
  uploadUrlResponseSchema,
  type DownloadUrlResponse,
  type StorageScope,
  type StoredFile,
  type UploadUrlResponse,
} from "@/lib/validations/file";
import {
  userPreferencesSchema,
  type UserPreferences,
  type UserPreferencesUpdate,
} from "@/lib/validations/preferences";

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

const errorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export type TokenGetter = () => Promise<string | null>;

export function createApiClient(getToken: TokenGetter) {
  async function request<T>(
    path: string,
    options: RequestInit & { schema?: z.ZodType<T> } = {},
  ): Promise<T> {
    const token = await getToken();
    const headers = new Headers(options.headers);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    let response: Response;
    try {
      response = await fetch(`${env.VITE_API_BASE_URL}${path}`, {
        ...options,
        headers,
      });
    } catch {
      throw new ApiError(ERROR_MESSAGES[AppErrorCode.NETWORK_ERROR], AppErrorCode.NETWORK_ERROR, 0);
    }

    if (!response.ok) {
      let code: string = AppErrorCode.REQUEST_FAILED;
      try {
        const parsed = errorEnvelopeSchema.safeParse(await response.json());
        if (parsed.success) {
          code = parsed.data.error.code;
        }
      } catch {
        // Fallback to HTTP status mapping
      }
      const safeMessage = resolveSafeErrorMessage(code, response.status);
      throw new ApiError(safeMessage, code, response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const data: unknown = await response.json();
    if (options.schema) {
      return options.schema.parse(data);
    }
    return data as T;
  }

  return {
    syncDevSession(): Promise<void> {
      return request<void>("/auth/session", { method: "POST" });
    },

    getMyPreferences(): Promise<UserPreferences> {
      return request("/me/preferences", {
        schema: userPreferencesSchema,
      });
    },

    updateMyPreferences(payload: UserPreferencesUpdate): Promise<UserPreferences> {
      return request("/me/preferences", {
        method: "PATCH",
        body: JSON.stringify(payload),
        schema: userPreferencesSchema,
      });
    },

    listCustomers(query?: string): Promise<Customer[]> {
      const params = new URLSearchParams();
      if (query && query.trim()) {
        params.set("q", query.trim());
      }
      const qs = params.toString();
      return request(`/customers${qs ? `?${qs}` : ""}`, {
        schema: z.array(customerSchema),
      });
    },

    getCustomer(customerId: string): Promise<Customer> {
      return request(`/customers/${customerId}`, {
        schema: customerSchema,
      });
    },

    createCustomer(payload: CustomerCreatePayload): Promise<Customer> {
      return request("/customers", {
        method: "POST",
        body: JSON.stringify(payload),
        schema: customerSchema,
      });
    },

    updateCustomer(customerId: string, payload: CustomerUpdatePayload): Promise<Customer> {
      return request(`/customers/${customerId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
        schema: customerSchema,
      });
    },

    addCustomerAlias(customerId: string, alias: string): Promise<Customer> {
      return request(`/customers/${customerId}/aliases`, {
        method: "POST",
        body: JSON.stringify({ alias }),
        schema: customerSchema,
      });
    },

    archiveCustomer(customerId: string): Promise<void> {
      return request<void>(`/customers/${customerId}`, { method: "DELETE" });
    },

    resolveCustomer(query: string): Promise<EntityResolutionResult> {
      return request("/customers/resolve", {
        method: "POST",
        body: JSON.stringify({ query }),
        schema: entityResolutionResultSchema,
      });
    },

    listTransactions(customerId?: string): Promise<Transaction[]> {
      const params = new URLSearchParams();
      if (customerId) {
        params.set("customer_id", customerId);
      }
      const qs = params.toString();
      return request(`/transactions${qs ? `?${qs}` : ""}`, {
        schema: z.array(transactionSchema),
      });
    },

    createTransaction(payload: TransactionCreatePayload): Promise<Transaction> {
      return request("/transactions", {
        method: "POST",
        body: JSON.stringify(payload),
        schema: transactionSchema,
      });
    },

    extractCustomerVoice(customerId: string, audio: File): Promise<VoiceCustomerExtraction> {
      const formData = new FormData();
      formData.append("audio", audio);
      return request(`/voice/${customerId}`, {
        method: "POST",
        body: formData,
        schema: voiceCustomerExtractionSchema,
      });
    },

    extractHomeVoice(audio: File): Promise<VoiceHomeResponse> {
      const formData = new FormData();
      formData.append("audio", audio);
      return request("/voice", {
        method: "POST",
        body: formData,
        schema: voiceHomeResponseSchema,
      });
    },

    listFiles(): Promise<StoredFile[]> {
      return request("/files", {
        schema: z.array(storedFileSchema),
      });
    },

    createUploadUrl(payload: {
      filename: string;
      mimeType: string;
      scope?: StorageScope;
    }): Promise<UploadUrlResponse> {
      return request("/files/upload-url", {
        method: "POST",
        body: JSON.stringify({
          filename: payload.filename,
          mime_type: payload.mimeType,
          scope: payload.scope ?? "uploads",
        }),
        schema: uploadUrlResponseSchema,
      });
    },

    getDownloadUrl(fileId: string): Promise<DownloadUrlResponse> {
      return request(`/files/${fileId}/download-url`, {
        schema: downloadUrlResponseSchema,
      });
    },

    deleteFile(fileId: string): Promise<void> {
      return request<void>(`/files/${fileId}`, { method: "DELETE" });
    },
  };
}

function buildSafeApiError(code: string, status: number): ApiError {
  return new ApiError(resolveSafeErrorMessage(code, status), code, status);
}

function mapUploadStatusError(status: number): ApiError {
  if (status === 403) {
    return buildSafeApiError(AppErrorCode.UPLOAD_FORBIDDEN, status);
  }
  if (status === 413) {
    return buildSafeApiError(AppErrorCode.FILE_TOO_LARGE, status);
  }
  if (status >= 500) {
    return buildSafeApiError(AppErrorCode.STORAGE_UNAVAILABLE, status);
  }
  return buildSafeApiError(AppErrorCode.UPLOAD_FAILED, status);
}

export function uploadFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  onProgress?: (percent: number) => void,
  contentType?: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl, true);
    xhr.timeout = 120_000;
    xhr.setRequestHeader("Content-Type", contentType || file.type || "application/octet-stream");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0 && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(mapUploadStatusError(xhr.status));
      }
    };

    xhr.onerror = () => {
      reject(buildSafeApiError(AppErrorCode.NETWORK_ERROR, 0));
    };

    xhr.ontimeout = () => {
      reject(buildSafeApiError(AppErrorCode.UPLOAD_TIMEOUT, 0));
    };

    xhr.onabort = () => {
      reject(buildSafeApiError(AppErrorCode.UPLOAD_ABORTED, 0));
    };

    xhr.send(file);
  });
}
