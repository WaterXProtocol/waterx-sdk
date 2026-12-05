/** WaterX Rule V2 signed leaves. The deployment document chooses the package and
 * Config; the leaf provides a signer key, never a transaction target. */
import { fromHex } from "@mysten/bcs";
import type { Transaction, TransactionArgument } from "@mysten/sui/transactions";

import { rulePackageId, type WaterXConfig } from "../../config.ts";
import type { Network } from "../../constants.ts";
import {
  collectSingleWithProof,
  newBatchItem,
} from "../../generated/waterx_rule_v2/waterx_rule.ts";
import { INTEGER_TOKEN, parseJsonWithNumberSource } from "../../utils/json-exact.ts";
import type { OracleHost } from "../host.ts";
import {
  assertRuleUpdateData,
  type PriceUpdateRule,
  type RuleUpdateData,
} from "../price-update-rule.ts";
import {
  classifyQuoteCenter404,
  describeQuoteCenterFailure,
  namedQuoteCenterSymbol,
  quoteCenterErrorMeaning,
} from "../quote-center-error.ts";
import type { OraclePriceEntry } from "../read-prices.ts";
import { waterxServedTickers, waterxServes } from "../served-tickers.ts";
import {
  FetchPolicyError,
  fetchWithPolicy,
  joinEndpointPath,
  type FetchPolicy,
} from "../update-fetch.ts";

export const MERKLE_ROOT_INTENT = 2;
export const WATERX_INFRA: Record<Network, { endpoint: string }> = {
  MAINNET: { endpoint: "https://quote-center.waterx.app" },
  TESTNET: { endpoint: "https://quote-center-staging.waterx.app" },
};
export function waterxQuoteCenterEndpoint(network: Network): string {
  return WATERX_INFRA[network].endpoint;
}
export const WATERX_MAX_PRICE_AGE_MS = 90_000;
export const WATERX_CLOCK_SKEW_TOLERANCE_MS = 5_000;
export function isFreshWaterxEntry(
  entry: Pick<OraclePriceEntry, "publishTimeMs">,
  nowMs: number,
): boolean {
  const age = nowMs - entry.publishTimeMs;
  return age >= -WATERX_CLOCK_SKEW_TOLERANCE_MS && age <= WATERX_MAX_PRICE_AGE_MS;
}

