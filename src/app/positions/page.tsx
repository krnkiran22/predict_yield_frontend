"use client";

import { useEffect, useState } from "react";
import { api, UserPosition, formatDUSDC } from "@/lib/api";
import { Shield, Zap, Clock, TrendingUp, ArrowDownRight } from "lucide-react";

const DEMO_ADDRESS = "0xb33fb30bf11f051526224aa08dd9e6a3bb8e74fd65d635b4fb92b3907e5b3f34";

export default function PositionsPage() {
  const [position, setPosition] = useState<UserPosition | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getPortfolio(DEMO_ADDRESS);
        setPosition(data.predictYieldPosition);
      } catch {
        // silently handle
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const demoPosition: UserPosition = position ?? {
    plpHeld: 100,
    ptMinted: 100,
    ytMinted: 100,
    v0: 1.0,
    depositTime: Date.now() - 86_400_000 * 2,
    oracleId: "0x24af4e71cf4fdc5966cec9cc2bd7c140b903797430e4bfd8cd758dfca41c6ff0",
    estimatedPtValue: 100,
    estimatedYtValue: 3.2,
  };

  const daysSinceDeposit = Math.floor((Date.now() - demoPosition.depositTime) / 86_400_000);

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">My Positions</h1>
        <p className="text-gray-400 mt-1 text-sm font-mono">
          {DEMO_ADDRESS.slice(0, 6)}...{DEMO_ADDRESS.slice(-4)}
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 bg-gray-900 rounded-xl border border-gray-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
              <p className="text-gray-500 text-xs mb-1">PLP Held</p>
              <p className="text-2xl font-bold text-white">{demoPosition.plpHeld}</p>
              <p className="text-xs text-gray-500 mt-1">in vault</p>
            </div>
            <div className="bg-gray-900 rounded-xl border border-blue-900/50 p-4">
              <div className="flex items-center gap-1 mb-1">
                <Shield className="w-3 h-3 text-blue-400" />
                <p className="text-gray-500 text-xs">PT Tokens</p>
              </div>
              <p className="text-2xl font-bold text-white">{demoPosition.ptMinted}</p>
              <p className="text-xs text-blue-400 mt-1">≈ ${formatDUSDC(demoPosition.estimatedPtValue)}</p>
            </div>
            <div className="bg-gray-900 rounded-xl border border-violet-900/50 p-4">
              <div className="flex items-center gap-1 mb-1">
                <Zap className="w-3 h-3 text-violet-400" />
                <p className="text-gray-500 text-xs">YT Tokens</p>
              </div>
              <p className="text-2xl font-bold text-white">{demoPosition.ytMinted}</p>
              <p className="text-xs text-violet-400 mt-1">≈ ${formatDUSDC(demoPosition.estimatedYtValue)}</p>
            </div>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
              <div className="flex items-center gap-1 mb-1">
                <Clock className="w-3 h-3 text-gray-400" />
                <p className="text-gray-500 text-xs">Age</p>
              </div>
              <p className="text-2xl font-bold text-white">{daysSinceDeposit}d</p>
              <p className="text-xs text-gray-500 mt-1">since deposit</p>
            </div>
          </div>

          {/* PT Position */}
          <div className="bg-gray-900 rounded-2xl border border-blue-900/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-400" />
                <h2 className="font-semibold text-white">PT Position — Principal Token</h2>
              </div>
              <span className="text-xs bg-blue-900/30 text-blue-300 px-2 py-1 rounded-full border border-blue-800/50">
                Senior Claim
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">PT Balance</p>
                <p className="text-xl font-bold text-white">{demoPosition.ptMinted} PT</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">V₀ (your baseline)</p>
                <p className="text-xl font-bold text-white">{formatDUSDC(demoPosition.v0, 4)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Estimated Value</p>
                <p className="text-xl font-bold text-white">${formatDUSDC(demoPosition.estimatedPtValue)}</p>
              </div>
            </div>

            <div className="bg-blue-900/10 rounded-lg p-3 border border-blue-900/30 text-sm text-gray-400">
              At oracle expiry, burn your {demoPosition.ptMinted} PT tokens to receive up to{" "}
              <span className="text-white font-semibold">${formatDUSDC(demoPosition.estimatedPtValue)}</span> dUSDC.
              PT holders are paid first before YT holders.
            </div>

            <div className="mt-4 flex gap-3">
              <button className="px-4 py-2 rounded-lg bg-gray-800 text-gray-400 text-sm border border-gray-700 cursor-not-allowed">
                Redeem PT (available at expiry)
              </button>
              <button className="px-4 py-2 rounded-lg bg-blue-600/20 text-blue-300 text-sm border border-blue-800 hover:bg-blue-600/30 transition-colors">
                Sell PT on DeepBook →
              </button>
            </div>
          </div>

          {/* YT Position */}
          <div className="bg-gray-900 rounded-2xl border border-violet-900/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-violet-400" />
                <h2 className="font-semibold text-white">YT Position — Yield Token</h2>
              </div>
              <span className="text-xs bg-violet-900/30 text-violet-300 px-2 py-1 rounded-full border border-violet-800/50">
                Premium Exposure
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">YT Balance</p>
                <p className="text-xl font-bold text-white">{demoPosition.ytMinted} YT</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Accrued Yield/YT</p>
                <p className="text-xl font-bold text-violet-400">
                  ${formatDUSDC(demoPosition.estimatedYtValue / demoPosition.ytMinted, 4)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Accrued</p>
                <p className="text-xl font-bold text-violet-400">${formatDUSDC(demoPosition.estimatedYtValue)}</p>
              </div>
            </div>

            <div className="bg-violet-900/10 rounded-lg p-3 border border-violet-900/30 text-sm text-gray-400">
              Your {demoPosition.ytMinted} YT tokens capture all vault earnings above your deposit baseline.
              If the vault earns 20% this period, your YT pays out{" "}
              <span className="text-white font-semibold">${formatDUSDC(demoPosition.ptMinted * 0.2)}</span>.
            </div>

            <div className="mt-4 flex gap-3">
              <button className="px-4 py-2 rounded-lg bg-gray-800 text-gray-400 text-sm border border-gray-700 cursor-not-allowed">
                Redeem YT (available at expiry)
              </button>
              <button className="px-4 py-2 rounded-lg bg-violet-600/20 text-violet-300 text-sm border border-violet-800 hover:bg-violet-600/30 transition-colors">
                Sell YT on DeepBook →
              </button>
            </div>
          </div>

          {/* Oracle info */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Backing Oracle</h3>
            <div className="flex items-center gap-2 text-xs font-mono text-gray-500">
              <TrendingUp className="w-3 h-3 text-green-400" />
              {demoPosition.oracleId.slice(0, 20)}...{demoPosition.oracleId.slice(-8)}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
