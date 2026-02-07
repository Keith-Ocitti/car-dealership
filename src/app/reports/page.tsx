"use client";

import { useMemo } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useApp } from "@/lib/store";
import {
  DollarSign,
  Car,
  TrendingUp,
  BarChart3,
  PieChart,
} from "lucide-react";

export default function ReportsPage() {
  const { state } = useApp();
  const { cars, sales } = state;

  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((sum, s) => sum + s.salePrice, 0);
    const avgSale = sales.length ? totalRevenue / sales.length : 0;
    const byStatus = cars.reduce(
      (acc, c) => {
        acc[c.status] = (acc[c.status] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
    const byMake = cars.reduce(
      (acc, c) => {
        acc[c.make] = (acc[c.make] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );
    const topMakes = Object.entries(byMake)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    return {
      totalRevenue,
      avgSale,
      totalSales: sales.length,
      byStatus,
      topMakes,
    };
  }, [cars, sales]);

  const kpis = [
    {
      label: "Total Revenue",
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-emerald-400",
    },
    {
      label: "Total Sales",
      value: stats.totalSales,
      icon: TrendingUp,
      color: "text-amber-400",
    },
    {
      label: "Average Sale",
      value: `$${Math.round(stats.avgSale).toLocaleString()}`,
      icon: BarChart3,
      color: "text-blue-400",
    },
    {
      label: "Inventory Count",
      value: cars.length,
      icon: Car,
      color: "text-violet-400",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-[var(--muted)]">
            Sales and inventory analytics
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="p-5 rounded-xl bg-[var(--card)] border border-[var(--border)]"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-[var(--muted)]">{kpi.label}</p>
                    <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                  </div>
                  <Icon className={`w-8 h-8 ${kpi.color} opacity-80`} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-[var(--accent)]" />
              Inventory by Status
            </h2>
            <div className="space-y-4">
              {Object.entries(stats.byStatus).map(([status, count]) => (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="capitalize">{status}</span>
                    <span className="text-[var(--muted)]">{count} vehicles</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--background)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)]"
                      style={{
                        width: `${(count / cars.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[var(--accent)]" />
              Top Makes
            </h2>
            <div className="space-y-3">
              {stats.topMakes.map(([make, count]) => (
                <div
                  key={make}
                  className="flex justify-between items-center py-2 border-b border-[var(--border)] last:border-0"
                >
                  <span className="font-medium">{make}</span>
                  <span className="text-[var(--muted)]">{count} units</span>
                </div>
              ))}
              {stats.topMakes.length === 0 && (
                <p className="text-[var(--muted)]">No data</p>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)]">
          <h2 className="font-semibold mb-4">Recent Sales Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Vehicle</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Sold By</th>
                </tr>
              </thead>
              <tbody>
                {sales
                  .sort(
                    (a, b) =>
                      new Date(b.saleDate).getTime() -
                      new Date(a.saleDate).getTime()
                  )
                  .slice(0, 10)
                  .map((sale) => {
                    const car = cars.find((c) => c.id === sale.carId);
                    return (
                      <tr
                        key={sale.id}
                        className="border-b border-[var(--border)]"
                      >
                        <td className="py-3">
                          {new Date(sale.saleDate).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          {car
                            ? `${car.year} ${car.make} ${car.model}`
                            : "—"}
                        </td>
                        <td className="py-3 font-semibold text-[var(--accent)]">
                          ${sale.salePrice.toLocaleString()}
                        </td>
                        <td className="py-3 text-[var(--muted)]">
                          {sale.soldBy}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
