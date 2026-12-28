export function classifyPlayerSaveError(error: unknown): {
  category: string;
  errorCode: string | null;
  httpStatus: number | null;
  technicalMessage: string;
} {
  const value = typeof error === "object" && error !== null ? error as Record<string, unknown> : {};
  const rawCode = typeof value.code === "string" ? value.code : "";
  const errorCode = /^[a-z0-9_-]{1,80}$/i.test(rawCode) ? rawCode : null;
  const status = typeof value.status === "number" ? value.status : value.statusCode;
  const httpStatus = typeof status === "number" && status >= 100 && status <= 599 ? status : null;
  const message = typeof value.message === "string" ? value.message.toLowerCase() : "";
  const code = (errorCode ?? "").toUpperCase();

  if (code === "42501" || httpStatus === 403 || /permission denied|row-level security/.test(message)) {
    return { category: "database-permission-denied", errorCode, httpStatus, technicalMessage: "PostgreSQL denied the player save operation." };
  }
  if (code === "PGRST202" || code === "PGRST203" || code === "42883" || /function .* does not exist|could not find the function/.test(message)) {
    return { category: "database-rpc-unavailable", errorCode, httpStatus, technicalMessage: "The transactional save RPC is missing or does not match the deployed schema." };
  }
  if (code.startsWith("22") || code.startsWith("23")) {
    return { category: "database-value-rejected", errorCode, httpStatus, technicalMessage: "PostgreSQL rejected a value or constraint in the player save." };
  }
  if (httpStatus === 401) {
    return { category: "authentication", errorCode, httpStatus, technicalMessage: "The player save request did not carry an accepted authenticated session." };
  }
  if (error instanceof Error && httpStatus === null) {
    return { category: "network-or-runtime", errorCode, httpStatus, technicalMessage: "The player save failed before a database response was available." };
  }
  return { category: "database-rpc-error", errorCode, httpStatus, technicalMessage: "The player save RPC returned an unclassified database error." };
}
