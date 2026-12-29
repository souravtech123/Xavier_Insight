"use client";

import { useEffect, useState } from "react";
import { fetchCustomers, type CustomerUser } from "@/lib/api";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    fetchCustomers(search)
      .then((list) => {
        if (active) {
          setCustomers(list);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load customers.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#24201D]">
            Registered Customers &amp; Students
          </h1>
          <p className="mt-1 text-sm text-[#75665B]">
            View all registered accounts from the student &amp; customer portal.
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white px-5 py-3 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#75665B]">
            Total Registered
          </div>
          <div className="text-2xl font-bold text-[#EA580C]">
            {customers.length}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name, email, phone, or College ID..."
          className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm text-[#24201D] outline-none focus:border-[#F97316] sm:max-w-md"
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-64 animate-pulse rounded-3xl bg-orange-50" />
      ) : customers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center">
          <h3 className="text-lg font-semibold text-[#24201D]">No registered customers yet</h3>
          <p className="mt-2 text-sm text-[#75665B]">
            Customers who sign up via the Auth portal will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-orange-100 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-orange-100 bg-orange-50/50 text-xs uppercase tracking-wider text-[#75665B]">
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Phone</th>
                <th className="px-6 py-4 font-semibold">College ID</th>
                <th className="px-6 py-4 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-orange-50/30">
                  <td className="px-6 py-4 font-semibold text-[#24201D]">
                    {c.fullName}
                  </td>
                  <td className="px-6 py-4 text-[#75665B]">{c.email}</td>
                  <td className="px-6 py-4 text-[#75665B]">{c.phone || "—"}</td>
                  <td className="px-6 py-4">
                    {c.collegeId ? (
                      <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-[#EA580C]">
                        {c.collegeId}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-[#75665B]">
                    {new Date(c.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
