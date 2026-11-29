import { bcs } from "@mysten/sui/bcs";
import { Transaction, type TransactionArgument } from "@mysten/sui/transactions";

import { newLeg, Parlay as ParlayBcs } from "../generated/waterx_prediction/parlay.ts";
import { SystemBet as SystemBetBcs } from "../generated/waterx_prediction/system_bet.ts";
import { mapMarketView, MarketViewBcs } from "./bcs.ts";
import type { PredictClient } from "./client.ts";
import { extractReturnBytes, type ViewBaseParams } from "./fetch.ts";
import { selectionArg, type BasePredictionParams } from "./prediction.ts";
import type {
  AccountIdentityParams,
  IdArgument,
  MarketIdInput,
  Outcome,
  Selection,
} from "./types.ts";
import {
  clockArg,
  createAccountRequest,
  idArg,
  marketIdArg,
  normalizeMarketId,
  resolveAccountRegistry,
  resolveGlobalConfig,
  resolveMarketRegistry,
  resolvePackageId,
  resolveSettlementCoinType,
  toBigInt,
} from "./utils.ts";

type Raw = bigint | number | string;
type Base = BasePredictionParams & AccountIdentityParams;
export interface ParlayLegInput {
  marketId: MarketIdInput;
  selection: Selection;
}
interface TicketInput extends Base {
  accountId: IdArgument;
  legs: readonly ParlayLegInput[];
  expiresAtMs: Raw;
  useVoucher: boolean;
}
export interface PlaceParlayParams extends TicketInput {
  stake: Raw;
  indicativeGrossPayout: Raw;
}
export interface PlaceSystemBetParams extends TicketInput {
  groups: readonly (readonly number[])[];
  stakePerGroup: Raw;
  indicativeGrossPayouts: readonly Raw[];
}

export type SystemBetPreset = "3x4" | "4x11" | "4x5";
export function systemBetGroups(preset: SystemBetPreset): number[][] {
  const pairs = [
    [0, 1],
    [0, 2],
    [1, 2],
  ];
  const triples = [
    [0, 1, 2],
    [0, 1, 3],
    [0, 2, 3],
    [1, 2, 3],
  ];
  if (preset === "3x4") return [...pairs, [0, 1, 2]];
  if (preset === "4x5") return [...triples, [0, 1, 2, 3]];
  if (preset === "4x11") return [...pairs, [0, 3], [1, 3], [2, 3], ...triples, [0, 1, 2, 3]];
  throw new Error("Unknown system bet preset");
}

function call(
  client: PredictClient,
  tx: Transaction,
  p: ViewBaseParams,
  target: string,
  args: TransactionArgument[],
) {
  return tx.moveCall({
    target: `${resolvePackageId(client, p.packageId)}::${target}`,
    typeArguments: [resolveSettlementCoinType(client, p.settlementCoinType)],
    arguments: args,
  });
}
function legVector(client: PredictClient, tx: Transaction, p: TicketInput) {
  if (p.legs.length < 2 || p.legs.length > 8) throw new Error("A ticket requires 2–8 legs");
  const keys = p.legs.map((leg) => Array.from(normalizeMarketId(leg.marketId)).join(","));
  if (keys.some((key) => !key) || new Set(keys).size !== keys.length)
    throw new Error("Legs must use distinct non-empty markets");
  const pkg = resolvePackageId(client, p.packageId);
  return tx.makeMoveVec({
    elements: p.legs.map((leg) => {
      const [value] = newLeg({
        package: pkg,
        arguments: [marketIdArg(tx, leg.marketId), selectionArg(client, tx, leg.selection, pkg)],
      })(tx);
      return value;
    }),
  });
}
function userArgs(client: PredictClient, tx: Transaction, p: Base) {
  return [
    tx.object(resolveGlobalConfig(client, p.globalConfig)),
    tx.object(resolveMarketRegistry(client, p.marketRegistry)),
    tx.object(resolveAccountRegistry(client, p.accountRegistry)),
    createAccountRequest(client, tx, p),
  ];
}
function positive(value: Raw) {
  const number = toBigInt(value);
  if (number === 0n) throw new Error("Stake and indicative payouts must be positive");
  return number;
}
const u64s = bcs.vector(bcs.u64());
const u64Groups = bcs.vector(u64s);
const priceGroups = bcs.vector(bcs.vector(bcs.u128()));
export function placeParlay(
  client: PredictClient,
  tx: Transaction,
  p: PlaceParlayParams,
): Transaction {
  const stake = positive(p.stake),
    payout = positive(p.indicativeGrossPayout);
  const legs = legVector(client, tx, p);
  call(client, tx, p, "waterx_prediction::place_parlay", [
    ...userArgs(client, tx, p),
    idArg(tx, p.accountId),
    legs,
    tx.pure.u64(stake),
    tx.pure.u64(payout),
    tx.pure.u64(toBigInt(p.expiresAtMs)),
    tx.pure.bool(p.useVoucher),
    clockArg(tx),
  ]);
  return tx;
}

