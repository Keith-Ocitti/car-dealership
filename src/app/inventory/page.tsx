"use client";

import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useApp } from "@/lib/store";
import { ROLE_PERMISSIONS } from "@/lib/types";
import {
  Car,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Filter,
} from "lucide-react";
import { ExportDropdown } from "@/components/ExportDropdown";
import { exportInventoryToPdf, exportInventoryToExcel } from "@/lib/export";
import type { Car as CarType } from "@/lib/types";

const statusColors: Record<string, string> = {
  available: "bg-green-500/20 text-green-400",
  sold: "bg-amber-500/20 text-amber-400",
  reserved: "bg-blue-500/20 text-blue-400",
  maintenance: "bg-red-500/20 text-red-400",
};

export default function InventoryPage() {
  const { state, addCar, updateCar, deleteCar, getCarById } = useApp();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showModal, setShowModal] = useState(false);
  const [editingCar, setEditingCar] = useState<CarType | null>(null);
  const user = state.currentUser;
  const canEdit = user ? ROLE_PERMISSIONS[user.role].canEditInventory : false;

  const filteredCars = useMemo(() => {
    let list = state.cars;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.make.toLowerCase().includes(q) ||
          c.model.toLowerCase().includes(q) ||
          c.vin.toLowerCase().includes(q) ||
          c.color.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((c) => c.status === statusFilter);
    }
    return list;
  }, [state.cars, search, statusFilter]);

  const openAdd = () => {
    setEditingCar(null);
    setShowModal(true);
  };

  const openEdit = (car: CarType) => {
    setEditingCar(car);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCar(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Inventory</h1>
            <p className="text-[var(--muted)]">
              Manage your vehicle inventory
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ExportDropdown
              label="Export"
              onExport={(format) => {
                if (format === "pdf") exportInventoryToPdf(filteredCars);
                else exportInventoryToExcel(filteredCars);
              }}
            />
            {canEdit && (
            <button
              onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-semibold hover:bg-[var(--accent-muted)] transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Vehicle
            </button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted)]" />
            <input
              type="text"
              placeholder="Search make, model, VIN, color..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[var(--card)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-[var(--muted)]" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-lg bg-[var(--card)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <option value="all">All statuses</option>
              <option value="available">Available</option>
              <option value="sold">Sold</option>
              <option value="reserved">Reserved</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[var(--card)] border-b border-[var(--border)]">
                  <th className="text-left px-4 py-3 font-medium">Vehicle</th>
                  <th className="text-left px-4 py-3 font-medium">Year</th>
                  <th className="text-left px-4 py-3 font-medium">Price</th>
                  <th className="text-left px-4 py-3 font-medium">Mileage</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  {canEdit && (
                    <th className="text-right px-4 py-3 font-medium">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredCars.map((car) => (
                  <tr
                    key={car.id}
                    className="border-b border-[var(--border)] hover:bg-[var(--card-hover)] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[var(--background)] flex items-center justify-center">
                          <Car className="w-5 h-5 text-[var(--muted)]" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {car.make} {car.model}
                          </p>
                          <p className="text-sm text-[var(--muted)]">{car.vin}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{car.year}</td>
                    <td className="px-4 py-3 font-semibold">
                      ${car.price.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {car.mileage.toLocaleString()} mi
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-sm font-medium ${
                          statusColors[car.status] ?? ""
                        }`}
                      >
                        {car.status}
                      </span>
                    </td>
                    {canEdit && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEdit(car)}
                            className="p-2 rounded-lg hover:bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteCar(car.id)}
                            className="p-2 rounded-lg hover:bg-red-500/20 text-[var(--muted)] hover:text-[var(--danger)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredCars.length === 0 && (
            <div className="p-12 text-center text-[var(--muted)]">
              No vehicles match your filters
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <CarFormModal
          car={editingCar}
          onClose={closeModal}
          onSave={(data) => {
            if (editingCar) {
              updateCar(editingCar.id, data);
            } else {
              addCar(data);
            }
            closeModal();
          }}
        />
      )}
    </DashboardLayout>
  );
}

function CarFormModal({
  car,
  onClose,
  onSave,
}: {
  car: CarType | null;
  onClose: () => void;
  onSave: (data: Omit<CarType, "id" | "createdAt">) => void;
}) {
  const [form, setForm] = useState({
    make: car?.make ?? "",
    model: car?.model ?? "",
    year: car?.year ?? new Date().getFullYear(),
    price: car?.price ?? 0,
    mileage: car?.mileage ?? 0,
    vin: car?.vin ?? "",
    color: car?.color ?? "",
    status: car?.status ?? ("available" as const),
    description: car?.description ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-lg rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-semibold">
            {car ? "Edit Vehicle" : "Add Vehicle"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--card-hover)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Make
              </label>
              <input
                type="text"
                value={form.make}
                onChange={(e) => setForm({ ...form, make: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Model
              </label>
              <input
                type="text"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Year
              </label>
              <input
                type="number"
                value={form.year}
                onChange={(e) =>
                  setForm({ ...form, year: parseInt(e.target.value) || 0 })
                }
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              />
            </div>
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Price
              </label>
              <input
                type="number"
                value={form.price || ""}
                onChange={(e) =>
                  setForm({ ...form, price: parseInt(e.target.value) || 0 })
                }
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              />
            </div>
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Mileage
              </label>
              <input
                type="number"
                value={form.mileage || ""}
                onChange={(e) =>
                  setForm({ ...form, mileage: parseInt(e.target.value) || 0 })
                }
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                VIN
              </label>
              <input
                type="text"
                value={form.vin}
                onChange={(e) => setForm({ ...form, vin: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              />
            </div>
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Color
              </label>
              <input
                type="text"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              />
            </div>
          </div>
          {car && (
            <div>
              <label className="block text-sm text-[var(--muted)] mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as CarType["status"],
                  })
                }
                className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              >
                <option value="available">Available</option>
                <option value="sold">Sold</option>
                <option value="reserved">Reserved</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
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
              {car ? "Save" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
