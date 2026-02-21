export type BibleMode = "ADMIN_TEXT" | "LINK";

const BIBLE_MODES = new Set<BibleMode>(["ADMIN_TEXT", "LINK"]);

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`${name} environment variable is required.`);
  }

  return value;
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
  return {
    url: requiredEnv("SUPABASE_URL"),
    serviceRoleKey: requiredEnv("SUPABASE_SERVICE_ROLE_KEY")
  };
}
