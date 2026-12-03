"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiPrinter } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const INITIAL_SUPPLIER_DUE = [
  {
    id: 1,
    name: "Jahirul Alam",
    email: "jahirul@mail.com",
    phone: "01633004455",
    type: "Supplier",
    dueAmount: 12511.08,
  },
  {
    id: 2,
    name: "Tariqul Islam",
    email: "tariqul@mail.com",
    phone: "01811002233",
    type: "Supplier",
    dueAmount: 656077.5,
  },
  {
    id: 3,
    name: "Marzia Rahman",
    email: "marzia@mail.com",
    phone: "01799001122",
    type: "Supplier",
    dueAmount: 3300,
  },
  {
    id: 4,
    name: "Sahidul Islam",
    email: "hasyl@mailinator.com",
    phone: "01346546132",
    type: "Supplier",
    dueAmount: 2100,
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

export default function SupplierDueListPage() {
  const [supplierRows] = useState(INITIAL_SUPPLIER_DUE);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return supplierRows;
    return supplierRows.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        String(item.dueAmount).toLowerCase().includes(q)
    );
  }, [supplierRows, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const totalDueAmount = useMemo(
    () =>
      visibleRows.reduce(
        (sum, row) => Number((sum + (Number(row.dueAmount) || 0)).toFixed(2)),
        0
      ),
    [visibleRows]
  );

  const handleExportCsv = () => {
    const headers = ["SL.", "Name", "Email", "Phone", "Type", "Due Amount"];
    const lines = visibleRows.map((row, idx) =>
      [idx + 1, row.name, row.email, row.phone, row.type, row.dueAmount]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "supplier-due-list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Supplier due list exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Type</th>
            <th>Due Amount</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.name}</td>
              <td>${row.email}</td>
              <td>${row.phone}</td>
              <td>${row.type}</td>
              <td>${row.dueAmount}</td>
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
    link.setAttribute("download", "supplier-due-list.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Supplier due list exported as Excel.");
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
            <p className="text-xs font-semibold text-slate-800">Total Due</p>
            <p
              style={{ color: "var(--primary)" }}
              className="text-sm font-bold tabular-nums mt-0.5"
            >
              {formatCurrency(totalDueAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Supplier Due List Card */}
      <div className="w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Customer Due List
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
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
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

            <div className="flex items-stretch flex-1 sm:w-60 min-w-0">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search..."
                aria-label="Search supplier due list"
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
                  Name
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Email
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Phone
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Type
                </th>
                <th className="py-3 pr-4 text-right">Due Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs text-slate-400"
                  >
                    No supplier due records found.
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
                    <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.email}
                    </td>
                    <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.phone}
                    </td>
                    <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.type}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold text-rose-600 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.dueAmount)}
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
              No supplier due records found.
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
                      {item.phone} • {item.type}
                    </p>
                  </div>

                  <p className="font-bold text-sm text-rose-600 tabular-nums shrink-0">
                    {formatCurrency(item.dueAmount)}
                  </p>
                </div>

                <div className="pt-1.5 border-t border-slate-100 text-[11px] text-slate-600 truncate">
                  Email: {item.email}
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
          <span className="font-semibold text-slate-800 tabular-nums">
            Total Due:{" "}
            <span className="text-rose-600">
              {formatCurrency(totalDueAmount)}
            </span>
          </span>
        </div>
      </div>
    </motion.div>
  );
}