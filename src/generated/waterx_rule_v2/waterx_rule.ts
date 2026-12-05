/**************************************************************
 * THIS FILE IS GENERATED AND SHOULD NOT BE MANUALLY MODIFIED *
 **************************************************************/


/** Admin-authorized signed price rule. */

import { MoveStruct, normalizeMoveArguments, type RawTransactionArgument } from '../utils/index.ts';
import { bcs, type BcsType } from '@mysten/sui/bcs';
import { type Transaction, type TransactionArgument } from '@mysten/sui/transactions';
import * as float from './deps/bucket_v2_framework/float.ts';
import * as vec_map from './deps/sui/vec_map.ts';
import * as vec_set from './deps/sui/vec_set.ts';
const $moduleName = '@waterx/rule-v2::waterx_rule';
export const BatchPriceItem = new MoveStruct({ name: `${$moduleName}::BatchPriceItem`, fields: {
        symbol: bcs.string(),
        ticker: bcs.string(),
        price_timestamp_ms: bcs.u64(),
        price_n: bcs.u64(),
        price_scale: bcs.u64()
    } });
export const BatchPricePayload = new MoveStruct({ name: `${$moduleName}::BatchPricePayload`, fields: {
        items: bcs.vector(BatchPriceItem)
    } });
export const MerkleRoot = new MoveStruct({ name: `${$moduleName}::MerkleRoot`, fields: {
        root: bcs.vector(bcs.u8())
    } });
export const FeedConfig = new MoveStruct({ name: `${$moduleName}::FeedConfig`, fields: {
        ticker: bcs.string(),
        max_age_ms: bcs.u64()
    } });
export const VerifiedPrice = new MoveStruct({ name: `${$moduleName}::VerifiedPrice`, fields: {
        symbol: bcs.string(),
        ticker: bcs.string(),
        price_timestamp_ms: bcs.u64(),
        price: float.Float,
        price_n: bcs.u64(),
        price_scale: bcs.u64(),
        signed_timestamp_ms: bcs.u64()
    } });
export const Config = new MoveStruct({ name: `${$moduleName}::Config`, fields: {
        id: bcs.Address,
        feed_map: vec_map.VecMap(bcs.string(), FeedConfig),
        public_keys: vec_set.VecSet(bcs.vector(bcs.u8())),
        last_signed_ms: vec_map.VecMap(bcs.string(), bcs.u64())
    } });
export const WaterxRule = new MoveStruct({ name: `${$moduleName}::WaterxRule`, fields: {
        dummy_field: bcs.bool()
    } });
export const AdminCap = new MoveStruct({ name: `${$moduleName}::AdminCap`, fields: {
        id: bcs.Address,
        config_id: bcs.Address
    } });
export function SignedPriceMessage<P extends BcsType<any>>(...typeParameters: [
    P
]) {
    return new MoveStruct({ name: `${$moduleName}::SignedPriceMessage<${typeParameters[0].name as P['name']}>`, fields: {
            domain: bcs.vector(bcs.u8()),
            config_id: bcs.Address,
            purpose: bcs.u8(),
            timestamp_ms: bcs.u64(),
            payload: typeParameters[0]
        } });
}
export interface SetPublicKeyArguments {
    config: RawTransactionArgument<string>;
    cap: RawTransactionArgument<string>;
    publicKey: RawTransactionArgument<Array<number>>;
    enabled: RawTransactionArgument<boolean>;
}
export interface SetPublicKeyOptions {
    package?: string;
    arguments: SetPublicKeyArguments | [
        config: RawTransactionArgument<string>,
        cap: RawTransactionArgument<string>,
        publicKey: RawTransactionArgument<Array<number>>,
        enabled: RawTransactionArgument<boolean>
    ];
}
/**
 * Adds or revokes an Ed25519 public key. Only the cap for this Config can mutate
 * it.
 */
