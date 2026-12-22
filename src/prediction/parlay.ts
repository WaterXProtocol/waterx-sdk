import { bcs } from "@mysten/sui/bcs";
import { Transaction, type TransactionArgument } from "@mysten/sui/transactions";

import { newLeg, Parlay as ParlayBcs } from "../generated/waterx_prediction/parlay.ts";
import { SystemBet as SystemBetBcs } from "../generated/waterx_prediction/system_bet.ts";
import {
  newParlayCloseAmount,
  newParlayFill,
} from "../generated/waterx_prediction/waterx_prediction.ts";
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
  expiresAtMs: Raw;
  useVoucher: boolean;
}
export interface PlaceParlayParams extends TicketInput {
  legs: readonly ParlayLegInput[];
  stake: Raw;
}
export interface PlaceSystemBetParams extends TicketInput {
  groups: readonly (readonly ParlayLegInput[])[];
  stakePerGroup: Raw;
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
function validateLegs(legs: readonly ParlayLegInput[]) {
  if (legs.length < 2 || legs.length > 8) throw new Error("A ticket requires 2–8 legs");
  const keys = legs.map((leg) => Array.from(normalizeMarketId(leg.marketId)).join(","));
  if (keys.some((key) => !key) || new Set(keys).size !== keys.length)
    throw new Error("Legs must use distinct non-empty markets");
  return keys;
}
function legVector(
  client: PredictClient,
  tx: Transaction,
  pkg: string,
  legs: readonly ParlayLegInput[],
) {
  return tx.makeMoveVec({
    type: `${pkg}::parlay::ParlayLeg`,
    elements: legs.map((leg) => {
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
  if (number === 0n) throw new Error("Stake must be positive");
  return number;
}
const u64s = bcs.vector(bcs.u64());
const legPrices = bcs.vector(bcs.u128());
export function placeParlay(
  client: PredictClient,
  tx: Transaction,
  p: PlaceParlayParams,
): Transaction {
  const stake = positive(p.stake);
  validateLegs(p.legs);
  const legs = legVector(client, tx, resolvePackageId(client, p.packageId), p.legs);
  call(client, tx, p, "waterx_prediction::place_parlay", [
    ...userArgs(client, tx, p),
    idArg(tx, p.accountId),
    legs,
    tx.pure.u64(stake),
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
  if (!p.groups.length) throw new Error("A system bet requires at least one group");
  const groupKeys = new Set<string>();
  for (const group of p.groups) {
    const markets = validateLegs(group);
    const key = markets
      .map((market, i) => `${market}:${group[i]!.selection}`)
      .sort()
      .join("|");
    if (groupKeys.has(key)) throw new Error("Duplicated system bet group");
    groupKeys.add(key);
  }
  const stake = positive(p.stakePerGroup);
  const pkg = resolvePackageId(client, p.packageId);
  const groups = tx.makeMoveVec({
    type: `vector<${pkg}::parlay::ParlayLeg>`,
    elements: p.groups.map((legs) => legVector(client, tx, pkg, legs)),
  });
  call(client, tx, p, "waterx_prediction::place_system_bet", [
    ...userArgs(client, tx, p),
    idArg(tx, p.accountId),
    groups,
    tx.pure.u64(stake),
    tx.pure.u64(toBigInt(p.expiresAtMs)),
    tx.pure.bool(p.useVoucher),
    clockArg(tx),
  ]);
  return tx;
}

type CancelTicketClose =
  | { action: "cancelParlayClose" | "cancelSystemBetClose"; closeOrderId: Raw }
  | { action: "cancelParlayCloseLegacy" | "cancelSystemBetCloseLegacy"; closeOrderId?: never };

export type ParlayUserAction =
  | { action: "cancelParlay" | "claimParlay" | "refundParlay" | "cancelSystemBet" }
  | { action: "requestParlayClose" | "requestSystemBetClose"; expiresAtMs: Raw }
  | CancelTicketClose;

const userTarget = {
  cancelParlay: "waterx_prediction::cancel_parlay",
  requestParlayClose: "waterx_prediction::request_parlay_close_v2",
  cancelParlayClose: "waterx_prediction::cancel_parlay_close_v2",
  cancelParlayCloseLegacy: "waterx_prediction::cancel_parlay_close",
  claimParlay: "waterx_prediction::claim_parlay",
  refundParlay: "waterx_prediction::refund_parlay",
  cancelSystemBet: "waterx_prediction::cancel_system_bet",
  requestSystemBetClose: "waterx_prediction::request_system_bet_close_v2",
  cancelSystemBetClose: "waterx_prediction::cancel_system_bet_close_v2",
  cancelSystemBetCloseLegacy: "waterx_prediction::cancel_system_bet_close",
} as const;

/** Use the request event's ID for cancellation. Legacy actions only settle pre-V2 requests. */
export function buildParlayActionTx(
  client: PredictClient,
  p: Base & ParlayUserAction & { ticketId: Raw; tx?: Transaction },
): Transaction {
  const tx = p.tx ?? new Transaction();
  const extra: TransactionArgument[] = [];
  switch (p.action) {
    case "cancelParlayCloseLegacy":
    case "cancelSystemBetCloseLegacy":
      if (p.closeOrderId !== undefined) throw new Error("Legacy close cannot take a closeOrderId");
      break;
    case "requestParlayClose":
    case "requestSystemBetClose":
      extra.push(tx.pure.u64(toBigInt(p.expiresAtMs)));
      break;
    case "cancelParlayClose":
    case "cancelSystemBetClose":
      extra.push(tx.pure.u64(toBigInt(p.closeOrderId)));
      break;
  }
  call(client, tx, p, userTarget[p.action], [
    ...userArgs(client, tx, p),
    tx.pure.u64(toBigInt(p.ticketId)),
    ...extra,
    clockArg(tx),
  ]);
  return tx;
}

export interface ParlayFillInput {
  parlayId: Raw;
  grossPayout: Raw;
  legPrices: readonly (bigint | string)[];
}

export interface ParlayCloseAmountInput {
  parlayId: Raw;
  amount: Raw;
}

export type ParlayKeeperAction =
  | ({ action: "fillParlay" } & Omit<ParlayFillInput, "parlayId">)
  | { action: "fillSystemBet"; fills: readonly ParlayFillInput[] }
  | { action: "resolveParlay" }
  | CancelTicketClose
  | { action: "confirmParlayClose"; closeOrderId: Raw; proceeds: Raw }
  | {
      action: "confirmSystemBetClose";
      closeOrderId: Raw;
      proceeds: readonly ParlayCloseAmountInput[];
    }
  | { action: "confirmParlayCloseLegacy"; closeOrderId?: never; proceeds: Raw }
  | {
      action: "confirmSystemBetCloseLegacy";
      closeOrderId?: never;
      proceeds: readonly ParlayCloseAmountInput[];
    }
  | { action: "forceClaimParlay" | "forceRefundParlay" | "rejectSystemBetGroup" };

/**
 * Build a keeper PTB. A System Bet close uses its parent ticket ID and one close
 * order ID for the entire batch. For rejectSystemBetGroup, use the child ID.
 * Keep the original request ID on every retry, even if the live view changes.
 */
export function buildParlayKeeperTx(
  client: PredictClient,
  p: Base & ParlayKeeperAction & { ticketId: Raw; tx?: Transaction },
): Transaction {
  switch (p.action) {
    case "cancelParlayClose":
    case "cancelSystemBetClose":
    case "cancelParlayCloseLegacy":
    case "cancelSystemBetCloseLegacy":
      // Move uses the same entry point and argument order for users and keepers.
      return buildParlayActionTx(client, p);
  }
  const tx = p.tx ?? new Transaction();
  const shared = [
    tx.object(resolveGlobalConfig(client, p.globalConfig)),
    createAccountRequest(client, tx, p),
    tx.object(resolveMarketRegistry(client, p.marketRegistry)),
  ];
  const id = () => tx.pure.u64(toBigInt(p.ticketId));
  const pkg = resolvePackageId(client, p.packageId);
  const fillArg = (fill: ParlayFillInput) =>
    newParlayFill({
      package: pkg,
      arguments: [
        toBigInt(fill.parlayId),
        toBigInt(fill.grossPayout),
        tx.pure(legPrices.serialize([...fill.legPrices])),
      ],
    })(tx);
  const account = () => tx.object(resolveAccountRegistry(client, p.accountRegistry));
  const clock = clockArg(tx);
  switch (p.action) {
    case "fillParlay":
      call(client, tx, p, "waterx_prediction::fill_parlay", [
        ...shared,
        fillArg({ parlayId: p.ticketId, grossPayout: p.grossPayout, legPrices: p.legPrices }),
        clock,
      ]);
      break;
    case "fillSystemBet":
      assertDistinctParlayIds(p.fills);
      call(client, tx, p, "waterx_prediction::fill_system_bet", [
        ...shared,
        id(),
        tx.makeMoveVec({
          type: `${pkg}::waterx_prediction::ParlayFill`,
          elements: p.fills.map(fillArg),
        }),
        clock,
      ]);
      break;
    case "resolveParlay":
      call(client, tx, p, "waterx_prediction::resolve_parlay", [
        ...shared,
        id(),
        tx.pure(optionU64.serialize(null)),
        clock,
      ]);
      break;
    case "confirmParlayClose":
    case "confirmParlayCloseLegacy":
    case "confirmSystemBetClose":
    case "confirmSystemBetCloseLegacy": {
      const target = {
        confirmParlayClose: "waterx_prediction::confirm_parlay_close_v2",
        confirmSystemBetClose: "waterx_prediction::confirm_system_bet_close_v2",
        confirmParlayCloseLegacy: "waterx_prediction::confirm_parlay_close",
        confirmSystemBetCloseLegacy: "waterx_prediction::confirm_system_bet_close",
      }[p.action];
      const args = [...shared, account(), id()];
      if (p.action === "confirmParlayClose" || p.action === "confirmSystemBetClose") {
        args.push(tx.pure.u64(toBigInt(p.closeOrderId)));
      } else if (p.closeOrderId !== undefined) {
        throw new Error("Legacy close cannot take a closeOrderId");
      }
      if (p.action === "confirmSystemBetClose" || p.action === "confirmSystemBetCloseLegacy") {
        assertDistinctParlayIds(p.proceeds);
        args.push(
          tx.makeMoveVec({
            type: `${pkg}::waterx_prediction::ParlayCloseAmount`,
            elements: p.proceeds.map(({ parlayId, amount }) =>
              newParlayCloseAmount({
                package: pkg,
                arguments: [toBigInt(parlayId), toBigInt(amount)],
              })(tx),
            ),
          }),
        );
      } else {
        args.push(tx.pure.u64(toBigInt(p.proceeds)));
      }
      call(client, tx, p, target, [...args, clock]);
      break;
    }
    case "forceClaimParlay":
    case "forceRefundParlay":
    case "rejectSystemBetGroup": {
      const target = {
        forceClaimParlay: "waterx_prediction::force_claim_parlay",
        forceRefundParlay: "waterx_prediction::force_refund_parlay",
        rejectSystemBetGroup: "waterx_prediction::reject_system_bet_group",
      }[p.action];
      call(client, tx, p, target, [...shared, account(), id(), clock]);
      break;
    }
  }
  return tx;
}

function assertDistinctParlayIds(rows: readonly { parlayId: Raw }[]) {
  if (!rows.length || new Set(rows.map(({ parlayId }) => toBigInt(parlayId))).size !== rows.length)
    throw new Error("System bet records must contain distinct parlay IDs");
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
  /** Raw opening field. V2 reuses it for the pending order ID. Use close.self_cancel_after_ms for the close deadline. */
  self_cancel_after_ms: string;
  use_voucher: boolean;
  status: { $kind: ParlayStatus };
  executed_gross_payout: string | null;
  position_id: string | null;
  close: { expires_at_ms: string; self_cancel_after_ms: string } | null;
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
    call(client, tx, p, "view::parent_system_bet_id", [registry, tx.pure.u64(toBigInt(id))]);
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
  if (p.ticketIds.length === 0) {
    throw new Error("Read at least one parlay ticket");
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

async function readTicketView(client: PredictClient, p: TicketLookup, name: string) {
  const tx = new Transaction();
  call(client, tx, p, `view::${name}`, [
    tx.object(resolveMarketRegistry(client, p.marketRegistry)),
    tx.pure.u64(toBigInt(p.ticketId)),
  ]);
  return extractReturnBytes(await client.simulate(tx));
}

export async function getSystemBet(
  client: PredictClient,
  p: TicketLookup,
): Promise<SystemBetSnapshot | null> {
  return bcs.option(SystemBetBcs).parse(await readTicketView(client, p, "system_bet"));
}

export async function getParentSystemBetId(
  client: PredictClient,
  p: TicketLookup,
): Promise<string | null> {
  return optionU64.parse(await readTicketView(client, p, "parent_system_bet_id"));
}

/** Read the pending V2 ID for a standalone ticket or a child in a System Bet batch. */
export async function getParlayCloseOrderId(
  client: PredictClient,
  p: TicketLookup,
): Promise<string | null> {
  return optionU64.parse(await readTicketView(client, p, "parlay_close_order_id"));
}

/** Read the pending V2 batch ID. A missing ID does not authorize a legacy close. */
export async function getSystemBetCloseOrderId(
  client: PredictClient,
  p: TicketLookup,
): Promise<string | null> {
  return optionU64.parse(await readTicketView(client, p, "system_bet_close_order_id"));
}

export async function getSellableSystemBetGroupIds(
  client: PredictClient,
  p: TicketLookup,
): Promise<string[]> {
  return u64s.parse(await readTicketView(client, p, "sellable_group_ids"));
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
