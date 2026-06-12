"use client";

import { useEffect, useState } from "react";
import { api, PTYTValues, formatDUSDC } from "@/lib/api";
import { Shield, Zap, Info, ExternalLink, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface MockOrder {
  price: number;
  quantity: number;
  side: "buy" | "sell";
}

function generateOrderBook(midPrice: number, spread: number): MockOrder[] {
  const orders: MockOrder[] = [];
  for (let i = 0; i < 5; i++) {
    orders.push({ price: midPrice + spread * (i + 1), quantity: Math.random() * 1000 + 100, side: "sell" });
    orders.push({ price: midPrice - spread * (i + 1), quantity: Math.random() * 1000 + 100, side: "buy" });
  }
  return orders.sort((a, b) => b.price - a.price);
}

export default function MarketPage() {
  const [values, setValues] = useState<PTYTValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeToken, setActiveToken] = useState<"PT" | "YT">("YT");

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getPTYTValues();
        setValues(data);
      } catch {
        // silently handle
      } finally {
        setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 15_000);
    return () => clearInterval(interval);
  }, []);

  const ptMid = values?.ptValuePerToken ?? 0.94;
  const ytMid = values?.ytValuePerToken ?? 0.06;

  const ptOrders = generateOrderBook(ptMid, 0.002);
  const ytOrders = generateOrderBook(ytMid, 0.001);

  const orders = activeToken === "PT" ? ptOrders : ytOrders;
  const sellOrders = orders.filter((o) => o.side === "sell").slice(0, 5);
  const buyOrders = orders.filter((o) => o.side === "buy").slice(0, 5);

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">PT / YT Market</h1>
        <p className="text-gray-400 mt-1">
          Trade Principal Tokens and Yield Tokens on DeepBook Spot
        </p>
      </div>

      {/* Token selector */}
      <div className="flex gap-3">
        <button
          onClick={() => setActiveToken("PT")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
            activeToken === "PT"
              ? "bg-blue-600 text-white"
              : "bg-gray-900 text-gray-400 border border-gray-800 hover:border-gray-700"
          }`}
        >
          <Shield className="w-4 h-4" />
          PT — Principal Token
        </button>
        <button
          onClick={() => setActiveToken("YT")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all ${
            activeToken === "YT"
              ? "bg-violet-600 text-white"
              : "bg-gray-900 text-gray-400 border border-gray-800 hover:border-gray-700"
          }`}
        >
          <Zap className="w-4 h-4" />
          YT — Yield Token
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Book */}
        <div className="lg:col-span-2 bg-gray-900 rounded-2xl border border-gray-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">
              {activeToken}/dUSDC Order Book
            </h2>
            <a
              href="https://deepbook.mystenlabs.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
            >
              View on DeepBook <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Sell orders */}
          <div className="space-y-1 mb-3">
            <div className="grid grid-cols-3 text-xs text-gray-500 pb-1">
              <span>Price (dUSDC)</span>
              <span className="text-right">Quantity</span>
              <span className="text-right">Total</span>
            </div>
            {sellOrders.map((o, i) => (
              <div key={i} className="grid grid-cols-3 text-sm py-1 relative">
                <div
                  className="absolute inset-0 bg-red-900/10 rounded"
                  style={{ width: `${Math.min((o.quantity / 1200) * 100, 100)}%` }}
                />
                <span className="text-red-400 font-mono relative z-10">
                  {formatDUSDC(o.price, 5)}
                </span>
                <span className="text-right text-gray-300 font-mono relative z-10">
                  {o.quantity.toFixed(1)}
                </span>
                <span className="text-right text-gray-500 font-mono relative z-10">
                  {formatDUSDC(o.price * o.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Mid price */}
          <div className="border-y border-gray-800 py-2 mb-3 flex items-center justify-center gap-2">
            <span className="text-xl font-bold text-white font-mono">
              {formatDUSDC(activeToken === "PT" ? ptMid : ytMid, 5)}
            </span>
            <span className="text-xs text-gray-500">dUSDC</span>
            <ArrowUpRight className="w-4 h-4 text-green-400" />
          </div>

          {/* Buy orders */}
          <div className="space-y-1">
            {buyOrders.map((o, i) => (
              <div key={i} className="grid grid-cols-3 text-sm py-1 relative">
                <div
                  className="absolute inset-0 bg-green-900/10 rounded"
                  style={{ width: `${Math.min((o.quantity / 1200) * 100, 100)}%` }}
                />
                <span className="text-green-400 font-mono relative z-10">
                  {formatDUSDC(o.price, 5)}
                </span>
                <span className="text-right text-gray-300 font-mono relative z-10">
                  {o.quantity.toFixed(1)}
                </span>
                <span className="text-right text-gray-500 font-mono relative z-10">
                  {formatDUSDC(o.price * o.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Trade Panel */}
        <div className="space-y-4">
          {/* Token info */}
          <div className={`rounded-xl border p-4 ${activeToken === "PT" ? "bg-blue-900/10 border-blue-900/50" : "bg-violet-900/10 border-violet-900/50"}`}>
            {activeToken === "PT" ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-4 h-4 text-blue-400" />
                  <span className="font-semibold text-blue-300 text-sm">Principal Token</span>
                </div>
                <p className="text-xs text-gray-400">
                  PT redeems for your original principal at oracle expiry.
                  Buy below V₀ for a guaranteed fixed return.
                </p>
                <div className="mt-3 flex justify-between text-xs">
                  <span className="text-gray-500">Redemption Value</span>
                  <span className="text-blue-300 font-semibold">
                    {values?.ptValuePerToken != null ? formatDUSDC(values.ptValuePerToken, 4) : "—"} dUSDC/PT
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-violet-400" />
                  <span className="font-semibold text-violet-300 text-sm">Yield Token</span>
                </div>
                <p className="text-xs text-gray-400">
                  YT earns all vault premium above principal. Spikes 10–30x
                  during volatile Bitcoin events.
                </p>
                <div className="mt-3 flex justify-between text-xs">
                  <span className="text-gray-500">Current Yield/YT</span>
                  <span className="text-violet-300 font-semibold">
                    {values?.ytValuePerToken != null ? formatDUSDC(values.ytValuePerToken, 4) : "—"} dUSDC/YT
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Buy/Sell form */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button className="py-2 rounded-lg bg-green-600 text-white text-sm font-semibold">
                Buy {activeToken}
              </button>
              <button className="py-2 rounded-lg bg-red-700/60 text-red-300 text-sm font-semibold">
                Sell {activeToken}
              </button>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Amount ({activeToken})</label>
              <input
                type="number"
                placeholder="0"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Price (dUSDC)</label>
              <input
                type="number"
                placeholder={formatDUSDC(activeToken === "PT" ? ptMid : ytMid, 5)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-violet-500"
              />
            </div>
            <div className="flex items-start gap-2 text-xs text-gray-500">
              <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
              <span>Orders execute on DeepBook Spot. Connect wallet to trade.</span>
            </div>
            <button className="w-full py-2.5 rounded-lg bg-gray-700 text-gray-400 text-sm font-semibold cursor-not-allowed">
              Connect Wallet to Trade
            </button>
          </div>

          {/* V0 / V1 reference */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 text-xs space-y-2">
            <p className="text-gray-500 font-medium">Reference Values</p>
            <div className="flex justify-between">
              <span className="text-gray-500">V₀ (baseline)</span>
              <span className="text-white">{values?.v0 != null ? formatDUSDC(values.v0, 4) : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">V₁ (current)</span>
              <span className={values?.v1 != null && values.v0 != null && values.v1 >= values.v0 ? "text-green-400" : "text-red-400"}>
                {values?.v1 != null ? formatDUSDC(values.v1, 4) : "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total PT Supply</span>
              <span className="text-white">{values?.totalPtMinted?.toLocaleString() ?? "0"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total YT Supply</span>
              <span className="text-white">{values?.totalYtMinted?.toLocaleString() ?? "0"}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
