"use client";

import { useState } from "react";
import { ArrowRight, Info, Loader2 } from "lucide-react";

interface DepositFormProps {
  onDeposit: (amount: number) => Promise<void>;
  isConnected: boolean;
}

export default function DepositForm({ onDeposit, isConnected }: DepositFormProps) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const numAmount = parseFloat(amount) || 0;

  // Estimated split (simplified: assume V0 = 1.0 for display)
  const estimatedPT = numAmount;
  const estimatedYT = numAmount;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isConnected) return setError("Connect your wallet first");
    if (numAmount <= 0) return setError("Enter a valid amount");
    setError(null);
    setLoading(true);
    try {
      await onDeposit(numAmount);
      setSuccess(true);
      setAmount("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Transaction failed");
    } finally {
      setLoading(false);
    }
  }

  const quickAmounts = [10, 50, 100, 200];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Amount input */}
      <div>
        <label className="block text-sm font-medium text-gray-400 mb-2">
          Deposit Amount (dUSDC)
        </label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); setSuccess(false); setError(null); }}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-lg font-semibold placeholder-gray-600 focus:outline-none focus:border-violet-500 transition-colors"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
            dUSDC
          </span>
        </div>
        {/* Quick amounts */}
        <div className="flex gap-2 mt-2">
          {quickAmounts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => { setAmount(String(q)); setSuccess(false); }}
              className="text-xs px-3 py-1 rounded-lg bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 border border-gray-700 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      {numAmount > 0 && (
        <div className="bg-gray-800/50 rounded-xl border border-gray-700 p-4 space-y-3">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">You will receive</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-xs text-white font-bold">P</div>
              <span className="text-gray-300 text-sm">PT Tokens</span>
            </div>
            <span className="text-white font-semibold">≈ {estimatedPT.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center text-xs text-white font-bold">Y</div>
              <span className="text-gray-300 text-sm">YT Tokens</span>
            </div>
            <span className="text-white font-semibold">≈ {estimatedYT.toLocaleString()}</span>
          </div>
          <div className="flex items-start gap-2 pt-1 border-t border-gray-700 text-xs text-gray-500">
            <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
            <span>Exact amounts depend on current vault value per PLP at time of deposit.</span>
          </div>
        </div>
      )}

      {/* Error / Success */}
      {error && (
        <div className="bg-red-900/20 border border-red-800 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-900/20 border border-green-800 rounded-lg px-4 py-3 text-sm text-green-400">
          Deposit successful! PT and YT tokens sent to your wallet.
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || !isConnected || numAmount <= 0}
        className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Depositing...
          </>
        ) : (
          <>
            Deposit & Split into PT + YT
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      {!isConnected && (
        <p className="text-center text-xs text-gray-500">Connect wallet to deposit</p>
      )}
    </form>
  );
}
