export type BibleMode = "ADMIN_TEXT" | "LINK";

const BIBLE_MODES = new Set<BibleMode>(["ADMIN_TEXT", "LINK"]);

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`${name} environment variable is required.`);
  }

  return value;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length < 2) {
    return null;
  }

  const payloadBase64Url = parts[1];
  const payloadBase64 = payloadBase64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = payloadBase64 + "=".repeat((4 - (payloadBase64.length % 4)) % 4);

  try {
    const json = Buffer.from(padded, "base64").toString("utf-8");
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function assertServiceRoleJwt(key: string): void {
  if (!key.startsWith("eyJ")) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY must be a JWT string that starts with 'eyJ'.");
  }

  const payload = decodeJwtPayload(key);
  if (!payload) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not a valid JWT payload.");
  }

  if (payload.role !== "service_role") {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY must be a service_role JWT (payload.role=service_role).");
  }
}

export function getBibleMode(): BibleMode {
  const mode = process.env.BIBLE_MODE;

  if (mode && BIBLE_MODES.has(mode as BibleMode)) {
    return mode as BibleMode;
  }

  return "LINK";
}

export function getAdminPassword(): string {
  return requiredEnv("ADMIN_PASSWORD");
}

export function getSupabaseConfig() {
  const serviceRoleKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  assertServiceRoleJwt(serviceRoleKey);

  return {
    url: requiredEnv("SUPABASE_URL"),
    serviceRoleKey
  };
}
