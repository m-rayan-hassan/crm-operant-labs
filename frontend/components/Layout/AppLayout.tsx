"use client";

import { useAuth } from "../../hooks/useAuth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Phone,
  BarChart3,
  Settings,
  LogOut,
  Loader2,
  Menu,
  X,
  Target,
  FileText,
  TrendingUp,
  Handshake,
  Globe,
  Mail,
  CheckSquare,
  CreditCard,
} from "lucide-react";

type NavItem = {
  name: string;
  href: string;
  icon: React.ElementType;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin h-8 w-8 text-[var(--color-electric-cyan)]" />
      </div>
    );
  }

  if (!user) return null;

  const navGroups: NavGroup[] = [
    {
      label: "Relationships",
      items: [
        { name: "Dashboard", href: "/", icon: LayoutDashboard },
        { name: "Companies", href: "/companies", icon: Building2 },
        { name: "Contacts", href: "/contacts", icon: Users },
        { name: "Deals", href: "/deals", icon: Handshake },
        { name: "Projects", href: "/projects", icon: Briefcase },
      ],
    },
    {
      label: "Operations",
      items: [
        { name: "Tasks", href: "/tasks", icon: CheckSquare },
        { name: "Documents", href: "/documents", icon: FileText },
        { name: "Billing", href: "/billing", icon: CreditCard },
        { name: "Reports", href: "/reports", icon: TrendingUp },
      ],
    },
    {
      label: "System",
      items: [
        { name: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="flex h-screen bg-[var(--background)] overflow-hidden">
      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 flex flex-col bg-[var(--surface-bright)] border-r border-[var(--border-subtle)] transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-[var(--border-subtle)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 flex items-center justify-center shrink-0">
              <Image src="/logo.png" alt="Logo" fill className="object-contain" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-[15px] tracking-tight text-[var(--foreground)]">
                Operant Labs
              </div>
              <div className="text-[10px] font-medium tracking-widest uppercase text-[var(--color-electric-cyan)] opacity-80">
                Client OS
              </div>
            </div>
          </div>
          <button
            className="md:hidden p-1 rounded-md text-[var(--foreground-variant)] hover:text-[var(--foreground)]"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto no-scrollbar py-4 px-3 space-y-0.5">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-1">
              <div className="text-[9px] font-bold tracking-[0.14em] uppercase text-[var(--foreground-variant)] px-3 py-2 mt-3 mb-0.5 opacity-60">
                {group.label}
              </div>
              {group.items.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                      active
                        ? "bg-[var(--color-electric-cyan)]/10 text-[var(--foreground)]"
                        : "text-[var(--foreground-variant)] hover:bg-[var(--surface-dim)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <Icon
                      className={`h-[16px] w-[16px] shrink-0 transition-colors ${
                        active
                          ? "text-[var(--color-electric-cyan)]"
                          : "text-[var(--foreground-variant)] group-hover:text-[var(--foreground)]"
                      }`}
                    />
                    <span className="flex-1">{item.name}</span>
                    {active && (
                      <div className="w-1 h-1 rounded-full bg-[var(--color-electric-cyan)] opacity-80" />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="shrink-0 border-t border-[var(--border-subtle)] p-3">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[var(--surface-dim)] mb-1">
            <div className="h-7 w-7 rounded-full bg-[var(--color-electric-cyan)]/20 flex items-center justify-center shrink-0">
              <span className="text-[11px] font-bold text-[var(--color-electric-cyan)]">
                {user.email?.[0]?.toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-[var(--foreground)] truncate">
                {user.email}
              </div>
              <div className="text-[10px] text-[var(--foreground-variant)]">Administrator</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 text-[13px] text-[var(--foreground-variant)] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-200"
          >
            <LogOut className="h-[15px] w-[15px] shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <div className="md:hidden flex items-center h-14 px-4 border-b border-[var(--border-subtle)] bg-[var(--surface-bright)] shrink-0 gap-3">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-md text-[var(--foreground-variant)] hover:text-[var(--foreground)]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="relative h-7 w-7 flex items-center justify-center">
              <Image src="/logo.png" alt="Logo" fill className="object-contain" />
            </div>
            <div>
              <div className="font-bold text-sm text-[var(--foreground)]">Operant Labs</div>
              <div className="text-[9px] font-medium tracking-widest uppercase text-[var(--color-electric-cyan)]">Client OS</div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto no-scrollbar p-4 md:p-8">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