export function setPublicKey(options: SetPublicKeyOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null,
        'vector<u8>',
        'bool'
    ] satisfies (string | null)[];
    const parameterNames = ["config", "cap", "publicKey", "enabled"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'set_public_key',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface IsPublicKeyAllowedArguments {
    config: RawTransactionArgument<string>;
    publicKey: RawTransactionArgument<Array<number>>;
}
export interface IsPublicKeyAllowedOptions {
    package?: string;
    arguments: IsPublicKeyAllowedArguments | [
        config: RawTransactionArgument<string>,
        publicKey: RawTransactionArgument<Array<number>>
    ];
}
export function isPublicKeyAllowed(options: IsPublicKeyAllowedOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["config", "publicKey"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'is_public_key_allowed',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface SignedTsHwmArguments {
    config: RawTransactionArgument<string>;
    symbol: RawTransactionArgument<string>;
}
export interface SignedTsHwmOptions {
    package?: string;
    arguments: SignedTsHwmArguments | [
        config: RawTransactionArgument<string>,
        symbol: RawTransactionArgument<string>
    ];
}
export function signedTsHwm(options: SignedTsHwmOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        '0x1::string::String'
    ] satisfies (string | null)[];
    const parameterNames = ["config", "symbol"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'signed_ts_hwm',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface FeedBatchLatestArguments {
    oracleObj: RawTransactionArgument<string>;
    config: RawTransactionArgument<string>;
    publicKey: RawTransactionArgument<Array<number>>;
    timestampMs: RawTransactionArgument<number | bigint>;
    payload: TransactionArgument;
    sig: RawTransactionArgument<Array<number>>;
}
export interface FeedBatchLatestOptions {
    package?: string;
    arguments: FeedBatchLatestArguments | [
        oracleObj: RawTransactionArgument<string>,
        config: RawTransactionArgument<string>,
        publicKey: RawTransactionArgument<Array<number>>,
        timestampMs: RawTransactionArgument<number | bigint>,
        payload: TransactionArgument,
        sig: RawTransactionArgument<Array<number>>
    ];
}
/** Write only the accepted items from a signed batch. */
export function feedBatchLatest(options: FeedBatchLatestOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null,
        '0x2::clock::Clock',
        'vector<u8>',
        'u64',
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["oracleObj", "config", "publicKey", "timestampMs", "payload", "sig"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'feed_batch_latest',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface CollectBatchLatestArguments {
    collector: TransactionArgument;
    config: RawTransactionArgument<string>;
    publicKey: RawTransactionArgument<Array<number>>;
    timestampMs: RawTransactionArgument<number | bigint>;
    payload: TransactionArgument;
    sig: RawTransactionArgument<Array<number>>;
}
export interface CollectBatchLatestOptions {
    package?: string;
    arguments: CollectBatchLatestArguments | [
        collector: TransactionArgument,
        config: RawTransactionArgument<string>,
        publicKey: RawTransactionArgument<Array<number>>,
        timestampMs: RawTransactionArgument<number | bigint>,
        payload: TransactionArgument,
        sig: RawTransactionArgument<Array<number>>
    ];
}
export function collectBatchLatest(options: CollectBatchLatestOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null,
        '0x2::clock::Clock',
        'vector<u8>',
        'u64',
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["collector", "config", "publicKey", "timestampMs", "payload", "sig"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'collect_batch_latest',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface FeedSingleWithProofArguments {
    oracleObj: RawTransactionArgument<string>;
    config: RawTransactionArgument<string>;
    publicKey: RawTransactionArgument<Array<number>>;
    timestampMs: RawTransactionArgument<number | bigint>;
    item: TransactionArgument;
    proof: RawTransactionArgument<Array<Array<number>>>;
    sig: RawTransactionArgument<Array<number>>;
}
export interface FeedSingleWithProofOptions {
    package?: string;
    arguments: FeedSingleWithProofArguments | [
        oracleObj: RawTransactionArgument<string>,
        config: RawTransactionArgument<string>,
        publicKey: RawTransactionArgument<Array<number>>,
        timestampMs: RawTransactionArgument<number | bigint>,
        item: TransactionArgument,
        proof: RawTransactionArgument<Array<Array<number>>>,
        sig: RawTransactionArgument<Array<number>>
    ];
}
export function feedSingleWithProof(options: FeedSingleWithProofOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null,
        '0x2::clock::Clock',
        'vector<u8>',
        'u64',
        null,
        'vector<vector<u8>>',
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["oracleObj", "config", "publicKey", "timestampMs", "item", "proof", "sig"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'feed_single_with_proof',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface CollectSingleWithProofArguments {
    collector: TransactionArgument;
    config: RawTransactionArgument<string>;
    publicKey: RawTransactionArgument<Array<number>>;
    timestampMs: RawTransactionArgument<number | bigint>;
    item: TransactionArgument;
    proof: RawTransactionArgument<Array<Array<number>>>;
    sig: RawTransactionArgument<Array<number>>;
}
export interface CollectSingleWithProofOptions {
    package?: string;
    arguments: CollectSingleWithProofArguments | [
        collector: TransactionArgument,
        config: RawTransactionArgument<string>,
        publicKey: RawTransactionArgument<Array<number>>,
        timestampMs: RawTransactionArgument<number | bigint>,
        item: TransactionArgument,
        proof: RawTransactionArgument<Array<Array<number>>>,
        sig: RawTransactionArgument<Array<number>>
    ];
}
export function collectSingleWithProof(options: CollectSingleWithProofOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null,
        '0x2::clock::Clock',
        'vector<u8>',
        'u64',
        null,
        'vector<vector<u8>>',
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["collector", "config", "publicKey", "timestampMs", "item", "proof", "sig"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'collect_single_with_proof',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface QuoteForTimestampArguments {
    config: RawTransactionArgument<string>;
    publicKey: RawTransactionArgument<Array<number>>;
    symbol: RawTransactionArgument<string>;
    signedTimestampMs: RawTransactionArgument<number | bigint>;
    requestedPriceTimestampMs: RawTransactionArgument<number | bigint>;
    payload: TransactionArgument;
    sig: RawTransactionArgument<Array<number>>;
}
export interface QuoteForTimestampOptions {
    package?: string;
    arguments: QuoteForTimestampArguments | [
        config: RawTransactionArgument<string>,
        publicKey: RawTransactionArgument<Array<number>>,
        symbol: RawTransactionArgument<string>,
        signedTimestampMs: RawTransactionArgument<number | bigint>,
        requestedPriceTimestampMs: RawTransactionArgument<number | bigint>,
        payload: TransactionArgument,
        sig: RawTransactionArgument<Array<number>>
    ];
}
export function quoteForTimestamp(options: QuoteForTimestampOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        '0x2::clock::Clock',
        'vector<u8>',
        '0x1::string::String',
        'u64',
        'u64',
        null,
        'vector<u8>'
    ] satisfies (string | null)[];
    const parameterNames = ["config", "publicKey", "symbol", "signedTimestampMs", "requestedPriceTimestampMs", "payload", "sig"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'quote_for_timestamp',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface CollectVerifiedPriceArguments {
    collector: TransactionArgument;
    quote: TransactionArgument;
}
export interface CollectVerifiedPriceOptions {
    package?: string;
    arguments: CollectVerifiedPriceArguments | [
        collector: TransactionArgument,
        quote: TransactionArgument
    ];
}
export function collectVerifiedPrice(options: CollectVerifiedPriceOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null
    ] satisfies (string | null)[];
    const parameterNames = ["collector", "quote"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'collect_verified_price',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface DestroyVerifiedPriceArguments {
    price: TransactionArgument;
}
export interface DestroyVerifiedPriceOptions {
    package?: string;
    arguments: DestroyVerifiedPriceArguments | [
        price: TransactionArgument
    ];
}
export function destroyVerifiedPrice(options: DestroyVerifiedPriceOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'destroy_verified_price',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface SetFeedArguments {
    config: RawTransactionArgument<string>;
    Cap: RawTransactionArgument<string>;
    symbol: RawTransactionArgument<string>;
    ticker: RawTransactionArgument<string>;
    maxAgeMs: RawTransactionArgument<number | bigint>;
}
export interface SetFeedOptions {
    package?: string;
    arguments: SetFeedArguments | [
        config: RawTransactionArgument<string>,
        Cap: RawTransactionArgument<string>,
        symbol: RawTransactionArgument<string>,
        ticker: RawTransactionArgument<string>,
        maxAgeMs: RawTransactionArgument<number | bigint>
    ];
}
export function setFeed(options: SetFeedOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null,
        '0x1::string::String',
        '0x1::string::String',
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["config", "Cap", "symbol", "ticker", "maxAgeMs"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'set_feed',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface RemoveFeedArguments {
    config: RawTransactionArgument<string>;
    Cap: RawTransactionArgument<string>;
    symbol: RawTransactionArgument<string>;
}
export interface RemoveFeedOptions {
    package?: string;
    arguments: RemoveFeedArguments | [
        config: RawTransactionArgument<string>,
        Cap: RawTransactionArgument<string>,
        symbol: RawTransactionArgument<string>
    ];
}
export function removeFeed(options: RemoveFeedOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null,
        '0x1::string::String'
    ] satisfies (string | null)[];
    const parameterNames = ["config", "Cap", "symbol"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'remove_feed',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface NewBatchPayloadOptions {
    package?: string;
    arguments?: [
    ];
}
/** Getter Funs */
export function newBatchPayload(options: NewBatchPayloadOptions = {}) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'new_batch_payload',
    });
}
export interface NewBatchItemArguments {
    symbol: RawTransactionArgument<string>;
    ticker: RawTransactionArgument<string>;
    priceTimestampMs: RawTransactionArgument<number | bigint>;
    priceN: RawTransactionArgument<number | bigint>;
    priceScale: RawTransactionArgument<number | bigint>;
}
export interface NewBatchItemOptions {
    package?: string;
    arguments: NewBatchItemArguments | [
        symbol: RawTransactionArgument<string>,
        ticker: RawTransactionArgument<string>,
        priceTimestampMs: RawTransactionArgument<number | bigint>,
        priceN: RawTransactionArgument<number | bigint>,
        priceScale: RawTransactionArgument<number | bigint>
    ];
}
export function newBatchItem(options: NewBatchItemOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        '0x1::string::String',
        '0x1::string::String',
        'u64',
        'u64',
        'u64'
    ] satisfies (string | null)[];
    const parameterNames = ["symbol", "ticker", "priceTimestampMs", "priceN", "priceScale"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'new_batch_item',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface PushBatchItemArguments {
    payload: TransactionArgument;
    item: TransactionArgument;
}
export interface PushBatchItemOptions {
    package?: string;
    arguments: PushBatchItemArguments | [
        payload: TransactionArgument,
        item: TransactionArgument
    ];
}
export function pushBatchItem(options: PushBatchItemOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        null
    ] satisfies (string | null)[];
    const parameterNames = ["payload", "item"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'push_batch_item',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface FeedConfigArguments {
    config: RawTransactionArgument<string>;
    symbol: RawTransactionArgument<string>;
}
export interface FeedConfigOptions {
    package?: string;
    arguments: FeedConfigArguments | [
        config: RawTransactionArgument<string>,
        symbol: RawTransactionArgument<string>
    ];
}
export function feedConfig(options: FeedConfigOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null,
        '0x1::string::String'
    ] satisfies (string | null)[];
    const parameterNames = ["config", "symbol"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'feed_config',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface BatchPriceIntentOptions {
    package?: string;
    arguments?: [
    ];
}
export function batchPriceIntent(options: BatchPriceIntentOptions = {}) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'batch_price_intent',
    });
}
export interface MerkleRootIntentOptions {
    package?: string;
    arguments?: [
    ];
}
export function merkleRootIntent(options: MerkleRootIntentOptions = {}) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'merkle_root_intent',
    });
}
export interface LeafHashOfArguments {
    item: TransactionArgument;
}
export interface LeafHashOfOptions {
    package?: string;
    arguments: LeafHashOfArguments | [
        item: TransactionArgument
    ];
}
/**
 * The keccak256 leaf hash for `item` — `keccak256(0x00 || BCS(item))`. Exposed so
 * the off-chain builder / SDK can be pinned against the on-chain encoding in a
 * cross-implementation golden test.
 */
export function leafHashOf(options: LeafHashOfOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["item"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'leaf_hash_of',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface MaxBatchSizeOptions {
    package?: string;
    arguments?: [
    ];
}
export function maxBatchSize(options: MaxBatchSizeOptions = {}) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'max_batch_size',
    });
}
export interface BatchItemsArguments {
    payload: TransactionArgument;
}
export interface BatchItemsOptions {
    package?: string;
    arguments: BatchItemsArguments | [
        payload: TransactionArgument
    ];
}
export function batchItems(options: BatchItemsOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["payload"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'batch_items',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface BatchItemSymbolArguments {
    item: TransactionArgument;
}
export interface BatchItemSymbolOptions {
    package?: string;
    arguments: BatchItemSymbolArguments | [
        item: TransactionArgument
    ];
}
export function batchItemSymbol(options: BatchItemSymbolOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["item"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'batch_item_symbol',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface BatchItemTickerArguments {
    item: TransactionArgument;
}
export interface BatchItemTickerOptions {
    package?: string;
    arguments: BatchItemTickerArguments | [
        item: TransactionArgument
    ];
}
export function batchItemTicker(options: BatchItemTickerOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["item"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'batch_item_ticker',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface BatchItemPriceTimestampMsArguments {
    item: TransactionArgument;
}
export interface BatchItemPriceTimestampMsOptions {
    package?: string;
    arguments: BatchItemPriceTimestampMsArguments | [
        item: TransactionArgument
    ];
}
export function batchItemPriceTimestampMs(options: BatchItemPriceTimestampMsOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["item"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'batch_item_price_timestamp_ms',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface BatchItemPriceNArguments {
    item: TransactionArgument;
}
export interface BatchItemPriceNOptions {
    package?: string;
    arguments: BatchItemPriceNArguments | [
        item: TransactionArgument
    ];
}
export function batchItemPriceN(options: BatchItemPriceNOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["item"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'batch_item_price_n',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface BatchItemPriceScaleArguments {
    item: TransactionArgument;
}
export interface BatchItemPriceScaleOptions {
    package?: string;
    arguments: BatchItemPriceScaleArguments | [
        item: TransactionArgument
    ];
}
export function batchItemPriceScale(options: BatchItemPriceScaleOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["item"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'batch_item_price_scale',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedSymbolArguments {
    price: TransactionArgument;
}
export interface VerifiedSymbolOptions {
    package?: string;
    arguments: VerifiedSymbolArguments | [
        price: TransactionArgument
    ];
}
export function verifiedSymbol(options: VerifiedSymbolOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_symbol',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedTickerArguments {
    price: TransactionArgument;
}
export interface VerifiedTickerOptions {
    package?: string;
    arguments: VerifiedTickerArguments | [
        price: TransactionArgument
    ];
}
export function verifiedTicker(options: VerifiedTickerOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_ticker',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedPriceTimestampMsArguments {
    price: TransactionArgument;
}
export interface VerifiedPriceTimestampMsOptions {
    package?: string;
    arguments: VerifiedPriceTimestampMsArguments | [
        price: TransactionArgument
    ];
}
export function verifiedPriceTimestampMs(options: VerifiedPriceTimestampMsOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_price_timestamp_ms',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedPriceArguments {
    price: TransactionArgument;
}
export interface VerifiedPriceOptions {
    package?: string;
    arguments: VerifiedPriceArguments | [
        price: TransactionArgument
    ];
}
export function verifiedPrice(options: VerifiedPriceOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_price',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedPriceScaledArguments {
    price: TransactionArgument;
}
export interface VerifiedPriceScaledOptions {
    package?: string;
    arguments: VerifiedPriceScaledArguments | [
        price: TransactionArgument
    ];
}
export function verifiedPriceScaled(options: VerifiedPriceScaledOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_price_scaled',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedPriceNArguments {
    price: TransactionArgument;
}
export interface VerifiedPriceNOptions {
    package?: string;
    arguments: VerifiedPriceNArguments | [
        price: TransactionArgument
    ];
}
export function verifiedPriceN(options: VerifiedPriceNOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_price_n',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedPriceScaleArguments {
    price: TransactionArgument;
}
export interface VerifiedPriceScaleOptions {
    package?: string;
    arguments: VerifiedPriceScaleArguments | [
        price: TransactionArgument
    ];
}
export function verifiedPriceScale(options: VerifiedPriceScaleOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_price_scale',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}
export interface VerifiedSignedTimestampMsArguments {
    price: TransactionArgument;
}
export interface VerifiedSignedTimestampMsOptions {
    package?: string;
    arguments: VerifiedSignedTimestampMsArguments | [
        price: TransactionArgument
    ];
}
export function verifiedSignedTimestampMs(options: VerifiedSignedTimestampMsOptions) {
    const packageAddress = options.package ?? '@waterx/rule-v2';
    const argumentsTypes = [
        null
    ] satisfies (string | null)[];
    const parameterNames = ["price"];
    return (tx: Transaction) => tx.moveCall({
        package: packageAddress,
        module: 'waterx_rule',
        function: 'verified_signed_timestamp_ms',
        arguments: normalizeMoveArguments(options.arguments, argumentsTypes, parameterNames),
    });
}