import { bcs } from "@mysten/sui/bcs";
import { Transaction } from "@mysten/sui/transactions";
import { fromBase64 } from "@mysten/sui/utils";
import {
  buildParlayActionTx,
  buildParlayKeeperTx,
  getAccountParlays,
  getParlays,
  placeParlay,
  placeSystemBet,
  systemBetGroups,
} from "~predict/parlay.ts";
import { describe, expect, it, vi } from "vitest";

import {
  ParlayCloseRequested,
  ParlayPlaced,
} from "../../../src/generated/waterx_prediction/events.ts";
import { CloseRequest } from "../../../src/generated/waterx_prediction/parlay.ts";
import { SystemBetFilled } from "../../../src/generated/waterx_prediction/system_bet.ts";
import {
  predictionEventTypes,
  predictionSystemBetEvents,
  predictionViewCalls,
} from "../../../src/prediction/index.ts";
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

const pureArgument = (tx: Transaction, index: number, commandIndex = -1) => {
  const { commands, inputs } = tx.getData();
  const moveCall = commands.at(commandIndex)?.MoveCall;
  const arg = moveCall?.arguments[index];
  if (arg?.$kind !== "Input") throw new Error("Expected a pure input");
  const bytes = inputs[arg.Input]?.Pure?.bytes;
  if (!bytes) throw new Error("Expected serialized BCS bytes");
  return fromBase64(bytes);
};

const moveCallArity = (tx: Transaction) => tx.getData().commands.at(-1)?.MoveCall?.arguments.length;

const callIndices = (tx: Transaction, name: string) =>
  tx
    .getData()
    .commands.flatMap((command, index) => (command.MoveCall?.function === name ? [index] : []));

