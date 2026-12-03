"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiPrinter, FiX, FiUser } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const PARTY_TYPE_OPTIONS = ["All Party", "Wholesaler", "Customer", "Dealer"];

const INITIAL_CUSTOMER_LEDGER = [
  {
    id: 1,
    customerName: "Abdul Kader",
    phone: "01899887766",
    type: "Wholesaler",
    totalSales: 0,
    amount: 0,
    paid: 0,
    totalSaleDue: 0,
  },
  {
    id: 2,
    customerName: "Samiul Haque",
    phone: "01755667788",
    type: "Customer",
    totalSales: 0,
    amount: 0,
    paid: 0,
    totalSaleDue: 0,
  },
  {
    id: 3,
    customerName: "Fahim Rahman",
    phone: "01522223333",
    type: "Dealer",
    totalSales: 1,
    amount: 934.5,
    paid: 0,
    totalSaleDue: 934.5,
  },
  {
    id: 4,
    customerName: "Nipa Islam",
    phone: "01911223344",
    type: "Wholesaler",
    totalSales: 1,
    amount: 1537.8,
    paid: 1537.8,
    totalSaleDue: 0,
  },
  {
    id: 5,
    customerName: "Rakib Hasan",
    phone: "01333334444",
    type: "Customer",
    totalSales: 0,
    amount: 0,
    paid: 0,
    totalSaleDue: 0,
  },
  {
    id: 6,
    customerName: "Mohammad Ali",
    phone: "01823456789",
    type: "Dealer",
    totalSales: 1,
    amount: 3010,
    paid: 2588,
    totalSaleDue: 422,
  },
  {
    id: 7,
    customerName: "Karim Uddin",
    phone: "01987654321",
    type: "Wholesaler",
    totalSales: 0,
    amount: 0,
    paid: 0,
    totalSaleDue: 0,
  },
  {
    id: 8,
    customerName: "Aminul Hoque",
    phone: "01745612345",
    type: "Customer",
    totalSales: 0,
    amount: 0,
    paid: 0,
    totalSaleDue: 0,
  },
  {
    id: 9,
    customerName: "John Doe",
    phone: "01564654666",
    type: "Dealer",
    totalSales: 0,
    amount: 0,
    paid: 0,
    totalSaleDue: 0,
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

export default function CustomerLedgerPage() {
  const [ledgerRows] = useState(INITIAL_CUSTOMER_LEDGER);
  const [searchText, setSearchText] = useState("");
  const [selectedPartyType, setSelectedPartyType] = useState("All Party");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");
  const [activeCustomer, setActiveCustomer] = useState(null);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return ledgerRows.filter((item) => {
      if (
        selectedPartyType !== "All Party" &&
        item.type.toLowerCase() !== selectedPartyType.toLowerCase()
      ) {
        return false;
      }

      if (!q) return true;
      return (
        item.customerName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        String(item.totalSales).toLowerCase().includes(q) ||
        String(item.amount).toLowerCase().includes(q) ||
        String(item.paid).toLowerCase().includes(q) ||
        String(item.totalSaleDue).toLowerCase().includes(q)
      );
    });
  }, [ledgerRows, searchText, selectedPartyType]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        acc.totalSales += Number(row.totalSales) || 0;
        acc.amount = Number((acc.amount + (Number(row.amount) || 0)).toFixed(2));
        acc.paid = Number((acc.paid + (Number(row.paid) || 0)).toFixed(2));
        acc.due = Number(
          (acc.due + (Number(row.totalSaleDue) || 0)).toFixed(2)
        );
        return acc;
      },
      { totalSales: 0, amount: 0, paid: 0, due: 0 }
    );
  }, [visibleRows]);

  const handleExportCsv = () => {
    const headers = [
      "SL.",
      "Customer Name",
      "Phone",
      "Type",
      "Total Sales",
      "Amount",
      "Paid",
      "Total Sale Due",
    ];
    const lines = visibleRows.map((row, idx) =>
      [
        idx + 1,
        row.customerName,
        row.phone,
        row.type,
        row.totalSales,
        row.amount,
        row.paid,
        row.totalSaleDue,
      ]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "customer-ledger.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Customer ledger exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Customer Name</th>
            <th>Phone</th>
            <th>Type</th>
            <th>Total Sales</th>
            <th>Amount</th>
            <th>Paid</th>
            <th>Total Sale Due</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.customerName}</td>
              <td>${row.phone}</td>
              <td>${row.type}</td>
              <td>${row.totalSales}</td>
              <td>${row.amount}</td>
              <td>${row.paid}</td>
              <td>${row.totalSaleDue}</td>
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
    link.setAttribute("download", "customer-ledger.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Customer ledger exported as Excel.");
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
          Customer Ledger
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
              aria-label="Search customer ledger"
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
            aria-label="Filter by party type"
            value={selectedPartyType}
            onChange={(e) => setSelectedPartyType(e.target.value)}
            className={`select select-bordered select-sm h-9 min-h-9 w-full sm:w-32 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
          >
            {PARTY_TYPE_OPTIONS.map((party) => (
              <option key={party} value={party}>
                {party}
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
                Customer Name
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Phone
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Type
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Total Sales
              </th>
              <th className="py-3 text-right border-r border-slate-200">
                Amount
              </th>
              <th className="py-3 text-right border-r border-slate-200">
                Paid
              </th>
              <th className="py-3 pr-4 text-right">Total Sale Due</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No customer ledger records found.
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
                  <td className="py-3 whitespace-nowrap border-r border-slate-200">
                    <button
                      type="button"
                      onClick={() => setActiveCustomer(item)}
                      className="text-sky-600 hover:text-sky-700 hover:underline font-medium cursor-pointer text-left"
                    >
                      {item.customerName}
                    </button>
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.phone}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.type}
                  </td>
                  <td className="py-3 text-center text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.totalSales}
                  </td>
                  <td className="py-3 text-right font-medium text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {formatCurrency(item.amount)}
                  </td>
                  <td className="py-3 text-right font-medium text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {formatCurrency(item.paid)}
                  </td>
                  <td
                    className={`py-3 pr-4 text-right font-semibold tabular-nums whitespace-nowrap ${
                      Number(item.totalSaleDue) > 0
                        ? "text-rose-600"
                        : "text-slate-800"
                    }`}
                  >
                    {formatCurrency(item.totalSaleDue)}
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
            No customer ledger records found.
          </div>
        ) : (
          visibleRows.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveCustomer(item)}
                    className="font-bold text-sm text-sky-600 hover:underline truncate text-left cursor-pointer"
                  >
                    #{index + 1} • {item.customerName}
                  </button>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {item.phone} • {item.type} • Sales: {item.totalSales}
                  </p>
                </div>

                <div className="text-right shrink-0 tabular-nums">
                  <p className="font-bold text-xs text-slate-800">
                    {formatCurrency(item.amount)}
                  </p>
                  <p
                    className={`text-[11px] font-semibold ${
                      Number(item.totalSaleDue) > 0
                        ? "text-rose-600"
                        : "text-slate-500"
                    }`}
                  >
                    Due: {formatCurrency(item.totalSaleDue)}
                  </p>
                </div>
              </div>

              <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600 tabular-nums">
                <span>Paid: {formatCurrency(item.paid)}</span>
                <button
                  type="button"
                  onClick={() => setActiveCustomer(item)}
                  className="btn btn-xs border border-slate-300 bg-white rounded-md"
                >
                  View Ledger
                </button>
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
            Amount:{" "}
            <span style={{ color: "var(--primary)" }}>
              {formatCurrency(totals.amount)}
            </span>
          </span>
          <span>
            Paid:{" "}
            <span className="text-emerald-700">
              {formatCurrency(totals.paid)}
            </span>
          </span>
          <span>
            Total Due:{" "}
            <span className="text-rose-600">
              {formatCurrency(totals.due)}
            </span>
          </span>
        </div>
      </div>

      {/* Customer Ledger Detail Modal */}
      <AnimatePresence>
        {activeCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveCustomer(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white">
                <div className="flex items-center gap-2">
                  <FiUser
                    style={{ color: "var(--primary)" }}
                    className="text-sm"
                  />
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {activeCustomer.customerName} — Ledger Summary
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setActiveCustomer(null)}
                  className="btn btn-ghost btn-xs btn-square text-rose-500 hover:bg-rose-50"
                >
                  <FiX className="text-base" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-3 text-slate-700">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Phone</p>
                    <p className="font-semibold text-slate-800 tabular-nums mt-0.5">
                      {activeCustomer.phone}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Party Type</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {activeCustomer.type}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Total Sales</p>
                    <p className="font-bold text-slate-800 tabular-nums mt-0.5">
                      {activeCustomer.totalSales}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Total Amount</p>
                    <p
                      style={{ color: "var(--primary)" }}
                      className="font-bold tabular-nums mt-0.5"
                    >
                      {formatCurrency(activeCustomer.amount)}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Paid</p>
                    <p className="font-bold text-emerald-700 tabular-nums mt-0.5">
                      {formatCurrency(activeCustomer.paid)}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Total Sale Due</p>
                    <p
                      className={`font-bold tabular-nums mt-0.5 ${
                        Number(activeCustomer.totalSaleDue) > 0
                          ? "text-rose-600"
                          : "text-slate-800"
                      }`}
                    >
                      {formatCurrency(activeCustomer.totalSaleDue)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveCustomer(null)}
                    style={{
                      backgroundColor: "var(--primary)",
                      borderColor: "var(--primary)",
                    }}
                    className="btn btn-sm h-9 px-5 rounded-md border text-white font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}