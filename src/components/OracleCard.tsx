"use client";

import { Oracle, formatCountdown } from "@/lib/api";
import { useEffect, useState } from "react";
import { Clock, TrendingUp } from "lucide-react";

interface OracleCardProps {
  oracle: Oracle;
  selected?: boolean;
  onClick?: () => void;
}

export default function OracleCard({ oracle, selected, onClick }: OracleCardProps) {
  const [countdown, setCountdown] = useState(formatCountdown(oracle.timeToExpiryMs));

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = oracle.expiry - Date.now();
      setCountdown(formatCountdown(remaining));
    }, 1000);
    return () => clearInterval(interval);
  }, [oracle.expiry]);

  const strikePrice = oracle.min_strike / 1e9;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border transition-all ${
        selected
          ? "border-violet-500 bg-violet-900/20"
          : "border-gray-800 bg-gray-900 hover:border-gray-700"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-violet-400" />
          <span className="font-semibold text-white">{oracle.underlying_asset}/USD</span>
        </div>
        <span
          className={`text-xs px-2 py-0.5 rounded-full ${
            oracle.isExpired
              ? "bg-red-900/40 text-red-400 border border-red-800"
              : "bg-green-900/40 text-green-400 border border-green-800"
          }`}
        >
          {oracle.isExpired ? "Expired" : "Active"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <p className="text-gray-500 text-xs">Min Strike</p>
          <p className="text-white font-medium">${strikePrice.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs">Expires In</p>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-gray-400" />
            <p className={`font-medium ${oracle.isExpired ? "text-red-400" : "text-yellow-400"}`}>
              {countdown}
            </p>
          </div>
        </div>
      </div>
    </button>
  );
}
