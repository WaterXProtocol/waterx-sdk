/**************************************************************
 * THIS FILE IS GENERATED AND SHOULD NOT BE MANUALLY MODIFIED *
 **************************************************************/
import { MoveStruct, normalizeMoveArguments, type RawTransactionArgument } from '../utils/index.ts';
import { bcs } from '@mysten/sui/bcs';
import { type Transaction, type TransactionArgument } from '@mysten/sui/transactions';
import * as balance from './deps/sui/balance.ts';
import * as table from './deps/sui/table.ts';
import * as linked_table from './deps/bucket_v2_framework/linked_table.ts';
import * as outcome from './outcome.ts';
const $moduleName = '@waterx/prediction::waterx_prediction';
export const MarketRegistry = new MoveStruct({ name: `${$moduleName}::MarketRegistry<phantom T>`, fields: {
        id: bcs.Address,
        /** One shared settlement pool for all markets using coin type `T`. */
        balance: balance.Balance,
        /** Exact market lookup: external market id bytes -> linked-table key. */
        market_id_map: table.Table,
        unresolved_markets: linked_table.LinkedTable(bcs.u64()),
        resolved_markets: linked_table.LinkedTable(bcs.u64()),
        /** Set of market keys where new opens are blocked. Presence = paused. */
        paused_markets: table.Table,
        /** Pending open and close orders waiting for broker/keeper execution. */
        orders: linked_table.LinkedTable(bcs.u64()),
        /** Filled positions with active Polymarket exposure. */
        positions: linked_table.LinkedTable(bcs.u64()),
        /**
         * Filled order id -> filled position id. Split positions are independent positions
         * and are not indexed here.
         */
        position_id_by_order: table.Table,
        /**
         * Reverse index for cleaning `position_id_by_order` when the filled position is
         * claimed or closed.
         */
        order_id_by_position: table.Table,
        next_order_id: bcs.u64(),
        next_position_id: bcs.u64(),
        next_market_key: bcs.u64(),
        /** Minimum time after order placement before user self-cancel is allowed. */
        order_cancel_cooldown_ms: bcs.u64(),
        /** Floor balance that `admin_withdraw` must respect. */
        min_reserve: bcs.u64()
    } });
export const Market: MoveStruct<any, any> = new MoveStruct({ name: `${$moduleName}::Market`, fields: {
        market_id: bcs.vector(bcs.u8()),
        outcome: bcs.option(outcome.Outcome),
        /**
         * Number of `Open` positions referencing this market. Incremented on `fill_order`;
         * decremented on `claim` / `confirm_close`. The market entry remains queryable
         * even after this reaches zero.
         */
        unclaimed_count: bcs.u64(),
        /** Active YES-side exposure still open in broker custody. */
        yes_shares: bcs.u64(),
        yes_cost: bcs.u64(),
        /** Active NO-side exposure still open in broker custody. */
        no_shares: bcs.u64(),
        no_cost: bcs.u64()
    } });
export const MarketPointer = new MoveStruct({ name: `${$moduleName}::MarketPointer`, fields: {
        key: bcs.u64(),
        resolved: bcs.bool()
    } });
export const PriceSettlement = new MoveStruct({ name: `${$moduleName}::PriceSettlement`, fields: {
        /** Oracle ticker to read, e.g. "BTCUSD". */
        settle_ticker: bcs.string(),
        /**
         * Exact snapshot timestamp to read (must already be registered on-chain via
         * `oracle::register_price_at_timestamp`).
         */
        settle_timestamp_ms: bcs.u64(),
        /** 1e9-scaled `Float` raw value the price is compared against. */
        threshold: bcs.u128(),
        /** One of CMP_GT / CMP_GTE / CMP_LT / CMP_LTE. */
        comparison: bcs.u8()
    } });
export const PriceSettlementKey = new MoveStruct({ name: `${$moduleName}::PriceSettlementKey`, fields: {
        market_id: bcs.vector(bcs.u8())
    } });
export const ParlayIndex = new MoveStruct({ name: `${$moduleName}::ParlayIndex`, fields: {
        dummy_field: bcs.bool()
    } });
export const SystemBetIndex = new MoveStruct({ name: `${$moduleName}::SystemBetIndex`, fields: {
        dummy_field: bcs.bool()
    } });
export const AccountTicketCountKey = new MoveStruct({ name: `${$moduleName}::AccountTicketCountKey<phantom KIND>`, fields: {
        account_id: bcs.Address
    } });
export const AccountTicketKey = new MoveStruct({ name: `${$moduleName}::AccountTicketKey<phantom KIND>`, fields: {
        account_id: bcs.Address,
        offset: bcs.u64()
    } });
export const SystemBetParentKey = new MoveStruct({ name: `${$moduleName}::SystemBetParentKey`, fields: {
        parlay_id: bcs.u64()
    } });
export const ParlayFill = new MoveStruct({ name: `${$moduleName}::ParlayFill`, fields: {
        parlay_id: bcs.u64(),
        gross_payout: bcs.u64(),
        leg_prices: bcs.vector(bcs.u128())
    } });
export const ParlayCloseAmount = new MoveStruct({ name: `${$moduleName}::ParlayCloseAmount`, fields: {
        parlay_id: bcs.u64(),
        amount: bcs.u64()
    } });