describe("Predict parlay PTBs", () => {
  it("places a parlay with a typed leg vector and no price indication", () => {
    const client = createMockPredictClient();
    const tx = placeParlay(client, new Transaction(), {
      ...common,
      legs: legs.slice(0, 2),
      stake: "1000000",
    });
    expect(listMoveCalls(tx).filter((command) => command.function === "new_leg")).toHaveLength(2);
    assertLastMoveCall(tx, {
      package: client.packageId(),
      module: "waterx_prediction",
      function: "place_parlay",
    });
    expect(moveCallArity(tx)).toBe(10);
    expect(tx.getData().commands.find((cmd) => cmd.MakeMoveVec)?.MakeMoveVec?.type).toBe(
      `${client.packageId()}::parlay::ParlayLeg`,
    );
    expect(bcs.u64().parse(pureArgument(tx, 6))).toBe("1000000");
    expect(bcs.u64().parse(pureArgument(tx, 7))).toBe(common.expiresAtMs);
    expect(bcs.bool().parse(pureArgument(tx, 8))).toBe(false);
  });

  it("rejects aliases of the same market before building a ticket", () => {
    const client = createMockPredictClient();
    expect(() =>
      placeParlay(client, new Transaction(), {
        ...common,
        legs: [legs[0], { marketId: "home", selection: "NO" }],
        stake: 1n,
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
      groups: groups.map((group) => group.map((index) => legs[index]!)),
      stakePerGroup: "1000000",
    });
    assertLastMoveCall(tx, { module: "waterx_prediction", function: "place_system_bet" });
    expect(moveCallArity(tx)).toBe(10);
    expect(bcs.u64().parse(pureArgument(tx, 6))).toBe("1000000");
    expect(bcs.u64().parse(pureArgument(tx, 7))).toBe(common.expiresAtMs);
    const vecType = `${client.packageId()}::parlay::ParlayLeg`;
    const vectors = tx
      .getData()
      .commands.flatMap((cmd) => (cmd.MakeMoveVec ? [cmd.MakeMoveVec] : []));
    expect(vectors.map(({ type, elements }) => [type, elements.length])).toEqual([
      ...groups.map((group) => [vecType, group.length]),
      [`vector<${vecType}>`, groups.length],
    ]);
    expect(
      callIndices(tx, "new_leg").map((i) =>
        Buffer.from(bcs.vector(bcs.u8()).parse(pureArgument(tx, 0, i))).toString(),
      ),
    ).toEqual(groups.flat().map((index) => ["home", "total", "away", "spread"][index]));
    expect(listMoveCalls(tx).filter((command) => command.function === "place_parlay")).toHaveLength(
      0,
    );
  });

  it("rejects duplicate concrete groups with a different leg order", () => {
    expect(() =>
      placeSystemBet(createMockPredictClient(), new Transaction(), {
        ...common,
        groups: [
          [legs[0], legs[1]],
          [legs[1], { marketId: "home", selection: "YES" }],
        ],
        stakePerGroup: 1n,
      }),
    ).toThrow(/Duplicated system bet group/);
  });

  it("encodes standalone and grouped fills as ID-keyed structs with u128 leg prices", () => {
    const client = createMockPredictClient();
    const grossPayout = "9007199254740993";
    const price = (1n << 100n).toString();
    const fills = [
      { parlayId: "42", grossPayout, legPrices: ["4", price] },
      { parlayId: "41", grossPayout: "12", legPrices: ["1", "2"] },
    ] as const;
    const standalone = buildParlayKeeperTx(client, {
      action: "fillParlay",
      ticketId: "42",
      grossPayout,
      legPrices: fills[0].legPrices,
    });
    assertLastMoveCall(standalone, { module: "waterx_prediction", function: "fill_parlay" });
    expect(moveCallArity(standalone)).toBe(5);
    const grouped = buildParlayKeeperTx(client, { action: "fillSystemBet", ticketId: "40", fills });
    assertLastMoveCall(grouped, { module: "waterx_prediction", function: "fill_system_bet" });
    expect(moveCallArity(grouped)).toBe(6);
    expect(bcs.u64().parse(pureArgument(grouped, 3))).toBe("40");
    expect(grouped.getData().commands.at(-2)?.MakeMoveVec).toMatchObject({
      type: `${client.packageId()}::waterx_prediction::ParlayFill`,
      elements: expect.arrayContaining([expect.objectContaining({ $kind: "Result" })]),
    });
    const decodeFills = (tx: Transaction) =>
      callIndices(tx, "new_parlay_fill").map((i) => ({
        parlayId: bcs.u64().parse(pureArgument(tx, 0, i)),
        grossPayout: bcs.u64().parse(pureArgument(tx, 1, i)),
        legPrices: bcs.vector(bcs.u128()).parse(pureArgument(tx, 2, i)),
      }));
    expect(decodeFills(standalone)).toEqual([fills[0]]);
    expect(decodeFills(grouped)).toEqual(fills);
  });

  it("builds user cashout without a floor and keeper cashout amounts keyed by child ID", () => {
    const client = createMockPredictClient();
    const ticketId = "40";
    const closeOrderId = "9007199254740995";
    for (const [action, target] of [
      ["requestParlayClose", "request_parlay_close_v2"],
      ["requestSystemBetClose", "request_system_bet_close_v2"],
    ] as const) {
      const tx = buildParlayActionTx(client, { action, ticketId, expiresAtMs: common.expiresAtMs });
      assertLastMoveCall(tx, { module: "waterx_prediction", function: target });
      expect(moveCallArity(tx)).toBe(7);
      expect(bcs.u64().parse(pureArgument(tx, 4))).toBe(ticketId);
      expect(bcs.u64().parse(pureArgument(tx, 5))).toBe(common.expiresAtMs);
    }
    for (const [action, target] of [
      ["cancelSystemBet", "cancel_system_bet"],
      ["cancelSystemBetCloseLegacy", "cancel_system_bet_close"],
    ] as const) {
      const tx = buildParlayActionTx(client, { action, ticketId });
      assertLastMoveCall(tx, { module: "waterx_prediction", function: target });
      expect(moveCallArity(tx)).toBe(6);
      expect(bcs.u64().parse(pureArgument(tx, 4))).toBe(ticketId);
    }

    for (const [action, target] of [
      ["cancelParlayClose", "cancel_parlay_close_v2"],
      ["cancelSystemBetClose", "cancel_system_bet_close_v2"],
    ] as const) {
      for (const build of [buildParlayActionTx, buildParlayKeeperTx]) {
        const tx = build(client, { action, ticketId, closeOrderId });
        assertLastMoveCall(tx, { module: "waterx_prediction", function: target });
        expect(moveCallArity(tx)).toBe(7);
        expect(bcs.u64().parse(pureArgument(tx, 4))).toBe(ticketId);
        expect(bcs.u64().parse(pureArgument(tx, 5))).toBe(closeOrderId);
      }
    }
    const single = buildParlayKeeperTx(client, {
      action: "confirmParlayClose",
      ticketId,
      closeOrderId,
      proceeds: 7n,
    });
    assertLastMoveCall(single, {
      module: "waterx_prediction",
      function: "confirm_parlay_close_v2",
    });
    expect([4, 5, 6].map((i) => bcs.u64().parse(pureArgument(single, i)))).toEqual([
      ticketId,
      closeOrderId,
      "7",
    ]);
    const proceeds = [
      { parlayId: "42", amount: "9007199254740993" },
      { parlayId: "41", amount: "27" },
    ];
    const tx = buildParlayKeeperTx(client, {
      action: "confirmSystemBetClose",
      ticketId,
      closeOrderId,
      proceeds,
    });
    assertLastMoveCall(tx, {
      module: "waterx_prediction",
      function: "confirm_system_bet_close_v2",
    });
    expect(moveCallArity(tx)).toBe(8);
    expect(bcs.u64().parse(pureArgument(tx, 5))).toBe(closeOrderId);
    expect(bcs.u64().parse(pureArgument(tx, 4))).toBe(ticketId);
    expect(tx.getData().commands.at(-2)?.MakeMoveVec?.type).toBe(
      `${client.packageId()}::waterx_prediction::ParlayCloseAmount`,
    );
    expect(
      callIndices(tx, "new_parlay_close_amount").map((i) => ({
        parlayId: bcs.u64().parse(pureArgument(tx, 0, i)),
        amount: bcs.u64().parse(pureArgument(tx, 1, i)),
      })),
    ).toEqual(proceeds);
    expect(() =>
      buildParlayKeeperTx(client, {
        action: "confirmSystemBetClose",
        closeOrderId,
        ticketId,
        proceeds: [proceeds[0]!, { parlayId: 42n, amount: 0n }],
      }),
    ).toThrow(/distinct parlay IDs/);
  });

  it("requires explicit legacy actions to finish a close without an ID", () => {
    const client = createMockPredictClient();
    const ticket = { ticketId: "41", proceeds: 3n };
    expect(() =>
      buildParlayKeeperTx(client, {
        ...ticket,
        action: "confirmParlayClose",
        closeOrderId: undefined as never,
      }),
    ).toThrow();
    const tx = buildParlayKeeperTx(client, { ...ticket, action: "confirmParlayCloseLegacy" });
    assertLastMoveCall(tx, { module: "waterx_prediction", function: "confirm_parlay_close" });
    expect(moveCallArity(tx)).toBe(7);
  });

  it("does not send an off-chain settlement payout override", () => {
    const tx = buildParlayKeeperTx(createMockPredictClient(), {
      action: "resolveParlay",
      ticketId: "12",
    });
    assertLastMoveCall(tx, { module: "waterx_prediction", function: "resolve_parlay" });
    expect(bcs.option(bcs.u64()).parse(pureArgument(tx, 4))).toBeNull();
  });

  it("builds keeper rejection for one child group with an exact u64 ID", () => {
    const client = createMockPredictClient();
    const unified = Client.fromClients({} as never, client);
    const ticketId = "9007199254740993";
    const tx = unified.predict.buildParlayKeeperTx({ action: "rejectSystemBetGroup", ticketId });
    assertLastMoveCall(tx, {
      package: client.packageId(),
      module: "waterx_prediction",
      function: "reject_system_bet_group",
    });
    expect(moveCallArity(tx)).toBe(6);
    expect(bcs.u64().parse(pureArgument(tx, 4))).toBe(ticketId);
    expect(tx.getData().commands.at(-1)?.MoveCall?.typeArguments).toEqual([
      client.settlementCoinType(),
    ]);
    expect(listMoveCalls(tx).at(-2)).toMatchObject({
      package: client.bucketFrameworkPackageId(),
      module: "account",
      function: "request",
    });
  });
});

it("decodes independently serialized v9 event and close layouts", () => {
  const registry = "0x" + "cd".repeat(32);
  const registryBcs = bcs.Address.serialize(registry).toBytes();
  const accountBcs = bcs.Address.serialize(accountId).toBytes();
  const u64 = (value: string) => bcs.u64().serialize(value).toBytes();
  const id = "9007199254740993";
  const expiry = "1900000000000";
  const timestamp = "1899000000000";
  const amount = (1n << 100n).toString();
  expect(
    ParlayPlaced.parse(
      Buffer.concat([
        registryBcs,
        u64(id),
        accountBcs,
        Uint8Array.of(0),
        u64("10"),
        u64(expiry),
        Uint8Array.of(1),
        u64(timestamp),
      ]),
    ),
  ).toEqual({
    market_registry_id: registry,
    parlay_id: id,
    account_id: accountId,
    legs: [],
    stake: "10",
    expires_at_ms: expiry,
    use_voucher: true,
    event_ts: timestamp,
  });
  expect(
    ParlayCloseRequested.parse(
      Buffer.concat([registryBcs, u64(id), accountBcs, u64(expiry), u64(timestamp)]),
    ),
  ).toEqual({
    market_registry_id: registry,
    parlay_id: id,
    account_id: accountId,
    expires_at_ms: expiry,
    event_ts: timestamp,
  });
  expect(CloseRequest.parse(Buffer.concat([u64(expiry), u64(timestamp)]))).toEqual({
    expires_at_ms: expiry,
    self_cancel_after_ms: timestamp,
  });
  expect(
    SystemBetFilled.parse(
      Buffer.concat([registryBcs, u64(id), bcs.u128().serialize(amount).toBytes(), u64(timestamp)]),
    ),
  ).toEqual({
    registry_id: registry,
    system_bet_id: id,
    gross_payout: amount,
    timestamp_ms: timestamp,
  });
});

it("decodes the same exact V2 close ID from the batch and child events", () => {
  const registry = "0x" + "cd".repeat(32);
  const u64 = (value: string) => bcs.u64().serialize(value).toBytes();
  const closeOrderId = "9007199254740993";
  const children = ["41", "42"];
  const header = (id: string) => [
    bcs.Address.serialize(registry).toBytes(),
    u64(id),
    u64(closeOrderId),
    bcs.Address.serialize(accountId).toBytes(),
  ];
  const timestamp = u64("12345");
  const expiry = u64("20000");
  const group = [...header("40"), bcs.vector(bcs.u64()).serialize(children).toBytes()];
  const batch = predictionSystemBetEvents.SystemBetCloseRequestedV2.parse(
    Buffer.concat([...group, expiry, timestamp]),
  );
  expect(batch).toMatchObject({
    system_bet_id: "40",
    close_order_id: closeOrderId,
    parlay_ids: children,
    expires_at_ms: "20000",
  });
  const child = header("41");
  const request = predictionEventTypes.ParlayCloseRequestedV2.parse(
    Buffer.concat([...child, expiry, timestamp]),
  );
  expect(request).toMatchObject({
    parlay_id: "41",
    close_order_id: batch.close_order_id,
    expires_at_ms: "20000",
  });
  const closed = predictionEventTypes.ParlayClosedV2.parse(
    Buffer.concat([...child, u64("9"), timestamp]),
  );
  expect(closed).toMatchObject({ close_order_id: closeOrderId, proceeds: "9" });
  expect(
    predictionEventTypes.ParlayCloseCancelledV2.parse(Buffer.concat([...child, timestamp]))
      .close_order_id,
  ).toBe(closeOrderId);
  for (const codec of [
    predictionSystemBetEvents.SystemBetCloseCancelledV2,
    predictionSystemBetEvents.SystemBetClosedV2,
  ]) {
    expect(codec.parse(Buffer.concat([...group, timestamp]))).toMatchObject({
      close_order_id: closeOrderId,
      parlay_ids: children,
    });
  }
});

it("builds the shared parlay pool view call and decodes both u128 cash totals", () => {
  const client = createMockPredictClient();
  const tx = new Transaction();
  tx.add(
    predictionViewCalls.parlayPool({
      package: client.packageId(),
      arguments: { marketRegistry: client.marketRegistry() },
      typeArguments: [client.settlementCoinType()],
    }),
  );
  assertLastMoveCall(tx, { package: client.packageId(), module: "view", function: "parlay_pool" });
  expect(moveCallArity(tx)).toBe(1);
  expect(tx.getData().commands[0]?.MoveCall?.typeArguments).toEqual([client.settlementCoinType()]);

  const escrow = (1n << 100n).toString();
  const liability = ((1n << 127n) + 1n).toString();
  const bytes = Buffer.concat([
    bcs.u128().serialize(escrow).toBytes(),
    bcs.u128().serialize(liability).toBytes(),
  ]);
  expect(predictionViewCalls.ParlayPoolView.parse(bytes)).toEqual({
    pending_cash_escrow: escrow,
    cash_liability: liability,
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
  expect(listMoveCalls(simulate.mock.calls[1]![0])).toEqual(
    Array(2).fill(expect.objectContaining({ module: "view", function: "parent_system_bet_id" })),
  );
});

it("reads the moved system-bet views through the unified facade with exact IDs", async () => {
  const client = createMockPredictClient();
  const unified = Client.fromClients({} as never, client);
  const ticketId = "9007199254740993";
  const systemBetId = "9007199254740991";
  const ids = [ticketId, "9007199254740992"];
  const optionU64 = bcs.option(bcs.u64());
  const simulate = vi.spyOn(client, "simulate");
  const returnNext = (bytes: Uint8Array) =>
    simulate.mockResolvedValueOnce({
      commandResults: [{ returnValues: [{ bcs: bytes }] }],
    } as never);
  returnNext(optionU64.serialize(systemBetId).toBytes());
  returnNext(optionU64.serialize(null).toBytes());
  returnNext(bcs.vector(bcs.u64()).serialize(ids).toBytes());
  returnNext(Uint8Array.of(0)); // Option<SystemBet>::None.
  returnNext(optionU64.serialize(ticketId).toBytes());
  returnNext(optionU64.serialize(null).toBytes());

  expect(await unified.predict.getParentSystemBetId({ ticketId })).toBe(systemBetId);
  expect(await unified.predict.getParentSystemBetId({ ticketId: "99" })).toBeNull();
  expect(await unified.predict.getSellableSystemBetGroupIds({ ticketId: systemBetId })).toEqual(
    ids,
  );
  expect(await unified.predict.getSystemBet({ ticketId: systemBetId })).toBeNull();
  expect(await unified.predict.getParlayCloseOrderId({ ticketId })).toBe(ticketId);
  expect(await unified.predict.getSystemBetCloseOrderId({ ticketId: systemBetId })).toBeNull();
  const targets = [
    "parent_system_bet_id",
    "parent_system_bet_id",
    "sellable_group_ids",
    "system_bet",
    "parlay_close_order_id",
    "system_bet_close_order_id",
  ];
  for (const [index, [tx]] of simulate.mock.calls.entries()) {
    assertLastMoveCall(tx, { module: "view", function: targets[index] });
    expect(bcs.u64().parse(pureArgument(tx, 1))).toBe(
      [ticketId, "99", systemBetId, systemBetId, ticketId, systemBetId][index],
    );
  }
});

it("can read children beyond the largest named system-bet preset", async () => {
  const client = createMockPredictClient();
  const ticketIds = Array.from({ length: 12 }, (_, index) => String(index + 1));
  const simulate = vi.spyOn(client, "simulate").mockResolvedValueOnce({
    commandResults: ticketIds.map(() => ({ returnValues: [{ bcs: Uint8Array.of(0) }] })),
  } as never);
  expect(await getParlays(client, { ticketIds })).toEqual(ticketIds.map(() => null));
  expect(listMoveCalls(simulate.mock.calls[0]![0])).toHaveLength(ticketIds.length);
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