export interface WaterxBatchItem {
  symbol: string;
  ticker: string;
  price_timestamp_ms: bigint;
  price_n: bigint;
  price_scale: bigint;
}
export interface WaterxSignedLeaf {
  config_id: string;
  public_key: string;
  signed_timestamp_ms: bigint;
  item: WaterxBatchItem;
  root: string;
  proof: string[];
  signature: string;
}
export interface WaterxLeafPayload {
  readonly leaves: readonly WaterxSignedLeaf[];
}
export type WaterxUpdatePayload = WaterxLeafPayload;
const LEAF_ROUTE = "v1/sign/bbo/consensus";
export const WATERX_MAX_BATCH_SYMBOLS = 32;
const U64_MAX = (1n << 64n) - 1n;
function isU64(n: unknown): n is bigint {
  return typeof n === "bigint" && n >= 0n && n <= U64_MAX;
}
function isHex(value: unknown, bytes: number): value is string {
  return typeof value === "string" && value.length === bytes * 2 && /^[0-9a-fA-F]+$/.test(value);
}
function isConfigId(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("0x") && isHex(value.slice(2), 32);
}
function hasFields(value: unknown, fields: readonly string[]): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.keys(value).length === fields.length &&
    fields.every((k) => Object.hasOwn(value, k))
  );
}
function isSignedLeafShape(value: unknown): value is WaterxSignedLeaf {
  if (
    !hasFields(value, [
      "config_id",
      "public_key",
      "signed_timestamp_ms",
      "item",
      "root",
      "proof",
      "signature",
    ])
  )
    return false;
  const item = value.item;
  return (
    hasFields(item, ["symbol", "ticker", "price_timestamp_ms", "price_n", "price_scale"]) &&
    typeof item.symbol === "string" &&
    item.symbol.length > 0 &&
    typeof item.ticker === "string" &&
    item.ticker.length > 0 &&
    isU64(item.price_timestamp_ms) &&
    isU64(item.price_n) &&
    isU64(item.price_scale) &&
    isU64(value.signed_timestamp_ms) &&
    isConfigId(value.config_id) &&
    isHex(value.public_key, 32) &&
    isHex(value.signature, 64) &&
    isHex(value.root, 32) &&
    Array.isArray(value.proof) &&
    value.proof.every((p) => isHex(p, 32))
  );
}
function isPayload(value: unknown): value is WaterxLeafPayload {
  return (
    hasFields(value, ["leaves"]) &&
    Array.isArray(value.leaves) &&
    value.leaves.every(isSignedLeafShape)
  );
}
function parseWithExactIntegers(text: string, what: string): unknown {
  return parseJsonWithNumberSource(text, (value, source) => {
    if (source !== undefined) return INTEGER_TOKEN.test(source) ? BigInt(source) : value;
    // No JSON source access on this runtime: fall back to the parsed value.
    if (!Number.isInteger(value)) return value;
    if (!Number.isSafeInteger(value)) {
      throw new Error(
        `waterx ${what} carries an integer above 2^53 and this runtime lacks JSON ` +
          "source access — cannot preserve u64 precision for the signed payload",
      );
    }
    return BigInt(value);
  });
}
export function parseSignedLeaves(text: string): WaterxSignedLeaf[] {
  const raw = parseWithExactIntegers(text, "leaf") as { leaves?: unknown } | null;
  if (!Array.isArray(raw?.leaves))
    throw new Error("WaterX quote-center returned a malformed leaf response (expected { leaves })");
  const seen = new Set<string>();
  return raw.leaves.map((leaf: unknown, i: number) => {
    if (!isSignedLeafShape(leaf))
      throw new Error(`WaterX quote-center returned a malformed signed leaf at index ${i}`);
    if (seen.has(leaf.item.symbol))
      throw new Error(`Duplicate signed leaf for ${leaf.item.symbol}`);
    seen.add(leaf.item.symbol);
    return leaf;
  });
}

function deployment(config: WaterXConfig) {
  const rule = config.oracle_rules.waterx;
  if (rule.package !== "waterx_rule_v2" || !isConfigId(rule.rule_config_object))
    throw new Error(
      "WaterX Rule V2 requires oracle_rules.waterx to reference waterx_rule_v2 and its Config object",
    );
  const packageId = rulePackageId(config, rule);
  if (!isConfigId(packageId))
    throw new Error("WaterX Rule V2 package is not a 32-byte Sui package ID");
  return { configId: rule.rule_config_object, packageId };
}
/** Check the trusted call target at startup. Deployments without a WaterX leg have no target to validate. */
export function assertWaterxRuleV2Config(config: WaterXConfig): void {
  if (waterxServedTickers(config).length > 0) deployment(config);
}
function assertConfig(configId: string, leaf: WaterxSignedLeaf): void {
  if (leaf.config_id.toLowerCase() !== configId.toLowerCase())
    throw new Error("WaterX Rule V2 leaf config_id does not match the deployment Config");
}
function resolveWaterxInfra(host: OracleHost): { endpoint: string; fetch?: FetchPolicy } {
  return {
    endpoint: host.waterx?.endpoint ?? WATERX_INFRA[host.network].endpoint,
    fetch: host.waterx?.fetch,
  };
}
async function fetchQuoteCenter(
  endpoint: string,
  path: string,
  symbols: string[],
  what: string,
  fetchOpts?: FetchPolicy,
): Promise<Response> {
  const url = joinEndpointPath(endpoint, path);
  url.searchParams.set("symbols", symbols.join(","));
  try {
    return await fetchWithPolicy(url.toString(), { method: "GET" }, { ...fetchOpts });
  } catch (err) {
    if (err instanceof FetchPolicyError && err.status !== undefined) {
      const body = err.bodySnippet ? ` ${err.bodySnippet}` : "";
      throw new Error(
        `WaterX quote-center ${what} failed: ${err.status}${body} (retries exhausted after ${err.attempts} attempts)`,
        { cause: err },
      );
    }
    throw err;
  }
}
export type LeafPull = { leaves: WaterxSignedLeaf[] } | { unknownSymbol: string };

