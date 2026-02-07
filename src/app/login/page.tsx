"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Gauge } from "lucide-react";
import { useApp } from "@/lib/store";

const DEMO_USERS = [
  { email: "admin@carbond.com", label: "Admin" },
  { email: "manager@carbond.com", label: "Manager" },
  { email: "sales@carbond.com", label: "Sales" },
  { email: "viewer@carbond.com", label: "Viewer" },
];

// login
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { state, login } = useApp();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const ok = login(email, password);
    if (ok) {
      router.replace("/");
    } else {
      setError("Invalid email. Use one of the demo accounts below.");
    }
  };

  useEffect(() => {
    if (state.currentUser) router.replace("/");
  }, [state.currentUser, router]);

  const fillDemo = (email: string) => {
    setEmail(email);
    setPassword("demo123");
    setError("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--accent)]/20 mb-4">
            <Gauge className="w-8 h-8 text-[var(--accent)]" />
          </div>
          <h1 className="text-2xl font-bold">CarBond Management</h1>
          <p className="text-[var(--muted)] mt-1">
            Sign in to access the dashboard
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-[var(--card)] rounded-xl border border-[var(--border)] p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-[var(--background)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              placeholder="admin@carbond.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-[var(--background)] border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-[var(--accent)] text-black font-semibold hover:bg-[var(--accent-muted)] transition-colors"
          >
            Sign in
          </button>
        </form>
        <div className="mt-6 p-4 rounded-lg bg-[var(--card)] border border-[var(--border)]">
          <p className="text-sm text-[var(--muted)] mb-3">
            Demo accounts (any password):
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_USERS.map((u) => (
              <button
                key={u.email}
                type="button"
                onClick={() => fillDemo(u.email)}
                className="px-3 py-1.5 text-sm rounded-lg bg-[var(--background)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
