"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiPrinter,
  FiMoreVertical,
  FiTrash2,
} from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";
import { subscriptionsApi } from "@/lib/api";
import { formatMoney } from "@/lib/locale-context";

const formatPrice = (amount) => {
  if (amount === null || amount === undefined || amount === "") return "";
  return formatMoney(amount, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

export default function PlanListPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [perPage, setPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  const loadPlans = async () => {
    setLoading(true);
    setError("");
    try {
      const { plans: items } = await subscriptionsApi.managePlans();
      setPlans(items.map((plan) => ({
        ...plan,
        id: plan._id,
        duration: plan.durationInDays,
        status: plan.isActive !== false && String(plan.status || "").toLowerCase() !== "inactive",
      })));
    } catch (loadError) {
      setError(loadError.message || "Could not load subscription plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(loadPlans);
  }, []);

  const filteredPlans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return plans;
    return plans.filter(
      (plan) =>
        plan.name.toLowerCase().includes(q) ||
        String(plan.duration).includes(q) ||
        String(plan.subscriptionPrice).includes(q) ||
        (plan.offerPrice !== null && String(plan.offerPrice).includes(q))
    );
  }, [plans, searchQuery]);

  const totalResults = filteredPlans.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * perPage;
  const paginatedPlans = filteredPlans.slice(
    startIndex,
    startIndex + perPage
  );

  const allCurrentSelected =
    paginatedPlans.length > 0 &&
    paginatedPlans.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      const pageIds = new Set(paginatedPlans.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...paginatedPlans.map((p) => p.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStatusToggle = async (plan) => {
    setError("");
    try {
      const { plan: updated } = await subscriptionsApi.updatePlan(plan.id, {
        status: !plan.status,
      });
      setPlans((prev) => prev.map((item) => item.id === plan.id
        ? {
            ...item,
            ...updated,
            status: updated.isActive !== false && String(updated.status || "").toLowerCase() !== "inactive",
          }
        : item));
    } catch (updateError) {
      setError(updateError.message || "Could not update plan status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this subscription plan?")) return;
    setError("");
    try {
      await subscriptionsApi.deletePlan(id);
      setPlans((prev) => prev.filter((plan) => plan.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    } catch (deleteError) {
      setError(deleteError.message || "Could not delete plan.");
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Subscription Name",
      "Duration",
      "Offer Price",
      "Subscription Price",
      "Status",
    ];
    const rows = filteredPlans.map((plan, idx) => [
      idx + 1,
      `"${plan.name}"`,
      plan.duration,
      `"${formatPrice(plan.offerPrice)}"`,
      `"${formatPrice(plan.subscriptionPrice)}"`,
      plan.status ? "Active" : "Inactive",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "plan_list.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Plan List
          </h1>
          {selectedIds.length > 0 && (
            <span
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
              }}
              className="badge border-0 text-xs font-semibold"
            >
              {selectedIds.length} selected
            </span>
          )}
        </div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/super-admin/subscription/create"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiPlus className="text-base" />
            <span>Create Plans</span>
          </Link>
        </motion.div>
      </div>

      {/* Controls Bar: Show & Search Flexed Side-by-Side + Export Icons */}
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-2.5 flex-1 min-w-65">
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{ borderColor: "var(--light)" }}
            className="select select-bordered select-sm w-28 shrink-0 rounded-lg bg-white text-slate-700 text-xs font-medium focus:outline-none focus:border-primary"
          >
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
            <option value={100}>Show 100</option>
          </select>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center flex-1 max-w-xs"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search..."
              style={{ borderColor: "var(--light)" }}
              className="input input-bordered input-sm w-full rounded-r-none rounded-l-lg bg-white text-xs focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              style={{ backgroundColor: "var(--primary)" }}
              className="btn btn-sm rounded-l-none rounded-r-lg border-0 text-white px-3 shrink-0 hover:opacity-90"
              aria-label="Search plans"
            >
              <FiSearch className="text-sm" />
            </button>
          </form>
        </div>

        {/* Export Action Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={handleExportCSV}
            title="Export CSV"
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="btn btn-sm btn-square border-0 rounded-lg hover:opacity-85"
          >
            <FaFileCsv className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={handleExportCSV}
            title="Export Excel"
            className="btn btn-sm btn-square border-0 rounded-lg bg-indigo-50 text-secondary hover:bg-indigo-100"
          >
            <FaFileExcel className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => window.print()}
            title="Print Plan List"
            className="btn btn-sm btn-square border-0 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <FiPrinter className="text-base" />
          </motion.button>
        </div>
      </div>

      {/* Plan Data Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="table w-full text-center">
          <thead>
            <tr
              style={{ backgroundColor: "var(--light)" }}
              className="text-slate-800 text-xs font-bold border-b border-slate-200/60"
            >
              <th className="w-12 py-3.5">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-400 checked:bg-primary"
                  aria-label="Select all plans"
                />
              </th>
              <th className="w-16 py-3.5">SL.</th>
              <th className="py-3.5">Subscription Name</th>
              <th className="py-3.5">Duration</th>
              <th className="py-3.5">Offer Price</th>
              <th className="py-3.5">Subscription Price</th>
              <th className="w-28 py-3.5">Status</th>
              <th className="w-24 py-3.5">Action</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700 divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={8} className="py-10 text-xs text-slate-400">Loading plans...</td></tr>
            ) : paginatedPlans.length > 0 ? (
              paginatedPlans.map((plan, idx) => {
                const isSelected = selectedIds.includes(plan.id);

                return (
                  <motion.tr
                    key={plan.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.025 }}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-light/50"
                        : "hover:bg-light/30"
                    }`}
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRowSelect(plan.id)}
                        className="checkbox checkbox-xs rounded border-slate-300 checked:bg-primary"
                        aria-label={`Select ${plan.name}`}
                      />
                    </td>

                    <td className="font-medium text-slate-600">
                      {startIndex + idx + 1}
                    </td>

                    <td className="font-medium text-slate-800 whitespace-nowrap">
                      {plan.name}
                    </td>

                    <td className="text-slate-700 whitespace-nowrap">
                      {plan.duration}
                    </td>

                    <td className="font-semibold text-slate-800 whitespace-nowrap">
                      {formatPrice(plan.offerPrice)}
                    </td>

                    <td className="font-semibold text-slate-800 whitespace-nowrap">
                      {formatPrice(plan.subscriptionPrice)}
                    </td>

                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={plan.status}
                        aria-label={`Toggle status for ${plan.name}`}
                        onClick={() => handleStatusToggle(plan)}
                        style={{
                          backgroundColor: plan.status
                            ? "var(--primary)"
                            : "#CBD5E1",
                        }}
                        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none"
                      >
                        <motion.span
                          layout
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 32,
                          }}
                          className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
                            plan.status ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>

                    <td>
                      <div className="dropdown dropdown-end">
                        <div
                          tabIndex={0}
                          role="button"
                          className="btn btn-ghost btn-xs btn-circle text-slate-600 hover:bg-light hover:text-primary"
                        >
                          <FiMoreVertical className="text-base" />
                        </div>

                        <ul
                          tabIndex={0}
                          style={{ borderColor: "var(--light)" }}
                          className="dropdown-content menu menu-xs z-30 w-36 p-1.5 shadow-lg bg-white rounded-xl border text-left"
                        >
                          <li>
                            <button
                              type="button"
                              onClick={() => handleDelete(plan.id)}
                              className="text-error hover:bg-error/10 rounded-lg"
                            >
                              <FiTrash2 /> Delete
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </motion.tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-10 text-xs text-slate-400">
                  No plans found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Results Info & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 text-xs text-slate-600">
        <div>
          Showing{" "}
          <strong className="text-slate-900">
            {totalResults === 0 ? 0 : startIndex + 1}
          </strong>{" "}
          to{" "}
          <strong className="text-slate-900">
            {Math.min(startIndex + perPage, totalResults)}
          </strong>{" "}
          of <strong className="text-slate-900">{totalResults}</strong> results
        </div>

        <div className="join">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={{ borderColor: "var(--light)" }}
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-light/50 disabled:bg-slate-50"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
            const isCurrent = page === safePage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                style={
                  isCurrent
                    ? {
                        backgroundColor: "var(--primary)",
                        borderColor: "var(--primary)",
                        color: "#FFFFFF",
                      }
                    : { borderColor: "var(--light)" }
                }
                className={`join-item btn btn-xs sm:btn-sm ${
                  isCurrent
                    ? "font-bold"
                    : "bg-white text-slate-700 hover:bg-light/50"
                }`}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            style={{ borderColor: "var(--light)" }}
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-light/50 disabled:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>
    </motion.div>
  );
}