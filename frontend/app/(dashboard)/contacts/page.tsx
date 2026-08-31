"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Plus, Search, MoreHorizontal, Loader2, Users, Calendar } from "lucide-react";

type Company = {
  id: string;
  name: string;
};

type Contact = {
  id: string;
  name: string;
  companyId: string;
  company?: Company;
  authority: string;
  relationship: string;
  lastContact: string;
  nextFollowUp: string;
  createdAt: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [authority, setAuthority] = useState("Decision Maker");
  const [relationship, setRelationship] = useState("Warm");
  const [lastContact, setLastContact] = useState("");
  const [nextFollowUp, setNextFollowUp] = useState("");

  const fetchData = async () => {
    try {
      const [contactsRes, companiesRes] = await Promise.all([
        api.get("/contacts"),
        api.get("/companies")
      ]);
      setContacts(contactsRes.data);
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
    setAuthority("Decision Maker");
    setRelationship("Warm");
    setLastContact("");
    setNextFollowUp("");
    setIsModalOpen(true);
  };

  const openEditModal = (contact: Contact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setCompanyId(contact.companyId || "");
    setAuthority(contact.authority || "Decision Maker");
    setRelationship(contact.relationship || "Warm");
    setLastContact(contact.lastContact ? new Date(contact.lastContact).toISOString().split("T")[0] : "");
    setNextFollowUp(contact.nextFollowUp ? new Date(contact.nextFollowUp).toISOString().split("T")[0] : "");
    setIsModalOpen(true);
  };

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = { 
        name, 
        companyId, 
        authority, 
        relationship, 
        lastContact: lastContact || null, 
        nextFollowUp: nextFollowUp || null 
      };
      
      if (editingId) {
        await api.put(`/contacts/${editingId}`, payload);
      } else {
        await api.post("/contacts", payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to save contact", err);
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] tracking-tight">Contacts</h1>
          <p className="text-sm text-[var(--foreground-variant)] mt-1">Manage individuals and key stakeholders.</p>
        </div>
        <button onClick={openAddModal} className="btn-solid gap-2">
          <Plus className="h-4 w-4" />
          Add Contact
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 p-2 bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--foreground-variant)]" />
          <input
            type="text"
            placeholder="Search contacts..."
            className="w-full pl-9 pr-4 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
          />
        </div>
        <div className="text-sm text-[var(--foreground-variant)] px-3">
          {contacts.length} contacts
        </div>
      </div>

      {/* Table */}
      <div className="bg-[var(--surface-bright)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-dim)]">
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Contact</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Company</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Authority</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Relationship</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Last contact</th>
                <th className="px-6 py-3 text-[10px] font-bold tracking-wider text-[var(--foreground-variant)] uppercase">Next follow-up</th>
                <th className="px-6 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Loader2 className="h-6 w-6 animate-spin text-[var(--color-electric-cyan)] mx-auto mb-2" />
                    <p className="text-sm text-[var(--foreground-variant)]">Loading contacts...</p>
                  </td>
                </tr>
              ) : contacts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Users className="h-8 w-8 text-[var(--border-strong)] mx-auto mb-3" />
                    <p className="text-sm font-medium text-[var(--foreground)]">No contacts found</p>
                    <p className="text-xs text-[var(--foreground-variant)] mt-1">Get started by adding a new contact.</p>
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => (
                  <tr 
                    key={contact.id} 
                    className="hover:bg-[var(--surface-dim)]/50 transition-colors cursor-pointer group"
                    onClick={() => openEditModal(contact)}
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-sm text-[var(--foreground)]">{contact.name}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[var(--foreground-variant)]">
                      {contact.company?.name || "-"}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--surface-dim)] text-[var(--foreground-variant)] border border-[var(--border-subtle)]">
                        {contact.authority || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--color-electric-cyan)]/10 text-[var(--color-electric-cyan)] border border-[var(--color-electric-cyan)]/20">
                        {contact.relationship || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-[var(--foreground-variant)]">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" />
                        {formatDate(contact.lastContact)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[var(--foreground-variant)]">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" />
                        {formatDate(contact.nextFollowUp)}
                      </div>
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
              {editingId ? "Edit Contact" : "Add New Contact"}
            </h2>
            
            <form onSubmit={saveContact} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Contact Name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Smith"
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Company</label>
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
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Authority</label>
                  <select
                    value={authority}
                    onChange={(e) => setAuthority(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  >
                    <option value="Decision Maker">Decision Maker</option>
                    <option value="Influencer">Influencer</option>
                    <option value="Gatekeeper">Gatekeeper</option>
                    <option value="Blocker">Blocker</option>
                    <option value="Champion">Champion</option>
                  </select>
                </div>

                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Relationship</label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  >
                    <option value="Warm">Warm</option>
                    <option value="Cold">Cold</option>
                    <option value="Strong">Strong</option>
                    <option value="At Risk">At Risk</option>
                    <option value="New">New</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Last Contact</label>
                  <input
                    type="date"
                    value={lastContact}
                    onChange={(e) => setLastContact(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--foreground-variant)] uppercase tracking-wider">Next Follow-up</label>
                  <input
                    type="date"
                    value={nextFollowUp}
                    onChange={(e) => setNextFollowUp(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--surface-dim)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--color-electric-cyan)] transition-colors"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 mt-2 border-t border-[var(--border-subtle)]">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-outline" disabled={isSaving}>
                  Cancel
                </button>
                <button type="submit" className="btn-solid gap-2 min-w-[100px]" disabled={isSaving}>
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
