"use client";

import { PTYTValues, formatDUSDC } from "@/lib/api";
import { TrendingUp, Shield, Zap } from "lucide-react";

interface PTYTValueCardProps {
  values: PTYTValues | null;
  loading?: boolean;
}

export default function PTYTValueCard({ values, loading }: PTYTValueCardProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 p-5 animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-1/2 mb-3" />
            <div className="h-8 bg-gray-700 rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  const ptValue = values?.ptValuePerToken ?? null;
  const ytValue = values?.ytValuePerToken ?? null;
  const v0 = values?.v0 ?? null;
  const v1 = values?.v1 ?? null;

  const impliedYield =
    v0 && v1 ? (((v0 - (ptValue ?? v0)) / (ptValue ?? v0)) * 100).toFixed(2) : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* PT Card */}
      <div className="bg-gray-900 rounded-xl border border-blue-900/50 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-blue-400" />
          <span className="font-semibold text-blue-300">PT — Principal Token</span>
        </div>
        <div className="mb-3">
          <p className="text-gray-500 text-xs mb-1">Redemption Value per PT</p>
          <p className="text-3xl font-bold text-white">
            {ptValue !== null ? `$${formatDUSDC(ptValue)}` : "—"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            at V₀ = {v0 !== null ? formatDUSDC(v0, 4) : "—"} dUSDC/PLP
          </p>
        </div>
        <div className="bg-blue-900/20 rounded-lg px-3 py-2 text-xs text-blue-300 border border-blue-900/40">
          Guaranteed principal claim at expiry. Gets paid first.
        </div>
        <div className="mt-3 flex justify-between text-xs text-gray-500">
          <span>Total PT Minted</span>
          <span className="text-white">{values?.totalPtMinted?.toLocaleString() ?? "0"}</span>
        </div>
      </div>

      {/* YT Card */}
      <div className="bg-gray-900 rounded-xl border border-violet-900/50 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-5 h-5 text-violet-400" />
          <span className="font-semibold text-violet-300">YT — Yield Token</span>
        </div>
        <div className="mb-3">
          <p className="text-gray-500 text-xs mb-1">Current Yield Accrued per YT</p>
          <p className="text-3xl font-bold text-white">
            {ytValue !== null ? `$${formatDUSDC(ytValue, 4)}` : "—"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            V₁ − V₀ = {v1 !== null && v0 !== null ? formatDUSDC(v1 - v0, 4) : "—"} dUSDC
          </p>
        </div>
        <div className="bg-violet-900/20 rounded-lg px-3 py-2 text-xs text-violet-300 border border-violet-900/40">
          Earns all vault premium above principal. High risk, high reward.
        </div>
        <div className="mt-3 flex justify-between text-xs text-gray-500">
          <span>Total YT Minted</span>
          <span className="text-white">{values?.totalYtMinted?.toLocaleString() ?? "0"}</span>
        </div>
      </div>

      {/* Summary row */}
      <div className="sm:col-span-2 bg-gray-900/50 rounded-xl border border-gray-800 p-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-gray-500 text-xs">V₀ (Baseline)</p>
            <p className="text-white font-semibold">{v0 !== null ? formatDUSDC(v0, 4) : "—"}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs">V₁ (Current)</p>
            <p className={`font-semibold ${v1 && v0 && v1 >= v0 ? "text-green-400" : "text-red-400"}`}>
              {v1 !== null ? formatDUSDC(v1, 4) : "—"}
            </p>
          </div>
          <div>
            <p className="text-gray-500 text-xs">Vault Growth</p>
            <p className={`font-semibold ${v1 && v0 && v1 >= v0 ? "text-green-400" : "text-red-400"}`}>
              {v1 && v0 ? `${((v1 / v0 - 1) * 100).toFixed(2)}%` : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
