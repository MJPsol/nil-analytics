import { DUNE_BASE_URL, CACHE_TTL } from "./constants";
import type { DuneExecutionResult } from "./types";

// ---------------------------------------------------------------------------
// In-memory cache
// ---------------------------------------------------------------------------
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache<T>(key: string, data: T, ttlSeconds: number): void {
  cache.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function buildHeaders(): HeadersInit {
  const apiKey = process.env.DUNE_API_KEY;
  if (!apiKey) {
    throw new Error("DUNE_API_KEY environment variable is not set");
  }
  return {
    "X-Dune-API-Key": apiKey,
    "Content-Type": "application/json",
  };
}

const POLL_INTERVAL_MS = 2_000;
const MAX_POLL_ATTEMPTS = 60; // 2 minutes max

/**
 * Poll an execution until it reaches a terminal state.
 */
async function pollExecution(
  executionId: string,
): Promise<Record<string, unknown>[]> {
  const headers = buildHeaders();

  for (let i = 0; i < MAX_POLL_ATTEMPTS; i++) {
    const res = await fetch(
      `${DUNE_BASE_URL}/execution/${executionId}/results`,
      { headers },
    );
    if (!res.ok) {
      throw new Error(`Dune poll error: ${res.status} ${res.statusText}`);
    }

    const data = (await res.json()) as DuneExecutionResult;

    if (data.state === "QUERY_STATE_COMPLETED" && data.result) {
      return data.result.rows;
    }
    if (
      data.state === "QUERY_STATE_FAILED" ||
      data.state === "QUERY_STATE_CANCELLED" ||
      data.state === "QUERY_STATE_EXPIRED"
    ) {
      throw new Error(`Dune execution failed with state: ${data.state}`);
    }

    // Still executing — wait and retry
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error("Dune execution timed out after polling");
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetch the latest results for a saved Dune query.
 *
 * Strategy:
 *  1. Try `GET /query/{id}/results` (free, no credits consumed).
 *  2. If that fails, trigger a new execution and poll until complete.
 *
 * Results are cached for 900 seconds (15 minutes).
 */
export async function getLatestResults(
  queryId: number,
): Promise<Record<string, unknown>[]> {
  const cacheKey = `dune:${queryId}`;
  const cached = getCached<Record<string, unknown>[]>(cacheKey);
  if (cached) return cached;

  const headers = buildHeaders();

  // Attempt 1: free cached results endpoint
  try {
    const res = await fetch(`${DUNE_BASE_URL}/query/${queryId}/results`, {
      headers,
    });
    if (res.ok) {
      const data = (await res.json()) as DuneExecutionResult;
      if (data.result?.rows) {
        setCache(cacheKey, data.result.rows, CACHE_TTL.dune);
        return data.result.rows;
      }
    }
  } catch {
    // fall through to execution path
  }

  // Attempt 2: trigger fresh execution
  const execRes = await fetch(`${DUNE_BASE_URL}/query/${queryId}/execute`, {
    method: "POST",
    headers,
    body: JSON.stringify({ performance: "medium" }),
  });
  if (!execRes.ok) {
    throw new Error(
      `Dune execute error: ${execRes.status} ${execRes.statusText}`,
    );
  }
  const execData = (await execRes.json()) as { execution_id: string };

  const rows = await pollExecution(execData.execution_id);
  setCache(cacheKey, rows, CACHE_TTL.dune);
  return rows;
}
