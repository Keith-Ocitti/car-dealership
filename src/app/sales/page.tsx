"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useApp } from "@/lib/store";
import { ROLE_PERMISSIONS } from "@/lib/types";
import { Receipt, Plus, Car, X } from "lucide-react";
import { ExportDropdown } from "@/components/ExportDropdown";
import { exportSalesToPdf, exportSalesToExcel } from "@/lib/export";

export default function SalesPage() {
  const { state, addSale, getCarById } = useApp();
  const [showModal, setShowModal] = useState(false);
  const user = state.currentUser;
  const canCreate = user ? ROLE_PERMISSIONS[user.role].canCreateSales : false;

  const salesWithCars = state.sales.map((sale) => ({
    ...sale,
    car: state.cars.find((c) => c.id === sale.carId),
  }));

  const availableCars = state.cars.filter((c) => c.status === "available");

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Sales</h1>
            <p className="text-[var(--muted)]">
              Track and record vehicle sales
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ExportDropdown
              label="Export"
              onExport={(format) => {
                if (format === "pdf") exportSalesToPdf(state.sales, getCarById);
                else exportSalesToExcel(state.sales, getCarById);
              }}
            />
            {canCreate && (
            <button
              onClick={() => setShowModal(true)}
              disabled={availableCars.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-semibold hover:bg-[var(--accent-muted)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-5 h-5" />
              Record Sale
            </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[var(--card)] border-b border-[var(--border)]">
                  <th className="text-left px-4 py-3 font-medium">Date</th>
                  <th className="text-left px-4 py-3 font-medium">Vehicle</th>
                  <th className="text-left px-4 py-3 font-medium">Buyer</th>
                  <th className="text-left px-4 py-3 font-medium">Sale Price</th>
                  <th className="text-left px-4 py-3 font-medium">Sold By</th>
                </tr>
              </thead>
              <tbody>
                {salesWithCars
                  .sort(
                    (a, b) =>
                      new Date(b.saleDate).getTime() -
                      new Date(a.saleDate).getTime()
                  )
                  .map((sale) => (
                    <tr
                      key={sale.id}
                      className="border-b border-[var(--border)] hover:bg-[var(--card-hover)] transition-colors"
                    >
                      <td className="px-4 py-3">
                        {new Date(sale.saleDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[var(--background)] flex items-center justify-center">
                            <Car className="w-5 h-5 text-[var(--muted)]" />
                          </div>
                          <span className="font-medium">
                            {sale.car
                              ? `${sale.car.year} ${sale.car.make} ${sale.car.model}`
                              : "Unknown"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p>{sale.buyerName}</p>
                        <p className="text-sm text-[var(--muted)]">
                          {sale.buyerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--accent)]">
                        ${sale.salePrice.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-[var(--muted)]">
                        {sale.soldBy}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {salesWithCars.length === 0 && (
            <div className="p-12 text-center text-[var(--muted)]">
              No sales recorded yet
            </div>
          )}
        </div>
      </div>

      {showModal && user && (
        <SaleFormModal
          cars={availableCars}
          currentUserId={user.id}
          currentUserName={user.name}
          onClose={() => setShowModal(false)}
          onSave={(data) => {
            addSale(data);
            setShowModal(false);
          }}
        />
      )}
    </DashboardLayout>
  );
}

function SaleFormModal({
  cars,
  currentUserId,
  currentUserName,
  onClose,
  onSave,
}: {
  cars: { id: string; make: string; model: string; year: number; price: number }[];
  currentUserId: string;
  currentUserName: string;
  onClose: () => void;
  onSave: (data: {
    carId: string;
    buyerName: string;
    buyerPhone: string;
    salePrice: number;
    soldBy: string;
    soldById: string;
    saleDate: string;
    notes?: string;
  }) => void;
}) {
  const [form, setForm] = useState({
    carId: cars[0]?.id ?? "",
    buyerName: "",
    buyerPhone: "",
    salePrice: cars[0]?.price ?? 0,
    notes: "",
  });

  const selectedCar = cars.find((c) => c.id === form.carId);

  const handleCarChange = (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    setForm((f) => ({
      ...f,
      carId,
      salePrice: car?.price ?? f.salePrice,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      carId: form.carId,
      buyerName: form.buyerName,
      buyerPhone: form.buyerPhone,
      salePrice: form.salePrice,
      soldBy: currentUserName,
      soldById: currentUserId,
      saleDate: new Date().toISOString().split("T")[0],
      notes: form.notes || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-lg rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Record Sale
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--card-hover)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">
              Vehicle
            </label>
            <select
              value={form.carId}
              onChange={(e) => handleCarChange(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              required
            >
              <option value="">Select vehicle</option>
              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.year} {car.make} {car.model} - ${car.price.toLocaleString()}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Buyer Name
              </label>
              <input
                type="text"
                value={form.buyerName}
                onChange={(e) =>
                  setForm({ ...form, buyerName: e.target.value })
                }
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Buyer Phone
              </label>
              <input
                type="text"
                value={form.buyerPhone}
                onChange={(e) =>
                  setForm({ ...form, buyerPhone: e.target.value })
                }
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">
              Sale Price
            </label>
            <input
              type="number"
              value={form.salePrice || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  salePrice: parseInt(e.target.value) || 0,
                })
              }
              className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
            />
            {selectedCar && (
              <p className="text-xs text-[var(--muted)] mt-1">
                List price: ${selectedCar.price.toLocaleString()}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[var(--border)] hover:bg-[var(--card-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-semibold hover:bg-[var(--accent-muted)]"
            >
              Record Sale
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
