import { Transaction } from "@mysten/sui/transactions";
import { describe, expect, it } from "vitest";

import { createAccount } from "../../../src/account/account.ts";
import { consumeCreditDeposit, custodyMint } from "../../../src/account/funding/credit.ts";
import {
  mintCredit,
  mintCreditFromRequest,
  mintCreditToAccount,
} from "../../../src/account/funding/custody.ts";
import {
  MOCK_CREDIT_TYPE,
  MOCK_CUSTODY_ASSET_TYPE,
} from "../../helpers/fixtures/mock-testnet-config.ts";
import {
  PTB_DUMMY_ACCOUNT_ID,
  PTB_DUMMY_DEPOSIT_COIN,
} from "../helpers/fixtures/ptb-test-dummies.ts";
import { createUnitTestClient } from "../helpers/test-client.ts";

const client = createUnitTestClient();
const accountId = PTB_DUMMY_ACCOUNT_ID;

describe("user/custody PTB builders (native_custody)", () => {
  it("mintCredit emits one moveCall and returns the deposit request", () => {
    const tx = new Transaction();
    const req = mintCredit(client, tx, {
      accountId,
      assetCoin: tx.object(PTB_DUMMY_DEPOSIT_COIN),
      assetType: MOCK_CUSTODY_ASSET_TYPE,
    });
    expect(req).toBeDefined();
    expect(tx.getData().commands?.length).toBe(1);
  });

  it("mintCredit defaults the CREDIT type to client.creditType()", () => {
    expect(client.creditType()).toBe(MOCK_CREDIT_TYPE);
    const tx = new Transaction();
    mintCredit(client, tx, {
      accountId,
      assetCoin: tx.object(PTB_DUMMY_DEPOSIT_COIN),
      assetType: MOCK_CUSTODY_ASSET_TYPE,
      extraData: new Uint8Array([1, 2, 3]),
    });
    expect(tx.getData().commands?.length).toBe(1);
  });

  it("mintCreditFromRequest emits one moveCall and returns the credit request", () => {
    const tx = new Transaction();
    const depositRequest = tx.object(PTB_DUMMY_DEPOSIT_COIN);
    const req = mintCreditFromRequest(client, tx, {
      depositRequest,
      assetType: MOCK_CUSTODY_ASSET_TYPE,
      creditType: MOCK_CREDIT_TYPE,
    });
    expect(req).toBeDefined();
    expect(tx.getData().commands?.length).toBe(1);
  });

  it("mintCreditFromRequest defaults creditType to client.creditType()", () => {
    const tx = new Transaction();
    mintCreditFromRequest(client, tx, {
      depositRequest: tx.object(PTB_DUMMY_DEPOSIT_COIN),
      assetType: MOCK_CUSTODY_ASSET_TYPE,
    });
    expect(tx.getData().commands?.length).toBe(1);
  });

  it("mintCreditToAccount chains mint + consume_deposit_direct", () => {
    const tx = new Transaction();
    mintCreditToAccount(client, tx, {
      accountId,
      assetCoin: tx.object(PTB_DUMMY_DEPOSIT_COIN),
      assetType: MOCK_CUSTODY_ASSET_TYPE,
    });
    expect(tx.getData().commands?.length).toBe(2);
  });

  it.each([
    { name: "mintCreditToAccount", mintAndDeposit: mintCreditToAccount },
    {
      name: "custodyMint",
      mintAndDeposit: (
        client: Parameters<typeof custodyMint>[0],
        tx: Transaction,
        params: Parameters<typeof custodyMint>[2],
      ) => {
        const depositRequest = custodyMint(client, tx, params);
        consumeCreditDeposit(client, tx, { depositRequest, creditType: params.creditType });
      },
    },
  ])("$name funds an account created in the same PTB", ({ mintAndDeposit }) => {
    const tx = new Transaction();
    const newAccountId = createAccount(client, tx, { alias: "new account" });

    mintAndDeposit(client, tx, {
      accountId: newAccountId,
      assetCoin: tx.object(PTB_DUMMY_DEPOSIT_COIN),
      assetType: MOCK_CUSTODY_ASSET_TYPE,
    });

    const commands = tx.getData().commands;
    expect(commands).toHaveLength(4);
    expect(commands[1]).toMatchObject({ MoveCall: { function: "create_account" } });
    expect(commands[2]).toMatchObject({ MoveCall: { function: "mint" } });
    expect(commands[2]?.MoveCall?.arguments[3]).toMatchObject({ NestedResult: [1, 0] });
    expect(commands[3]).toMatchObject({ MoveCall: { function: "consume_deposit_direct" } });
    expect(commands[3]?.MoveCall?.arguments[1]).toMatchObject({ NestedResult: [2, 0] });
  });
});
