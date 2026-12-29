const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const RAW_CONSUMER_URL =
  process.env.NEXT_PUBLIC_CONSUMER_URL || "http://localhost:3000";

/**
 * Single place to configure Backend API & Consumer Site URLs for Admin Studio.
 * Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_CONSUMER_URL in admin/.env.local to override.
 */
export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, "");
export const CONSUMER_BASE_URL = RAW_CONSUMER_URL.replace(/\/+$/, "");

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
