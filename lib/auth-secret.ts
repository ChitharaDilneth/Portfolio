export function getAuthSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  return "dev-only-insecure-fallback-secret-change-me";
}

export function assertProductionSecret() {
  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET.length < 16)
  ) {
    throw new Error("NEXTAUTH_SECRET must be set to a strong secret in production.");
  }
}