export function placeSystemBet(
  client: PredictClient,
  tx: Transaction,
  p: PlaceSystemBetParams,
): Transaction {
  if (!p.groups.length || p.groups.length !== p.indicativeGrossPayouts.length)
    throw new Error("System bet groups and payouts must align");
  const groupKeys = new Set<string>();
  for (const group of p.groups) {
    const key = [...group].sort((a, b) => a - b).join(",");
    if (
      group.length < 2 ||
      group.length > 8 ||
      new Set(group).size !== group.length ||
      group.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= p.legs.length) ||
      groupKeys.has(key)
    )
      throw new Error("Invalid or duplicated system bet group");
    groupKeys.add(key);
  }
  const stake = positive(p.stakePerGroup);
  toBigInt(stake * BigInt(p.groups.length));
  const legs = legVector(client, tx, p);
  call(client, tx, p, "system_bet::place_system_bet", [
    ...userArgs(client, tx, p),
    idArg(tx, p.accountId),
    legs,
    tx.pure(u64Groups.serialize(p.groups.map((group) => group.map(BigInt)))),
    tx.pure.u64(stake),
    tx.pure(u64s.serialize(p.indicativeGrossPayouts.map(positive))),
    tx.pure.u64(toBigInt(p.expiresAtMs)),
    tx.pure.bool(p.useVoucher),
    clockArg(tx),
  ]);
  return tx;
}

export type ParlayUserAction =
  | {
      action:
        | "cancelParlay"
        | "cancelParlayClose"
        | "claimParlay"
        | "refundParlay"
        | "cancelSystemBet"
        | "cancelSystemBetClose";
    }
  | { action: "requestParlayClose"; minProceeds: Raw; expiresAtMs: Raw }
  | {
      action: "requestSystemBetClose";
      groupIds: readonly Raw[];
      minProceeds: readonly Raw[];
      expiresAtMs: Raw;
    };
const userTarget = {
  cancelParlay: "waterx_prediction::cancel_parlay",
  requestParlayClose: "waterx_prediction::request_parlay_close",
  cancelParlayClose: "waterx_prediction::cancel_parlay_close",
  claimParlay: "waterx_prediction::claim_parlay",
  refundParlay: "waterx_prediction::refund_parlay",
  cancelSystemBet: "system_bet::cancel_system_bet",
  requestSystemBetClose: "system_bet::request_system_bet_close",
  cancelSystemBetClose: "system_bet::cancel_system_bet_close",
} as const;
export function buildParlayActionTx(
  client: PredictClient,
  p: Base & ParlayUserAction & { ticketId: Raw; tx?: Transaction },
): Transaction {
  const tx = p.tx ?? new Transaction();
  const extras: TransactionArgument[] = [];
  if (p.action === "requestParlayClose")
    extras.push(tx.pure.u64(toBigInt(p.minProceeds)), tx.pure.u64(toBigInt(p.expiresAtMs)));
  if (p.action === "requestSystemBetClose") {
    if (!p.groupIds.length || p.groupIds.length !== p.minProceeds.length)
      throw new Error("System bet close groups and proceeds must align");
    extras.push(
      tx.pure(u64s.serialize(p.groupIds.map(toBigInt))),
      tx.pure(u64s.serialize(p.minProceeds.map(toBigInt))),
      tx.pure.u64(toBigInt(p.expiresAtMs)),
    );
  }
  call(client, tx, p, userTarget[p.action], [
    ...userArgs(client, tx, p),
    tx.pure.u64(toBigInt(p.ticketId)),
    ...extras,
    clockArg(tx),
  ]);
  return tx;
}

