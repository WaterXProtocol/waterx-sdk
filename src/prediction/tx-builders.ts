/**
 * Async high-level prediction PTB builders with optional pre-sweep of parked
 * backing assets into wxUSD credit ({@link appendConsolidateForSpend}).
 *
 * Takes both `AccountClientLike` (native_custody / consolidate) and `PredictClient`
 * because sync prediction builders only target the prediction deployment.
 *
 * FE/BE tx services should call these instead of hand-composing
 * `appendConsolidateForSpend` before `placeOrder` / `batchClaim`.
 */
import { Transaction } from "@mysten/sui/transactions";

import type { AccountClientLike } from "../account/client.ts";
import { appendConsolidateForSpend } from "../account/funding/consolidate.ts";
import type { PredictClient } from "./client.ts";
import {
  placeParlay,
  placeSystemBet,
  type PlaceParlayParams,
  type PlaceSystemBetParams,
} from "./parlay.ts";
import {
  batchClaim,
  placeOrder,
  type BatchClaimParams,
  type PlaceOrderParams,
} from "./prediction.ts";
import type { IdArgument } from "./types.ts";
import { resolveSettlementCoinType } from "./utils.ts";
import { placeOrderWithVoucher, type PlaceVoucherOrderParams } from "./voucher.ts";

export interface PredictCommonBuildOpts {
  tx?: Transaction;
  /**
   * Pre-sweep parked backing assets (USDC, USDsui, …) and address CREDIT at
   * the wxa account's address into spendable wxUSD before the main action —
   * same semantics as perp {@link CommonBuildOpts.consolidateToUsd}. Default:
   * `true`.
   *
   * Requires `accountId` to be a plain address string (not a PTB argument).
   * When `accountId` is a dynamic `TransactionArgument`, the sweep is skipped.
   */
  consolidateToUsd?: boolean;
}

export type BuildPlaceOrderTxParams = PlaceOrderParams & PredictCommonBuildOpts;

/** Same as {@link BatchClaimParams} plus `accountId` for the consolidate probe. */
export interface BuildBatchClaimTxParams extends BatchClaimParams, PredictCommonBuildOpts {
  /** wxa account object id — owner address for the pre-sweep probe. */
  accountId: string;
}

function newTx(opts?: PredictCommonBuildOpts): Transaction {
  return opts?.tx ?? new Transaction();
}

async function maybeConsolidate(
  perpClient: AccountClientLike,
  tx: Transaction,
  accountId: IdArgument,
  opts: PredictCommonBuildOpts | undefined,
  settlementCoinType: string,
): Promise<void> {
  if (opts?.consolidateToUsd === false) return;
  if (typeof accountId !== "string") return;
  // Sweep into the credit the order settles in — a SUI-settled market folds
  // parked SUI into the SUI credit, not into USD.
  await appendConsolidateForSpend(perpClient, tx, accountId, settlementCoinType);
}

function stripPlaceOrderParams(params: BuildPlaceOrderTxParams): PlaceOrderParams {
  const { tx: _tx, consolidateToUsd: _consolidate, ...rest } = params;
  return rest;
}

function stripBatchClaimParams(params: BuildBatchClaimTxParams): BatchClaimParams {
  const { tx: _tx, consolidateToUsd: _consolidate, accountId: _accountId, ...rest } = params;
  return rest;
}

/**
 * Optional pre-sweep + {@link placeOrder} in one PTB.
 *
 * @param perpClient — perp deployment (native_custody probe + PSM mint legs)
 * @param predictClient — prediction deployment (place_order MoveCall)
 */
export async function buildPlaceOrderTx(
  perpClient: AccountClientLike,
  predictClient: PredictClient,
  params: BuildPlaceOrderTxParams,
): Promise<Transaction> {
  const tx = newTx(params);
  await maybeConsolidate(
    perpClient,
    tx,
    params.accountId,
    params,
    resolveSettlementCoinType(predictClient, params.settlementCoinType),
  );
  placeOrder(predictClient, tx, stripPlaceOrderParams(params));
  return tx;
}

/**
 * {@link placeOrderWithVoucher} in one PTB. Voucher orders spend no cash, so there is no account
 * client and no consolidate option.
 */
export async function buildPlaceVoucherOrderTx(
  client: PredictClient,
  params: PlaceVoucherOrderParams & { tx?: Transaction },
): Promise<Transaction> {
  const { tx = new Transaction(), ...order } = params;
  return placeOrderWithVoucher(client, tx, order);
}

/**
 * Optional pre-sweep + {@link batchClaim} in one PTB.
 */
export async function buildBatchClaimTx(
  perpClient: AccountClientLike,
  predictClient: PredictClient,
  params: BuildBatchClaimTxParams,
): Promise<Transaction> {
  const tx = newTx(params);
  await maybeConsolidate(
    perpClient,
    tx,
    params.accountId,
    params,
    resolveSettlementCoinType(predictClient, params.settlementCoinType),
  );
  batchClaim(predictClient, tx, stripBatchClaimParams(params));
  return tx;
}
/** Cash tickets reuse the configured settlement credit sweep; voucher tickets never sweep cash. */
export type BuildPredictParlayTxParams = PredictCommonBuildOpts &
  ((PlaceParlayParams & { kind: "parlay" }) | (PlaceSystemBetParams & { kind: "systemBet" }));

export async function buildPredictParlayTx(
  accountClient: AccountClientLike,
  predictClient: PredictClient,
  params: BuildPredictParlayTxParams,
): Promise<Transaction> {
  const tx = newTx(params);
  if (!params.useVoucher) {
    await maybeConsolidate(
      accountClient,
      tx,
      params.accountId,
      params,
      resolveSettlementCoinType(predictClient, params.settlementCoinType),
    );
  }
  return params.kind === "parlay"
    ? placeParlay(predictClient, tx, params)
    : placeSystemBet(predictClient, tx, params);
}
