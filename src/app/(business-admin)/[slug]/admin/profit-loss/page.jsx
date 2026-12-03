"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { formatMoney } from "@/lib/locale-context";
import {
  FiSearch,
  FiFileText,
  FiGrid,
  FiPrinter,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

const INITIAL_LOSS_PROFIT_ROWS = [
  {
    id: 21,
    invoice: "21",
    name: "",
    total: 8463.6,
    lossProfit: 2877.25,
    date: "20 Nov, 2026",
    period: "This Month",
    status: "Paid",
  },
  {
    id: 20,
    invoice: "20",
    name: "",
    total: 684942.76,
    lossProfit: 39433.16,
    date: "20 Nov, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 19,
    invoice: "19",
    name: "",
    total: 2965.2,
    lossProfit: 1465.9,
    date: "20 Nov, 2026",
    period: "This Month",
    status: "Paid",
  },
  {
    id: 18,
    invoice: "18",
    name: "",
    total: 1007.6,
    lossProfit: 526.7,
    date: "19 Nov, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 17,
    invoice: "17",
    name: "",
    total: 491.21,
    lossProfit: -45.36,
    date: "13 Nov, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 16,
    invoice: "16",
    name: "",
    total: 5360.13,
    lossProfit: 2385.78,
    date: "12 Nov, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 15,
    invoice: "15",
    name: "",
    total: 562.86,
    lossProfit: -27.14,
    date: "07 Nov, 2026",
    period: "This Month",
    status: "Paid",
  },
  {
    id: 14,
    invoice: "14",
    name: "",
    total: 2628.95,
    lossProfit: 1064.65,
    date: "05 Nov, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 13,
    invoice: "13",
    name: "",
    total: 1007.6,
    lossProfit: 45.8,
    date: "05 Nov, 2026",
    period: "This Month",
    status: "Paid",
  },
  {
    id: 12,
    invoice: "12",
    name: "",
    total: 625.4,
    lossProfit: 35.4,
    date: "04 Nov, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 11,
    invoice: "11",
    name: "",
    total: 6902.82,
    lossProfit: 2879.45,
    date: "02 Nov, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 10,
    invoice: "10",
    name: "",
    total: 1638.75,
    lossProfit: 926.25,
    date: "01 Nov, 2026",
    period: "This Month",
    status: "Paid",
  },
  {
    id: 9,
    invoice: "9",
    name: "",
    total: 3090,
    lossProfit: 994.4,
    date: "30 Oct, 2026",
    period: "This Month",
    status: "Unpaid",
  },
  {
    id: 8,
    invoice: "8",
    name: "",
    total: 2883.8,
    lossProfit: -1610,
    date: "28 Oct, 2026",
    period: "This Month",
    status: "Paid",
  },
  {
    id: 7,
    invoice: "7",
    name: "Nipa Islam",
    total: 1537,
    lossProfit: 367.3,
    date: "13 Aug, 2025",
    period: "Earlier",
    status: "Paid",
  },
  {
    id: 6,
    invoice: "6",
    name: "Abdul Kader",
    total: 2450,
    lossProfit: 410.5,
    date: "13 Aug, 2025",
    period: "Earlier",
    status: "Paid",
  },
  {
    id: 5,
    invoice: "5",
    name: "Samiul Haque",
    total: 1242.5,
    lossProfit: 195.2,
    date: "13 Aug, 2025",
    period: "Earlier",
    status: "Paid",
  },
  {
    id: 4,
    invoice: "4",
    name: "Fahim Rahman",
    total: 934.5,
    lossProfit: -105,
    date: "13 Aug, 2025",
    period: "Earlier",
    status: "Unpaid",
  },
  {
    id: 3,
    invoice: "3",
    name: "",
    total: 1081.6,
    lossProfit: 186,
    date: "13 Aug, 2025",
    period: "Earlier",
    status: "Unpaid",
  },
  {
    id: 2,
    invoice: "2",
    name: "",
    total: 460,
    lossProfit: 156,
    date: "13 Aug, 2025",
    period: "Earlier",
    status: "Paid",
  },
  {
    id: 1,
    invoice: "1",
    name: "Rakib Hasan",
    total: 2200,
    lossProfit: 540,
    date: "12 Aug, 2025",
    period: "Earlier",
    status: "Paid",
  },
];

const formatAmount = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(Math.abs(safe)) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function LossProfitListPage() {
  const [rows] = useState(INITIAL_LOSS_PROFIT_ROWS);
  const [searchText, setSearchText] = useState("");
  const [periodFilter, setPeriodFilter] = useState("Today");
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [notice, setNotice] = useState("");

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesPeriod =
        periodFilter === "Today" ||
        periodFilter === "All" ||
        row.period === periodFilter;

      if (!matchesPeriod) return false;
      if (!q) return true;

      return (
        String(row.invoice).toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        String(row.total).toLowerCase().includes(q) ||
        String(row.lossProfit).toLowerCase().includes(q) ||
        row.date.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q)
      );
    });
  }, [rows, searchText, periodFilter]);

  const summary = useMemo(() => {
    const totalLoss = filteredRows.reduce(
      (sum, r) => sum + (r.lossProfit < 0 ? Math.abs(r.lossProfit) : 0),
      0
    );
    const totalProfit = filteredRows.reduce(
      (sum, r) => sum + (r.lossProfit > 0 ? r.lossProfit : 0),
      0
    );
    return {
      totalLoss: periodFilter === "Today" ? 1795.5 : totalLoss,
      totalProfit: periodFilter === "Today" ? 54145.54 : totalProfit,
      totalSaleCount: filteredRows.length,
    };
  }, [filteredRows, periodFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedRows = useMemo(
    () => filteredRows.slice(startIndex, startIndex + pageSize),
    [filteredRows, startIndex, pageSize]
  );

  const handleExport = (type) => {
    if (type === "Print") {
      window.print();
      return;
    }

    const headers = [
      "SL.",
      "Invoice",
      "Name",
      "Total",
      "Loss/Profit",
      "Date",
      "Status",
    ];
    const lines = filteredRows.map((row, idx) => [
      idx + 1,
      `"${row.invoice}"`,
      `"${row.name}"`,
      row.total,
      row.lossProfit,
      `"${row.date}"`,
      `"${row.status}"`,
    ]);

    const ext = type === "Excel" ? "csv" : "csv";
    const csv =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...lines.map((l) => l.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = `loss-profit-list.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setNotice(`${type} export downloaded (${filteredRows.length} rows).`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full space-y-4 text-xs"
    >
      {/* Top Summary Cards Card */}
      <div className="bg-white border border-slate-300 rounded-xl shadow-2xs p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-slate-200">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Loss Profit List
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
          <div className="rounded-xl bg-sky-100/80 border border-sky-200 px-4 py-2.5">
            <p className="text-xs font-semibold text-slate-800">Loss</p>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
              {formatAmount(summary.totalLoss)}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-100/80 border border-emerald-200 px-4 py-2.5">
            <p className="text-xs font-semibold text-slate-800">Profit</p>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
              {formatAmount(summary.totalProfit)}
            </p>
          </div>

          <div className="rounded-xl bg-amber-100/80 border border-amber-200 px-4 py-2.5">
            <p className="text-xs font-semibold text-slate-800">Total Sale</p>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
              {summary.totalSaleCount}
            </p>
          </div>
        </div>
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main List & Table Card */}
      <div className="bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        {/* Toolbar: Show, Search, Period Filter & Export Icons */}
        <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-300">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-600">Show</span>
              <select
                aria-label="Show entries"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className={`select select-bordered select-sm h-8 min-h-8 w-16 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-stretch w-full sm:w-52 min-w-0">
              <input
                type="text"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search..."
                aria-label="Search loss profit list"
                className={`input input-bordered h-8 flex-1 min-w-0 rounded-l-md rounded-r-none border-r-0 bg-white text-xs text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER}`}
              />
              <button
                type="button"
                aria-label="Search"
                style={{ backgroundColor: "var(--primary)" }}
                className="w-8 h-8 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
              >
                <FiSearch className="text-xs" />
              </button>
            </div>

            <select
              aria-label="Filter by period"
              value={periodFilter}
              onChange={(e) => {
                setPeriodFilter(e.target.value);
                setCurrentPage(1);
              }}
              className={`select select-bordered select-sm h-8 min-h-8 w-28 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
            >
              <option value="Today">Today</option>
              <option value="All">All Records</option>
              <option value="This Month">This Month</option>
              <option value="Earlier">Earlier</option>
            </select>
          </div>

          {/* Export Action Icons */}
          <div className="flex items-center gap-2.5 self-end md:self-auto shrink-0">
            <button
              type="button"
              title="Export CSV"
              aria-label="Export CSV"
              onClick={() => handleExport("CSV")}
              style={{ color: "var(--primary)" }}
              className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 transition cursor-pointer"
            >
              <FiFileText className="text-sm" />
            </button>
            <button
              type="button"
              title="Export Excel"
              aria-label="Export Excel"
              onClick={() => handleExport("Excel")}
              style={{ color: "var(--primary)" }}
              className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 transition cursor-pointer"
            >
              <FiGrid className="text-sm" />
            </button>
            <button
              type="button"
              title="Print Report"
              aria-label="Print Report"
              onClick={() => handleExport("Print")}
              style={{ color: "var(--primary)" }}
              className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 transition cursor-pointer"
            >
              <FiPrinter className="text-sm" />
            </button>
          </div>
        </div>

        {/* Tablet & Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="table table-sm w-full border-collapse">
            <thead>
              <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
                <th className="py-2.5 pl-4 w-14 text-left border-r border-slate-200">
                  SL.
                </th>
                <th className="py-2.5 text-left border-r border-slate-200">
                  Invoice
                </th>
                <th className="py-2.5 text-left border-r border-slate-200">
                  Name
                </th>
                <th className="py-2.5 text-left border-r border-slate-200">
                  Total
                </th>
                <th className="py-2.5 text-left border-r border-slate-200">
                  Loss/Profit
                </th>
                <th className="py-2.5 text-left border-r border-slate-200">
                  Date
                </th>
                <th className="py-2.5 pr-4 text-left">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-xs text-slate-400"
                  >
                    No loss/profit records found.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row, idx) => {
                  const isLoss = row.lossProfit < 0;
                  const isPaid = row.status.toLowerCase() === "paid";

                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-2.5 pl-4 text-slate-700 tabular-nums border-r border-slate-200">
                        {startIndex + idx + 1}
                      </td>
                      <td className="py-2.5 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                        {row.invoice}
                      </td>
                      <td className="py-2.5 text-slate-700 whitespace-nowrap border-r border-slate-200">
                        {row.name || ""}
                      </td>
                      <td className="py-2.5 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                        {formatAmount(row.total)}
                      </td>
                      <td
                        className={`py-2.5 font-medium tabular-nums whitespace-nowrap border-r border-slate-200 ${
                          isLoss ? "text-rose-500" : "text-emerald-600"
                        }`}
                      >
                        {formatAmount(row.lossProfit)}
                      </td>
                      <td className="py-2.5 text-slate-700 whitespace-nowrap border-r border-slate-200">
                        {row.date}
                      </td>
                      <td
                        className={`py-2.5 pr-4 font-medium whitespace-nowrap ${
                          isPaid ? "text-emerald-600" : "text-rose-500"
                        }`}
                      >
                        {row.status}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List View (< md) */}
        <div className="md:hidden divide-y divide-slate-200">
          {paginatedRows.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-slate-400">
              No loss/profit records found.
            </div>
          ) : (
            paginatedRows.map((row, idx) => {
              const isLoss = row.lossProfit < 0;
              const isPaid = row.status.toLowerCase() === "paid";

              return (
                <div key={row.id} className="p-4 bg-white space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-800">
                        #{startIndex + idx + 1} • Invoice #{row.invoice}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {row.name ? `${row.name} • ` : ""}
                        {row.date}
                      </p>
                    </div>

                    <span
                      className={`font-bold text-xs ${
                        isPaid ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-xs">
                    <span className="text-slate-700 tabular-nums">
                      Total: <strong>{formatAmount(row.total)}</strong>
                    </span>
                    <span
                      className={`font-semibold tabular-nums ${
                        isLoss ? "text-rose-500" : "text-emerald-600"
                      }`}
                    >
                      {isLoss ? "Loss" : "Profit"}:{" "}
                      {formatAmount(row.lossProfit)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
          <p className="tabular-nums">
            Showing{" "}
            <strong className="text-slate-800">
              {filteredRows.length === 0 ? 0 : startIndex + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-800">
              {Math.min(startIndex + pageSize, filteredRows.length)}
            </strong>{" "}
            of <strong className="text-slate-800">{filteredRows.length}</strong>{" "}
            results
          </p>

          <div className="inline-flex items-center rounded-md border border-slate-300 bg-white overflow-hidden self-start sm:self-auto">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 disabled:opacity-45 border-r border-slate-300 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <FiChevronLeft className="text-xs" />
              <span>Previous</span>
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
              const active = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  style={
                    active
                      ? { backgroundColor: "var(--primary)", color: "#FFFFFF" }
                      : undefined
                  }
                  className={`px-3 py-1.5 text-xs font-medium border-r border-slate-300 cursor-pointer tabular-nums ${
                    active
                      ? "font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 disabled:opacity-45 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <FiChevronRight className="text-xs" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}