/** Fetch only the V2 shape. Missing routes never fall back to an enclave or batch. */
export async function fetchWaterxSignedLeaves(
  endpoint: string,
  symbols: string[],
  fetchOpts?: FetchPolicy,
): Promise<LeafPull> {
  if (!symbols.length) return { leaves: [] };
  const chunks = chunkSymbols([...new Set(symbols)]);
  const pulls = await Promise.all(
    chunks.map((chunk) => fetchLeafChunk(endpoint, LEAF_ROUTE, chunk, fetchOpts)),
  );
  const leaves: WaterxSignedLeaf[] = [];
  const seen = new Set<string>();
  for (const pull of pulls) {
    if ("unknownSymbol" in pull) return pull;
    for (const leaf of pull.leaves) {
      if (seen.has(leaf.item.symbol))
        throw new Error(`Duplicate signed leaf for ${leaf.item.symbol}`);
      seen.add(leaf.item.symbol);
      leaves.push(leaf);
    }
  }
  return { leaves };
}
function chunkSymbols(symbols: string[]): string[][] {
  if (symbols.length <= WATERX_MAX_BATCH_SYMBOLS) return [symbols];
  const out: string[][] = [];
  for (let i = 0; i < symbols.length; i += WATERX_MAX_BATCH_SYMBOLS) {
    out.push(symbols.slice(i, i + WATERX_MAX_BATCH_SYMBOLS));
  }
  return out;
}

async function fetchLeafChunk(
  endpoint: string,
  route: string,
  symbols: string[],
  fetchOpts?: FetchPolicy,
): Promise<LeafPull> {
  const res = await fetchQuoteCenter(endpoint, route, symbols, "leaf fetch", fetchOpts);
  if (res.status === 404) {
    // A refusal identifying an unknown symbol is recoverable for partial coverage.
    const verdict = await classifyQuoteCenter404(res, route);
    if (verdict.kind === "route_missing")
      throw new Error(`WaterX quote-center V2 signed leaf route unavailable: ${verdict.detail}`);
    const { refusal, shown } = verdict;
    if (refusal.code !== undefined && quoteCenterErrorMeaning(refusal) !== "unknown_symbol") {
      throw new Error(
        `WaterX quote-center refused the leaf request: 404 code ` +
          `${String(refusal.code)} ${shown}`,
      );
    }
    // A CODED refusal is answered entirely from structured fields: the code
    // said unknown-symbol, so the `symbol` field must name it. Falling back to
    // the message here would let prose decide something the contract already
    // covers — and a service new enough to send a code always sends `symbol`.
    if (refusal.code !== undefined) {
      if (refusal.symbol) return { unknownSymbol: refusal.symbol };
      throw new Error(
        `WaterX quote-center signalled an unknown symbol (code ${String(refusal.code)}) ` +
          `without a \`symbol\` field: ${shown}`,
      );
    }
    return { unknownSymbol: namedQuoteCenterSymbol(refusal)! };
  }
  if (!res.ok) {
    throw new Error(
      `WaterX quote-center leaf fetch failed: ${await describeQuoteCenterFailure(res)}`,
    );
  }
  // Raw text, not res.json(): u64s must survive as exact bigints.
  return { leaves: parseSignedLeaves(await res.text()) };
}
function assertCoverage(what: string, tickers: string[], covered: Iterable<string>): void {
  const have = new Set(covered);
  const missing = tickers.filter((t) => !have.has(t));
  if (missing.length > 0) {
    throw new Error(
      `WaterX quote-center ${what} does not cover ticker(s): ${missing.join(", ")} ` +
        `(requested ${tickers.join(", ")}; served ${[...have].join(", ") || "none"})`,
    );
  }
}

