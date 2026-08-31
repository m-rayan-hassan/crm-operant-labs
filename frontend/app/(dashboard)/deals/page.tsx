"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Plus, Loader2, DollarSign, Building2, User, LayoutDashboard, ChevronRight } from "lucide-react";

type Company = {
  id: string;
  name: string;
};

type Deal = {
  id: string;
  name: string;
  companyId: string;
  company?: Company;
  service: string;
  estimatedValue: number;
  stage: string;
  owner: string;
};

const STAGES = [
  "Lead Captured",
  "Discovery",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Contract Signed"
];

const SERVICES = [
  "AI Strategy",
  "AI Readiness Assessment",
  "AI Governance",
  "AI Transformation",
  "AI Agents",
  "Enterprise Automation",
  "Technical Architecture",
  "AI Due Diligence",
  "Fractional CAIO",
  "Company Formation",
  "Regulatory Compliance",
  "Tax Compliance"
];

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [service, setService] = useState(SERVICES[0]);
  const [estimatedValue, setEstimatedValue] = useState<number>(0);
  const [stage, setStage] = useState(STAGES[0]);
  const [owner, setOwner] = useState("");

  const fetchData = async () => {
    try {
      const [dealsRes, companiesRes] = await Promise.all([
        api.get("/deals"),
        api.get("/companies")
      ]);
      setDeals(dealsRes.data);
      setCompanies(companiesRes.data);
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setCompanyId(companies[0]?.id || "");
    setService(SERVICES[0]);
    setEstimatedValue(0);
    setStage(STAGES[0]);
    setOwner("");
    setIsModalOpen(true);
  };

  const openEditModal = (deal: Deal) => {
    setEditingId(deal.id);
    setName(deal.name);
    setCompanyId(deal.companyId || "");
    setService(deal.service || SERVICES[0]);
    setEstimatedValue(deal.estimatedValue || 0);
    setStage(deal.stage || STAGES[0]);
    setOwner(deal.owner || "");
    setIsModalOpen(true);
  };

  const saveDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = { name, companyId, service, estimatedValue, stage, owner };
      if (editingId) {
        await api.put(`/deals/${editingId}`, payload);
      } else {
        await api.post("/deals", payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to save deal", err);
    } finally {
      setIsSaving(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  };

  // Group deals by stage
  const dealsByStage = STAGES.reduce((acc, stageName) => {
    acc[stageName] = deals.filter(d => d.stage === stageName);
    return acc;
  }, {} as Record<string, Deal[]>);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--color-electric-cyan)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col h-full max-h-[calc(100vh-2rem)]">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] tracking-tight">Deals Pipeline</h1>
          <p className="text-sm text-[var(--foreground-variant)] mt-1">Track and manage your active sales opportunities.</p>
        </div>
        <button onClick={openAddModal} className="btn-solid gap-2">
          <Plus className="h-4 w-4" />
          Add Deal
        </button>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto pb-4 no-scrollbar">
        <div className="flex gap-4 h-full min-h-[600px] w-max">
          {STAGES.map((stageName) => {
            const stageDeals = dealsByStage[stageName] || [];
            const stageTotal = stageDeals.reduce((sum, deal) => sum + (deal.estimatedValue || 0), 0);
            
            return (
              <div key={stageName} className="flex flex-col w-80 bg-[var(--surface-dim)] rounded-xl border border-[var(--border-subtle)] shrink-0 max-h-full">
                {/* Stage Header */}
                <div className="p-4 border-b border-[var(--border-subtle)] shrink-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-sm text-[var(--foreground)]">{stageName}</h3>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--surface-bright)] border border-[var(--border-subtle)]">
                      {stageDeals.length}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--color-electric-cyan)] font-medium">
                    {formatCurrency(stageTotal)}
                  </div>
                </div>

                {/* Stage Cards */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {stageDeals.map((deal) => (
                    <div 
                      key={deal.id} 
                      onClick={() => openEditModal(deal)}
                      className="bg-[var(--surface-bright)] p-4 rounded-lg border border-[var(--border-subtle)] shadow-sm hover:border-[var(--color-electric-cyan)] hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="font-semibold text-[13px] text-[var(--foreground)] mb-1 group-hover:text-[var(--color-electric-cyan)] transition-colors">
                        {deal.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[var(--foreground-variant)] mb-3">
                        <Building2 className="h-3 w-3" />
                        <span className="truncate">{deal.company?.name || "No Company"}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 mb-3">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-500/10 text-purple-500 border border-purple-500/20 truncate">
                          {deal.service}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 mt-1">
                        <div className="font-medium text-sm text-[var(--foreground)]">
                          {formatCurrency(deal.estimatedValue)}
                        </div>
                        {deal.owner && (
                          <div className="flex items-center gap-1.5 text-xs text-[var(--foreground-variant)]">
                            <User className="h-3 w-3" />
                            <span>{deal.owner}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {stageDeals.length === 0 && (
                    <div className="h-24 border-2 border-dashed border-[var(--border-subtle)] rounded-lg flex items-center justify-center text-xs text-[var(--foreground-variant)] opacity-50">
                      No deals yet
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[var(--surface-bright)] border border-[var(--border-strong)] rounded-2xl shadow-2xl p-6 m-4 animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
              {editingId ? "Edit Deal" : "Create New Deal"}
            </h2>
            
            <form onSubmit={saveDeal} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Deal Name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Q3 Enterprise Expansion"
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Client (Company)</label>
                  <select
                    required
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  >
                    <option value="" disabled>Select a company</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Service</label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  >
                    {SERVICES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Estimated Value ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Stage</label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  >
                    {STAGES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Owner</label>
                  <input
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 mt-2 border-t border-[var(--border-subtle)]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-outline" disabled={isSaving}>
                  Cancel
                </button>
                <button type="submit" className="btn-solid gap-2 min-w-[100px]" disabled={isSaving}>
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Deal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
