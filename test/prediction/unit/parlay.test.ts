import { bcs } from "@mysten/sui/bcs";
import { Transaction } from "@mysten/sui/transactions";
import { fromBase64 } from "@mysten/sui/utils";
import {
  buildParlayKeeperTx,
  getAccountParlays,
  placeParlay,
  placeSystemBet,
  systemBetGroups,
} from "~predict/parlay.ts";
import { describe, expect, it, vi } from "vitest";

import { Client } from "../../../src/sdk.ts";
import { createMockPredictClient } from "../helpers/mock-client.ts";
import { assertLastMoveCall, listMoveCalls } from "../helpers/ptb.ts";

const accountId = "0x" + "ab".repeat(32);
const legs = [
  { marketId: "0x686f6d65", selection: "YES" },
  { marketId: "total", selection: "NO" },
  { marketId: "away", selection: "YES" },
  { marketId: "spread", selection: "NO" },
] as const;
const common = { accountId, expiresAtMs: "1900000000000", useVoucher: false };

const pureArgument = (tx: Transaction, index: number) => {
  const { commands, inputs } = tx.getData();
  const moveCall = commands.at(-1)?.MoveCall;
  const arg = moveCall?.arguments[index];
  if (arg?.$kind !== "Input") throw new Error("Expected a pure input");
  const bytes = inputs[arg.Input]?.Pure?.bytes;
  if (!bytes) throw new Error("Expected serialized BCS bytes");
  return fromBase64(bytes);
};

describe("Predict v9 parlay PTBs", () => {
  it("uses the scoped v9 placement and preserves large u64 payouts", () => {
    const client = createMockPredictClient();
    const tx = placeParlay(client, new Transaction(), {
      ...common,
      legs: legs.slice(0, 2),
      stake: "1000000",
      indicativeGrossPayout: "9007199254740993",
    });
    expect(listMoveCalls(tx).filter((command) => command.function === "new_leg")).toHaveLength(2);
    assertLastMoveCall(tx, {
      package: client.packageId(),
      module: "waterx_prediction",
      function: "place_parlay",
    });
    expect(bcs.u64().parse(pureArgument(tx, 6))).toBe("1000000");
    expect(bcs.u64().parse(pureArgument(tx, 7))).toBe("9007199254740993");
    expect(bcs.bool().parse(pureArgument(tx, 9))).toBe(false);
  });

  it("rejects aliases of the same market before building a ticket", () => {
    const client = createMockPredictClient();
    expect(() =>
      placeParlay(client, new Transaction(), {
        ...common,
        legs: [legs[0], { marketId: "home", selection: "NO" }],
        stake: 1n,
        indicativeGrossPayout: 2n,
      }),
    ).toThrow(/distinct/);
  });

  it("builds one system-bet call with the quote order intact", () => {
    const client = createMockPredictClient();
    const unified = Client.fromClients({} as never, client);
    const groups = unified.predict.systemBetGroups("4x11");
    expect(groups).toHaveLength(11);
    expect(systemBetGroups("4x5")).toHaveLength(5);
    expect(systemBetGroups("3x4")).toEqual([
      [0, 1],
      [0, 2],
      [1, 2],
      [0, 1, 2],
    ]);
    const tx = unified.predict.placeSystemBet(new Transaction(), {
      ...common,
      legs,
      groups,
      stakePerGroup: "1000000",
      indicativeGrossPayouts: groups.map((_, i) => String(2_000_000 + i)),
    });
    assertLastMoveCall(tx, { module: "system_bet", function: "place_system_bet" });
    expect(bcs.vector(bcs.vector(bcs.u64())).parse(pureArgument(tx, 6))).toEqual(
      groups.map((group) => group.map(String)),
    );
    expect(bcs.vector(bcs.u64()).parse(pureArgument(tx, 8)).at(-1)).toBe("2000010");
    expect(listMoveCalls(tx).filter((command) => command.function === "place_parlay")).toHaveLength(
      0,
    );
  });

  it("does not send an off-chain settlement payout override", () => {
    const tx = buildParlayKeeperTx(createMockPredictClient(), {
      action: "resolveParlay",
      ticketId: "12",
    });
    assertLastMoveCall(tx, { module: "waterx_prediction", function: "resolve_parlay" });
    expect(bcs.option(bcs.u64()).parse(pureArgument(tx, 4))).toBeNull();
  });
});

it("paginates exact ticket IDs and can exclude system-bet children", async () => {
  const client = createMockPredictClient();
  const ids = ["9007199254740993", "9007199254740994"];
  const [first, second] = ids;
  const page = {
    commandResults: [
      {
        returnValues: [
          { bcs: bcs.vector(bcs.u64()).serialize(ids).toBytes() },
          { bcs: ticketBytes(ids) },
          { bcs: bcs.option(bcs.u64()).serialize(second).toBytes() },
        ],
      },
    ],
  };
  const parents = {
    commandResults: [
      { returnValues: [{ bcs: bcs.option(bcs.u64()).serialize(null).toBytes() }] },
      { returnValues: [{ bcs: bcs.option(bcs.u64()).serialize("44").toBytes() }] },
    ],
  };
  const simulate = vi
    .spyOn(client, "simulate")
    .mockResolvedValueOnce(page as never)
    .mockResolvedValueOnce(parents as never);

  const result = await getAccountParlays(client, { accountId, standaloneOnly: true });
  expect(result.ids).toEqual([first]);
  expect(result.nextCursor).toBe(second);
  expect(result.tickets[0]).toMatchObject({
    id: first,
    account_id: accountId,
    status: { $kind: "Pending" },
    stake: "1000000",
    executed_gross_payout: null,
  });
  expect(listMoveCalls(simulate.mock.calls[0]![0])[0]?.function).toBe("account_parlays");
  expect(listMoveCalls(simulate.mock.calls[1]![0]).map(({ function: name }) => name)).toEqual([
    "parent_system_bet_id",
    "parent_system_bet_id",
  ]);
});

// Move's BCS layout for vec<Parlay>, with empty optional fields and pending status tags.
const ticketBytes = (ids: string[]) =>
  Buffer.concat([
    Buffer.from([ids.length]),
    ...ids.flatMap((id) => [
      bcs.u64().serialize(id).toBytes(),
      bcs.Address.serialize(accountId).toBytes(),
      bcs.Address.serialize(accountId).toBytes(),
      Buffer.from([0]), // empty leg vector
      bcs.u64().serialize("1000000").toBytes(),
      bcs.u64().serialize("1900000000000").toBytes(),
      bcs.u64().serialize("1899000000000").toBytes(),
      Buffer.from([0, 0, 0, 0, 0, 0]), // use_voucher, status, payout, position, close, resolution
    ]),
  ]);
