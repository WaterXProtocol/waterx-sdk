/**************************************************************
 * THIS FILE IS GENERATED AND SHOULD NOT BE MANUALLY MODIFIED *
 **************************************************************/
import { MoveStruct, normalizeMoveArguments, type RawTransactionArgument } from '../utils/index.ts';
import { bcs } from '@mysten/sui/bcs';
import { type Transaction, type TransactionArgument } from '@mysten/sui/transactions';
const $moduleName = '@waterx/prediction::system_bet';
export const SystemBetKey = new MoveStruct({ name: `${$moduleName}::SystemBetKey`, fields: {
        system_bet_id: bcs.u64()
    } });
export const CapsKey = new MoveStruct({ name: `${$moduleName}::CapsKey`, fields: {
        dummy_field: bcs.bool()
    } });
export const SystemBet = new MoveStruct({ name: `${$moduleName}::SystemBet`, fields: {
        account_id: bcs.Address,
        stake_per_group: bcs.u64(),
        use_voucher: bcs.bool(),
        parlay_ids: bcs.vector(bcs.u64()),
        close_group_ids: bcs.option(bcs.vector(bcs.u64()))
    } });
export const SystemBetCaps = new MoveStruct({ name: `${$moduleName}::SystemBetCaps`, fields: {
        max_stake: bcs.u64(),
        max_gross_payout: bcs.u64()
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
        gross_payout: bcs.u64(),
        timestamp_ms: bcs.u64()
    } });
