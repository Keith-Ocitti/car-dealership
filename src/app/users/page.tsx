"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useApp } from "@/lib/store";
import { ROLE_PERMISSIONS } from "@/lib/types";
import { Users, Plus, Edit2, Trash2, X, Shield } from "lucide-react";
import type { User as UserType, Role } from "@/lib/types";

const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  manager: "Manager",
  sales: "Sales",
  viewer: "Viewer",
};

export default function UsersPage() {
  const { state, addUser, updateUser, deleteUser } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const user = state.currentUser;
  const canManage = user ? ROLE_PERMISSIONS[user.role].canManageUsers : false;

  const openAdd = () => {
    setEditingUser(null);
    setShowModal(true);
  };

  const openEdit = (u: UserType) => {
    setEditingUser(u);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  if (!canManage) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Shield className="w-16 h-16 text-[var(--muted)] mb-4" />
          <h2 className="text-xl font-semibold">Access Denied</h2>
          <p className="text-[var(--muted)] mt-2">
            You don&apos;t have permission to manage users.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">User Management</h1>
            <p className="text-[var(--muted)]">
              Manage users and access profiles
            </p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-semibold hover:bg-[var(--accent-muted)] transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add User
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {state.users.map((u) => (
            <div
              key={u.id}
              className="p-5 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[var(--accent)]/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-[var(--accent)]" />
                  </div>
                  <div>
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-sm text-[var(--muted)]">{u.email}</p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${
                        u.active
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {ROLE_LABELS[u.role]}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(u)}
                    className="p-2 rounded-lg hover:bg-[var(--card-hover)] text-[var(--muted)] hover:text-[var(--foreground)]"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {user && u.id !== user.id && (
                    <button
                      onClick={() => deleteUser(u.id)}
                      className="p-2 rounded-lg hover:bg-red-500/20 text-[var(--muted)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)]">
          <h2 className="font-semibold mb-4">Role Permissions</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 px-2">Inventory</th>
                  <th className="pb-3 px-2">Edit Inv.</th>
                  <th className="pb-3 px-2">Sales</th>
                  <th className="pb-3 px-2">Create Sales</th>
                  <th className="pb-3 px-2">Reports</th>
                  <th className="pb-3 pl-2">Users</th>
                </tr>
              </thead>
              <tbody>
                {(Object.entries(ROLE_PERMISSIONS) as [Role, typeof ROLE_PERMISSIONS.admin][]).map(
                  ([role, perms]) => (
                    <tr
                      key={role}
                      className="border-b border-[var(--border)]"
                    >
                      <td className="py-3 pr-4 font-medium">
                        {ROLE_LABELS[role]}
                      </td>
                      <td className="py-3 px-2">
                        {perms.canViewInventory ? "✓" : "—"}
                      </td>
                      <td className="py-3 px-2">
                        {perms.canEditInventory ? "✓" : "—"}
                      </td>
                      <td className="py-3 px-2">
                        {perms.canViewSales ? "✓" : "—"}
                      </td>
                      <td className="py-3 px-2">
                        {perms.canCreateSales ? "✓" : "—"}
                      </td>
                      <td className="py-3 px-2">
                        {perms.canViewReports ? "✓" : "—"}
                      </td>
                      <td className="py-3 pl-2">
                        {perms.canManageUsers ? "✓" : "—"}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <UserFormModal
          user={editingUser}
          onClose={closeModal}
          onSave={(data) => {
            if (editingUser) {
              updateUser(editingUser.id, data);
            } else {
              addUser(data);
            }
            closeModal();
          }}
        />
      )}
    </DashboardLayout>
  );
}

function UserFormModal({
  user,
  onClose,
  onSave,
}: {
  user: UserType | null;
  onClose: () => void;
  onSave: (data: Omit<UserType, "id" | "createdAt">) => void;
}) {
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: (user?.role ?? "sales") as Role,
    active: user?.active ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-md rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-semibold">
            {user ? "Edit User" : "Add User"}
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
              Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
              required
              disabled={!!user}
            />
          </div>
          <div>
            <label className="block text-sm text-[var(--muted)] mb-1">
              Role
            </label>
            <select
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value as Role })
              }
              className="w-full px-4 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)]"
            >
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="sales">Sales</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="active"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="rounded border-[var(--border)]"
            />
            <label htmlFor="active" className="text-sm">
              Active
            </label>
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
              {user ? "Save" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