export type ParlayKeeperAction =
  | {
      action: "fillParlay";
      grossPayout: Raw;
      filledCost: Raw;
      legPrices: readonly (bigint | string)[];
    }
  | {
      action: "fillSystemBet";
      grossPayouts: readonly Raw[];
      legPrices: readonly (readonly (bigint | string)[])[];
    }
  | { action: "resolveParlay" }
  | { action: "confirmParlayClose"; proceeds: Raw }
  | { action: "confirmSystemBetClose"; groupIds: readonly Raw[]; proceeds: readonly Raw[] }
  | { action: "forceClaimParlay" | "forceRefundParlay" };
export function buildParlayKeeperTx(
  client: PredictClient,
  p: Base & ParlayKeeperAction & { ticketId: Raw; tx?: Transaction },
): Transaction {
  const tx = p.tx ?? new Transaction();
  const shared = [
    tx.object(resolveGlobalConfig(client, p.globalConfig)),
    createAccountRequest(client, tx, p),
    tx.object(resolveMarketRegistry(client, p.marketRegistry)),
  ];
  const id = tx.pure.u64(toBigInt(p.ticketId));
  const account = () => tx.object(resolveAccountRegistry(client, p.accountRegistry));
  const clock = clockArg(tx);
  switch (p.action) {
    case "fillParlay":
      call(client, tx, p, "waterx_prediction::fill_parlay", [
        ...shared,
        id,
        tx.pure.u64(toBigInt(p.grossPayout)),
        tx.pure.u64(toBigInt(p.filledCost)),
        tx.pure(bcs.vector(bcs.u128()).serialize([...p.legPrices])),
        clock,
      ]);
      break;
    case "fillSystemBet":
      call(client, tx, p, "system_bet::fill_system_bet", [
        ...shared,
        id,
        tx.pure(u64s.serialize(p.grossPayouts.map(toBigInt))),
        tx.pure(priceGroups.serialize(p.legPrices.map((prices) => [...prices]))),
        clock,
      ]);
      break;
    case "resolveParlay":
      call(client, tx, p, "waterx_prediction::resolve_parlay", [
        ...shared,
        id,
        tx.pure(optionU64.serialize(null)),
        clock,
      ]);
      break;
    case "confirmParlayClose":
      call(client, tx, p, "waterx_prediction::confirm_parlay_close", [
        ...shared,
        account(),
        id,
        tx.pure.u64(toBigInt(p.proceeds)),
        clock,
      ]);
      break;
    case "confirmSystemBetClose":
      call(client, tx, p, "system_bet::confirm_system_bet_close", [
        ...shared,
        account(),
        id,
        tx.pure(u64s.serialize(p.groupIds.map(toBigInt))),
        tx.pure(u64s.serialize(p.proceeds.map(toBigInt))),
        clock,
      ]);
      break;
    case "forceClaimParlay":
    case "forceRefundParlay":
      call(
        client,
        tx,
        p,
        p.action === "forceClaimParlay"
          ? "waterx_prediction::force_claim_parlay"
          : "waterx_prediction::force_refund_parlay",
        [...shared, account(), id, clock],
      );
      break;
  }
  return tx;
}

// Keep chain snapshots lossless. The generated v9 codecs preserve raw u64 strings.
const tickets = bcs.vector(ParlayBcs);
const systems = bcs.vector(SystemBetBcs);
const optionU64 = bcs.option(bcs.u64());
type Page = ViewBaseParams & { accountId: string; cursor?: Raw; limit?: number };
async function readPage(client: PredictClient, p: Page, name: string) {
  const tx = new Transaction();
  call(client, tx, p, "view::" + name, [
    tx.object(resolveMarketRegistry(client, p.marketRegistry)),
    tx.pure.id(p.accountId),
    tx.pure(optionU64.serialize(p.cursor === undefined ? null : toBigInt(p.cursor))),
    tx.pure.u64(toBigInt(p.limit ?? 20)),
  ]);
  const result = await client.simulate(tx);
  return {
    ids: u64s.parse(extractReturnBytes(result, 0, 0)),
    bytes: extractReturnBytes(result, 0, 1),
    nextCursor: optionU64.parse(extractReturnBytes(result, 0, 2)),
  };
}
export type ParlayStatus =
  | "Pending"
  | "Open"
  | "PendingClose"
  | "Resolved"
  | "Claimed"
  | "Closed"
  | "Cancelled";
