import { createHash } from "node:crypto";
import { getDb } from "./db";

/** Hashed so raw IP addresses are never stored. */
export function ipKey(prefix: string, ip: string): string {
  return `${prefix}:${createHash("sha256").update(ip).digest("hex").slice(0, 16)}`;
}

/**
 * Counts one hit in a fixed window stored in the database, shared by every server instance.
 * If the database is unreachable it falls back to the per-instance in-memory limiter.
 */
export async function allow(key: string, windowSeconds: number, max: number, fallback: () => boolean): Promise<boolean> {
  try {
    const { data, error } = await getDb().rpc("hit_limit", {
      p_key: key,
      p_window_seconds: windowSeconds,
      p_max: max,
    });
    if (error) throw error;
    return data === true;
  } catch (error) {
    console.error("limit check failed, using memory fallback:", error instanceof Error ? error.message : error);
    return fallback();
  }
}