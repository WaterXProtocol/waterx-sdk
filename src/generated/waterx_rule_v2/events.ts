/**************************************************************
 * THIS FILE IS GENERATED AND SHOULD NOT BE MANUALLY MODIFIED *
 **************************************************************/
import { MoveStruct } from '../utils/index.ts';
import { bcs } from '@mysten/sui/bcs';
const $moduleName = '@waterx/rule-v2::events';
export const PublicKeyUpdated = new MoveStruct({ name: `${$moduleName}::PublicKeyUpdated`, fields: {
        config_id: bcs.Address,
        public_key: bcs.vector(bcs.u8()),
        enabled: bcs.bool()
    } });
export const BatchLatestUpdated = new MoveStruct({ name: `${$moduleName}::BatchLatestUpdated`, fields: {
        count: bcs.u64(),
        timestamp_ms: bcs.u64()
    } });
export const HistoricalPriceVerified = new MoveStruct({ name: `${$moduleName}::HistoricalPriceVerified`, fields: {
        symbol: bcs.string(),
        ticker: bcs.string(),
        price_timestamp_ms: bcs.u64(),
        price: bcs.u128(),
        signed_timestamp_ms: bcs.u64()
    } });