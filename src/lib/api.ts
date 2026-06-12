import { API_BASE } from "./constants";

async function fetchAPI<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { next: { revalidate: 10 } });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  const json = await res.json();
  return json.data as T;
}

export interface Oracle {
  oracle_id: string;
  predict_id: string;
  underlying_asset: string;
  expiry: number;
  min_strike: number;
  tick_size: number;
  status: string;
  timeToExpiryMs: number;
  isExpired: boolean;
}

export interface OracleDetail {
  oracle: Oracle | null;
  state: {
    spot_price: number;
    forward_price: number;
    svi_params: { a: number; b: number; rho: number; m: number; sigma: number } | null;
  } | null;
  timeToExpiryMs: number;
  isExpired: boolean;
  impliedProbability: number | null;
}

export interface PTYTValues {
  v0: number | null;
  v1: number | null;
  ptValuePerToken: number | null;
  ytValuePerToken: number | null;
  totalPtMinted: number;
  totalYtMinted: number;
  totalPlpHeld: number;
  totalPrincipalBacking: number;
  totalYieldBacking: number;
}

export interface VaultSummary {
  vaultValuePerPlp: number | null;
  ptYtValues: PTYTValues | null;
  vaultStore: {
    totalPlpHeld: number;
    totalPtMinted: number;
    totalYtMinted: number;
    v0: number | null;
    settled: boolean;
  };
  activeOracleCount: number;
}

export interface UserPosition {
  plpHeld: number;
  ptMinted: number;
  ytMinted: number;
  v0: number;
  depositTime: number;
  oracleId: string;
  estimatedPtValue: number;
  estimatedYtValue: number;
}

export const api = {
  getOracles: () => fetchAPI<Oracle[]>("/api/oracles"),
  getOracle: (id: string) => fetchAPI<OracleDetail>(`/api/oracles/${id}`),
  getVault: () => fetchAPI<VaultSummary>("/api/vault"),
  getPTYTValues: () => fetchAPI<PTYTValues>("/api/vault/pt-yt"),
  getPortfolio: (address: string) =>
    fetchAPI<{ address: string; predictPositions: unknown; predictYieldPosition: UserPosition | null }>(
      `/api/portfolio/${address}`
    ),
};

export function formatDUSDC(amount: number, decimals = 2): string {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return "Expired";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1_000);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