export const SystemBetClosed = new MoveStruct({ name: `${$moduleName}::SystemBetClosed`, fields: {
        registry_id: bcs.Address,
        system_bet_id: bcs.u64(),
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
export interface SetSystemBetCapsArguments {
    registry: RawTransactionArgument<string>;
    _: RawTransactionArgument<string>;
    maxStake: RawTransactionArgument<number | bigint>;
    maxGrossPayout: RawTransactionArgument<number | bigint>;
}
export interface SetSystemBetCapsOptions {
    package?: string;
    arguments: SetSystemBetCapsArguments | [
        registry: RawTransactionArgument<string>,
        _: RawTransactionArgument<string>,
        maxStake: RawTransactionArgument<number | bigint>,
        maxGrossPayout: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Configure aggregate caps before enabling multi-parlay placement on a registry. */
export function setSystemBetCaps(options: SetSystemBetCapsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'u64',
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["registry", "_", "maxStake", "maxGrossPayout"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'set_system_bet_caps',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SystemBetArguments {
    registry: RawTransactionArgument<string>;
    systemBetId: RawTransactionArgument<number | bigint>;
}
export interface SystemBetOptions {
    package?: string;
    arguments: SystemBetArguments | [
        registry: RawTransactionArgument<string>,
        systemBetId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function systemBet(options: SystemBetOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["registry", "systemBetId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'system_bet',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ParentSystemBetIdArguments {
    registry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface ParentSystemBetIdOptions {
    package?: string;
    arguments: ParentSystemBetIdArguments | [
        registry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function parentSystemBetId(options: ParentSystemBetIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["registry", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'parent_system_bet_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PlaceSystemBetArguments {
    globalConfig: RawTransactionArgument<string>;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    accountId: RawTransactionArgument<string>;
    legs: TransactionArgument;
    groupLegIndices: RawTransactionArgument<Array<Array<number | bigint>>>;
    stakePerGroup: RawTransactionArgument<number | bigint>;
    indicativeGrossPayouts: RawTransactionArgument<Array<number | bigint>>;
    expiresAtMs: RawTransactionArgument<number | bigint>;
    useVoucher: RawTransactionArgument<boolean>;
}
export interface PlaceSystemBetOptions {
    package?: string;
    arguments: PlaceSystemBetArguments | [
        globalConfig: RawTransactionArgument<string>,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        accountId: RawTransactionArgument<string>,
        legs: TransactionArgument,
        groupLegIndices: RawTransactionArgument<Array<Array<number | bigint>>>,
        stakePerGroup: RawTransactionArgument<number | bigint>,
        indicativeGrossPayouts: RawTransactionArgument<Array<number | bigint>>,
        expiresAtMs: RawTransactionArgument<number | bigint>,
        useVoucher: RawTransactionArgument<boolean>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Creates and funds all groups together. Quotes follow the supplied group and leg
 * order.
 */
export function placeSystemBet(options: PlaceSystemBetOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::object::ID',
        'vector<null>',
        'vector<vector<u64>>',
        'u64',
        'vector<u64>',
        'u64',
        'bool',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "accountId", "legs", "groupLegIndices", "stakePerGroup", "indicativeGrossPayouts", "expiresAtMs", "useVoucher"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'place_system_bet',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface FillSystemBetArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    registry: RawTransactionArgument<string>;
    systemBetId: RawTransactionArgument<number | bigint>;
    grossPayouts: RawTransactionArgument<Array<number | bigint>>;
    legPrices: RawTransactionArgument<Array<Array<number | bigint>>>;
}
export interface FillSystemBetOptions {
    package?: string;
    arguments: FillSystemBetArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        registry: RawTransactionArgument<string>,
        systemBetId: RawTransactionArgument<number | bigint>,
        grossPayouts: RawTransactionArgument<Array<number | bigint>>,
        legPrices: RawTransactionArgument<Array<Array<number | bigint>>>
    ];
    typeArguments: [
        string
    ];
}
/** Any invalid group fill aborts the entire transaction. */
export function fillSystemBet(options: FillSystemBetOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        'u64',
        'vector<u64>',
        'vector<vector<u128>>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "registry", "systemBetId", "grossPayouts", "legPrices"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'fill_system_bet',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelSystemBetArguments {
    globalConfig: RawTransactionArgument<string>;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    systemBetId: RawTransactionArgument<number | bigint>;
}
export interface CancelSystemBetOptions {
    package?: string;
    arguments: CancelSystemBetArguments | [
        globalConfig: RawTransactionArgument<string>,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        systemBetId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Rejects all unfilled groups or allows the account to recover after expiry. */
export function cancelSystemBet(options: CancelSystemBetOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "systemBetId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'cancel_system_bet',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SellableGroupIdsArguments {
    registry: RawTransactionArgument<string>;
    systemBetId: RawTransactionArgument<number | bigint>;
}
export interface SellableGroupIdsOptions {
    package?: string;
    arguments: SellableGroupIdsArguments | [
        registry: RawTransactionArgument<string>,
        systemBetId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function sellableGroupIds(options: SellableGroupIdsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["registry", "systemBetId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'sellable_group_ids',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RequestSystemBetCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    systemBetId: RawTransactionArgument<number | bigint>;
    quotedGroupIds: RawTransactionArgument<Array<number | bigint>>;
    minProceeds: RawTransactionArgument<Array<number | bigint>>;
    expiresAtMs: RawTransactionArgument<number | bigint>;
}
export interface RequestSystemBetCloseOptions {
    package?: string;
    arguments: RequestSystemBetCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        systemBetId: RawTransactionArgument<number | bigint>,
        quotedGroupIds: RawTransactionArgument<Array<number | bigint>>,
        minProceeds: RawTransactionArgument<Array<number | bigint>>,
        expiresAtMs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** The caller commits to a minimum for each group in the supplied quote. */
export function requestSystemBetClose(options: RequestSystemBetCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'vector<u64>',
        'vector<u64>',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "systemBetId", "quotedGroupIds", "minProceeds", "expiresAtMs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'request_system_bet_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ConfirmSystemBetCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    systemBetId: RawTransactionArgument<number | bigint>;
    quotedGroupIds: RawTransactionArgument<Array<number | bigint>>;
    proceeds: RawTransactionArgument<Array<number | bigint>>;
}
export interface ConfirmSystemBetCloseOptions {
    package?: string;
    arguments: ConfirmSystemBetCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        systemBetId: RawTransactionArgument<number | bigint>,
        quotedGroupIds: RawTransactionArgument<Array<number | bigint>>,
        proceeds: RawTransactionArgument<Array<number | bigint>>
    ];
    typeArguments: [
        string
    ];
}
/** If settlement removed a group from the quote, reject the whole fill. */
export function confirmSystemBetClose(options: ConfirmSystemBetCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'vector<u64>',
        'vector<u64>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "registry", "wxaRegistry", "systemBetId", "quotedGroupIds", "proceeds"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'confirm_system_bet_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelSystemBetCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    systemBetId: RawTransactionArgument<number | bigint>;
}
export interface CancelSystemBetCloseOptions {
    package?: string;
    arguments: CancelSystemBetCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        systemBetId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Releases still-pending child requests. A child that already resolved needs no
 * release.
 */
export function cancelSystemBetClose(options: CancelSystemBetCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "systemBetId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'system_bet',
        function: 'cancel_system_bet_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}