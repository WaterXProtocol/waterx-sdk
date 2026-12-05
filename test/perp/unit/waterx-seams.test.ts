/**
 * WL-2345 waterx seams — the surfaces consumers fold onto instead of
 * re-rolling quote-center plumbing: the exported raw fetchers
 * (`fetchWaterxSignedUpdate` / `fetchWaterxSignedLeaves`), the
 * coverage-policy fetch (`fetchWaterxUpdateData` strict vs partial), the
 * rule-owned replay identity (`updateIdentityBySymbol`), and the freshness
 * contract (`WATERX_MAX_PRICE_AGE_MS` / `isFreshWaterxEntry`).
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchWaterxUpdateData,
  isFreshWaterxEntry,
  parseSignedLeaves,
  WATERX_MAX_PRICE_AGE_MS,
  waterxLeavesOf,
  WaterxRule,
} from "../../../src/oracle/rules/waterx-rule.ts";
import { rawLeavesText as leavesText, mockQuoteCenter } from "../helpers/fixtures/quote-center.ts";
import { createUnitTestClient } from "../helpers/test-client.ts";

afterEach(() => vi.restoreAllMocks());

describe("fetchWaterxUpdateData — coverage policy", () => {
  it("strict (default) throws on a coverage gap, exactly like rule.fetchUpdateData", async () => {
    const client = createUnitTestClient({ oracleSource: "waterx_rule" });
    mockQuoteCenter({ leaves: { text: leavesText(["BTCUSD"]) } });

    await expect(fetchWaterxUpdateData(client, ["BTCUSD", "ETHUSD"])).rejects.toThrow(
      /does not cover ticker\(s\): ETHUSD/,
    );
  });

  it("strict success mirrors the rule's own payload, with missing: []", async () => {
    const client = createUnitTestClient({ oracleSource: "waterx_rule" });
    mockQuoteCenter({ leaves: { text: leavesText(["BTCUSD"]) } });

    const { data, missing } = await fetchWaterxUpdateData(client, ["BTCUSD"]);

    expect(missing).toEqual([]);
    expect(data?.kind).toBe("waterx_rule");
    expect(waterxLeavesOf(data)).toHaveLength(1);
  });

  it("partial: config-unlisted tickers land in `missing` and are NEVER sent to the quote-center", async () => {
    // The quote-center 404s whole batches on unknown symbols — one unlisted
    // ticker must not take down the listed ones' pull.
    const client = createUnitTestClient({ oracleSource: "waterx_rule" });
    const spy = mockQuoteCenter({ leaves: { text: leavesText(["BTCUSD"]) } });

    const { data, missing } = await fetchWaterxUpdateData(client, ["BTCUSD", "DOGEUSD"], {
      coverage: "partial",
    });

    expect(missing).toEqual(["DOGEUSD"]);
    expect(waterxLeavesOf(data)).toHaveLength(1);
    const url = new URL(String(spy.mock.calls[0]![0]));
    expect(url.searchParams.get("symbols")).toBe("BTCUSD");
  });

  it("partial: a served-short leaf response subsets the payload and reports the uncovered tickers", async () => {
    const client = createUnitTestClient({ oracleSource: "waterx_rule" });
    mockQuoteCenter({ leaves: { text: leavesText(["BTCUSD"]) } });

    const { data, missing } = await fetchWaterxUpdateData(client, ["BTCUSD", "ETHUSD"], {
      coverage: "partial",
    });

    expect(missing).toEqual(["ETHUSD"]);
    const leaves = waterxLeavesOf(data);
    expect(leaves?.map((leaf) => leaf.item.symbol)).toEqual(["BTCUSD"]);
  });

  it("partial: all-unlisted resolves { data: null, missing: <all> } without any fetch", async () => {
    const client = createUnitTestClient({ oracleSource: "waterx_rule" });
    const spy = vi.spyOn(globalThis, "fetch");

    const { data, missing } = await fetchWaterxUpdateData(client, ["DOGEUSD"], {
      coverage: "partial",
    });

    expect(data).toBeNull();
    expect(missing).toEqual(["DOGEUSD"]);
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("WaterxRule.updateIdentityBySymbol — the F-014 replay key, rule-owned", () => {
  it("leaves → symbol → its OWN signed_timestamp_ms", () => {
    const leaves = parseSignedLeaves(leavesText(["BTCUSD", "ETHUSD"]));
    const identity = WaterxRule.updateIdentityBySymbol!({
      kind: "waterx_rule",
      payload: { leaves },
    });

    expect(identity).toEqual(
      new Map([
        ["BTCUSD", 1_784_800_000_000n],
        ["ETHUSD", 1_784_800_000_000n],
      ]),
    );
  });

  it("null data → null (no identity to guard)", () => {
    expect(WaterxRule.updateIdentityBySymbol!(null)).toBeNull();
  });
});

describe("freshness contract", () => {
  it("WATERX_MAX_PRICE_AGE_MS mirrors the on-chain FeedConfig max_age default (90s)", () => {
    expect(WATERX_MAX_PRICE_AGE_MS).toBe(90_000);
  });

  it("isFreshWaterxEntry: inclusive at exactly max age, stale one ms past it", () => {
    const entry = { price: 1, conf: 0, publishTimeMs: 1_000_000 };
    expect(isFreshWaterxEntry(entry, 1_000_000 + WATERX_MAX_PRICE_AGE_MS)).toBe(true);
    expect(isFreshWaterxEntry(entry, 1_000_000 + WATERX_MAX_PRICE_AGE_MS + 1)).toBe(false);
  });
});
