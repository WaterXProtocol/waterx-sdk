/**************************************************************
 * THIS FILE IS GENERATED AND SHOULD NOT BE MANUALLY MODIFIED *
 **************************************************************/
import { MoveStruct, MoveTuple, MoveEnum, normalizeMoveArguments, type RawTransactionArgument } from '../utils/index.ts';
import { bcs } from '@mysten/sui/bcs';
import { type Transaction, type TransactionArgument } from '@mysten/sui/transactions';
import * as position from './position.ts';
import * as outcome from './outcome.ts';
const $moduleName = '@waterx/prediction::parlay';
export const ParlayLeg = new MoveStruct({ name: `${$moduleName}::ParlayLeg`, fields: {
        market_id: bcs.vector(bcs.u8()),
        selection: position.Selection,
        execution_price: bcs.option(bcs.u128())
    } });
export const ParlayKey = new MoveStruct({ name: `${$moduleName}::ParlayKey`, fields: {
        parlay_id: bcs.u64()
    } });
export const PoolKey = new MoveTuple({ name: `${$moduleName}::PoolKey`, fields: [bcs.bool()] });
export const PoolAccounting = new MoveStruct({ name: `${$moduleName}::PoolAccounting`, fields: {
        first_tracked_parlay_id: bcs.u64(),
        pending_cash_escrow: bcs.u128(),
        cash_liability: bcs.u128()
    } });
export const PoolAmounts = new MoveStruct({ name: `${$moduleName}::PoolAmounts`, fields: {
        escrow: bcs.u64(),
        liability: bcs.u64()
    } });
export const CloseRequest = new MoveStruct({ name: `${$moduleName}::CloseRequest`, fields: {
        expires_at_ms: bcs.u64(),
        self_cancel_after_ms: bcs.u64()
    } });
export const Resolution = new MoveStruct({ name: `${$moduleName}::Resolution`, fields: {
        outcome: outcome.Outcome,
        gross_payout: bcs.u64()
    } });
export const Status = new MoveEnum({ name: `${$moduleName}::Status`, fields: {
        Pending: null,
        Open: null,
        PendingClose: null,
        Resolved: null,
        Claimed: null,
        Closed: null,
        Cancelled: null
    } });
export const Parlay: MoveStruct<any, any> = new MoveStruct({ name: `${$moduleName}::Parlay`, fields: {
        id: bcs.u64(),
        buyer_account_id: bcs.Address,
        account_id: bcs.Address,
        legs: bcs.vector(ParlayLeg),
        stake: bcs.u64(),
        expires_at_ms: bcs.u64(),
        self_cancel_after_ms: bcs.u64(),
        use_voucher: bcs.bool(),
        status: Status,
        executed_gross_payout: bcs.option(bcs.u64()),
        position_id: bcs.option(bcs.u64()),
        close: bcs.option(CloseRequest),
        resolution: bcs.option(Resolution)
    } });
export interface NewLegArguments {
    marketId: RawTransactionArgument<Array<number>>;
    selection: TransactionArgument;
}
export interface NewLegOptions {
    package?: string;
    arguments: NewLegArguments | [
        marketId: RawTransactionArgument<Array<number>>,
        selection: TransactionArgument
    ];
}
export function newLeg(options: NewLegOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        'vector<u8>',
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketId", "selection"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'parlay',
        function: 'new_leg',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}