export interface CreateMarketRegistryArguments {
    _: RawTransactionArgument<string>;
}
export interface CreateMarketRegistryOptions {
    package?: string;
    arguments: CreateMarketRegistryArguments | [
        _: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Deprecated — use `create_market_registry_in_block`, which assigns the registry a
 * private id block so its ids cannot collide with another registry's inside the
 * shared per-account index (see `ID_BLOCK_BITS`). This signature is frozen by
 * Sui's upgrade compatibility rules, so it is retired by aborting. `T` is unused
 * now that the body aborts, but the published signature is frozen and cannot drop
 * it.
 */
export function createMarketRegistry(options: CreateMarketRegistryOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["_"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'create_market_registry',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CreateMarketRegistryInBlockArguments {
    globalConfig: RawTransactionArgument<string>;
    _: RawTransactionArgument<string>;
}
export interface CreateMarketRegistryInBlockOptions {
    package?: string;
    arguments: CreateMarketRegistryInBlockArguments | [
        globalConfig: RawTransactionArgument<string>,
        _: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin-only: spin up the shared market registry object for coin type `T`. All
 * markets for this coin type should settle through this object.
 *
 * Draws a private id block from `global_config`, so every `order_id` /
 * `position_id` / `market_key` this registry issues is globally unique across
 * registries — see `ID_BLOCK_BITS`.
 */
export function createMarketRegistryInBlock(options: CreateMarketRegistryInBlockOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "_"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'create_market_registry_in_block',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RebaseRegistryIdsArguments {
    marketRegistry: RawTransactionArgument<string>;
    globalConfig: RawTransactionArgument<string>;
    _: RawTransactionArgument<string>;
}
export interface RebaseRegistryIdsOptions {
    package?: string;
    arguments: RebaseRegistryIdsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        globalConfig: RawTransactionArgument<string>,
        _: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin-only: move a pristine registry onto its own id block.
 *
 * Covers registries created by the deprecated `create_market_registry`, which
 * started every counter at 0 and so shared an id space with every other registry.
 * Only callable while the registry has never issued an id — all three counters at
 * 0 and no order, position or market recorded — which makes the call provably
 * non-destructive: nothing on chain is yet keyed by the old ids. A registry that
 * has already been rebased fails the `== 0` check, so a block is assigned at most
 * once.
 */
export function rebaseRegistryIds(options: RebaseRegistryIdsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "globalConfig", "_"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'rebase_registry_ids',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PlaceOrderArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    accountId: RawTransactionArgument<string>;
    receiverAccountId: RawTransactionArgument<string>;
    maxSpend: RawTransactionArgument<number | bigint>;
    marketId: RawTransactionArgument<Array<number>>;
    selection: TransactionArgument;
    minShares: RawTransactionArgument<number | bigint>;
    priceCap: RawTransactionArgument<number | bigint>;
    expiryTs: RawTransactionArgument<number | bigint>;
}
export interface PlaceOrderOptions {
    package?: string;
    arguments: PlaceOrderArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        accountId: RawTransactionArgument<string>,
        receiverAccountId: RawTransactionArgument<string>,
        maxSpend: RawTransactionArgument<number | bigint>,
        marketId: RawTransactionArgument<Array<number>>,
        selection: TransactionArgument,
        minShares: RawTransactionArgument<number | bigint>,
        priceCap: RawTransactionArgument<number | bigint>,
        expiryTs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Account-backed variant: debits `max_spend` from `account_id` in
 * `waterx_account`, records pending-order/refunds against that payer, and gives
 * the filled position to `receiver_account_id`.
 */
export function placeOrder(options: PlaceOrderOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::object::ID',
        '0x2::object::ID',
        'u64',
        'vector<u8>',
        null,
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "accountId", "receiverAccountId", "maxSpend", "marketId", "selection", "minShares", "priceCap", "expiryTs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'place_order',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PlaceOrderWithVoucherArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    accountId: RawTransactionArgument<string>;
    maxSpend: RawTransactionArgument<number | bigint>;
    marketId: RawTransactionArgument<Array<number>>;
    selection: TransactionArgument;
    minShares: RawTransactionArgument<number | bigint>;
    priceCap: RawTransactionArgument<number | bigint>;
    expiryTs: RawTransactionArgument<number | bigint>;
}
export interface PlaceOrderWithVoucherOptions {
    package?: string;
    arguments: PlaceOrderWithVoucherArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        accountId: RawTransactionArgument<string>,
        maxSpend: RawTransactionArgument<number | bigint>,
        marketId: RawTransactionArgument<Array<number>>,
        selection: TransactionArgument,
        minShares: RawTransactionArgument<number | bigint>,
        priceCap: RawTransactionArgument<number | bigint>,
        expiryTs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Voucher-backed open: reserve credit and create an ordinary order atomically. No
 * account debit or settlement-pool deposit; the platform funds venue execution.
 */
export function placeOrderWithVoucher(options: PlaceOrderWithVoucherOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::object::ID',
        'u64',
        'vector<u8>',
        null,
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "accountId", "maxSpend", "marketId", "selection", "minShares", "priceCap", "expiryTs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'place_order_with_voucher',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PlaceParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    accountId: RawTransactionArgument<string>;
    legs: TransactionArgument;
    stake: RawTransactionArgument<number | bigint>;
    expiresAtMs: RawTransactionArgument<number | bigint>;
    useVoucher: RawTransactionArgument<boolean>;
}
export interface PlaceParlayOptions {
    package?: string;
    arguments: PlaceParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        accountId: RawTransactionArgument<string>,
        legs: TransactionArgument,
        stake: RawTransactionArgument<number | bigint>,
        expiresAtMs: RawTransactionArgument<number | bigint>,
        useVoucher: RawTransactionArgument<boolean>
    ];
    typeArguments: [
        string
    ];
}
/** Place an independent combination ticket. Leg markets are references only. */
export function placeParlay(options: PlaceParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::object::ID',
        'vector<null>',
        'u64',
        'u64',
        'bool',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "accountId", "legs", "stake", "expiresAtMs", "useVoucher"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'place_parlay',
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
    groups: TransactionArgument;
    stakePerGroup: RawTransactionArgument<number | bigint>;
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
        groups: TransactionArgument,
        stakePerGroup: RawTransactionArgument<number | bigint>,
        expiresAtMs: RawTransactionArgument<number | bigint>,
        useVoucher: RawTransactionArgument<boolean>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Creates and funds all groups together, preserving the submitted group and leg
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
        'vector<vector<null>>',
        'u64',
        'u64',
        'bool',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "accountId", "groups", "stakePerGroup", "expiresAtMs", "useVoucher"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'place_system_bet',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface NewParlayFillArguments {
    parlayId: RawTransactionArgument<number | bigint>;
    grossPayout: RawTransactionArgument<number | bigint>;
    legPrices: RawTransactionArgument<Array<number | bigint>>;
}
export interface NewParlayFillOptions {
    package?: string;
    arguments: NewParlayFillArguments | [
        parlayId: RawTransactionArgument<number | bigint>,
        grossPayout: RawTransactionArgument<number | bigint>,
        legPrices: RawTransactionArgument<Array<number | bigint>>
    ];
}
export function newParlayFill(options: NewParlayFillOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        'u64',
        'u64',
        'vector<u128>'
    ] satisfies (string | null)[];
    const parameterNames = ["parlayId", "grossPayout", "legPrices"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'new_parlay_fill',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface FillSystemBetArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    registry: RawTransactionArgument<string>;
    systemBetId: RawTransactionArgument<number | bigint>;
    fills: TransactionArgument;
}
export interface FillSystemBetOptions {
    package?: string;
    arguments: FillSystemBetArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        registry: RawTransactionArgument<string>,
        systemBetId: RawTransactionArgument<number | bigint>,
        fills: TransactionArgument
    ];
    typeArguments: [
        string
    ];
}
/** Any invalid group fill aborts the entire transaction. Input order is irrelevant. */
export function fillSystemBet(options: FillSystemBetOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        'u64',
        'vector<null>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "registry", "systemBetId", "fills"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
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
        module: 'waterx_prediction',
        function: 'cancel_system_bet',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RejectSystemBetGroupArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface RejectSystemBetGroupOptions {
    package?: string;
    arguments: RejectSystemBetGroupArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Reject one unfilled child so an oversized SystemBet can be refunded in batches.
 * Once any child is cancelled, the atomic fill of the parent cannot succeed.
 */
export function rejectSystemBetGroup(options: RejectSystemBetGroupOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "registry", "wxaRegistry", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'reject_system_bet_group',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface NewParlayCloseAmountArguments {
    parlayId: RawTransactionArgument<number | bigint>;
    amount: RawTransactionArgument<number | bigint>;
}
export interface NewParlayCloseAmountOptions {
    package?: string;
    arguments: NewParlayCloseAmountArguments | [
        parlayId: RawTransactionArgument<number | bigint>,
        amount: RawTransactionArgument<number | bigint>
    ];
}
export function newParlayCloseAmount(options: NewParlayCloseAmountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        'u64',
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["parlayId", "amount"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'new_parlay_close_amount',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface RequestSystemBetCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    systemBetId: RawTransactionArgument<number | bigint>;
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
        expiresAtMs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Legacy requests remain available only during the version overlap. */
export function requestSystemBetClose(options: RequestSystemBetCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "systemBetId", "expiresAtMs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'request_system_bet_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RequestSystemBetCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    systemBetId: RawTransactionArgument<number | bigint>;
    expiresAtMs: RawTransactionArgument<number | bigint>;
}
export interface RequestSystemBetCloseV2Options {
    package?: string;
    arguments: RequestSystemBetCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        systemBetId: RawTransactionArgument<number | bigint>,
        expiresAtMs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** One order ID covers all sellable groups in this cashout. */
export function requestSystemBetCloseV2(options: RequestSystemBetCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "systemBetId", "expiresAtMs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'request_system_bet_close_v2',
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
    proceeds: TransactionArgument;
}
export interface ConfirmSystemBetCloseOptions {
    package?: string;
    arguments: ConfirmSystemBetCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        systemBetId: RawTransactionArgument<number | bigint>,
        proceeds: TransactionArgument
    ];
    typeArguments: [
        string
    ];
}
export function confirmSystemBetClose(options: ConfirmSystemBetCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'vector<null>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "registry", "wxaRegistry", "systemBetId", "proceeds"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'confirm_system_bet_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ConfirmSystemBetCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    systemBetId: RawTransactionArgument<number | bigint>;
    closeOrderId: RawTransactionArgument<number | bigint>;
    proceeds: TransactionArgument;
}
export interface ConfirmSystemBetCloseV2Options {
    package?: string;
    arguments: ConfirmSystemBetCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        systemBetId: RawTransactionArgument<number | bigint>,
        closeOrderId: RawTransactionArgument<number | bigint>,
        proceeds: TransactionArgument
    ];
    typeArguments: [
        string
    ];
}
export function confirmSystemBetCloseV2(options: ConfirmSystemBetCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        'vector<null>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "registry", "wxaRegistry", "systemBetId", "closeOrderId", "proceeds"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'confirm_system_bet_close_v2',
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
        module: 'waterx_prediction',
        function: 'cancel_system_bet_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelSystemBetCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    registry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    systemBetId: RawTransactionArgument<number | bigint>;
    closeOrderId: RawTransactionArgument<number | bigint>;
}
export interface CancelSystemBetCloseV2Options {
    package?: string;
    arguments: CancelSystemBetCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        registry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        systemBetId: RawTransactionArgument<number | bigint>,
        closeOrderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function cancelSystemBetCloseV2(options: CancelSystemBetCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "registry", "wxaRegistry", "senderRequest", "systemBetId", "closeOrderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'cancel_system_bet_close_v2',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ParlayArguments {
    marketRegistry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface ParlayOptions {
    package?: string;
    arguments: ParlayArguments | [
        marketRegistry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Returns the independent ticket, including after its cash flows are complete. */
export function parlay(options: ParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SelfCancelOrderArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface SelfCancelOrderOptions {
    package?: string;
    arguments: SelfCancelOrderArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Account-backed rescue for a stuck open order. Refunds go back into the
 * waterx_account stored balance.
 */
export function selfCancelOrder(options: SelfCancelOrderOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'self_cancel_order',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ClaimArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface ClaimOptions {
    package?: string;
    arguments: ClaimArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Account-backed claim. Payout is credited to the owning waterx_account balance. */
export function claim(options: ClaimOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'claim',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RequestCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    positionId: RawTransactionArgument<number | bigint>;
    minProceeds: RawTransactionArgument<number | bigint>;
    expiryTs: RawTransactionArgument<number | bigint>;
}
export interface RequestCloseOptions {
    package?: string;
    arguments: RequestCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        positionId: RawTransactionArgument<number | bigint>,
        minProceeds: RawTransactionArgument<number | bigint>,
        expiryTs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Account-backed close request. Auth is checked against the owning waterx_account.
 * The position is locked in PendingClose until a keeper confirms the sell, a
 * keeper cancels it, or the user self-cancels past `self_cancel_after_ts`. Aborts
 * if the market has already resolved.
 */
export function requestClose(options: RequestCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "positionId", "minProceeds", "expiryTs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'request_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RequestPartialCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    positionId: RawTransactionArgument<number | bigint>;
    closeShares: RawTransactionArgument<number | bigint>;
    minProceeds: RawTransactionArgument<number | bigint>;
    expiryTs: RawTransactionArgument<number | bigint>;
}
export interface RequestPartialCloseOptions {
    package?: string;
    arguments: RequestPartialCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        positionId: RawTransactionArgument<number | bigint>,
        closeShares: RawTransactionArgument<number | bigint>,
        minProceeds: RawTransactionArgument<number | bigint>,
        expiryTs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Account-backed partial close. Splits `close_shares` off `position_id` into a new
 * same-account position and runs the close flow on it; the remainder stays `Open`
 * under `position_id`. Auth `PERM_REQUEST_CLOSE` — value stays in the account, so
 * unlike `split_position` it is not transfer-equivalent. Emits a dedicated
 * `PartialCloseRequested` plus `PositionSplit` (from == to) and `CloseRequested`
 * for the new position. Returns the new PendingClose position id.
 */
export function requestPartialClose(options: RequestPartialCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "positionId", "closeShares", "minProceeds", "expiryTs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'request_partial_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SelfCancelCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface SelfCancelCloseOptions {
    package?: string;
    arguments: SelfCancelCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Account-backed PendingClose rescue. Reverts the position to Open. */
export function selfCancelClose(options: SelfCancelCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'self_cancel_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface TransferPositionArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    positionId: RawTransactionArgument<number | bigint>;
    recipientAccountId: RawTransactionArgument<string>;
}
export interface TransferPositionOptions {
    package?: string;
    arguments: TransferPositionArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        positionId: RawTransactionArgument<number | bigint>,
        recipientAccountId: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Account-backed position transfer. The source account owner moves an open
 * prediction position to another WXA account; future close/claim proceeds go to
 * the recipient account.
 */
export function transferPosition(options: TransferPositionOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::object::ID',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "positionId", "recipientAccountId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'transfer_position',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SplitPositionArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    positionId: RawTransactionArgument<number | bigint>;
    recipientAccountId: RawTransactionArgument<string>;
    splitShares: RawTransactionArgument<number | bigint>;
}
export interface SplitPositionOptions {
    package?: string;
    arguments: SplitPositionArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        positionId: RawTransactionArgument<number | bigint>,
        recipientAccountId: RawTransactionArgument<string>,
        splitShares: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Account-backed partial transfer. Splits an open position into two normal
 * positions: the source keeps the remainder and the recipient receives a new
 * independent position with proportional cost basis. This remains available after
 * resolution: splitting conserves shares and cost exactly, while the additional
 * position increments `unclaimed_count` because it must be claimed independently.
 */
export function splitPosition(options: SplitPositionOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::object::ID',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "positionId", "recipientAccountId", "splitShares"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'split_position',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface GrantVoucherArguments {
    globalConfig: RawTransactionArgument<string>;
    granterRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    accountId: RawTransactionArgument<string>;
    amount: RawTransactionArgument<number | bigint>;
}
export interface GrantVoucherOptions {
    package?: string;
    arguments: GrantVoucherArguments | [
        globalConfig: RawTransactionArgument<string>,
        granterRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        accountId: RawTransactionArgument<string>,
        amount: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Issuing credit moves no cash. Callers handle duplicate issuance off-chain. Gated
 * by the voucher-granter allowlist and the package version, and bounded by the
 * registry's admin-set grant budget.
 */
export function grantVoucher(options: GrantVoucherOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::object::ID',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "granterRequest", "marketRegistry", "wxaRegistry", "accountId", "amount"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'grant_voucher',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SetVoucherGrantBudgetArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    grantBudget: RawTransactionArgument<number | bigint>;
}
export interface SetVoucherGrantBudgetOptions {
    package?: string;
    arguments: SetVoucherGrantBudgetArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        grantBudget: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Sets the credit granters may still issue on this registry. It replaces the
 * remaining budget rather than adding to it; 0 stops issuance.
 */
export function setVoucherGrantBudget(options: SetVoucherGrantBudgetOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "grantBudget"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'set_voucher_grant_budget',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RevokeVoucherArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    accountId: RawTransactionArgument<string>;
    amount: RawTransactionArgument<number | bigint>;
}
export interface RevokeVoucherOptions {
    package?: string;
    arguments: RevokeVoucherArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        accountId: RawTransactionArgument<string>,
        amount: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Only available credit can be revoked; reservations and filled stakes are
 * untouched.
 */
export function revokeVoucher(options: RevokeVoucherOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        '0x2::object::ID',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "accountId", "amount"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'revoke_voucher',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SetVoucherPausedArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    paused: RawTransactionArgument<boolean>;
}
export interface SetVoucherPausedOptions {
    package?: string;
    arguments: SetVoucherPausedArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        paused: RawTransactionArgument<boolean>
    ];
    typeArguments: [
        string
    ];
}
/** Blocks new voucher bets only. Existing orders, refunds and claims keep working. */
export function setVoucherPaused(options: SetVoucherPausedOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'bool'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "paused"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'set_voucher_paused',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface AdminPlaceOrderForArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    payment: RawTransactionArgument<string>;
    accountId: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
    selection: TransactionArgument;
    minShares: RawTransactionArgument<number | bigint>;
    priceCap: RawTransactionArgument<number | bigint>;
    expiryTs: RawTransactionArgument<number | bigint>;
}
export interface AdminPlaceOrderForOptions {
    package?: string;
    arguments: AdminPlaceOrderForArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        payment: RawTransactionArgument<string>,
        accountId: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>,
        selection: TransactionArgument,
        minShares: RawTransactionArgument<number | bigint>,
        priceCap: RawTransactionArgument<number | bigint>,
        expiryTs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin-funded account position. The admin supplies the payment coin, while future
 * user exits and admin refunds/claims return value to `account_id` in
 * `waterx_account`.
 */
export function adminPlaceOrderFor(options: AdminPlaceOrderForOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::object::ID',
        'vector<u8>',
        null,
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "wxaRegistry", "payment", "accountId", "marketId", "selection", "minShares", "priceCap", "expiryTs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'admin_place_order_for',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface FillOrderArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
    filledShares: RawTransactionArgument<number | bigint>;
    filledCost: RawTransactionArgument<number | bigint>;
}
export interface FillOrderOptions {
    package?: string;
    arguments: FillOrderArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>,
        filledShares: RawTransactionArgument<number | bigint>,
        filledCost: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Keeper reports the Polymarket fill back to chain. Account-backed fill
 * confirmation. Any unspent max_spend is credited back to the payer account, then
 * a new independent position id is allocated.
 */
export function fillOrder(options: FillOrderOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "orderId", "filledShares", "filledCost"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'fill_order',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelOrderArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface CancelOrderOptions {
    package?: string;
    arguments: CancelOrderArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Keeper-initiated cancel. Used when Polymarket couldn't fill at all.
 * Account-backed keeper cancel. Full refund is credited to the owning
 * waterx_account.
 */
export function cancelOrder(options: CancelOrderOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'cancel_order',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ConfirmCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
    proceeds: RawTransactionArgument<number | bigint>;
}
export interface ConfirmCloseOptions {
    package?: string;
    arguments: ConfirmCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>,
        proceeds: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** During version overlap older keepers can still use the position-only ABI. */
export function confirmClose(options: ConfirmCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "positionId", "proceeds"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'confirm_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ConfirmCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
    closeOrderId: RawTransactionArgument<number | bigint>;
    proceeds: RawTransactionArgument<number | bigint>;
}
export interface ConfirmCloseV2Options {
    package?: string;
    arguments: ConfirmCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>,
        closeOrderId: RawTransactionArgument<number | bigint>,
        proceeds: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** The close ID is the order_id in CloseRequested, including for split positions. */
export function confirmCloseV2(options: ConfirmCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "positionId", "closeOrderId", "proceeds"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'confirm_close_v2',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface CancelCloseOptions {
    package?: string;
    arguments: CancelCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** During version overlap older keepers can still use the position-only ABI. */
export function cancelClose(options: CancelCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'cancel_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
    closeOrderId: RawTransactionArgument<number | bigint>;
}
export interface CancelCloseV2Options {
    package?: string;
    arguments: CancelCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>,
        closeOrderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Releases only the named pending close, preserving the position's shares. */
export function cancelCloseV2(options: CancelCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "positionId", "closeOrderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'cancel_close_v2',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ForceClaimArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface ForceClaimOptions {
    package?: string;
    arguments: ForceClaimArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Keeper settles a position for the owning waterx_account. Same payout math as
 * `claim`; keeper just pays the gas.
 *
 * Two main use cases:
 *
 * 1.  **Batch payout distribution** — after `resolve_market`, chain multiple
 *     `force_claim` calls in one PTB to settle every position on that market in a
 *     single tx. Users get paid without spending gas.
 * 2.  **Zombie cleanup** - losing-side positions where payout = 0 give the account
 *     no incentive to call `claim`. Force-claim removes the position while leaving
 *     market metadata available for indexed queries.
 *
 * Only operates on open positions. Pending open orders and pending close orders
 * have their own resolution paths (`fill_order` / `confirm_close`). Account-backed
 * keeper claim. Used for gas-sponsored settlement and zombie cleanup when the
 * position belongs to a waterx_account.
 */
export function forceClaim(options: ForceClaimOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'force_claim',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface DepositSettlementArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    payment: RawTransactionArgument<string>;
}
export interface DepositSettlementOptions {
    package?: string;
    arguments: DepositSettlementArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        payment: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function depositSettlement(options: DepositSettlementOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "payment"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'deposit_settlement',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface DepositSettlementFromAccountArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    accountId: RawTransactionArgument<string>;
    amount: RawTransactionArgument<number | bigint>;
}
export interface DepositSettlementFromAccountOptions {
    package?: string;
    arguments: DepositSettlementFromAccountArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        accountId: RawTransactionArgument<string>,
        amount: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Tops up the settlement pool from a wxa account's `T` balance instead of a raw
 * `Coin<T>`. Credit-backed settlement assets (e.g. USD) are custodied inside wxa
 * accounts and are never held as loose coins by an EOA/multisig, so this pulls the
 * funds through the protocol's own `take<T, WaterXPrediction>` — the same path
 * `place_order` uses. Not AdminCap-gated: anyone can supply liquidity, but only
 * from an account they own. Owner-only (delegates excluded): donating account
 * funds into the shared pool is irreversible for the account — the value returns
 * only via winning positions or an admin withdrawal — so a phished delegate must
 * not be able to burn the owner's balance this way.
 */
export function depositSettlementFromAccount(options: DepositSettlementFromAccountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::object::ID',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "accountId", "amount"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'deposit_settlement_from_account',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface AdminWithdrawArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    amount: RawTransactionArgument<number | bigint>;
    recipient: RawTransactionArgument<string>;
}
export interface AdminWithdrawOptions {
    package?: string;
    arguments: AdminWithdrawArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        amount: RawTransactionArgument<number | bigint>,
        recipient: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin pulls capital out of the market_registry — used to realise
 * waterx_prediction spread/profit or rebalance working capital. Aborts if the
 * post-balance would dip below `min_reserve`, providing a kill-switch against
 * accidental drains.
 */
export function adminWithdraw(options: AdminWithdrawOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'u64',
        'address'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "amount", "recipient"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'admin_withdraw',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SetMinReserveArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    newReserve: RawTransactionArgument<number | bigint>;
}
export interface SetMinReserveOptions {
    package?: string;
    arguments: SetMinReserveArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        newReserve: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin sets the minimum reserve floor. Future `admin_withdraw` calls abort if
 * they would leave `market_registry.balance` below this. Does NOT block user
 * payouts — `claim` and refunds bypass `min_reserve` entirely (those are user
 * funds).
 */
export function setMinReserve(options: SetMinReserveOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "newReserve"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'set_min_reserve',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SetOrderCancelCooldownMsArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    newCooldownMs: RawTransactionArgument<number | bigint>;
}
export interface SetOrderCancelCooldownMsOptions {
    package?: string;
    arguments: SetOrderCancelCooldownMsArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        newCooldownMs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin sets the minimum account-owner self-cancel cooldown for newly created open
 * and close orders. Existing orders keep their stored self-cancel time.
 */
export function setOrderCancelCooldownMs(options: SetOrderCancelCooldownMsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "newCooldownMs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'set_order_cancel_cooldown_ms',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolveMarketArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
    outcome: TransactionArgument;
}
export interface ResolveMarketOptions {
    package?: string;
    arguments: ResolveMarketArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>,
        outcome: TransactionArgument
    ];
    typeArguments: [
        string
    ];
}
/** Keeper records the market outcome. Aborts if already resolved. */
export function resolveMarket(options: ResolveMarketOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        'vector<u8>',
        null,
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "marketId", "outcome"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolve_market',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface FillParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    fill: TransactionArgument;
}
export interface FillParlayOptions {
    package?: string;
    arguments: FillParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        fill: TransactionArgument
    ];
    typeArguments: [
        string
    ];
}
/**
 * Reports an exact-stake fill; leg prices follow the stored order and are
 * 1e9-scaled.
 */
export function fillParlay(options: FillParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "fill"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'fill_parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface CancelParlayOptions {
    package?: string;
    arguments: CancelParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Keeper can reject immediately. The owner or delegate can recover an expired
 * stake.
 */
export function cancelParlay(options: CancelParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'cancel_parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RequestParlayCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    parlayId: RawTransactionArgument<number | bigint>;
    expiresAtMs: RawTransactionArgument<number | bigint>;
}
export interface RequestParlayCloseOptions {
    package?: string;
    arguments: RequestParlayCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        parlayId: RawTransactionArgument<number | bigint>,
        expiresAtMs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function requestParlayClose(options: RequestParlayCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "parlayId", "expiresAtMs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'request_parlay_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RequestParlayCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    parlayId: RawTransactionArgument<number | bigint>;
    expiresAtMs: RawTransactionArgument<number | bigint>;
}
export interface RequestParlayCloseV2Options {
    package?: string;
    arguments: RequestParlayCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        parlayId: RawTransactionArgument<number | bigint>,
        expiresAtMs: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function requestParlayCloseV2(options: RequestParlayCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "parlayId", "expiresAtMs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'request_parlay_close_v2',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelParlayCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface CancelParlayCloseOptions {
    package?: string;
    arguments: CancelParlayCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function cancelParlayClose(options: CancelParlayCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'cancel_parlay_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface CancelParlayCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    parlayId: RawTransactionArgument<number | bigint>;
    closeOrderId: RawTransactionArgument<number | bigint>;
}
export interface CancelParlayCloseV2Options {
    package?: string;
    arguments: CancelParlayCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        parlayId: RawTransactionArgument<number | bigint>,
        closeOrderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function cancelParlayCloseV2(options: CancelParlayCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "parlayId", "closeOrderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'cancel_parlay_close_v2',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ConfirmParlayCloseArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
    proceeds: RawTransactionArgument<number | bigint>;
}
export interface ConfirmParlayCloseOptions {
    package?: string;
    arguments: ConfirmParlayCloseArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>,
        proceeds: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function confirmParlayClose(options: ConfirmParlayCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "parlayId", "proceeds"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'confirm_parlay_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ConfirmParlayCloseV2Arguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
    closeOrderId: RawTransactionArgument<number | bigint>;
    proceeds: RawTransactionArgument<number | bigint>;
}
export interface ConfirmParlayCloseV2Options {
    package?: string;
    arguments: ConfirmParlayCloseV2Arguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>,
        closeOrderId: RawTransactionArgument<number | bigint>,
        proceeds: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function confirmParlayCloseV2(options: ConfirmParlayCloseV2Options) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        'u64',
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "parlayId", "closeOrderId", "proceeds"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'confirm_parlay_close_v2',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolveParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
    finalGrossPayout: RawTransactionArgument<number | bigint | null>;
}
export interface ResolveParlayOptions {
    package?: string;
    arguments: ResolveParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>,
        finalGrossPayout: RawTransactionArgument<number | bigint | null>
    ];
    typeArguments: [
        string
    ];
}
/** Resolve from native market outcomes. V1 does not allow a payout override. */
export function resolveParlay(options: ResolveParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        'u64',
        '0x1::option::Option<u64>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "parlayId", "finalGrossPayout"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolve_parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ClaimParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface ClaimParlayOptions {
    package?: string;
    arguments: ClaimParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** The account owner or a claim delegate can claim a resolved Parlay. */
export function claimParlay(options: ClaimParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'claim_parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ForceClaimParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface ForceClaimParlayOptions {
    package?: string;
    arguments: ForceClaimParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** A keeper can claim a winning Parlay on behalf of its account owner. */
export function forceClaimParlay(options: ForceClaimParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'force_claim_parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RefundParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    senderRequest: TransactionArgument;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface RefundParlayOptions {
    package?: string;
    arguments: RefundParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        senderRequest: TransactionArgument,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** The account owner or claim delegate can refund a void Parlay. */
export function refundParlay(options: RefundParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "marketRegistry", "wxaRegistry", "senderRequest", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'refund_parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ForceRefundParlayArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    wxaRegistry: RawTransactionArgument<string>;
    parlayId: RawTransactionArgument<number | bigint>;
}
export interface ForceRefundParlayOptions {
    package?: string;
    arguments: ForceRefundParlayArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        wxaRegistry: RawTransactionArgument<string>,
        parlayId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** A keeper can refund a void Parlay on behalf of its account owner. */
export function forceRefundParlay(options: ForceRefundParlayOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'u64',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "wxaRegistry", "parlayId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'force_refund_parlay',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface SetPriceSettlementArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
    settleTicker: RawTransactionArgument<string>;
    settleTimestampMs: RawTransactionArgument<number | bigint>;
    threshold: RawTransactionArgument<number | bigint>;
    comparison: RawTransactionArgument<number>;
}
export interface SetPriceSettlementOptions {
    package?: string;
    arguments: SetPriceSettlementArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>,
        settleTicker: RawTransactionArgument<string>,
        settleTimestampMs: RawTransactionArgument<number | bigint>,
        threshold: RawTransactionArgument<number | bigint>,
        comparison: RawTransactionArgument<number>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin pre-commits the price-settlement config for a market. Stored as a dynamic
 * field on the registry; re-calling overwrites (until resolved).
 */
export function setPriceSettlement(options: SetPriceSettlementOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'vector<u8>',
        '0x1::string::String',
        'u64',
        'u128',
        'u8',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "marketId", "settleTicker", "settleTimestampMs", "threshold", "comparison"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'set_price_settlement',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolveWithOracleArguments {
    globalConfig: RawTransactionArgument<string>;
    keeperRequest: TransactionArgument;
    marketRegistry: RawTransactionArgument<string>;
    oracle: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface ResolveWithOracleOptions {
    package?: string;
    arguments: ResolveWithOracleArguments | [
        globalConfig: RawTransactionArgument<string>,
        keeperRequest: TransactionArgument,
        marketRegistry: RawTransactionArgument<string>,
        oracle: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Keeper resolves a price-settled market from an on-chain oracle snapshot. The
 * price at `settle_timestamp_ms` must already be registered on the oracle (the
 * keeper PTB submits `waterx_rule::quote_for_timestamp` →
 * `oracle::register_price_at_timestamp` before calling this). The outcome is
 * derived from the pre-committed threshold + comparison, so the keeper cannot
 * influence the result beyond triggering it. Aborts if no settlement is set or the
 * market is already resolved.
 */
export function resolveWithOracle(options: ResolveWithOracleOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        null,
        null,
        'vector<u8>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["globalConfig", "keeperRequest", "marketRegistry", "oracle", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolve_with_oracle',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PauseMarketArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface PauseMarketOptions {
    package?: string;
    arguments: PauseMarketArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Admin pauses new opens for a specific market. Existing positions unaffected. If
 * the market does not exist yet, this creates market metadata and emits
 * `MarketCreated { by_admin: true }` before `MarketPaused`.
 */
export function pauseMarket(options: PauseMarketOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'vector<u8>',
        '0x2::clock::Clock'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'pause_market',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface UnpauseMarketArguments {
    _: RawTransactionArgument<string>;
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface UnpauseMarketOptions {
    package?: string;
    arguments: UnpauseMarketArguments | [
        _: RawTransactionArgument<string>,
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
/** Admin re-enables opens for a previously paused market. */
export function unpauseMarket(options: UnpauseMarketOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["_", "marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'unpause_market',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface DeriveSettlementForTestingArguments {
    outcome: TransactionArgument;
    yesShares: RawTransactionArgument<number | bigint>;
    yesCost: RawTransactionArgument<number | bigint>;
    noShares: RawTransactionArgument<number | bigint>;
    noCost: RawTransactionArgument<number | bigint>;
}
export interface DeriveSettlementForTestingOptions {
    package?: string;
    arguments: DeriveSettlementForTestingArguments | [
        outcome: TransactionArgument,
        yesShares: RawTransactionArgument<number | bigint>,
        yesCost: RawTransactionArgument<number | bigint>,
        noShares: RawTransactionArgument<number | bigint>,
        noCost: RawTransactionArgument<number | bigint>
    ];
}
export function deriveSettlementForTesting(options: DeriveSettlementForTestingOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64',
        'u64',
        'u64',
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["outcome", "yesShares", "yesCost", "noShares", "noCost"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'derive_settlement_for_testing',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VoucherBalanceArguments {
    marketRegistry: RawTransactionArgument<string>;
    accountId: RawTransactionArgument<string>;
}
export interface VoucherBalanceOptions {
    package?: string;
    arguments: VoucherBalanceArguments | [
        marketRegistry: RawTransactionArgument<string>,
        accountId: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function voucherBalance(options: VoucherBalanceOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        '0x2::object::ID'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "accountId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'voucher_balance',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface VoucherPausedArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface VoucherPausedOptions {
    package?: string;
    arguments: VoucherPausedArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function voucherPaused(options: VoucherPausedOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'voucher_paused',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface VoucherGrantBudgetArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface VoucherGrantBudgetOptions {
    package?: string;
    arguments: VoucherGrantBudgetArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function voucherGrantBudget(options: VoucherGrantBudgetOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'voucher_grant_budget',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface IsVoucherOrderArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface IsVoucherOrderOptions {
    package?: string;
    arguments: IsVoucherOrderArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function isVoucherOrder(options: IsVoucherOrderOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'is_voucher_order',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface IsVoucherPositionArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface IsVoucherPositionOptions {
    package?: string;
    arguments: IsVoucherPositionArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function isVoucherPosition(options: IsVoucherPositionOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'is_voucher_position',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionVoucherRefundArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionVoucherRefundOptions {
    package?: string;
    arguments: PositionVoucherRefundArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Voucher amount restored on INVALID, separate from position_payout's cash. */
export function positionVoucherRefund(options: PositionVoucherRefundOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_voucher_refund',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionStatusArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionStatusOptions {
    package?: string;
    arguments: PositionStatusArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionStatus(options: PositionStatusOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_status',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionAccountIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionAccountIdOptions {
    package?: string;
    arguments: PositionAccountIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionAccountId(options: PositionAccountIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_account_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionMarketIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionMarketIdOptions {
    package?: string;
    arguments: PositionMarketIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionMarketId(options: PositionMarketIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_market_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionSelectionArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionSelectionOptions {
    package?: string;
    arguments: PositionSelectionArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionSelection(options: PositionSelectionOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_selection',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionPayoutArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionPayoutOptions {
    package?: string;
    arguments: PositionPayoutArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/** Actual cash claimable by this position, not its gross venue payout. */
export function positionPayout(options: PositionPayoutOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_payout',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionGrossPayoutArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionGrossPayoutOptions {
    package?: string;
    arguments: PositionGrossPayoutArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionGrossPayout(options: PositionGrossPayoutOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_gross_payout',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionFilledArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionFilledOptions {
    package?: string;
    arguments: PositionFilledArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionFilled(options: PositionFilledOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_filled',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionOpenedTsArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionOpenedTsOptions {
    package?: string;
    arguments: PositionOpenedTsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionOpenedTs(options: PositionOpenedTsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_opened_ts',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionCloseExpiryArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionCloseExpiryOptions {
    package?: string;
    arguments: PositionCloseExpiryArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionCloseExpiry(options: PositionCloseExpiryOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_close_expiry',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionCloseOrderIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionCloseOrderIdOptions {
    package?: string;
    arguments: PositionCloseOrderIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionCloseOrderId(options: PositionCloseOrderIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_close_order_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionCloseSelfCancelAfterTsArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionCloseSelfCancelAfterTsOptions {
    package?: string;
    arguments: PositionCloseSelfCancelAfterTsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionCloseSelfCancelAfterTs(options: PositionCloseSelfCancelAfterTsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_close_self_cancel_after_ts',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionCloseMinProceedsArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionCloseMinProceedsOptions {
    package?: string;
    arguments: PositionCloseMinProceedsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionCloseMinProceeds(options: PositionCloseMinProceedsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_close_min_proceeds',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionExistsArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionExistsOptions {
    package?: string;
    arguments: PositionExistsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionExists(options: PositionExistsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_exists',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketRegistryBalanceArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface MarketRegistryBalanceOptions {
    package?: string;
    arguments: MarketRegistryBalanceArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function marketRegistryBalance(options: MarketRegistryBalanceOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_registry_balance',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketRegistryMinReserveArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface MarketRegistryMinReserveOptions {
    package?: string;
    arguments: MarketRegistryMinReserveArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function marketRegistryMinReserve(options: MarketRegistryMinReserveOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_registry_min_reserve',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketRegistryOrderCancelCooldownMsArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface MarketRegistryOrderCancelCooldownMsOptions {
    package?: string;
    arguments: MarketRegistryOrderCancelCooldownMsArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function marketRegistryOrderCancelCooldownMs(options: MarketRegistryOrderCancelCooldownMsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_registry_order_cancel_cooldown_ms',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface IdBlockBitsOptions {
    package?: string;
    arguments?: [
    ];
}
/** Bits reserved per registry for its private id space. See `ID_BLOCK_BITS`. */
export function idBlockBits(options: IdBlockBitsOptions = {}) {
    const packageAddress = options.package ?? '@waterx/prediction';
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'id_block_bits',
    });
}
export interface IdBlockSizeOptions {
    package?: string;
    arguments?: [
    ];
}
/** Number of ids in one registry's block. */
export function idBlockSize(options: IdBlockSizeOptions = {}) {
    const packageAddress = options.package ?? '@waterx/prediction';
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'id_block_size',
    });
}
export interface IdBlockOfArguments {
    id: RawTransactionArgument<number | bigint>;
}
export interface IdBlockOfOptions {
    package?: string;
    arguments: IdBlockOfArguments | [
        id: RawTransactionArgument<number | bigint>
    ];
}
/**
 * Block index an `order_id` / `position_id` / `market_key` belongs to. Lets an
 * off-chain client attribute an id from the registry-agnostic per-account index on
 * `wxa::Account` back to the registry that issued it.
 */
export function idBlockOf(options: IdBlockOfOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["id"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'id_block_of',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface RegistryIdBlockArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface RegistryIdBlockOptions {
    package?: string;
    arguments: RegistryIdBlockArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
/**
 * The id block this registry allocates from. Every id it has issued and will issue
 * satisfies `id_block_of(id) == registry_id_block(market_registry)`.
 */
export function registryIdBlock(options: RegistryIdBlockOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'registry_id_block',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface RegistryIdBaseArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface RegistryIdBaseOptions {
    package?: string;
    arguments: RegistryIdBaseArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
/**
 * First id of this registry's block — the value all three counters started at.
 * Every id the registry issues lies in
 * `[registry_id_base, registry_id_base + id_block_size())`.
 */
export function registryIdBase(options: RegistryIdBaseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'registry_id_base',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface NextOrderIdArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface NextOrderIdOptions {
    package?: string;
    arguments: NextOrderIdArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function nextOrderId(options: NextOrderIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'next_order_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface NextPositionIdArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface NextPositionIdOptions {
    package?: string;
    arguments: NextPositionIdArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function nextPositionId(options: NextPositionIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'next_position_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionIdForOrderArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface PositionIdForOrderOptions {
    package?: string;
    arguments: PositionIdForOrderArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionIdForOrder(options: PositionIdForOrderOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_id_for_order',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface IsMarketResolvedArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface IsMarketResolvedOptions {
    package?: string;
    arguments: IsMarketResolvedArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
export function isMarketResolved(options: IsMarketResolvedOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'is_market_resolved',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface IsMarketPausedArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface IsMarketPausedOptions {
    package?: string;
    arguments: IsMarketPausedArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
export function isMarketPaused(options: IsMarketPausedOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'is_market_paused',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface IsMarketPausedByKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface IsMarketPausedByKeyOptions {
    package?: string;
    arguments: IsMarketPausedByKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function isMarketPausedByKey(options: IsMarketPausedByKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'is_market_paused_by_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketExistsArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface MarketExistsOptions {
    package?: string;
    arguments: MarketExistsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
export function marketExists(options: MarketExistsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_exists',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketOutcomeArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface MarketOutcomeOptions {
    package?: string;
    arguments: MarketOutcomeArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
/** Aborts if the market is unresolved or doesn't exist. */
export function marketOutcome(options: MarketOutcomeOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_outcome',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketOutcomeByKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface MarketOutcomeByKeyOptions {
    package?: string;
    arguments: MarketOutcomeByKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function marketOutcomeByKey(options: MarketOutcomeByKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_outcome_by_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketUnclaimedCountArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface MarketUnclaimedCountOptions {
    package?: string;
    arguments: MarketUnclaimedCountArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
export function marketUnclaimedCount(options: MarketUnclaimedCountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_unclaimed_count',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketExposureArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface MarketExposureOptions {
    package?: string;
    arguments: MarketExposureArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
export function marketExposure(options: MarketExposureOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_exposure',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrdersArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface OrdersOptions {
    package?: string;
    arguments: OrdersArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function orders(options: OrdersOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'orders',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderCountArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface OrderCountOptions {
    package?: string;
    arguments: OrderCountArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function orderCount(options: OrderCountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_count',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderKeyAtArguments {
    marketRegistry: RawTransactionArgument<string>;
    index: RawTransactionArgument<number | bigint>;
}
export interface OrderKeyAtOptions {
    package?: string;
    arguments: OrderKeyAtArguments | [
        marketRegistry: RawTransactionArgument<string>,
        index: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderKeyAt(options: OrderKeyAtOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "index"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_key_at',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderFrontArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface OrderFrontOptions {
    package?: string;
    arguments: OrderFrontArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function orderFront(options: OrderFrontOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_front',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderBackArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface OrderBackOptions {
    package?: string;
    arguments: OrderBackArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function orderBack(options: OrderBackOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_back',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderNextArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderNextOptions {
    package?: string;
    arguments: OrderNextArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderNext(options: OrderNextOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_next',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderPrevArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderPrevOptions {
    package?: string;
    arguments: OrderPrevArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderPrev(options: OrderPrevOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_prev',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderExistsArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderExistsOptions {
    package?: string;
    arguments: OrderExistsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderExists(options: OrderExistsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_exists',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    lookupOrderId: RawTransactionArgument<number | bigint>;
}
export interface OrderIdOptions {
    package?: string;
    arguments: OrderIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        lookupOrderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderId(options: OrderIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "lookupOrderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderKindArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderKindOptions {
    package?: string;
    arguments: OrderKindArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderKind(options: OrderKindOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_kind',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderAccountIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderAccountIdOptions {
    package?: string;
    arguments: OrderAccountIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderAccountId(options: OrderAccountIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_account_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderReceiverAccountIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderReceiverAccountIdOptions {
    package?: string;
    arguments: OrderReceiverAccountIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderReceiverAccountId(options: OrderReceiverAccountIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_receiver_account_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderMarketIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderMarketIdOptions {
    package?: string;
    arguments: OrderMarketIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderMarketId(options: OrderMarketIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_market_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderSelectionArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderSelectionOptions {
    package?: string;
    arguments: OrderSelectionArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderSelection(options: OrderSelectionOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_selection',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderPositionIdArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderPositionIdOptions {
    package?: string;
    arguments: OrderPositionIdArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderPositionId(options: OrderPositionIdOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_position_id',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderMaxSpendArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderMaxSpendOptions {
    package?: string;
    arguments: OrderMaxSpendArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderMaxSpend(options: OrderMaxSpendOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_max_spend',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderMinSharesArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderMinSharesOptions {
    package?: string;
    arguments: OrderMinSharesArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderMinShares(options: OrderMinSharesOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_min_shares',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderPriceCapArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderPriceCapOptions {
    package?: string;
    arguments: OrderPriceCapArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderPriceCap(options: OrderPriceCapOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_price_cap',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderMinProceedsArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderMinProceedsOptions {
    package?: string;
    arguments: OrderMinProceedsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderMinProceeds(options: OrderMinProceedsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_min_proceeds',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderExpiryArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderExpiryOptions {
    package?: string;
    arguments: OrderExpiryArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderExpiry(options: OrderExpiryOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_expiry',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderSelfCancelAfterTsArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderSelfCancelAfterTsOptions {
    package?: string;
    arguments: OrderSelfCancelAfterTsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderSelfCancelAfterTs(options: OrderSelfCancelAfterTsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_self_cancel_after_ts',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderCreatedTsArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderCreatedTsOptions {
    package?: string;
    arguments: OrderCreatedTsArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderCreatedTs(options: OrderCreatedTsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_created_ts',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface OrderIsByAdminArguments {
    marketRegistry: RawTransactionArgument<string>;
    orderId: RawTransactionArgument<number | bigint>;
}
export interface OrderIsByAdminOptions {
    package?: string;
    arguments: OrderIsByAdminArguments | [
        marketRegistry: RawTransactionArgument<string>,
        orderId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function orderIsByAdmin(options: OrderIsByAdminOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "orderId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_is_by_admin',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionsArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface PositionsOptions {
    package?: string;
    arguments: PositionsArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function positions(options: PositionsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'positions',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionCountArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface PositionCountOptions {
    package?: string;
    arguments: PositionCountArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function positionCount(options: PositionCountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_count',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionKeyAtArguments {
    marketRegistry: RawTransactionArgument<string>;
    index: RawTransactionArgument<number | bigint>;
}
export interface PositionKeyAtOptions {
    package?: string;
    arguments: PositionKeyAtArguments | [
        marketRegistry: RawTransactionArgument<string>,
        index: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionKeyAt(options: PositionKeyAtOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "index"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_key_at',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionFrontArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface PositionFrontOptions {
    package?: string;
    arguments: PositionFrontArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function positionFront(options: PositionFrontOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_front',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionBackArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface PositionBackOptions {
    package?: string;
    arguments: PositionBackArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function positionBack(options: PositionBackOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_back',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionNextArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionNextOptions {
    package?: string;
    arguments: PositionNextArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionNext(options: PositionNextOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_next',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface PositionPrevArguments {
    marketRegistry: RawTransactionArgument<string>;
    positionId: RawTransactionArgument<number | bigint>;
}
export interface PositionPrevOptions {
    package?: string;
    arguments: PositionPrevArguments | [
        marketRegistry: RawTransactionArgument<string>,
        positionId: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function positionPrev(options: PositionPrevOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "positionId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'position_prev',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketCountArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface MarketCountOptions {
    package?: string;
    arguments: MarketCountArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function marketCount(options: MarketCountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_count',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketId: RawTransactionArgument<Array<number>>;
}
export interface MarketKeyOptions {
    package?: string;
    arguments: MarketKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketId: RawTransactionArgument<Array<number>>
    ];
    typeArguments: [
        string
    ];
}
export function marketKey(options: MarketKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketId"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketKeyAtArguments {
    marketRegistry: RawTransactionArgument<string>;
    index: RawTransactionArgument<number | bigint>;
}
export interface MarketKeyAtOptions {
    package?: string;
    arguments: MarketKeyAtArguments | [
        marketRegistry: RawTransactionArgument<string>,
        index: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
/**
 * Compatibility helper for indexed reads. Returns unresolved market keys first,
 * then resolved market keys. Prefer the linked-table cursor helpers for canonical
 * traversal.
 */
export function marketKeyAt(options: MarketKeyAtOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "index"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_key_at',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketIdByKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface MarketIdByKeyOptions {
    package?: string;
    arguments: MarketIdByKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function marketIdByKey(options: MarketIdByKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_id_by_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketExistsByKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface MarketExistsByKeyOptions {
    package?: string;
    arguments: MarketExistsByKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function marketExistsByKey(options: MarketExistsByKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_exists_by_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketIsResolvedByKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface MarketIsResolvedByKeyOptions {
    package?: string;
    arguments: MarketIsResolvedByKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function marketIsResolvedByKey(options: MarketIsResolvedByKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_is_resolved_by_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketUnclaimedCountByKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface MarketUnclaimedCountByKeyOptions {
    package?: string;
    arguments: MarketUnclaimedCountByKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function marketUnclaimedCountByKey(options: MarketUnclaimedCountByKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_unclaimed_count_by_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface MarketExposureByKeyArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface MarketExposureByKeyOptions {
    package?: string;
    arguments: MarketExposureByKeyArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function marketExposureByKey(options: MarketExposureByKeyOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'market_exposure_by_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface UnresolvedMarketsArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface UnresolvedMarketsOptions {
    package?: string;
    arguments: UnresolvedMarketsArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function unresolvedMarkets(options: UnresolvedMarketsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'unresolved_markets',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolvedMarketsArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface ResolvedMarketsOptions {
    package?: string;
    arguments: ResolvedMarketsArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function resolvedMarkets(options: ResolvedMarketsOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolved_markets',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface UnresolvedMarketCountArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface UnresolvedMarketCountOptions {
    package?: string;
    arguments: UnresolvedMarketCountArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function unresolvedMarketCount(options: UnresolvedMarketCountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'unresolved_market_count',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolvedMarketCountArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface ResolvedMarketCountOptions {
    package?: string;
    arguments: ResolvedMarketCountArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function resolvedMarketCount(options: ResolvedMarketCountOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolved_market_count',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface UnresolvedMarketFrontArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface UnresolvedMarketFrontOptions {
    package?: string;
    arguments: UnresolvedMarketFrontArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function unresolvedMarketFront(options: UnresolvedMarketFrontOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'unresolved_market_front',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface UnresolvedMarketBackArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface UnresolvedMarketBackOptions {
    package?: string;
    arguments: UnresolvedMarketBackArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function unresolvedMarketBack(options: UnresolvedMarketBackOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'unresolved_market_back',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolvedMarketFrontArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface ResolvedMarketFrontOptions {
    package?: string;
    arguments: ResolvedMarketFrontArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function resolvedMarketFront(options: ResolvedMarketFrontOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolved_market_front',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolvedMarketBackArguments {
    marketRegistry: RawTransactionArgument<string>;
}
export interface ResolvedMarketBackOptions {
    package?: string;
    arguments: ResolvedMarketBackArguments | [
        marketRegistry: RawTransactionArgument<string>
    ];
    typeArguments: [
        string
    ];
}
export function resolvedMarketBack(options: ResolvedMarketBackOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolved_market_back',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface UnresolvedMarketNextArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface UnresolvedMarketNextOptions {
    package?: string;
    arguments: UnresolvedMarketNextArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function unresolvedMarketNext(options: UnresolvedMarketNextOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'unresolved_market_next',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface UnresolvedMarketPrevArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface UnresolvedMarketPrevOptions {
    package?: string;
    arguments: UnresolvedMarketPrevArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function unresolvedMarketPrev(options: UnresolvedMarketPrevOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'unresolved_market_prev',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolvedMarketNextArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface ResolvedMarketNextOptions {
    package?: string;
    arguments: ResolvedMarketNextArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function resolvedMarketNext(options: ResolvedMarketNextOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolved_market_next',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface ResolvedMarketPrevArguments {
    marketRegistry: RawTransactionArgument<string>;
    marketKey: RawTransactionArgument<number | bigint>;
}
export interface ResolvedMarketPrevOptions {
    package?: string;
    arguments: ResolvedMarketPrevArguments | [
        marketRegistry: RawTransactionArgument<string>,
        marketKey: RawTransactionArgument<number | bigint>
    ];
    typeArguments: [
        string
    ];
}
export function resolvedMarketPrev(options: ResolvedMarketPrevOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null,
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["marketRegistry", "marketKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'resolved_market_prev',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
        typeArguments: options.typeArguments
    });
}
export interface StatusIsOpenArguments {
    s: TransactionArgument;
}
export interface StatusIsOpenOptions {
    package?: string;
    arguments: StatusIsOpenArguments | [
        s: TransactionArgument
    ];
}
export function statusIsOpen(options: StatusIsOpenOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["s"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'status_is_open',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface StatusIsPendingCloseArguments {
    s: TransactionArgument;
}
export interface StatusIsPendingCloseOptions {
    package?: string;
    arguments: StatusIsPendingCloseArguments | [
        s: TransactionArgument
    ];
}
export function statusIsPendingClose(options: StatusIsPendingCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["s"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'status_is_pending_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface OrderKindIsOpenArguments {
    kind: TransactionArgument;
}
export interface OrderKindIsOpenOptions {
    package?: string;
    arguments: OrderKindIsOpenArguments | [
        kind: TransactionArgument
    ];
}
export function orderKindIsOpen(options: OrderKindIsOpenOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["kind"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_kind_is_open',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface OrderKindIsCloseArguments {
    kind: TransactionArgument;
}
export interface OrderKindIsCloseOptions {
    package?: string;
    arguments: OrderKindIsCloseArguments | [
        kind: TransactionArgument
    ];
}
export function orderKindIsClose(options: OrderKindIsCloseOptions) {
    const packageAddress = options.package ?? '@waterx/prediction';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["kind"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_prediction',
        function: 'order_kind_is_close',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}