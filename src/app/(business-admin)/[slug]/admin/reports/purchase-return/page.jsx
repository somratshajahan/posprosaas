"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiPrinter } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const PERIOD_OPTIONS = ["Today", "This Week", "This Month", "All Time"];

const INITIAL_RETURN_ROWS = [
  {
    id: 1,
    invoiceNo: "PR-2026-0031",
    date: "01 Dec, 2026",
    name: "Square Pharma Distributor",
    total: 4200,
    paid: 4200,
    returnAmount: 950,
    period: "Today",
  },
  {
    id: 2,
    invoiceNo: "PR-2026-0032",
    date: "01 Dec, 2026",
    name: "Beximco Medical Supply",
    total: 2800,
    paid: 2000,
    returnAmount: 600,
    period: "Today",
  },
  {
    id: 3,
    invoiceNo: "PR-2026-0028",
    date: "26 Nov, 2026",
    name: "Incepta Wholesale Hub",
    total: 5500,
    paid: 5500,
    returnAmount: 1250,
    period: "This Month",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

const formatCurrency = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

export default function PurchaseReturnReportListPage() {
  const [returnRows] = useState(INITIAL_RETURN_ROWS);
  const [searchText, setSearchText] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("Today");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return returnRows.filter((item) => {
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
        item.invoiceNo.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        String(item.total).toLowerCase().includes(q) ||
        String(item.paid).toLowerCase().includes(q) ||
        String(item.returnAmount).toLowerCase().includes(q)
      );
    });
  }, [returnRows, searchText, selectedPeriod]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const summaryTotals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        acc.total += Number(row.total) || 0;
        acc.paid += Number(row.paid) || 0;
        acc.returnAmount += Number(row.returnAmount) || 0;
        return acc;
      },
      { total: 0, paid: 0, returnAmount: 0 }
    );
  }, [visibleRows]);

  const handleExportCsv = () => {
    const headers = [
      "SL.",
      "Invoice No",
      "Date",
      "Name",
      "Total",
      "Paid",
      "Return Amount",
    ];
    const lines = visibleRows.map((row, idx) =>
      [
        idx + 1,
        row.invoiceNo,
        row.date,
        row.name,
        row.total,
        row.paid,
        row.returnAmount,
      ]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "purchase-return-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Purchase return report exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Invoice No</th>
            <th>Date</th>
            <th>Name</th>
            <th>Total</th>
            <th>Paid</th>
            <th>Return Amount</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.invoiceNo}</td>
              <td>${row.date}</td>
              <td>${row.name}</td>
              <td>${row.total}</td>
              <td>${row.paid}</td>
              <td>${row.returnAmount}</td>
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
    link.setAttribute("download", "purchase-return-report.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Purchase return report exported as Excel.");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full space-y-4 text-xs"
    >
      {/* Top Summary Card */}
      <div className="w-full bg-white border border-slate-300 rounded-xl shadow-2xs p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div
            style={{
              backgroundColor: "var(--light)",
              borderColor: "var(--secondary)",
            }}
            className="w-full sm:w-48 rounded-xl border px-4 py-3 text-left"
          >
            <p className="text-xs font-semibold text-slate-800">
              Total Purchase Return
            </p>
            <p
              style={{ color: "var(--primary)" }}
              className="text-sm font-bold tabular-nums mt-0.5"
            >
              {formatCurrency(summaryTotals.returnAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Purchase Return Report List Card */}
      <div className="w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Purchase Return Report List
          </h1>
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
                aria-label="Search purchase return report"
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
                  Invoice No
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Date
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Name
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Total
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Paid
                </th>
                <th className="py-3 pr-4 text-left">Return Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-xs text-slate-400"
                  >
                    No purchase return report records found.
                  </td>
                </tr>
              ) : (
                visibleRows.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-4 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3 font-medium text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.invoiceNo}
                    </td>
                    <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.date}
                    </td>
                    <td className="py-3 text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3 text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.total)}
                    </td>
                    <td className="py-3 text-emerald-700 font-medium tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.paid)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-rose-600 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.returnAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List View (< md) */}
        <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
          {visibleRows.length === 0 ? (
            <div className="py-12 px-4 text-center text-xs text-slate-400">
              No purchase return report records found.
            </div>
          ) : (
            visibleRows.map((item, index) => (
              <div key={item.id} className="p-4 bg-white space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate tabular-nums">
                      {item.invoiceNo} • {item.date}
                    </p>
                  </div>

                  <p className="font-bold text-sm text-rose-600 tabular-nums shrink-0">
                    {formatCurrency(item.returnAmount)}
                  </p>
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600 tabular-nums">
                  <span>Total: {formatCurrency(item.total)}</span>
                  <span>
                    Paid:{" "}
                    <strong className="text-emerald-700">
                      {formatCurrency(item.paid)}
                    </strong>
                  </span>
                </div>
              </div>
            ))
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
              Total:{" "}
              <span className="text-slate-900">
                {formatCurrency(summaryTotals.total)}
              </span>
            </span>
            <span>
              Paid:{" "}
              <span className="text-emerald-700">
                {formatCurrency(summaryTotals.paid)}
              </span>
            </span>
            <span>
              Return:{" "}
              <span style={{ color: "var(--primary)" }}>
                {formatCurrency(summaryTotals.returnAmount)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}