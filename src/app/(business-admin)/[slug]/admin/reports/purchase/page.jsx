"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiPrinter } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const PERIOD_OPTIONS = ["Today", "This Week", "This Month", "All Time"];

const INITIAL_PURCHASE_ROWS = [
  {
    id: 1,
    invoiceNo: "PUR-2026-0201",
    partyName: "Square Pharma Distributor",
    totalAmount: 18500,
    discountAmount: 500,
    paidAmount: 15000,
    dueAmount: 3000,
    paymentType: "Bank Transfer",
    saleDate: "01 Dec, 2026",
    period: "Today",
  },
  {
    id: 2,
    invoiceNo: "PUR-2026-0202",
    partyName: "Beximco Medical Supply",
    totalAmount: 9200,
    discountAmount: 200,
    paidAmount: 9000,
    dueAmount: 0,
    paymentType: "Cash",
    saleDate: "01 Dec, 2026",
    period: "Today",
  },
  {
    id: 3,
    invoiceNo: "PUR-2026-0195",
    partyName: "Incepta Wholesale Hub",
    totalAmount: 14000,
    discountAmount: 0,
    paidAmount: 10000,
    dueAmount: 4000,
    paymentType: "bKash",
    saleDate: "27 Nov, 2026",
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

export default function PurchaseReportListPage() {
  const [purchaseRows] = useState(INITIAL_PURCHASE_ROWS);
  const [searchText, setSearchText] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("Today");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return purchaseRows.filter((item) => {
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
        item.partyName.toLowerCase().includes(q) ||
        String(item.totalAmount).toLowerCase().includes(q) ||
        String(item.discountAmount).toLowerCase().includes(q) ||
        String(item.paidAmount).toLowerCase().includes(q) ||
        String(item.dueAmount).toLowerCase().includes(q) ||
        item.paymentType.toLowerCase().includes(q) ||
        item.saleDate.toLowerCase().includes(q)
      );
    });
  }, [purchaseRows, searchText, selectedPeriod]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const summaryTotals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        acc.totalPurchase += Number(row.totalAmount) || 0;
        acc.discount += Number(row.discountAmount) || 0;
        acc.paid += Number(row.paidAmount) || 0;
        acc.due += Number(row.dueAmount) || 0;
        return acc;
      },
      { totalPurchase: 0, discount: 0, paid: 0, due: 0 }
    );
  }, [visibleRows]);

  const handleExportCsv = () => {
    const headers = [
      "SL.",
      "Invoice No",
      "Party Name",
      "Total Amount",
      "Discount Amount",
      "Paid Amount",
      "Due Amount",
      "Payment Type",
      "Sale Date",
    ];
    const lines = visibleRows.map((row, idx) =>
      [
        idx + 1,
        row.invoiceNo,
        row.partyName,
        row.totalAmount,
        row.discountAmount,
        row.paidAmount,
        row.dueAmount,
        row.paymentType,
        row.saleDate,
      ]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "purchase-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Purchase report exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Invoice No</th>
            <th>Party Name</th>
            <th>Total Amount</th>
            <th>Discount Amount</th>
            <th>Paid Amount</th>
            <th>Due Amount</th>
            <th>Payment Type</th>
            <th>Sale Date</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.invoiceNo}</td>
              <td>${row.partyName}</td>
              <td>${row.totalAmount}</td>
              <td>${row.discountAmount}</td>
              <td>${row.paidAmount}</td>
              <td>${row.dueAmount}</td>
              <td>${row.paymentType}</td>
              <td>${row.saleDate}</td>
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
    link.setAttribute("download", "purchase-report.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Purchase report exported as Excel.");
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
            className="w-full sm:w-44 rounded-xl border px-4 py-3 text-left"
          >
            <p className="text-xs font-semibold text-slate-800">
              Total Purchase
            </p>
            <p
              style={{ color: "var(--primary)" }}
              className="text-sm font-bold tabular-nums mt-0.5"
            >
              {formatCurrency(summaryTotals.totalPurchase)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Purchase Report List Card */}
      <div className="w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Purchase Report List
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
                aria-label="Search purchase report"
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
                  Party Name
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Total Amount
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Discount Amount
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Paid Amount
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Due Amount
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Payment Type
                </th>
                <th className="py-3 pr-4 text-left">Sale Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-xs text-slate-400"
                  >
                    No purchase report records found.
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
                    <td className="py-3 text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.partyName}
                    </td>
                    <td className="py-3 font-semibold text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.totalAmount)}
                    </td>
                    <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.discountAmount)}
                    </td>
                    <td className="py-3 text-emerald-700 font-medium tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.paidAmount)}
                    </td>
                    <td
                      className={`py-3 font-medium tabular-nums whitespace-nowrap border-r border-slate-200 ${
                        Number(item.dueAmount) > 0
                          ? "text-rose-600"
                          : "text-slate-600"
                      }`}
                    >
                      {formatCurrency(item.dueAmount)}
                    </td>
                    <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.paymentType}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 whitespace-nowrap">
                      {item.saleDate}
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
              No purchase report records found.
            </div>
          ) : (
            visibleRows.map((item, index) => (
              <div key={item.id} className="p-4 bg-white space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.partyName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate tabular-nums">
                      {item.invoiceNo} • {item.paymentType} • {item.saleDate}
                    </p>
                  </div>

                  <p
                    style={{ color: "var(--primary)" }}
                    className="font-bold text-sm tabular-nums shrink-0"
                  >
                    {formatCurrency(item.totalAmount)}
                  </p>
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className="text-slate-600">
                    Disc: {formatCurrency(item.discountAmount)} • Paid:{" "}
                    <strong className="text-emerald-700">
                      {formatCurrency(item.paidAmount)}
                    </strong>
                  </span>
                  <span
                    className={
                      Number(item.dueAmount) > 0
                        ? "text-rose-600 font-semibold"
                        : "text-slate-500"
                    }
                  >
                    Due: {formatCurrency(item.dueAmount)}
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
              Paid:{" "}
              <span className="text-emerald-700">
                {formatCurrency(summaryTotals.paid)}
              </span>
            </span>
            <span>
              Due:{" "}
              <span className="text-rose-600">
                {formatCurrency(summaryTotals.due)}
              </span>
            </span>
            <span>
              Total:{" "}
              <span style={{ color: "var(--primary)" }}>
                {formatCurrency(summaryTotals.totalPurchase)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}