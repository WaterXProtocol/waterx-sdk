/**************************************************************
 * THIS FILE IS GENERATED AND SHOULD NOT BE MANUALLY MODIFIED *
 **************************************************************/
import { MoveStruct, normalizeMoveArguments } from '../utils/index.ts';
import { bcs } from '@mysten/sui/bcs';
import { type Transaction, type TransactionArgument } from '@mysten/sui/transactions';
const $moduleName = '@waterx/prediction::system_bet';
export const SystemBetKey = new MoveStruct({ name: `${$moduleName}::SystemBetKey`, fields: {
        system_bet_id: bcs.u64()
    } });
export const SystemBetCloseKey = new MoveStruct({ name: `${$moduleName}::SystemBetCloseKey`, fields: {
        system_bet_id: bcs.u64()
    } });
export const SystemBet = new MoveStruct({ name: `${$moduleName}::SystemBet`, fields: {
        account_id: bcs.Address,
        stake_per_group: bcs.u64(),
        use_voucher: bcs.bool(),
        parlay_ids: bcs.vector(bcs.u64()),
        close_group_ids: bcs.option(bcs.vector(bcs.u64()))
    } });
export const SystemBetPlaced = new MoveStruct({ name: `${$moduleName}::SystemBetPlaced`, fields: {
        registry_id: bcs.Address,
        system_bet_id: bcs.u64(),
        account_id: bcs.Address,
        parlay_ids: bcs.vector(bcs.u64()),
        stake_per_group: bcs.u64(),
        use_voucher: bcs.bool(),
        timestamp_ms: bcs.u64()
    } });
export const SystemBetFilled = new MoveStruct({ name: `${$moduleName}::SystemBetFilled`, fields: {
        registry_id: bcs.Address,
        system_bet_id: bcs.u64(),
        gross_payout: bcs.u128(),
        timestamp_ms: bcs.u64()
    } });
export const SystemBetClosed = new MoveStruct({ name: `${$moduleName}::SystemBetClosed`, fields: {
        registry_id: bcs.Address,
        system_bet_id: bcs.u64(),
        parlay_ids: bcs.vector(bcs.u64()),
        timestamp_ms: bcs.u64()
    } });
export const SystemBetCloseRequestedV2 = new MoveStruct({ name: `${$moduleName}::SystemBetCloseRequestedV2`, fields: {
        registry_id: bcs.Address,
        system_bet_id: bcs.u64(),
        close_order_id: bcs.u64(),
        account_id: bcs.Address,
        parlay_ids: bcs.vector(bcs.u64()),
        expires_at_ms: bcs.u64(),
        timestamp_ms: bcs.u64()
    } });
export const SystemBetCloseCancelledV2 = new MoveStruct({ name: `${$moduleName}::SystemBetCloseCancelledV2`, fields: {
        registry_id: bcs.Address,
        system_bet_id: bcs.u64(),
        close_order_id: bcs.u64(),
        account_id: bcs.Address,
        parlay_ids: bcs.vector(bcs.u64()),
        timestamp_ms: bcs.u64()
    } });
export const SystemBetClosedV2 = new MoveStruct({ name: `${$moduleName}::SystemBetClosedV2`, fields: {
        registry_id: bcs.Address,
        system_bet_id: bcs.u64(),
        close_order_id: bcs.u64(),
        account_id: bcs.Address,
        parlay_ids: bcs.vector(bcs.u64()),
        timestamp_ms: bcs.u64()
    } });
export interface AccountIdArguments {
    slip: TransactionArgument;
}
export interface AccountIdOptions {
    package?: string;
    arguments: AccountIdArguments | [
        slip: TransactionArgument
    ];
}
export function accountId(options: AccountIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["slip"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'account_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface StakePerGroupArguments {
    slip: TransactionArgument;
}
export interface StakePerGroupOptions {
    package?: string;
    arguments: StakePerGroupArguments | [
        slip: TransactionArgument
    ];
}
export function stakePerGroup(options: StakePerGroupOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["slip"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'stake_per_group',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface UseVoucherArguments {
    slip: TransactionArgument;
}
export interface UseVoucherOptions {
    package?: string;
    arguments: UseVoucherArguments | [
        slip: TransactionArgument
    ];
}
export function useVoucher(options: UseVoucherOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["slip"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'use_voucher',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface ParlayIdsArguments {
    slip: TransactionArgument;
}
export interface ParlayIdsOptions {
    package?: string;
    arguments: ParlayIdsArguments | [
        slip: TransactionArgument
    ];
}
export function parlayIds(options: ParlayIdsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["slip"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'parlay_ids',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface CloseGroupIdsArguments {
    slip: TransactionArgument;
}
export interface CloseGroupIdsOptions {
    package?: string;
    arguments: CloseGroupIdsArguments | [
        slip: TransactionArgument
    ];
}
export function closeGroupIds(options: CloseGroupIdsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["slip"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'close_group_ids',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}