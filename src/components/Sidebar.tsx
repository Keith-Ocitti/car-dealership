"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Car,
  Receipt,
  BarChart3,
  Users,
  LogOut,
  Gauge,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { ROLE_PERMISSIONS } from "@/lib/types";

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard", perm: "canViewInventory" as const },
  { href: "/inventory", icon: Car, label: "Inventory", perm: "canViewInventory" as const },
  { href: "/sales", icon: Receipt, label: "Sales", perm: "canViewSales" as const },
  { href: "/reports", icon: BarChart3, label: "Reports", perm: "canViewReports" as const },
  { href: "/users", icon: Users, label: "Users", perm: "canManageUsers" as const },
];

export function Sidebar() {
  const pathname = usePathname();
  const { state, logout } = useApp();
  const user = state.currentUser;
  const perms = user ? ROLE_PERMISSIONS[user.role] : null;

  const filteredNav = perms
    ? navItems.filter((item) => perms[item.perm])
    : navItems;

  return (
    <aside className="w-64 min-h-screen bg-[var(--card)] border-r border-[var(--border)] flex flex-col">
      <div className="p-6 border-b border-[var(--border)]">
        <Link href="/" className="flex items-center gap-2">
          <Gauge className="w-8 h-8 text-[var(--accent)]" />
          <span className="font-bold text-lg tracking-tight">CarBond</span>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {filteredNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                active
                  ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                  : "text-[var(--muted)] hover:bg-[var(--card-hover)] hover:text-[var(--foreground)]"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      {user && (
        <div className="p-4 border-t border-[var(--border)]">
          <div className="px-4 py-2 text-sm text-[var(--muted)]">
            <p className="font-medium text-[var(--foreground)]">{user.name}</p>
            <p className="text-xs">{user.role}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-[var(--muted)] hover:bg-[var(--card-hover)] hover:text-[var(--danger)] transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </aside>
  );
}
