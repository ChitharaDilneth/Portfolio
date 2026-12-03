export function resolveConfiguredAuthSecret(): string | undefined {
  const secret = (
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    ""
  ).trim();
  return secret.length >= 16 ? secret : undefined;
}

export function getAuthSecret(): string {
  const secret = resolveConfiguredAuthSecret();
  if (secret) {
    return secret;
  }
  return "dev-only-insecure-fallback-secret-change-me";
}

export function assertProductionSecret() {
  if (process.env.NODE_ENV === "production" && !resolveConfiguredAuthSecret()) {
    throw new Error(
      "NEXTAUTH_SECRET must be set to a strong secret (16+ chars) in production."
    );
  }
}
