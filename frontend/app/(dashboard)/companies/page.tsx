"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Plus, Search, MoreHorizontal, Loader2, Building2 } from "lucide-react";

type Company = {
  id: string;
  name: string;
  country: string;
  aiReadiness: number;
  relationship: string;
  priority: string;
  risk: string;
  owner: string;
  createdAt: string;
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [aiReadiness, setAiReadiness] = useState<number>(50);
  const [relationship, setRelationship] = useState("Prospect");
  const [priority, setPriority] = useState("Medium");
  const [risk, setRisk] = useState("Low");
  const [owner, setOwner] = useState("");

  const fetchCompanies = async () => {
    try {
      const res = await api.get("/companies");
      setCompanies(res.data);
    } catch (err) {
      console.error("Failed to fetch companies", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setCountry("");
    setAiReadiness(50);
    setRelationship("Prospect");
    setPriority("Medium");
    setRisk("Low");
    setOwner("");
    setIsModalOpen(true);
  };

  const openEditModal = (comp: Company) => {
    setEditingId(comp.id);
    setName(comp.name);
    setCountry(comp.country || "");
    setAiReadiness(comp.aiReadiness || 0);
    setRelationship(comp.relationship || "Prospect");
    setPriority(comp.priority || "Medium");
    setRisk(comp.risk || "Low");
    setOwner(comp.owner || "");
    setIsModalOpen(true);
  };

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = { name, country, aiReadiness, relationship, priority, risk, owner };
      if (editingId) {
        await api.put(`/companies/${editingId}`, payload);
      } else {
        await api.post("/companies", payload);
      }
      setIsModalOpen(false);
      fetchCompanies();
    } catch (err) {
      console.error("Failed to save company", err);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteCompany = async () => {
    if (!editingId) return;
    if (!window.confirm("Are you sure you want to delete this company? All associated deals and contacts will also be deleted permanently.")) return;
    
    setIsSaving(true);
    try {
      await api.delete(`/companies/${editingId}`);
      setIsModalOpen(false);
      fetchCompanies();
    } catch (err) {
      console.error("Failed to delete company", err);
    } finally {
      setIsSaving(false);
    }
  };

  const renderRelationshipBadge = (rel: string) => {
    const colors: Record<string, string> = {
      "Active Client": "bg-blue-500/10 text-blue-500 border-blue-500/20",
      "Prospect": "bg-purple-500/10 text-purple-500 border-purple-500/20",
      "At Risk": "bg-orange-500/10 text-orange-500 border-orange-500/20",
      "Partner": "bg-green-500/10 text-green-500 border-green-500/20",
      "On Hold": "bg-gray-500/10 text-gray-500 border-gray-500/20",
      "Lost": "bg-red-500/10 text-red-500 border-red-500/20",
    };
    const style = colors[rel] || "bg-[var(--surface-dim)] text-[var(--foreground)] border-[var(--border-strong)]";
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${style}`}>
        {rel || "Unknown"}
      </span>
    );
  };

  const renderPriorityBadge = (pri: string) => {
    const colors: Record<string, string> = {
      "High": "bg-red-500/10 text-red-500 border-red-500/20",
      "Medium": "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
      "Low": "bg-green-500/10 text-green-500 border-green-500/20",
    };
    const style = colors[pri] || "bg-[var(--surface-dim)] text-[var(--foreground)] border-[var(--border-strong)]";
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${style}`}>
        {pri || "Unknown"}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] tracking-tight">Companies</h1>
          <p className="text-sm text-[var(--foreground-variant)] mt-1">Manage and track your company relationships.</p>
        </div>
        <button
          onClick={openAddModal}
          className="btn-solid gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Company
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 p-2 bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--foreground-variant)]" />
          <input
            type="text"
            placeholder="Search companies..."
            className="w-full pl-9 pr-4 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm text-[var(--foreground-variant)] px-3">
            {companies.length} companies
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-dim)]">
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Company</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Country</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">AI Readiness</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Relationship</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Priority</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Risk</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Owner</th>
                <th className="px-6 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Loader2 className="h-6 w-6 animate-spin text-[var(--color-electric-cyan)] mx-auto mb-2" />
                    <p className="text-sm text-[var(--foreground-variant)]">Loading companies...</p>
                  </td>
                </tr>
              ) : companies.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Building2 className="h-8 w-8 text-[var(--border-strong)] mx-auto mb-3" />
                    <p className="text-sm font-medium text-[var(--foreground)]">No companies found</p>
                    <p className="text-xs text-[var(--foreground-variant)] mt-1">Get started by adding a new company.</p>
                  </td>
                </tr>
              ) : (
                companies.map((company) => (
                  <tr 
                    key={company.id} 
                    className="hover:bg-[var(--surface-dim)]/50 transition-colors cursor-pointer group"
                    onClick={() => openEditModal(company)}
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-sm text-[var(--foreground)]">{company.name}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[var(--foreground-variant)]">
                      {company.country || "-"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-24 h-1.5 bg-[var(--surface-dim)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                        <div 
                          className="h-full bg-[var(--color-electric-cyan)]"
                          style={{ width: `${company.aiReadiness || 0}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {renderRelationshipBadge(company.relationship)}
                    </td>
                    <td className="px-6 py-4">
                      {renderPriorityBadge(company.priority)}
                    </td>
                    <td className="px-6 py-4 text-sm text-[var(--foreground-variant)]">
                      {company.risk || "-"}
                    </td>
                    <td className="px-6 py-4">
                      {company.owner ? (
                        <div className="h-6 w-6 rounded-md bg-[var(--color-electric-cyan)]/20 text-[var(--color-electric-cyan)] flex items-center justify-center text-xs font-bold" title={company.owner}>
                          {company.owner.charAt(0).toUpperCase()}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-1.5 rounded-md text-[var(--foreground-variant)] hover:text-[var(--foreground)] hover:bg-[var(--surface-bright)] opacity-0 group-hover:opacity-100 transition-all">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[var(--surface-bright)] border border-[var(--border-strong)] rounded-2xl shadow-2xl p-6 m-4 animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold text-[var(--foreground)] mb-6">
              {editingId ? "Edit Company" : "Add New Company"}
            </h2>
            
            <form onSubmit={saveCompany} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Company Name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Owner</label>
                  <input
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Relationship</label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors appearance-none"
                  >
                    <option value="Active Client">Active Client</option>
                    <option value="Prospect">Prospect</option>
                    <option value="At Risk">At Risk</option>
                    <option value="Partner">Partner</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors appearance-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Risk Level</label>
                  <select
                    value={risk}
                    onChange={(e) => setRisk(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors appearance-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider flex justify-between">
                    <span>AI Readiness</span>
                    <span>{aiReadiness}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={aiReadiness}
                    onChange={(e) => setAiReadiness(parseInt(e.target.value))}
                    className="w-full accent-[var(--color-electric-cyan)] mt-2"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-6 mt-2 border-t border-[var(--border-subtle)]">
                {editingId ? (
                  <button
                    type="button"
                    onClick={deleteCompany}
                    className="text-xs font-medium text-red-500 hover:text-red-400 hover:bg-red-500/10 px-3 py-2 rounded-lg transition-colors"
                    disabled={isSaving}
                  >
                    Delete Company
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="btn-outline"
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-solid gap-2 min-w-[100px]"
                    disabled={isSaving}
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
