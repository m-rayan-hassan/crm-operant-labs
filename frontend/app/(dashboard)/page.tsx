"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import {
  Users,
  Briefcase,
  TrendingUp,
  Trophy,
  Loader2,
  AlertTriangle,
  ExternalLink,
  Bot,
  Building2,
} from "lucide-react";
import Link from "next/link";

type StageData = {
  stage: string;
  count: number;
  value: number;
};

type Company = {
  id: string;
  name: string;
  country: string;
  relationship: string;
  totalValue?: number;
  dealCount?: number;
};

type AICompany = {
  name: string;
  service: string;
  value: number;
};

type DashboardStats = {
  activeClients: number;
  openDealsCount: number;
  weightedPipeline: number;
  wonGTD: number;
  winRate: number;
  openPipeline: number;
  pipelineByStage: StageData[];
  atRiskClients: Company[];
  topAccounts: Company[];
  aiOpportunityValue: number;
  aiOpportunityCompanies: AICompany[];
};

const fmt = (value: number) => {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value}`;
};

const fmtFull = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const STAGE_LABEL: Record<string, string> = {
  "Lead Captured": "Lead",
  Discovery: "Discovery",
  Qualification: "Quality",
  Proposal: "Proposal",
  Negotiation: "Negotiation",
  "Contract Signed": "Contract",
};

function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const sz = size === "md" ? "h-8 w-8 text-xs" : "h-7 w-7 text-[11px]";
  return (
    <div
      className={`${sz} rounded-lg bg-[var(--surface-dim)] border border-[var(--border-subtle)] flex items-center justify-center font-bold text-[var(--foreground-variant)] shrink-0`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
}) {
  return (
    <div className="bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--foreground-variant)]">{label}</span>
        <div className="h-7 w-7 rounded-lg bg-[var(--surface-dim)] border border-[var(--border-subtle)] flex items-center justify-center">
          <Icon className="h-3.5 w-3.5 text-[var(--foreground-variant)]" />
        </div>
      </div>
      <div className="text-2xl font-bold text-[var(--foreground)] tracking-tight">{value}</div>
      <div className="text-xs text-[var(--foreground-variant)]">{sub}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard/stats")
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--color-electric-cyan)]" />
      </div>
    );
  }

  const maxStageValue = Math.max(1, ...(stats?.pipelineByStage.map((s) => s.value) ?? [1]));

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--foreground-variant)] opacity-50 mb-0.5">
            Operant Labs · Client Operations
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            Executive Dashboard
          </h1>
        </div>
        <Link href="/deals" className="btn-solid gap-2 text-sm">
          <Briefcase className="h-4 w-4" />
          New Deal
        </Link>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Clients"
          value={stats?.activeClients ?? 0}
          sub="This quarter"
          icon={Users}
        />
        <StatCard
          label="Open Deals"
          value={stats?.openDealsCount ?? 0}
          sub={`${fmt(stats?.weightedPipeline ?? 0)} pipeline`}
          icon={Briefcase}
        />
        <StatCard
          label="Weighted Pipeline"
          value={fmt(stats?.weightedPipeline ?? 0)}
          sub={`${stats?.winRate ?? 0}% win rate`}
          icon={TrendingUp}
        />
        <StatCard
          label="Won GTD"
          value={fmt(stats?.wonGTD ?? 0)}
          sub={`${stats?.pipelineByStage.find((s) => s.stage === "Contract Signed")?.count ?? 0} deals this period`}
          icon={Trophy}
        />
      </div>

      {/* ── Pipeline Forecast + AI Opportunity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pipeline Forecast */}
        <div className="lg:col-span-2 bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl p-5">
          <p className="text-xs font-semibold text-[var(--foreground)] mb-0.5">
            Pipeline forecast
          </p>
          <p className="text-[10px] text-[var(--foreground-variant)] opacity-60 mb-5">
            Weighted vs. best-case · trailing 12 months
          </p>

          <div className="grid grid-cols-3 gap-4 pb-5 mb-5 border-b border-[var(--border-subtle)]">
            {[
              { label: "Open Pipeline", val: fmt(stats?.openPipeline ?? 0) },
              { label: "Weighted", val: fmt(stats?.weightedPipeline ?? 0), accent: true },
              { label: "Win Rate", val: `${stats?.winRate ?? 0}%` },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[10px] font-medium text-[var(--foreground-variant)] uppercase tracking-wider mb-1">
                  {item.label}
                </p>
                <p
                  className={`text-xl font-bold ${
                    item.accent
                      ? "text-[var(--color-electric-cyan)]"
                      : "text-[var(--foreground)]"
                  }`}
                >
                  {item.val}
                </p>
              </div>
            ))}
          </div>

          {/* Stage mini bars */}
          <div className="space-y-2.5">
            {stats?.pipelineByStage
              .filter((s) => s.count > 0)
              .map((s) => (
                <div key={s.stage} className="flex items-center gap-3">
                  <span className="text-[11px] text-[var(--foreground-variant)] w-20 shrink-0 text-right">
                    {STAGE_LABEL[s.stage] ?? s.stage}
                  </span>
                  <div className="flex-1 h-1.5 bg-[var(--surface-dim)] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--color-electric-cyan)]"
                      style={{ width: `${(s.value / maxStageValue) * 100}%`, opacity: 0.65 }}
                    />
                  </div>
                  <span className="text-[11px] text-[var(--foreground-variant)] w-16 shrink-0 text-right">
                    {fmt(s.value)}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* AI Opportunity */}
        <div className="bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <Bot className="h-3.5 w-3.5 text-[var(--color-electric-cyan)]" />
            <span className="text-xs font-semibold text-[var(--foreground-variant)]">
              AI opportunity
            </span>
          </div>
          <p className="text-3xl font-bold text-[var(--foreground)] mb-1">
            {fmt(stats?.aiOpportunityValue ?? 0)}
          </p>
          <p className="text-[10px] text-[var(--foreground-variant)] mb-5">
            Estimated transformation value · AI-scored clients
          </p>

          <div className="flex-1 space-y-2">
            {(stats?.aiOpportunityCompanies ?? []).length === 0 ? (
              <p className="text-xs text-[var(--foreground-variant)] opacity-50 text-center py-6">
                No AI-related deals yet
              </p>
            ) : (
              stats?.aiOpportunityCompanies.map((comp, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--surface-dim)] transition-colors"
                >
                  <Avatar name={comp.name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--foreground)] truncate">
                      {comp.name}
                    </p>
                    <p className="text-[10px] text-[var(--foreground-variant)] truncate">
                      {comp.service}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[var(--color-electric-cyan)] shrink-0">
                    {fmt(comp.value)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Pipeline by Stage ── */}
      <div className="bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Pipeline by stage</h3>
          <Link
            href="/deals"
            className="text-[11px] text-[var(--foreground-variant)] hover:text-[var(--foreground)] flex items-center gap-1 transition-colors"
          >
            Open board
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
        <div className="space-y-3">
          {stats?.pipelineByStage.map((s) => (
            <div key={s.stage} className="grid grid-cols-[110px_1fr_40px_110px] items-center gap-4">
              <span className="text-[12px] text-[var(--foreground-variant)]">
                {STAGE_LABEL[s.stage] ?? s.stage}
              </span>
              <div className="h-4 bg-[var(--surface-dim)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--color-electric-cyan)] transition-all duration-700"
                  style={{
                    width:
                      s.count > 0
                        ? `${Math.max((s.value / maxStageValue) * 100, 5)}%`
                        : "0%",
                    opacity: s.count > 0 ? 0.7 : 0,
                  }}
                />
              </div>
              <span className="text-[12px] text-[var(--foreground-variant)] text-right">{s.count}</span>
              <span className="text-[12px] text-[var(--foreground-variant)] text-right">{fmt(s.value)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Top Accounts + At-Risk ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Accounts */}
        <div className="bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Top accounts</h3>
            <Link
              href="/companies"
              className="text-[11px] text-[var(--foreground-variant)] hover:text-[var(--foreground)] transition-colors"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {(stats?.topAccounts ?? []).length === 0 ? (
              <div className="flex flex-col items-center py-8 gap-2">
                <Building2 className="h-7 w-7 text-[var(--border-strong)]" />
                <p className="text-xs text-[var(--foreground-variant)] opacity-60">
                  No accounts with deals yet
                </p>
              </div>
            ) : (
              stats?.topAccounts.map((account) => (
                <div key={account.id} className="flex items-center gap-3">
                  <Avatar name={account.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[var(--foreground)] truncate">
                      {account.name}
                    </p>
                    <p className="text-[10px] text-[var(--foreground-variant)]">
                      {account.relationship}
                      {account.country ? ` · ${account.country}` : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[var(--foreground)]">
                      {fmtFull(account.totalValue ?? 0)}
                    </p>
                    <p className="text-[10px] text-[var(--foreground-variant)]">
                      {account.dealCount} deal{account.dealCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* At-Risk Clients */}
        <div className="bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">At-risk clients</h3>
            <Link
              href="/companies"
              className="text-[11px] text-[var(--foreground-variant)] hover:text-[var(--foreground)] transition-colors"
            >
              Review
            </Link>
          </div>
          <div className="space-y-2">
            {(stats?.atRiskClients ?? []).length === 0 ? (
              <div className="flex flex-col items-center py-8 gap-2">
                <div className="h-9 w-9 rounded-full bg-[var(--surface-dim)] border border-[var(--border-subtle)] flex items-center justify-center">
                  <Trophy className="h-4 w-4 text-[var(--foreground-variant)]" />
                </div>
                <p className="text-xs font-medium text-[var(--foreground)]">No at-risk clients</p>
                <p className="text-[10px] text-[var(--foreground-variant)] opacity-60">
                  All relationships are healthy.
                </p>
              </div>
            ) : (
              stats?.atRiskClients.map((client) => (
                <div
                  key={client.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-[var(--surface-dim)] border border-[var(--border-subtle)]"
                >
                  <div className="h-7 w-7 rounded-lg bg-[var(--surface-bright)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-3.5 w-3.5 text-[var(--foreground-variant)]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[var(--foreground)] truncate">
                      {client.name}
                    </p>
                    <p className="text-[10px] text-[var(--foreground-variant)]">
                      {client.country || "Unknown location"}
                    </p>
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[var(--surface-bright)] border border-[var(--border-strong)] text-[var(--foreground-variant)] shrink-0">
                    At Risk
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
