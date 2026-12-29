const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Single place to configure the Backend API connection for the Client app.
 * Set NEXT_PUBLIC_API_URL in client/.env.local to override.
 */
export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, "");

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
