/** Independent and on-chain byte fixtures for Voucher events. */
import { describe, expect, it } from "vitest";

import { predictionEventTypes as events } from "../../../src/prediction/index.ts";

const registry = `0x${"11".repeat(32)}`;
const account = `0x${"22".repeat(32)}`;
const granter = `0x${"33".repeat(32)}`;
const raw = 9_007_199_254_740_993n;
const address = (value: string) => Buffer.from(value.slice(2), "hex");
const u64 = (value: bigint) => {
  const bytes = Buffer.alloc(8);
  bytes.writeBigUInt64LE(value);
  return bytes;
};
// All test strings/vectors are <128 bytes, so their ULEB128 length is one byte.
const coin = "1::credit::USD";
const typeName = Buffer.concat([Buffer.from([coin.length]), Buffer.from(coin)]);
const ledger = [u64(raw + 1n), u64(2n), u64(3n), u64(4n), typeName];
const ledgerValue = {
  amount: (raw + 1n).toString(),
  available: "2",
  reserved: "3",
  event_ts: "4",
  settlement_coin_type: { name: coin },
};
const identity = [address(registry), address(account)];
const identityValue = { market_registry_id: registry, account_id: account };

describe("Voucher event ABI bytes (#171)", () => {
  it.each(["VoucherGranterAdded", "VoucherGranterRemoved"] as const)("%s", (name) => {
    expect(events[name].parse(Buffer.concat([address(registry), address(granter)]))).toEqual({
      global_config_id: registry,
      granter,
    });
  });

  it("VoucherGranted includes granter and remaining budget in contract order", () => {
    expect(
      events.VoucherGranted.parse(
        Buffer.concat([
          ...identity,
          address(granter),
          u64(1n),
          u64(2n),
          u64(3n),
          u64(raw),
          u64(4n),
          typeName,
        ]),
      ),
    ).toEqual({
      ...identityValue,
      granter,
      amount: "1",
      available: "2",
      reserved: "3",
      grant_budget: raw.toString(),
      event_ts: "4",
      settlement_coin_type: { name: coin },
    });
  });

  it("VoucherRevoked", () => {
    expect(events.VoucherRevoked.parse(Buffer.concat([...identity, ...ledger]))).toEqual({
      ...identityValue,
      ...ledgerValue,
    });
  });

  it.each(["VoucherReserved", "VoucherReleased"] as const)("%s", (name) => {
    expect(events[name].parse(Buffer.concat([...identity, u64(raw), ...ledger]))).toEqual({
      ...identityValue,
      order_id: raw.toString(),
      ...ledgerValue,
    });
  });

  it("VoucherRestored", () => {
    expect(events.VoucherRestored.parse(Buffer.concat([...identity, u64(raw), ...ledger]))).toEqual(
      { ...identityValue, position_id: raw.toString(), ...ledgerValue },
    );
  });

  it("VoucherConsumed distinguishes spent from unused released credit", () => {
    expect(
      events.VoucherConsumed.parse(
        Buffer.concat([
          ...identity,
          u64(raw),
          u64(raw + 1n),
          u64(6n),
          u64(4n),
          u64(20n),
          u64(0n),
          u64(7n),
          typeName,
        ]),
      ),
    ).toEqual({
      ...identityValue,
      order_id: raw.toString(),
      position_id: (raw + 1n).toString(),
      amount: "6",
      released_amount: "4",
      available: "20",
      reserved: "0",
      event_ts: "7",
      settlement_coin_type: { name: coin },
    });
  });

  it("VoucherPauseChanged", () => {
    expect(
      events.VoucherPauseChanged.parse(Buffer.concat([address(registry), Buffer.from([1])])),
    ).toEqual({ market_registry_id: registry, paused: true });
  });

  it("VoucherGrantBudgetChanged", () => {
    expect(
      events.VoucherGrantBudgetChanged.parse(Buffer.concat([address(registry), u64(raw)])),
    ).toEqual({ market_registry_id: registry, grant_budget: raw.toString() });
  });

  it.each(["VoucherOrderPlaced", "VoucherPositionCreated"] as const)("%s", (name) => {
    const idField = name === "VoucherOrderPlaced" ? "order_id" : "position_id";
    expect(
      events[name].parse(Buffer.concat([address(registry), u64(raw), address(account), u64(4n)])),
    ).toEqual({ ...identityValue, [idField]: raw.toString(), event_ts: "4" });
  });

  it.each([
    { variant: 0, outcome: "No", gross: 0n, cash: 0n, refund: 0n },
    { variant: 1, outcome: "Yes", gross: 15n, cash: 9n, refund: 0n },
    { variant: 2, outcome: "Invalid", gross: 6n, cash: 0n, refund: 6n },
  ])("VoucherPositionSettled $outcome", ({ variant, outcome, gross, cash, refund }) => {
    const bytes = Buffer.concat([
      ...identity,
      u64(raw),
      u64(5n),
      Buffer.from([2, 65, 66, variant]),
      u64(6n),
      u64(gross),
      u64(cash),
      u64(refund),
      u64(7n),
      typeName,
    ]);
    const decoded = events.VoucherPositionSettled.parse(bytes);
    expect(decoded).toMatchObject({
      ...identityValue,
      position_id: raw.toString(),
      market_key: "5",
      market_id: [65, 66],
      filled_cost: "6",
      gross_payout: gross.toString(),
      cash_paid: cash.toString(),
      voucher_returned: refund.toString(),
      event_ts: "7",
      settlement_coin_type: { name: coin },
    });
    expect(decoded.outcome.$kind).toBe(outcome);
  });
});

