export type AuthCallbackCredential =
  | { kind: "code"; code: string }
  | { kind: "email-token"; tokenHash: string; type: "invite" | "recovery" }
  | null;

export function readAuthCallbackCredential(searchParams: Pick<URLSearchParams, "get">): AuthCallbackCredential {
  const code = searchParams.get("code");
  if (code) return { kind: "code", code };
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  if (tokenHash && (type === "invite" || type === "recovery")) return { kind: "email-token", tokenHash, type };
  return null;
}

export type AuthCallbackParameterPresence = {
  hasCode: boolean;
  hasTokenHash: boolean;
  hasType: boolean;
  typeSupported: boolean;
  hasNext: boolean;
  nextAllowed: boolean;
  hasAuthError: boolean;
  hasAuthErrorCode: boolean;
  hasAuthErrorDescription: boolean;
};

export function inspectAuthCallbackParameters(searchParams: Pick<URLSearchParams, "get">): AuthCallbackParameterPresence {
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = searchParams.get("next");
  return {
    hasCode: Boolean(code),
    hasTokenHash: Boolean(tokenHash),
    hasType: type !== null,
    typeSupported: type === "invite" || type === "recovery",
    hasNext: next !== null,
    nextAllowed: next === "/login" || next === "/login/ativar" || next === "/login/redefinir-senha",
    hasAuthError: Boolean(searchParams.get("error")),
    hasAuthErrorCode: Boolean(searchParams.get("error_code")),
    hasAuthErrorDescription: Boolean(searchParams.get("error_description")),
  };
}

export function authCallbackDestination(requestedNext: string | null): "/login" | "/login/redefinir-senha" | "/login/ativar" {
  if (requestedNext === "/login/redefinir-senha" || requestedNext === "/login/ativar") return requestedNext;
  return "/login";
}
