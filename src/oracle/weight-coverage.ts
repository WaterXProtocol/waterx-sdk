/**
 * `weight-coverage.ts` — the ON-CHAIN half of "can this deployment price these
 * tickers", and the only place the fed-set invariant is actually enforced.
 *
 * Everything in `validate.ts` reasons from config alone: it answers "does some
 * listed source carry a feed for this ticker". That is necessary and not
 * sufficient, because the aggregator decides which contributions COUNT. The
 * dangerous shape is a ticker that is servable by config yet weighted to a rule
 * the fed set cannot supply: `refreshOraclePrices` happily aggregates it from a
 * source the chain does not weight, `remove_outliers` finds no weighted
 * contribution, and the abort takes down the WHOLE PTB — every other ticker in
 * the same build with it.
 *
 * The mirror-image shape is just as dangerous and less obvious: a ticker
 * weighted to a rule this client DOES list, but whose feed that source does not
 * carry. Being in the fed set buys nothing per ticker — `refreshOraclePrices`
 * groups a ticker under a source only when that source's feeds have it — so the
 * leg never appears and the weighted rule is starved just the same.
 *
 * The config-only asserts wave both shapes through; only reading the weights
 * catches them — a ticker weighted to a rule the SDK does not know at all, a
 * rule it knows but this deployment does not list, and a symbol the chain
 * weights to `WaterxRule` that the document dropped from
 * `oracle_rules.waterx.feeds`.
 *
 * Async and chain-reading, so it is NOT on the build path — it belongs in a
 * deployment's boot sequence or a pre-release check, next to
 * `assertOracleWriteCoverage`.
 */

import { ownEntry } from "../utils/record.ts";
import type { OracleHost } from "./host.ts";
import type { OracleSource } from "./price-update-rule.ts";
import { resolveOracleRule } from "./rule-registry.ts";

/**
 * The on-chain witness struct each SDK source feeds. The aggregator's weight
 * table is keyed by these type names, so this is the join between what the
 * chain requires and what the fed set can supply.
 *
 * `ConstantRule` is an auxiliary leg rather than a source — the SDK feeds it
 * alongside whichever source ran, so a ticker weighted only to it needs no
 * source. Anything NOT in this map cannot be supplied by this SDK at any fed
 * set, so an unknown witness name is always reported as unsuppliable. That
 * includes `SupraRule`, whose `oracle_rules.supra` block DOES exist in v2 and
 * carries `pair_ids`, but which v2 cannot make feedable, because feeding it
 * needs an `oracle_holder` the schema has no field for. A ticker whose
 * aggregator weights `SupraRule` is therefore unsuppliable and this check must
 * report it.
 */
const WITNESS_TO_SOURCE: Readonly<Record<string, OracleSource>> = Object.freeze({
  PythLazerRule: "pyth_lazer_rule",
  WaterxRule: "waterx_rule",
});

/** One ticker's on-chain weighting, as far as fed-set coverage is concerned. */
export interface TickerWeightCoverage {
  ticker: string;
  /** Weighted rule witness names, as the aggregator holds them. */
  weighted: string[];
  /** Weighted rules this client's fed set cannot feed (unknown to the SDK, or unlisted). */
  unsuppliable: string[];
}

/** Raised by {@link assertOracleWeightCoverage}; `rows` names every offender. */
export class OracleWeightCoverageError extends Error {
  readonly rows: TickerWeightCoverage[];

  constructor(rows: TickerWeightCoverage[]) {
    const detail = rows.map((r) => `${r.ticker} weights ${r.unsuppliable.join(" + ")}`).join("; ");
    super(
      `on-chain aggregator weights name rule(s) this fed set cannot supply: ${detail}. ` +
        `Aggregating such a ticker emits a collector with no WEIGHTED contribution, so ` +
        `remove_outliers aborts EMissingPriceSource and takes the whole PTB down — every ` +
        `other ticker in the same build with it. Fix by migrating the on-chain weight to a ` +
        `rule this deployment feeds, or by not requesting these tickers.`,
    );
    this.name = "OracleWeightCoverageError";
    this.rows = rows;
  }
}

/** Raised when an aggregator object cannot be decoded — see `readOracleWeightCoverage`. */
export class OracleWeightUnreadableError extends Error {
  readonly ticker: string;

  constructor(ticker: string, aggregatorId: string, why: string) {
    super(
      `cannot read aggregator ${aggregatorId} for ${ticker}: ${why}. This check exists to fail ` +
        `CLOSED, so an undecodable weight table is an error rather than an empty one — treating ` +
        `it as "no weights" would certify every ticker clean without verifying anything.`,
    );
    this.name = "OracleWeightUnreadableError";
    this.ticker = ticker;
  }
}