export function waterxLeavesOf(data: RuleUpdateData): readonly WaterxSignedLeaf[] | null {
  return (
    assertRuleUpdateData(
      data,
      "waterx_rule",
      isPayload,
      "{ leaves: [WaterX Rule V2 signed leaves] }",
    )?.leaves ?? null
  );
}
export function feedWaterxRuleWithProof(
  tx: Transaction,
  host: OracleHost,
  collector: TransactionArgument,
  leaf: WaterxSignedLeaf,
): void {
  const { configId, packageId } = deployment(host.config);
  if (!isSignedLeafShape(leaf)) throw new Error("Malformed WaterX Rule V2 signed leaf");
  assertConfig(configId, leaf);
  const { symbol, ticker, price_timestamp_ms, price_n, price_scale } = leaf.item;
  const item = newBatchItem({
    package: packageId,
    arguments: {
      symbol,
      ticker,
      priceTimestampMs: price_timestamp_ms,
      priceN: price_n,
      priceScale: price_scale,
    },
  })(tx);
  collectSingleWithProof({
    package: packageId,
    arguments: {
      collector,
      config: tx.object(configId),
      publicKey: Array.from(fromHex(leaf.public_key)),
      timestampMs: leaf.signed_timestamp_ms,
      item,
      proof: leaf.proof.map((p) => Array.from(fromHex(p))),
      sig: Array.from(fromHex(leaf.signature)),
    },
  })(tx);
}

