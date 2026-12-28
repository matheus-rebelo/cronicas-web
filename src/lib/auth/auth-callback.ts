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

export function authCallbackDestination(requestedNext: string | null): "/login" | "/login/redefinir-senha" | "/login/ativar" {
  if (requestedNext === "/login/redefinir-senha" || requestedNext === "/login/ativar") return requestedNext;
  return "/login";
}
