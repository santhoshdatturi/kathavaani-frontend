export const AppErrorCode = {
  // Auth & Permissions
  AUTHENTICATION_REQUIRED: "authentication_required",
  INVALID_AUTHENTICATION_TOKEN: "invalid_authentication_token",
  AUTHENTICATION_SERVICE_UNAVAILABLE: "authentication_service_unavailable",
  FORBIDDEN: "forbidden",

  // Validation & Conflicts
  VALIDATION_FAILED: "validation_failed",
  INVALID_REQUEST: "invalid_request",
  CONFLICT: "conflict",

  // Resources
  NOT_FOUND: "not_found",
  USER_NOT_FOUND: "user_not_found",

  // Infrastructure & Dependencies
  DEPENDENCY_UNAVAILABLE: "dependency_unavailable",
  EXTERNAL_SERVICE_FAILED: "external_service_failed",
  INTERNAL_OPERATION_FAILED: "internal_operation_failed",

  // Client Transport
  NETWORK_ERROR: "network_error",
  REQUEST_FAILED: "request_failed",
} as const;

export type KnownAppErrorCode = (typeof AppErrorCode)[keyof typeof AppErrorCode];

export const ERROR_MESSAGES: Record<KnownAppErrorCode, string> = {
  [AppErrorCode.AUTHENTICATION_REQUIRED]: "Please sign in to continue.",
  [AppErrorCode.INVALID_AUTHENTICATION_TOKEN]: "Your session has expired. Please sign in again.",
  [AppErrorCode.AUTHENTICATION_SERVICE_UNAVAILABLE]:
    "Authentication is temporarily unavailable. Please try again shortly.",
  [AppErrorCode.FORBIDDEN]: "You do not have permission to perform this action.",

  [AppErrorCode.VALIDATION_FAILED]: "Please check the entered details and try again.",
  [AppErrorCode.INVALID_REQUEST]: "The request could not be processed. Please try again.",
  [AppErrorCode.CONFLICT]: "This request conflicts with existing data. Refresh and try again.",

  [AppErrorCode.NOT_FOUND]: "The requested item could not be found.",
  [AppErrorCode.USER_NOT_FOUND]: "The requested account could not be found.",

  [AppErrorCode.DEPENDENCY_UNAVAILABLE]:
    "A connected service is temporarily unavailable. Please try again shortly.",
  [AppErrorCode.EXTERNAL_SERVICE_FAILED]:
    "Could not communicate with an external service. Please try again shortly.",
  [AppErrorCode.INTERNAL_OPERATION_FAILED]:
    "Something went wrong on our side. Please try again later.",

  [AppErrorCode.NETWORK_ERROR]:
    "Unable to complete the request right now. Check your internet connection and try again.",
  [AppErrorCode.REQUEST_FAILED]: "Something went wrong. Please try again.",
};

const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: ERROR_MESSAGES[AppErrorCode.VALIDATION_FAILED],
  401: ERROR_MESSAGES[AppErrorCode.INVALID_AUTHENTICATION_TOKEN],
  403: ERROR_MESSAGES[AppErrorCode.FORBIDDEN],
  404: ERROR_MESSAGES[AppErrorCode.NOT_FOUND],
  409: ERROR_MESSAGES[AppErrorCode.CONFLICT],
  422: ERROR_MESSAGES[AppErrorCode.VALIDATION_FAILED],
  429: "Too many requests right now. Please wait a moment and try again.",
  500: ERROR_MESSAGES[AppErrorCode.INTERNAL_OPERATION_FAILED],
  502: ERROR_MESSAGES[AppErrorCode.EXTERNAL_SERVICE_FAILED],
  503: ERROR_MESSAGES[AppErrorCode.DEPENDENCY_UNAVAILABLE],
  504: "The server took too long to respond. Please try again shortly.",
};

function lookupCodeMessage(code: string | undefined): string | undefined {
  if (!code) {
    return undefined;
  }
  const entries: ReadonlyArray<[string, string]> = Object.entries(ERROR_MESSAGES);
  for (const [key, value] of entries) {
    if (key === code) {
      return value;
    }
  }
  return undefined;
}

export function resolveSafeErrorMessage(
  code?: string,
  status?: number,
  fallback = "Something went wrong. Please try again.",
): string {
  if (code && code !== AppErrorCode.REQUEST_FAILED) {
    const known = lookupCodeMessage(code);
    if (known) {
      return known;
    }
  }
  if (typeof status === "number") {
    const statusMessage = HTTP_STATUS_MESSAGES[status];
    if (statusMessage) {
      return statusMessage;
    }
    if (status >= 500) {
      return ERROR_MESSAGES[AppErrorCode.INTERNAL_OPERATION_FAILED];
    }
    if (status >= 400) {
      return ERROR_MESSAGES[AppErrorCode.INVALID_REQUEST];
    }
  }
  return lookupCodeMessage(code) ?? fallback;
}