type Quotes = { route: "leaves"; payload: WaterxLeafPayload; items: readonly WaterxBatchItem[] };
async function pullWaterxQuotesOrUnknown(
  endpoint: string,
  symbols: string[],
  fetchOpts?: FetchPolicy,
): Promise<Quotes | { unknownSymbol: string }> {
  const p = await fetchWaterxSignedLeaves(endpoint, symbols, fetchOpts);
  return "leaves" in p
    ? { route: "leaves", payload: { leaves: p.leaves }, items: p.leaves.map((l) => l.item) }
    : p;
}
export async function pullWaterxQuotes(
  endpoint: string,
  symbols: string[],
  fetchOpts?: FetchPolicy,
): Promise<Quotes> {
  const p = await pullWaterxQuotesOrUnknown(endpoint, symbols, fetchOpts);
  if ("unknownSymbol" in p)
    throw new Error(
      `WaterX quote-center leaves: unknown signed symbol ${p.unknownSymbol} (requested ${symbols.join(", ")})`,
    );
  return p;
}
async function pullWaterxData(
  host: OracleHost,
  tickers: string[],
  coverage: "strict" | "partial",
): Promise<{ data: RuleUpdateData; missing: string[] }> {
  // One partition pass over the declared feed list (`oracle_rules.waterx.feeds`),
  // own-keys-only: a prototype-key ticker ("toString") must read as unlisted,
  // not pass as an inherited Function and reach the network.
  const missing: string[] = [];
  const listed: string[] = [];
  for (const ticker of tickers) {
    (waterxServes(host.config, ticker) ? listed : missing).push(ticker);
  }
  // Unlisted tickers never reach the network on EITHER policy — the
  // quote-center 404s a whole batch on one unknown symbol. Strict surfaces
  // the per-ticker message; partial just records the gap and pulls the rest.
  if (coverage === "strict" && missing.length > 0) {
    throw new Error(
      `waterx_rule: ticker not served by the quote-center (absent from ` +
        `oracle_rules.waterx.feeds, or a prediction symbol): ${missing[0]}`,
    );
  }
  if (listed.length === 0) return { data: null, missing };

  const { configId } = deployment(host.config);
  const { endpoint, fetch: fetchOpts } = resolveWaterxInfra(host);

  if (coverage === "strict") {
    const { route, payload, items } = await pullWaterxQuotes(endpoint, listed, fetchOpts);
    for (const leaf of payload.leaves) assertConfig(configId, leaf);
    assertCoverage(route, listed, new Set(items.map((item) => item.symbol)));
    return { data: { kind: "waterx_rule", payload }, missing };
  }

  // Partial: peel unknown-symbol refusals one at a time. The quote-center
  // 404s a whole leaf batch naming the FIRST symbol it does not know (a
  // config newer than the deployed quote-center), so each pass isolates one
  // and refetches the rest — bounded by the request size, and each peeled
  // symbol lands in `missing` exactly like a 200 that omitted it.
  let remaining = listed;
  for (;;) {
    const pulled = await pullWaterxQuotesOrUnknown(endpoint, remaining, fetchOpts);
    if ("unknownSymbol" in pulled) {
      if (!remaining.includes(pulled.unknownSymbol)) {
        // A refusal naming something we never asked for cannot be peeled —
        // retrying would loop forever on the same response.
        throw new Error(
          `WaterX quote-center refused a symbol it was not asked for: ` +
            `${pulled.unknownSymbol} (requested ${remaining.join(", ")})`,
        );
      }
      missing.push(pulled.unknownSymbol);
      remaining = remaining.filter((t) => t !== pulled.unknownSymbol);
      if (remaining.length === 0) return { data: null, missing };
      continue;
    }
    for (const leaf of pulled.payload.leaves) assertConfig(configId, leaf);
    const served = new Set(pulled.items.map((item) => item.symbol));
    const covered: string[] = [];
    for (const ticker of remaining) (served.has(ticker) ? covered : missing).push(ticker);
    return {
      data:
        covered.length > 0
          ? WaterxRule.narrowUpdateData(
              host,
              { kind: "waterx_rule", payload: pulled.payload },
              covered,
            )
          : null,
      missing,
    };
  }
}
export const WaterxRule: PriceUpdateRule = {
  kind: "waterx_rule",
  supportedTickers: waterxServedTickers,
  async fetchUpdateData(host, tickers) {
    return (await pullWaterxData(host, tickers, "strict")).data;
  },
  fetchUpdateDataPartial(host, tickers) {
    return pullWaterxData(host, tickers, "partial");
  },
  narrowUpdateData(host, data, tickers) {
    if (!tickers.length) return null;
    const leaves = waterxLeavesOf(data);
    if (!leaves) return null;
    const { configId } = deployment(host.config);
    const bySymbol = new Map<string, WaterxSignedLeaf>();
    for (const leaf of leaves) {
      assertConfig(configId, leaf);
      if (bySymbol.has(leaf.item.symbol))
        throw new Error(`Duplicate signed leaf for ${leaf.item.symbol}`);
      bySymbol.set(leaf.item.symbol, leaf);
    }
    const subset: WaterxSignedLeaf[] = [];
    for (const ticker of tickers) {
      const leaf = bySymbol.get(ticker);
      if (!leaf) return null;
      subset.push(leaf);
    }
    return { kind: "waterx_rule", payload: { leaves: subset } };
  },
  updateIdentityBySymbol(data) {
    const leaves = waterxLeavesOf(data);
    return leaves
      ? new Map(leaves.map((leaf) => [leaf.item.symbol, leaf.signed_timestamp_ms]))
      : null;
  },
  buildUpdateCalls() {
    /* Verification and feed share a single per-collector Move call. */
  },
};
export async function fetchWaterxUpdateData(
  host: OracleHost,
  tickers: string[],
  opts?: { coverage?: "strict" | "partial" },
): Promise<{ data: RuleUpdateData; missing: string[] }> {
  if (tickers.length === 0) return { data: null, missing: [] };
  return pullWaterxData(host, tickers, opts?.coverage ?? "strict");
}
