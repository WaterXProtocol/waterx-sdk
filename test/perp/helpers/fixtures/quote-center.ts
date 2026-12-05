/** WaterX Rule V2 REST leaf fixtures. */
import { vi } from "vitest";

import { MOCK_TESTNET_CONFIG } from "../../../helpers/fixtures/mock-testnet-config.ts";

export const SIG_HEX = "ab".repeat(64);
export const HASH_HEX = "cd".repeat(32);
export function rawLeavesText(
  symbols: string[] = ["BTCUSD"],
  proof: string[] = [HASH_HEX],
): string {
  return JSON.stringify({
    leaves: symbols.map((symbol) => ({
      item: {
        symbol,
        ticker: symbol,
        price_timestamp_ms: 1784799999000,
        price_n: 63700000000000,
        price_scale: 1000000000,
      },
      config_id: MOCK_TESTNET_CONFIG.oracle_rules.waterx.rule_config_object,
      public_key: "ab".repeat(32),
      signed_timestamp_ms: 1784800000000,
      proof,
      root: HASH_HEX,
      signature: SIG_HEX,
    })),
    unavailable: [],
  });
}
export function rawLeaves(
  symbols: string[] = ["BTCUSD"],
  proof: string[] = [HASH_HEX],
): Record<string, unknown> {
  return JSON.parse(rawLeavesText(symbols, proof)) as Record<string, unknown>;
}

export interface MockRoute {
  status?: number;
  /** Object body — stringified. Use `text` when the exact token matters. */
  body?: unknown;
  /** Verbatim response text (wire-faithful float tokens, malformed JSON, …). */
  text?: string;
}

/**
 * THE stubbed `Response` every routed quote-center mock answers with: an
 * unconfigured route (`undefined`) 404s anonymously, the way a service that
 * never had it would. Carries `headers` (read by `fetchWithPolicy`'s
 * Retry-After probe) and `body: null` (its doomed-response cancel) so the stub
 * survives the policy wrapper's own reads.
 */
export function respondWith(route: MockRoute | undefined): Response {
  const status = route?.status ?? (route ? 200 : 404);
  const text =
    route?.text ?? (route?.body === undefined ? "Not Found" : JSON.stringify(route.body));
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => text,
    json: async () => JSON.parse(text) as unknown,
    headers: new Headers(),
    body: null,
  } as unknown as Response;
}

/**
 * Route-aware quote-center mock: each route the rule reads gets its own
 * response, and an unconfigured route 404s the way a quote-center that never
 * had it would. A single blanket mock cannot express the central case — the
 * rule walks a LADDER (current leaf route → legacy leaf route → envelope) and
 * only steps down on a 404 — so every fetch is routed by pathname.
 *
 * `legacyLeaves` is `/v1/quotes/leaves`, the pre-rename path serving the same
 * leaf shape. Leaving it unset models a CURRENT quote-center (which does not
 * have it); setting it models the version-skew deployment the ladder exists for.
 */
export function mockQuoteCenter(routes: {
  leaves?: MockRoute;
  legacyLeaves?: MockRoute;
  update?: MockRoute;
}): ReturnType<typeof vi.spyOn> {
  return vi.spyOn(globalThis, "fetch").mockImplementation((input: unknown) => {
    const { pathname } = new URL(String(input));
    if (pathname.endsWith("/v1/sign/bbo/consensus"))
      return Promise.resolve(respondWith(routes.leaves));
    if (pathname.endsWith("/v1/quotes/leaves"))
      return Promise.resolve(respondWith(routes.legacyLeaves));
    if (pathname.endsWith("/v1/quotes/update")) return Promise.resolve(respondWith(routes.update));
    return Promise.resolve(respondWith(undefined));
  }) as ReturnType<typeof vi.spyOn>;
}

/** Pathnames a routed mock actually received, in order. */
export function requestedPaths(spy: ReturnType<typeof vi.spyOn>): string[] {
  return spy.mock.calls.map((call) => new URL(String(call[0])).pathname);
}

/** The happy default: the quote-center serves leaves, as wire-faithful text. */
export function mockLeafRoute(symbols: string[] = ["BTCUSD"]): ReturnType<typeof vi.spyOn> {
  return mockQuoteCenter({ leaves: { text: rawLeavesText(symbols) } });
}

/**
 * Leaf route that ECHOES whatever `?symbols=` asked for — for builder tests
 * whose refresh derives its own ticker set (market + collateral + pool
 * tokens), so the mock cannot know the list up front.
 *
 * `refuse` plays the quote-center's per-symbol 404: given the chunk it was
 * asked for, return the refusal BODY to answer with, or `undefined` to serve
 * leaves. That is the whole difference between the happy echo and the
 * unknown-symbol peel suites, so they share one route implementation.
 */
export function mockLeafRouteEchoingSymbols(opts?: {
  refuse?: (symbols: string[]) => string | undefined;
}): ReturnType<typeof vi.spyOn> {
  return vi.spyOn(globalThis, "fetch").mockImplementation((input: unknown) => {
    const url = new URL(String(input));
    if (!url.pathname.endsWith("/v1/sign/bbo/consensus")) {
      return Promise.resolve({
        ok: false,
        status: 404,
        text: async () => "Not Found",
      } as Response);
    }
    const symbols = (url.searchParams.get("symbols") ?? "").split(",").filter(Boolean);
    const refusal = opts?.refuse?.(symbols);
    if (refusal !== undefined) {
      return Promise.resolve({ ok: false, status: 404, text: async () => refusal } as Response);
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      text: async () => rawLeavesText(symbols),
    } as unknown as Response);
  }) as ReturnType<typeof vi.spyOn>;
}

/**
 * One stubbed `Response` for a plain (non-routed) fetch — the shared shape the
 * Lazer / Pyth Pro read suites assert against.
 */
export function mockFetchResponse(response: {
  status?: number;
  json?: unknown;
  text?: string;
}): ReturnType<typeof vi.spyOn> {
  const status = response.status ?? 200;
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => response.json,
    text: async () => response.text ?? JSON.stringify(response.json ?? ""),
  } as unknown as Response);
}
