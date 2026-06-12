import { Transaction } from "@mysten/sui/transactions";
import {
  PREDICT_PKG,
  PREDICT_OBJECT,
  PREDICTYIELD_PKG,
  PREDICTYIELD_VAULT,
  DUSDC_TYPE,
  SUI_CLOCK,
} from "./constants";

/**
 * Build PTB to deposit dUSDC into PredictYield vault.
 * This calls our predictyield::deposit function which internally
 * calls predict::supply and mints PT + YT.
 */
export function buildDepositPTB(
  duscCoinId: string,
  amountMist: bigint
): Transaction {
  const tx = new Transaction();

  const [coin] = tx.splitCoins(tx.object(duscCoinId), [amountMist]);

  tx.moveCall({
    target: `${PREDICTYIELD_PKG}::predictyield::deposit`,
    typeArguments: [DUSDC_TYPE],
    arguments: [
      tx.object(PREDICT_OBJECT),
      tx.object(PREDICTYIELD_VAULT),
      coin,
      tx.object(SUI_CLOCK),
    ],
  });

  tx.setGasBudget(100_000_000);
  return tx;
}

/**
 * Build PTB to redeem PT tokens for dUSDC principal at expiry.
 */
export function buildRedeemPTPTB(
  ptCoinId: string,
  ptAmount: bigint
): Transaction {
  const tx = new Transaction();

  const [pt] = tx.splitCoins(tx.object(ptCoinId), [ptAmount]);

  tx.moveCall({
    target: `${PREDICTYIELD_PKG}::predictyield::redeem_pt`,
    typeArguments: [DUSDC_TYPE],
    arguments: [
      tx.object(PREDICTYIELD_VAULT),
      pt,
    ],
  });

  tx.setGasBudget(50_000_000);
  return tx;
}

/**
 * Build PTB to redeem YT tokens for earned yield at expiry.
 */
export function buildRedeemYTPTB(
  ytCoinId: string,
  ytAmount: bigint
): Transaction {
  const tx = new Transaction();

  const [yt] = tx.splitCoins(tx.object(ytCoinId), [ytAmount]);

  tx.moveCall({
    target: `${PREDICTYIELD_PKG}::predictyield::redeem_yt`,
    typeArguments: [DUSDC_TYPE],
    arguments: [
      tx.object(PREDICTYIELD_VAULT),
      yt,
    ],
  });

  tx.setGasBudget(50_000_000);
  return tx;
}

/**
 * Build PTB to burn PT + YT together and get PLP back.
 * Only works if the user still holds both tokens.
 */
export function buildExitEarlyPTB(
  ptCoinId: string,
  ytCoinId: string,
  amount: bigint
): Transaction {
  const tx = new Transaction();

  const [pt] = tx.splitCoins(tx.object(ptCoinId), [amount]);
  const [yt] = tx.splitCoins(tx.object(ytCoinId), [amount]);

  tx.moveCall({
    target: `${PREDICTYIELD_PKG}::predictyield::exit_early`,
    typeArguments: [DUSDC_TYPE],
    arguments: [
      tx.object(PREDICT_OBJECT),
      tx.object(PREDICTYIELD_VAULT),
      pt,
      yt,
      tx.object(SUI_CLOCK),
    ],
  });

  tx.setGasBudget(100_000_000);
  return tx;
}

/** Convert dUSDC display amount to on-chain mist (6 decimals) */
export function toMist(amount: number): bigint {
  return BigInt(Math.floor(amount * 1_000_000));
}

/** Convert on-chain mist to display dUSDC */
export function fromMist(mist: bigint | number): number {
  return Number(mist) / 1_000_000;
}