export interface ParlaySnapshot {
  id: string;
  buyer_account_id: string;
  account_id: string;
  legs: {
    market_id: number[];
    selection: { $kind: "No" | "Yes" };
    execution_price: string | null;
  }[];
  stake: string;
  expires_at_ms: string;
  self_cancel_after_ms: string;
  use_voucher: boolean;
  status: { $kind: ParlayStatus };
  executed_gross_payout: string | null;
  position_id: string | null;
  close: { min_proceeds: string; expires_at_ms: string; self_cancel_after_ms: string } | null;
  resolution: { outcome: { $kind: "No" | "Yes" | "Invalid" }; gross_payout: string } | null;
}

export async function getAccountParlays(
  client: PredictClient,
  p: Page & { standaloneOnly?: boolean },
): Promise<{
  ids: string[];
  tickets: ParlaySnapshot[];
  nextCursor: string | null;
}> {
  const page = await readPage(client, p, "account_parlays");
  const snapshots = tickets.parse(page.bytes) as unknown as ParlaySnapshot[];
  if (!p.standaloneOnly || page.ids.length === 0) {
    return { ids: page.ids, tickets: snapshots, nextCursor: page.nextCursor };
  }

  const tx = new Transaction();
  const registry = tx.object(resolveMarketRegistry(client, p.marketRegistry));
  for (const id of page.ids) {
    call(client, tx, p, "system_bet::parent_system_bet_id", [registry, tx.pure.u64(toBigInt(id))]);
  }
  const result = await client.simulate(tx);
  const standalone = snapshots.filter(
    (_, index) => optionU64.parse(extractReturnBytes(result, index)) === null,
  );
  return { ids: standalone.map(({ id }) => id), tickets: standalone, nextCursor: page.nextCursor };
}
export async function getAccountSystemBets(client: PredictClient, p: Page) {
  const page = await readPage(client, p, "account_system_bets");
  return { ids: page.ids, tickets: systems.parse(page.bytes), nextCursor: page.nextCursor };
}

type TicketLookup = ViewBaseParams & { ticketId: Raw };
export interface SystemBetSnapshot {
  account_id: string;
  stake_per_group: string;
  use_voucher: boolean;
  parlay_ids: string[];
  close_group_ids: string[] | null;
}

export async function getParlay(
  client: PredictClient,
  p: TicketLookup,
): Promise<ParlaySnapshot | null> {
  const [snapshot] = await getParlays(client, { ...p, ticketIds: [p.ticketId] });
  return snapshot ?? null;
}

export async function getParlays(
  client: PredictClient,
  p: ViewBaseParams & { ticketIds: readonly Raw[] },
): Promise<(ParlaySnapshot | null)[]> {
  if (p.ticketIds.length === 0 || p.ticketIds.length > 11) {
    throw new Error("Read one to eleven parlay tickets at once");
  }
  const tx = new Transaction();
  const registry = tx.object(resolveMarketRegistry(client, p.marketRegistry));
  for (const id of p.ticketIds) {
    call(client, tx, p, "waterx_prediction::parlay", [registry, tx.pure.u64(toBigInt(id))]);
  }
  const result = await client.simulate(tx);
  const codec = bcs.option(ParlayBcs);
  return p.ticketIds.map(
    (_, index) => codec.parse(extractReturnBytes(result, index, 0)) as ParlaySnapshot | null,
  );
}

export async function getSystemBet(
  client: PredictClient,
  p: TicketLookup,
): Promise<SystemBetSnapshot | null> {
  const tx = new Transaction();
  call(client, tx, p, "system_bet::system_bet", [
    tx.object(resolveMarketRegistry(client, p.marketRegistry)),
    tx.pure.u64(toBigInt(p.ticketId)),
  ]);
  const result = await client.simulate(tx);
  return bcs.option(SystemBetBcs).parse(extractReturnBytes(result));
}

/** Outcome per leg, in request order. Only query markets registered by a confirmed fill. */
export async function getParlayMarketOutcomes(
  client: PredictClient,
  p: ViewBaseParams & { marketIds: readonly MarketIdInput[] },
): Promise<(Outcome | null)[]> {
  if (p.marketIds.length === 0) return [];
  if (p.marketIds.length > 8) throw new Error("A parlay contains at most eight legs");
  const tx = new Transaction();
  const registry = tx.object(resolveMarketRegistry(client, p.marketRegistry));
  for (const marketId of p.marketIds) {
    call(client, tx, p, "view::market_by_id", [registry, marketIdArg(tx, marketId)]);
  }
  const result = await client.simulate(tx);
  return p.marketIds.map(
    (_, index) => mapMarketView(MarketViewBcs.parse(extractReturnBytes(result, index))).outcome,
  );
}
