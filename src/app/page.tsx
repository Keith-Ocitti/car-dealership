"use client";

import { DashboardLayout } from "@/components/DashboardLayout";
import { Car, Receipt, DollarSign, TrendingUp } from "lucide-react";
import { useApp } from "@/lib/store";
import Link from "next/link";

export default function DashboardPage() {
  const { state } = useApp();
  const cars = state.cars;
  const sales = state.sales;
  const available = cars.filter((c) => c.status === "available").length;
  const sold = cars.filter((c) => c.status === "sold").length;
  const totalRevenue = sales.reduce((sum, s) => sum + s.salePrice, 0);
  const avgSale =
    sales.length > 0 ? totalRevenue / sales.length : 0;

  const stats = [
    {
      label: "Total Vehicles",
      value: cars.length,
      icon: Car,
      href: "/inventory",
      color: "text-blue-400",
    },
    {
      label: "Available",
      value: available,
      icon: Car,
      href: "/inventory?status=available",
      color: "text-green-400",
    },
    {
      label: "Sold This Month",
      value: sold,
      icon: Receipt,
      href: "/sales",
      color: "text-amber-400",
    },
    {
      label: "Total Revenue",
      value: `$${totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      href: "/reports",
      color: "text-emerald-400",
    },
    {
      label: "Avg Sale Price",
      value: `$${Math.round(avgSale).toLocaleString()}`,
      icon: TrendingUp,
      href: "/reports",
      color: "text-violet-400",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {state.currentUser?.name?.split(" ")[0] ?? "User"}
          </h1>
          <p className="text-[var(--muted)] mt-1">
            Here&apos;s your dealership overview
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="block p-5 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-[var(--muted)]">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <Icon className={`w-8 h-8 ${stat.color} opacity-80`} />
                </div>
              </Link>
            );
          })}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <h2 className="font-semibold mb-4">Recent Inventory</h2>
            <div className="space-y-3">
              {cars.slice(0, 5).map((car) => (
                <div
                  key={car.id}
                  className="flex justify-between items-center py-2 border-b border-[var(--border)] last:border-0"
                >
                  <span className="font-medium">
                    {car.year} {car.make} {car.model}
                  </span>
                  <span
                    className={`text-sm px-2 py-0.5 rounded ${
                      car.status === "available"
                        ? "bg-green-500/20 text-green-400"
                        : car.status === "sold"
                          ? "bg-amber-500/20 text-amber-400"
                          : "bg-[var(--muted)]/20 text-[var(--muted)]"
                    }`}
                  >
                    {car.status}
                  </span>
                </div>
              ))}
            </div>
            <Link
              href="/inventory"
              className="block mt-4 text-sm text-[var(--accent)] hover:underline"
            >
              View all inventory →
            </Link>
          </div>
          <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <h2 className="font-semibold mb-4">Recent Sales</h2>
            <div className="space-y-3">
              {sales.slice(0, 5).map((sale) => {
                const car = state.cars.find((c) => c.id === sale.carId);
                return (
                  <div
                    key={sale.id}
                    className="flex justify-between items-center py-2 border-b border-[var(--border)] last:border-0"
                  >
                    <span className="font-medium">
                      {car
                        ? `${car.year} ${car.make} ${car.model}`
                        : "Unknown"}
                    </span>
                    <span className="text-[var(--accent)] font-semibold">
                      ${sale.salePrice.toLocaleString()}
                    </span>
                  </div>
                );
              })}
              {sales.length === 0 && (
                <p className="text-[var(--muted)] py-4">No sales yet</p>
              )}
            </div>
            <Link
              href="/sales"
              className="block mt-4 text-sm text-[var(--accent)] hover:underline"
            >
              View all sales →
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
