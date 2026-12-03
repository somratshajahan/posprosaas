"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { formatMoney } from "@/lib/locale-context";
import { FiSearch, FiPrinter } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const PERIOD_OPTIONS = ["Today", "This Week", "This Month", "All Time"];

const INITIAL_LOSS_PROFIT_ROWS = [
  {
    id: 1,
    invoice: "21",
    name: "",
    total: 8863.6,
    lossOrProfit: 2877.26,
    date: "26 Nov, 2026",
    status: "Paid",
    period: "This Month",
  },
  {
    id: 2,
    invoice: "20",
    name: "",
    total: 68842.76,
    lossOrProfit: 36433.36,
    date: "26 Nov, 2026",
    status: "Unpaid",
    period: "This Month",
  },
  {
    id: 3,
    invoice: "19",
    name: "",
    total: 2965.2,
    lossOrProfit: 1183.9,
    date: "20 Nov, 2026",
    status: "Paid",
    period: "This Month",
  },
  {
    id: 4,
    invoice: "18",
    name: "",
    total: 1007.6,
    lossOrProfit: 526.7,
    date: "19 Nov, 2026",
    status: "Unpaid",
    period: "This Month",
  },
  {
    id: 5,
    invoice: "17",
    name: "",
    total: 191.21,
    lossOrProfit: -18.38,
    date: "13 Nov, 2026",
    status: "Unpaid",
    period: "This Month",
  },
  {
    id: 6,
    invoice: "16",
    name: "",
    total: 5360.51,
    lossOrProfit: 2385.76,
    date: "12 Nov, 2026",
    status: "Unpaid",
    period: "This Month",
  },
  {
    id: 7,
    invoice: "15",
    name: "",
    total: 162.86,
    lossOrProfit: -271,
    date: "07 Nov, 2026",
    status: "Paid",
    period: "This Month",
  },
  {
    id: 8,
    invoice: "14",
    name: "",
    total: 2628.85,
    lossOrProfit: 1061.65,
    date: "06 Nov, 2026",
    status: "Unpaid",
    period: "This Month",
  },
  {
    id: 9,
    invoice: "13",
    name: "",
    total: 1007.6,
    lossOrProfit: 126.8,
    date: "05 Nov, 2026",
    status: "Paid",
    period: "This Month",
  },
  {
    id: 10,
    invoice: "12",
    name: "",
    total: 825,
    lossOrProfit: 135.4,
    date: "04 Nov, 2026",
    status: "Unpaid",
    period: "This Month",
  },
  {
    id: 11,
    invoice: "11",
    name: "",
    total: 6902.82,
    lossOrProfit: 2879.45,
    date: "02 Nov, 2026",
    status: "Unpaid",
    period: "This Month",
  },
  {
    id: 12,
    invoice: "10",
    name: "",
    total: 1638.75,
    lossOrProfit: 926.25,
    date: "01 Nov, 2026",
    status: "Paid",
    period: "This Month",
  },
  {
    id: 13,
    invoice: "9",
    name: "",
    total: 3090,
    lossOrProfit: 990.4,
    date: "30 Oct, 2026",
    status: "Unpaid",
    period: "All Time",
  },
  {
    id: 14,
    invoice: "8",
    name: "",
    total: 2693.8,
    lossOrProfit: -1611,
    date: "29 Oct, 2026",
    status: "Paid",
    period: "All Time",
  },
  {
    id: 15,
    invoice: "7",
    name: "Nipa Islam",
    total: 1537.8,
    lossOrProfit: 367.3,
    date: "13 Aug, 2025",
    status: "Paid",
    period: "All Time",
  },
  {
    id: 16,
    invoice: "6",
    name: "Mohammad Ali",
    total: 3010,
    lossOrProfit: 706.5,
    date: "13 Aug, 2025",
    status: "Partial Paid",
    period: "All Time",
  },
  {
    id: 17,
    invoice: "5",
    name: "",
    total: 1702.5,
    lossOrProfit: 68,
    date: "13 Aug, 2025",
    status: "Partial Paid",
    period: "All Time",
  },
  {
    id: 18,
    invoice: "4",
    name: "Fahim Rahman",
    total: 934.5,
    lossOrProfit: -101,
    date: "13 Aug, 2025",
    status: "Unpaid",
    period: "All Time",
  },
  {
    id: 19,
    invoice: "3",
    name: "",
    total: 1087.6,
    lossOrProfit: 196,
    date: "13 Aug, 2025",
    status: "Unpaid",
    period: "All Time",
  },
  {
    id: 20,
    invoice: "2",
    name: "",
    total: 660,
    lossOrProfit: 116,
    date: "13 Aug, 2025",
    status: "Paid",
    period: "All Time",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

const formatCurrency = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(Math.abs(safe)) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

function getStatusTextClass(status) {
  if (status === "Paid") return "text-emerald-600";
  if (status === "Partial Paid") return "text-amber-500";
  return "text-rose-500";
}

export default function LossProfitReportListPage() {
  const [reportRows] = useState(INITIAL_LOSS_PROFIT_ROWS);
  const [searchText, setSearchText] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("All Time");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return reportRows.filter((item) => {
      if (selectedPeriod === "Today" && item.period !== "Today") {
        return false;
      }
      if (
        selectedPeriod === "This Week" &&
        !["Today", "This Week"].includes(item.period)
      ) {
        return false;
      }
      if (
        selectedPeriod === "This Month" &&
        !["Today", "This Week", "This Month"].includes(item.period)
      ) {
        return false;
      }

      if (!q) return true;
      return (
        item.invoice.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        String(item.total).toLowerCase().includes(q) ||
        String(item.lossOrProfit).toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    });
  }, [reportRows, searchText, selectedPeriod]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const summary = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        const lp = Number(row.lossOrProfit) || 0;
        if (lp < 0) {
          acc.loss = Number((acc.loss + Math.abs(lp)).toFixed(2));
        } else if (lp > 0) {
          acc.profit = Number((acc.profit + lp).toFixed(2));
        }
        acc.totalSale += 1;
        acc.totalAmount = Number(
          (acc.totalAmount + (Number(row.total) || 0)).toFixed(2)
        );
        return acc;
      },
      { loss: 0, profit: 0, totalSale: 0, totalAmount: 0 }
    );
  }, [visibleRows]);

  const handleExportCsv = () => {
    const headers = [
      "SL.",
      "Invoice",
      "Name",
      "Total",
      "Loss/Profit",
      "Date",
      "Status",
    ];
    const lines = visibleRows.map((row, idx) =>
      [
        idx + 1,
        row.invoice,
        row.name,
        row.total,
        row.lossOrProfit,
        row.date,
        row.status,
      ]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "loss-profit-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Loss/Profit report exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Invoice</th>
            <th>Name</th>
            <th>Total</th>
            <th>Loss/Profit</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.invoice}</td>
              <td>${row.name}</td>
              <td>${row.total}</td>
              <td>${row.lossOrProfit}</td>
              <td>${row.date}</td>
              <td>${row.status}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    `;
    const blob = new Blob([tableHtml], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "loss-profit-report.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Loss/Profit report exported as Excel.");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Loss Profit Report List
        </h1>
      </div>

      {/* Top Summary Cards */}
      <div className="p-4 sm:p-5 border-b border-slate-300 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-left">
          <p className="text-xs font-semibold text-sky-900">Loss</p>
          <p className="text-xs sm:text-sm font-bold text-sky-700 tabular-nums mt-0.5">
            {formatCurrency(summary.loss)}
          </p>
        </div>

        <div
          style={{
            backgroundColor: "var(--light)",
            borderColor: "var(--secondary)",
          }}
          className="rounded-xl border px-4 py-3 text-left"
        >
          <p className="text-xs font-semibold text-slate-800">Profit</p>
          <p
            style={{ color: "var(--primary)" }}
            className="text-xs sm:text-sm font-bold tabular-nums mt-0.5"
          >
            {formatCurrency(summary.profit)}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-left">
          <p className="text-xs font-semibold text-amber-900">Total Sale</p>
          <p className="text-xs sm:text-sm font-bold text-amber-700 tabular-nums mt-0.5">
            {summary.totalSale}
          </p>
        </div>
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="mx-4 sm:mx-5 mt-3 px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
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

      {/* Filter & Export Toolbar */}
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-600">Show</span>
            <select
              aria-label="Show entries"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className={`select select-bordered select-sm h-9 min-h-9 w-20 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-stretch w-full sm:w-56 min-w-0">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search..."
              aria-label="Search loss profit report"
              className={`input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none border-r-0 bg-white text-xs text-slate-700 placeholder:text-slate-400 ${INPUT_BORDER}`}
            />
            <button
              type="button"
              aria-label="Search"
              style={{ backgroundColor: "var(--primary)" }}
              className="w-9 h-9 rounded-r-md flex items-center justify-center text-white hover:opacity-95 transition cursor-pointer shrink-0"
            >
              <FiSearch className="text-sm" />
            </button>
          </div>

          <select
            aria-label="Filter by period"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className={`select select-bordered select-sm h-9 min-h-9 w-full sm:w-32 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
          >
            {PERIOD_OPTIONS.map((period) => (
              <option key={period} value={period}>
                {period}
              </option>
            ))}
          </select>
        </div>

        {/* Export & Print Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export CSV"
            aria-label="Export CSV"
            className="btn btn-sm h-8 min-h-8 px-2.5 rounded-md border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-[11px] font-semibold"
          >
            <FaFileCsv className="text-sm" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            title="Export Excel"
            aria-label="Export Excel"
            className="btn btn-sm h-8 min-h-8 px-2.5 rounded-md border border-emerald-700 bg-emerald-700 hover:bg-emerald-800 text-white text-xs"
          >
            <FaFileExcel className="text-sm" />
          </button>

          <button
            type="button"
            onClick={handlePrint}
            title="Print Report"
            aria-label="Print Report"
            className="btn btn-sm h-8 min-h-8 px-2.5 rounded-md border border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-700 text-xs"
          >
            <FiPrinter className="text-sm" />
          </button>
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
              <th className="py-3 pl-4 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Invoice
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Name
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Total
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Loss/Profit
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Date
              </th>
              <th className="py-3 pr-4 text-left">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No loss/profit report records found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, index) => {
                const isLoss = Number(item.lossOrProfit) < 0;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2.5 pl-4 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-2.5 text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.invoice}
                    </td>
                    <td className="py-2.5 text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.name || ""}
                    </td>
                    <td className="py-2.5 text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.total)}
                    </td>
                    <td
                      className={`py-2.5 font-semibold tabular-nums whitespace-nowrap border-r border-slate-200 ${
                        isLoss ? "text-rose-500" : "text-emerald-600"
                      }`}
                    >
                      {formatCurrency(item.lossOrProfit)}
                    </td>
                    <td className="py-2.5 text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.date}
                    </td>
                    <td
                      className={`py-2.5 pr-4 font-semibold whitespace-nowrap ${getStatusTextClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
        {visibleRows.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No loss/profit report records found.
          </div>
        ) : (
          visibleRows.map((item, index) => {
            const isLoss = Number(item.lossOrProfit) < 0;
            return (
              <div key={item.id} className="p-4 bg-white space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • Invoice #{item.invoice}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.name ? `${item.name} • ` : ""}
                      {item.date}
                    </p>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <p
                      className={`font-bold text-xs ${
                        isLoss ? "text-rose-500" : "text-emerald-600"
                      }`}
                    >
                      {formatCurrency(item.lossOrProfit)}
                    </p>
                    <span
                      className={`text-[11px] font-semibold ${getStatusTextClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-slate-100 text-[11px] text-slate-600 tabular-nums">
                  Total: <strong className="text-slate-800">{formatCurrency(item.total)}</strong>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/80 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleRows.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredRows.length}</strong>{" "}
          entries
        </span>
        <div className="flex flex-wrap items-center gap-4 tabular-nums font-semibold text-slate-800">
          <span>
            Loss:{" "}
            <span className="text-rose-600">
              {formatCurrency(summary.loss)}
            </span>
          </span>
          <span>
            Profit:{" "}
            <span style={{ color: "var(--primary)" }}>
              {formatCurrency(summary.profit)}
            </span>
          </span>
          <span>
            Total:{" "}
            <span className="text-slate-900">
              {formatCurrency(summary.totalAmount)}
            </span>
          </span>
        </div>
      </div>
    </motion.div>
  );
}