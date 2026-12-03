"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiPrinter } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";
import { superAdminApi } from "@/lib/api";

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case "Approved":
      return {
        backgroundColor: "#DCFCE7",
        color: "#15803D",
      };
    case "Rejected":
      return {
        backgroundColor: "#FEE2E2",
        color: "#B91C1C",
      };
    case "Pending":
    default:
      return {
        backgroundColor: "#FEF3C7",
        color: "#D97706",
      };
  }
};

export default function ManualPaymentListPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [perPage, setPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    superAdminApi
      .manualPaymentReport()
      .then((response) => {
        if (active) setPayments(response.payments || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Could not load manual payments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (item) =>
        [
          formatDate(item.date),
          item.storeName,
          item.category,
          item.package,
          formatDate(item.started),
          formatDate(item.end),
          item.gatewayMethod,
          item.status,
        ].some((value) => String(value || "").toLowerCase().includes(q))
    );
  }, [payments, searchQuery]);

  const totalResults = filteredPayments.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * perPage;
  const paginatedPayments = filteredPayments.slice(
    startIndex,
    startIndex + perPage
  );

  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Date",
      "Store Name",
      "Category",
      "Package",
      "Started",
      "End",
      "Gateway Method",
      "Status",
    ];
    const rows = filteredPayments.map((item, idx) => [
      idx + 1,
      `"${formatDate(item.date)}"`,
      `"${item.storeName}"`,
      `"${item.category}"`,
      `"${item.package}"`,
      `"${formatDate(item.started)}"`,
      `"${formatDate(item.end)}"`,
      `"${item.gatewayMethod}"`,
      `"${item.status}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "manual_payment_list.csv";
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
      <div className="flex items-center justify-between gap-3 pb-4">
        <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Manual Payment List
        </h1>
      </div>

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      {/* Controls Bar: Show & Search Flexed Side-by-Side + Export Icons */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-65">
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{ borderColor: "var(--light)" }}
            className="select select-bordered select-sm w-28 shrink-0 rounded-lg bg-white text-slate-700 text-xs font-medium focus:outline-none focus:border-[var(--primary)]"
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
              className="input input-bordered input-sm w-full rounded-r-none rounded-l-lg bg-white text-xs focus:outline-none focus:border-[var(--primary)]"
            />
            <button
              type="submit"
              style={{ backgroundColor: "var(--primary)" }}
              className="btn btn-sm rounded-l-none rounded-r-lg border-0 text-white px-3 shrink-0 hover:opacity-90"
              aria-label="Search manual payments"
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
            className="btn btn-sm btn-square border-0 rounded-lg bg-indigo-50 text-[var(--secondary)] hover:bg-indigo-100"
          >
            <FaFileExcel className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => window.print()}
            title="Print Manual Payment List"
            className="btn btn-sm btn-square border-0 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <FiPrinter className="text-base" />
          </motion.button>
        </div>
      </div>

      {/* Manual Payment Data Table (Horizontal Lines Removed) */}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="table w-full text-center [&_tr]:border-b-0 [&_th]:border-b-0 [&_td]:border-b-0">
          <thead>
            <tr
              style={{ backgroundColor: "var(--light)" }}
              className="text-slate-800 text-xs font-bold"
            >
              <th className="w-16 py-3.5">SL.</th>
              <th className="py-3.5">Date</th>
              <th className="py-3.5">Store Name</th>
              <th className="py-3.5">Category</th>
              <th className="py-3.5">Package</th>
              <th className="py-3.5">Started</th>
              <th className="py-3.5">End</th>
              <th className="py-3.5">Gateway Method</th>
              <th className="py-3.5">Status</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700">
            {paginatedPayments.length > 0 ? (
              paginatedPayments.map((item, idx) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: idx * 0.025 }}
                  className="hover:bg-[var(--light)]/30 transition-colors"
                >
                  <td className="font-medium text-slate-600">
                    {startIndex + idx + 1}
                  </td>

                  <td className="text-slate-700 whitespace-nowrap">{formatDate(item.date)}</td>

                  <td className="font-medium text-slate-800 whitespace-nowrap">
                    {item.storeName}
                  </td>

                  <td className="text-slate-700 whitespace-nowrap">
                    {item.category}
                  </td>

                  <td className="whitespace-nowrap">
                    <span
                      style={{
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                      }}
                      className="inline-flex items-center px-3.5 py-1 rounded-md text-xs font-semibold"
                    >
                      {item.package}
                    </span>
                  </td>

                  <td className="text-slate-700 whitespace-nowrap">{formatDate(item.started)}</td>

                  <td className="text-slate-700 whitespace-nowrap">{formatDate(item.end)}</td>

                  <td className="text-slate-700 whitespace-nowrap">
                    {item.gatewayMethod}
                  </td>

                  <td className="whitespace-nowrap">
                    <span
                      style={getStatusBadgeStyle(item.status)}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold"
                    >
                      {item.status}
                    </span>
                  </td>

                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-10 text-xs text-slate-400">
                  {loading ? "Loading manual payments..." : "No manual payments found."}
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
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-[var(--light)]/50 disabled:bg-slate-50"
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
                    : "bg-white text-slate-700 hover:bg-[var(--light)]/50"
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
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-[var(--light)]/50 disabled:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>
    </motion.div>
  );
}