describe("VoucherParlayPositionSettled Testnet receipts (#176)", () => {
  // BCS from event indices 81, 87 and 117 of tx 4NYx5caGmDKtb6CkyjtEDNu9iEvboRA26zzrU2fBwez9.
  const fixtures = [
    {
      outcome: "No",
      parlayId: "3051",
      positionId: "1951",
      gross: "0",
      cash: "0",
      returned: "0",
      bcs: "ZXHGcTHqZFvT/XR8K0w4fyOsgNgzF/gvSVyr/q3FEuDrCwAAAAAAAFswUHJMmoQwqcXSfBlU2mQPgchRyMhDh5jEeEM3YeUsnwcAAAAAAAAAIt8NAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQsW83ogEAAEo2MzIxYjcxMjY4NWQ0YzQ5MjFjMTVmZjQ3OTBkN2E5YTJiMmI3ZDNiNDRmOGIxOWEyMzA0ZTYwY2EzYWQyNmM3Ojp1c2Q6OlVTRA==",
    },
    {
      outcome: "Yes",
      parlayId: "3053",
      positionId: "1953",
      gross: "1363635",
      cash: "454545",
      returned: "0",
      bcs: "ZXHGcTHqZFvT/XR8K0w4fyOsgNgzF/gvSVyr/q3FEuDtCwAAAAAAAFswUHJMmoQwqcXSfBlU2mQPgchRyMhDh5jEeEM3YeUsoQcAAAAAAAABIt8NAAAAAACzzhQAAAAAAJHvBgAAAAAAAAAAAAAAAAAQsW83ogEAAEo2MzIxYjcxMjY4NWQ0YzQ5MjFjMTVmZjQ3OTBkN2E5YTJiMmI3ZDNiNDRmOGIxOWEyMzA0ZTYwY2EzYWQyNmM3Ojp1c2Q6OlVTRA==",
    },
    {
      outcome: "Invalid",
      parlayId: "3061",
      positionId: "1961",
      gross: "909090",
      cash: "0",
      returned: "909090",
      bcs: "ZXHGcTHqZFvT/XR8K0w4fyOsgNgzF/gvSVyr/q3FEuD1CwAAAAAAAFswUHJMmoQwqcXSfBlU2mQPgchRyMhDh5jEeEM3YeUsqQcAAAAAAAACIt8NAAAAAAAi3w0AAAAAAAAAAAAAAAAAIt8NAAAAAAAQsW83ogEAAEo2MzIxYjcxMjY4NWQ0YzQ5MjFjMTVmZjQ3OTBkN2E5YTJiMmI3ZDNiNDRmOGIxOWEyMzA0ZTYwY2EzYWQyNmM3Ojp1c2Q6OlVTRA==",
    },
  ];

  it.each(fixtures)("decodes $outcome settlement", (fixture) => {
    const event = events.VoucherParlayPositionSettled.parse(Buffer.from(fixture.bcs, "base64"));
    expect(event).toMatchObject({
      market_registry_id: "0x6571c67131ea645bd3fd747c2b4c387f23ac80d83317f82f495cabfeadc512e0",
      account_id: "0x5b3050724c9a8430a9c5d27c1954da640f81c851c8c8438798c478433761e52c",
      parlay_id: fixture.parlayId,
      position_id: fixture.positionId,
      stake: "909090",
      gross_payout: fixture.gross,
      cash_paid: fixture.cash,
      voucher_returned: fixture.returned,
      event_ts: "1796226396432",
      settlement_coin_type: {
        name: "6321b712685d4c4921c15ff4790d7a9a2b2b7d3b44f8b19a2304e60ca3ad26c7::usd::USD",
      },
    });
    expect(event.outcome.$kind).toBe(fixture.outcome);
  });
});
