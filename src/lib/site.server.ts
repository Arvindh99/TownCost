import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";

function normalizeOrigin(value: string | undefined): string {
  if (!value) return "";
  try {
    return new URL(value.trim()).origin;
  } catch {
    return "";
  }
}

export function resolveSiteOrigin(): string {
  const env = typeof process !== "undefined" ? process.env : undefined;
  const configured = normalizeOrigin(
    env?.["SITE_URL"] || env?.["VITE_SITE_URL"] || import.meta.env.VITE_SITE_URL,
  );
  if (configured) return configured;

  try {
    const requestUrl = getRequestUrl();
    const forwardedProto = getRequestHeader("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim()
      .toLowerCase();
    const forwardedHost = getRequestHeader("x-forwarded-host")?.split(",")[0]?.trim();
    const host = forwardedHost || getRequestHeader("host")?.trim() || requestUrl.host;
    const protocol =
      forwardedProto === "https" || forwardedProto === "http"
        ? forwardedProto
        : requestUrl.protocol.replace(":", "");
    return normalizeOrigin(`${protocol}://${host}`);
  } catch {
    return "";
  }
}
