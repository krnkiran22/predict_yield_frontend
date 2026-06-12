"use client";

import { useEffect, useState } from "react";
import { api, Oracle, VaultSummary } from "@/lib/api";
import OracleCard from "@/components/OracleCard";
import PTYTValueCard from "@/components/PTYTValueCard";
import DepositForm from "@/components/DepositForm";
import { Shield, Zap, ArrowRightLeft, TrendingUp } from "lucide-react";

export default function HomePage() {
  const [oracles, setOracles] = useState<Oracle[]>([]);
  const [vault, setVault] = useState<VaultSummary | null>(null);
  const [selectedOracle, setSelectedOracle] = useState<Oracle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [oracleData, vaultData] = await Promise.allSettled([
          api.getOracles(),
          api.getVault(),
        ]);
        if (oracleData.status === "fulfilled") {
          setOracles(oracleData.value.slice(0, 6));
          setSelectedOracle(oracleData.value[0] ?? null);
        }
        if (vaultData.status === "fulfilled") setVault(vaultData.value);
      } catch {
        // silently handle
      } finally {
        setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, []);

  async function handleDeposit(amount: number) {
    // In production: build PTB and execute via wallet
    // For demo: show success state
    console.log("Deposit:", amount, "dUSDC");
    await new Promise((r) => setTimeout(r, 1500));
    // POST to backend to record deposit
    await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/vault/record-deposit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        address: "0xb33fb30bf11f051526224aa08dd9e6a3bb8e74fd65d635b4fb92b3907e5b3f34",
        plpReceived: amount,
        ptMinted: amount,
        ytMinted: amount,
        v0: vault?.vaultValuePerPlp ?? 1.0,
        oracleId: selectedOracle?.oracle_id,
      }),
    }).catch(() => {});
  }

  const stats = [
    { label: "Active Oracles", value: vault?.activeOracleCount ?? "—", icon: TrendingUp, color: "text-green-400" },
    { label: "Total PT Minted", value: vault?.vaultStore.totalPtMinted?.toLocaleString() ?? "0", icon: Shield, color: "text-blue-400" },
    { label: "Total YT Minted", value: vault?.vaultStore.totalYtMinted?.toLocaleString() ?? "0", icon: Zap, color: "text-violet-400" },
    { label: "Vault V₀", value: vault?.vaultStore.v0 != null ? `${vault.vaultStore.v0.toFixed(4)}` : "—", icon: ArrowRightLeft, color: "text-yellow-400" },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      {/* Hero */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-violet-900/30 border border-violet-700/50 rounded-full px-4 py-1.5 text-sm text-violet-300">
          <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
          Built on DeepBook Predict · Sui Testnet
        </div>
        <h1 className="text-5xl font-bold text-white tracking-tight">
          Split Predict Yield.<br />
          <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
            Fix or Amplify Your Returns.
          </span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Deposit into DeepBook Predict&apos;s LP vault and receive <strong className="text-blue-300">PT</strong> (guaranteed principal) and{" "}
          <strong className="text-violet-300">YT</strong> (all the option premium). Sell YT for instant fixed yield, or buy YT to speculate on market volatility.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon className={`w-4 h-4 ${s.color}`} />
              <span className="text-gray-500 text-xs">{s.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* PT/YT Values */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">Live PT & YT Values</h2>
        <PTYTValueCard values={vault?.ptYtValues ?? null} loading={loading} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Deposit Form */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4">Deposit & Split</h2>
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
            <DepositForm onDeposit={handleDeposit} isConnected={false} />
          </div>
        </section>

        {/* Active Oracles */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4">
            Active Predict Oracles
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 bg-gray-900 rounded-xl border border-gray-800 animate-pulse" />
              ))}
            </div>
          ) : oracles.length === 0 ? (
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-500">
              No active oracles found
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {oracles.map((oracle) => (
                <OracleCard
                  key={oracle.oracle_id}
                  oracle={oracle}
                  selected={selectedOracle?.oracle_id === oracle.oracle_id}
                  onClick={() => setSelectedOracle(oracle)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* How it works */}
      <section className="bg-gray-900 rounded-2xl border border-gray-800 p-8">
        <h2 className="text-lg font-semibold text-white mb-6">How PredictYield Works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              step: "1",
              title: "Deposit dUSDC",
              desc: "Your dUSDC enters DeepBook Predict's LP vault. You become the house in BTC binary betting markets.",
              color: "bg-violet-600",
            },
            {
              step: "2",
              title: "Receive PT + YT",
              desc: "PredictYield splits your LP position into a Principal Token (safe) and a Yield Token (speculative).",
              color: "bg-blue-600",
            },
            {
              step: "3",
              title: "Choose Your Strategy",
              desc: "Sell YT for instant fixed income. Keep YT to earn all the option premium. Or buy YT to speculate on volatility.",
              color: "bg-green-600",
            },
          ].map((item) => (
            <div key={item.step} className="flex gap-4">
              <div className={`w-8 h-8 rounded-full ${item.color} flex items-center justify-center text-white font-bold text-sm flex-shrink-0 mt-1`}>
                {item.step}
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