/** `0x…::aggregator::WaterxRule` → `WaterxRule`; already-short names pass through. */
function witnessName(raw: unknown, host: OracleHost): string {
  const s = typeof raw === "string" ? raw : String((raw as { name?: unknown })?.name ?? raw);
  const short = s.split("::").pop() ?? s;
  // V1 and V2 both call their witness WaterxRule, but Move types are keyed by
  // their defining package, not their suffix or the latest published revision.
  if (short === "WaterxRule") {
    const original = host.config.packages.waterx_rule_v2?.original_id;
    const [address, module, name, extra] = s.split("::");
    if (
      !original ||
      module !== "waterx_rule" ||
      name !== "WaterxRule" ||
      extra !== undefined ||
      address?.toLowerCase().replace(/^0x/, "") !== original.toLowerCase().replace(/^0x/, "")
    )
      return "unconfigured:" + s;
  }
  return short;
}

/**
 * Read each ticker's aggregator and report which weighted rules this fed set
 * cannot supply.
 *
 * Tickers with no aggregator entry in the config are skipped, not failed: an
 * unlisted aggregator means the deployment does not price that ticker on chain
 * at all, which {@link assertOracleWriteCoverage} is the right check for.
 */
export async function readOracleWeightCoverage(
  host: OracleHost,
  tickers: readonly string[],
): Promise<TickerWeightCoverage[]> {
  const aggregators = host.config.objects.oracle.aggregators;

  // Which tickers each LISTED source actually feeds — per source, not merged.
  //
  // Being in the fed set is not enough: `refreshOraclePrices` groups a ticker
  // under a source only when that source's feeds carry it, so a lazer-weighted
  // ticker that only WaterX feeds gets no lazer leg no matter that lazer is
  // listed. Treating a listed source as suppliable for EVERY ticker passed
  // exactly that case, which then aborts `EMissingPriceSource` on chain.
  const feedsByWitness = new Map<string, Set<string>>();
  for (const [witness, source] of Object.entries(WITNESS_TO_SOURCE)) {
    if (host.oracleSources.includes(source)) {
      feedsByWitness.set(witness, new Set(resolveOracleRule(source).supportedTickers(host.config)));
    }
  }

  const suppliableFor = (ticker: string, witness: string): boolean => {
    const served = feedsByWitness.get(witness);
    // A source witness: suppliable only where that source has THIS ticker's feed.
    if (served !== undefined) return served.has(ticker);
    // `ConstantRule` is auxiliary, not a source, and rides only per-ticker —
    // treating it as globally available once certified a ticker clean that
    // then aborted on chain.
    if (witness === "ConstantRule") return host.isConstantTicker(ticker);
    return false;
  };

  // `ownEntry`, not `Object.hasOwn` + a bare bracket read: one own-key pass
  // that carries the id with it, so the reads below need no `!`.
  const wanted = tickers.flatMap((ticker) => {
    const id = ownEntry(aggregators, ticker);
    return id === undefined ? [] : [{ ticker, id }];
  });
  // Independent reads — one round trip each would make a 30-market boot assert
  // needlessly serial.
  const objects = await Promise.all(
    wanted.map(({ id }) =>
      // Explicit field mask: the client's `getObject` wrapper requests none, so
      // `json` would come back undefined and every aggregator would look
      // weightless — an assert that passes exactly where it must fail.
      host.grpcClient.getObject({ objectId: id, include: { json: true } }),
    ),
  );

  return wanted.map(({ ticker, id }, i) => {
    // FAIL CLOSED on anything undecodable. Defaulting a missing object / JSON /
    // weights map to an empty list made the assert succeed without verifying a
    // single weight — the exact fail-open shape this gate exists to prevent.
    const json = objects[i]?.object?.json;
    if (json === undefined || json === null || typeof json !== "object") {
      throw new OracleWeightUnreadableError(ticker, id, "no JSON payload in the object read");
    }
    const raw = (json as { weights?: { contents?: unknown[] } | unknown[] }).weights;
    const entries = Array.isArray(raw) ? raw : raw?.contents;
    if (!Array.isArray(entries)) {
      throw new OracleWeightUnreadableError(ticker, id, "no decodable `weights` table");
    }
    const weighted = entries.map((e) => witnessName((e as { key?: unknown }).key, host));
    if (weighted.some((w) => w === "" || w === "undefined")) {
      throw new OracleWeightUnreadableError(ticker, id, "a weight entry has no rule type name");
    }
    return {
      ticker,
      weighted,
      unsuppliable: weighted.filter((w) => !suppliableFor(ticker, w)),
    };
  });
}

/**
 * Throw {@link OracleWeightCoverageError} when any of `tickers` is weighted to
 * a rule this fed set cannot feed.
 *
 * The chain-reading twin of `assertOracleWriteCoverage`: that one catches a
 * ticker NO source serves (loud at build anyway), this one catches the quieter
 * and more damaging case — a ticker every config check passes, which aborts the
 * entire transaction on chain.
 */
export async function assertOracleWeightCoverage(
  host: OracleHost,
  tickers: readonly string[],
): Promise<void> {
  const rows = await readOracleWeightCoverage(host, tickers);
  const bad = rows.filter((r) => r.unsuppliable.length > 0);
  if (bad.length > 0) throw new OracleWeightCoverageError(bad);
}
