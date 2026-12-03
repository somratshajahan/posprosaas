"use client";

import { formatMoney, formatNumber } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiPrinter } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const INITIAL_CURRENT_STOCK = [
  { id: 1, product: "Velkin", cost: 472.5, qty: 1016, sale: 427.14 },
  { id: 2, product: "Vitalzin", cost: 490.35, qty: 898, sale: 529.5 },
  { id: 3, product: "Bizoran", cost: 645, qty: 799, sale: 684 },
  { id: 4, product: "Elvive", cost: 375, qty: 699, sale: 345 },
  { id: 5, product: "Coralcal DX", cost: 590, qty: 592, sale: 625.4 },
  { id: 6, product: "Precare", cost: 157.5, qty: 380, sale: 270 },
  { id: 7, product: "Paracetamol", cost: 712.5, qty: 440, sale: 1638.75 },
  { id: 8, product: "Curafin", cost: 509.6, qty: 337, sale: 942.76 },
  { id: 9, product: "Avaspray", cost: 434.7, qty: 424, sale: 831.6 },
  { id: 10, product: "Dupabaston", cost: 534.54, qty: 280, sale: 847.11 },
  { id: 11, product: "Omeprazole", cost: 480.9, qty: 498, sale: 1007.6 },
  { id: 12, product: "Floriz", cost: 224, qty: 100, sale: 400 },
  { id: 13, product: "Megenox", cost: 322, qty: 220, sale: 420 },
  { id: 14, product: "Ostocal D", cost: 400, qty: 500, sale: 512 },
  { id: 15, product: "Norix", cost: 537.5, qty: 131, sale: 950 },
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

const formatQty = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatNumber(safe);
};

export default function CurrentStockReportPage() {
  const [stockRows] = useState(INITIAL_CURRENT_STOCK);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  const enrichedRows = useMemo(() => {
    return stockRows.map((item) => {
      const qty = Number(item.qty) || 0;
      const cost = Number(item.cost) || 0;
      const sale = Number(item.sale) || 0;
      const stockValue = Number((qty * cost).toFixed(2));
      return {
        ...item,
        qty,
        cost,
        sale,
        stockValue,
      };
    });
  }, [stockRows]);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return enrichedRows;
    return enrichedRows.filter(
      (item) =>
        item.product.toLowerCase().includes(q) ||
        String(item.cost).toLowerCase().includes(q) ||
        String(item.qty).toLowerCase().includes(q) ||
        String(item.sale).toLowerCase().includes(q) ||
        String(item.stockValue).toLowerCase().includes(q)
    );
  }, [enrichedRows, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        acc.totalQuantity += row.qty;
        acc.totalStockValue = Number(
          (acc.totalStockValue + row.stockValue).toFixed(2)
        );
        return acc;
      },
      { totalQuantity: 0, totalStockValue: 0 }
    );
  }, [visibleRows]);

  const handleExportCsv = () => {
    const headers = [
      "SL.",
      "Product",
      "Cost",
      "Qty",
      "Sale",
      "Stock Value",
    ];
    const lines = visibleRows.map((row, idx) =>
      [idx + 1, row.product, row.cost, row.qty, row.sale, row.stockValue]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "current-stock-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Current stock report exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Product</th>
            <th>Cost</th>
            <th>Qty</th>
            <th>Sale</th>
            <th>Stock Value</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.product}</td>
              <td>${row.cost}</td>
              <td>${row.qty}</td>
              <td>${row.sale}</td>
              <td>${row.stockValue}</td>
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
    link.setAttribute("download", "current-stock-report.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Current stock report exported as Excel.");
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
      {/* Top Summary Cards */}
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
              Total Quantity
            </p>
            <p
              style={{ color: "var(--primary)" }}
              className="text-sm font-bold tabular-nums mt-0.5"
            >
              {formatQty(totals.totalQuantity)}
            </p>
          </div>

          <div className="w-full sm:w-52 rounded-xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-left">
            <p className="text-xs font-semibold text-slate-800">
              Total Stock Value
            </p>
            <p className="text-sm font-bold text-sky-700 tabular-nums mt-0.5">
              {formatCurrency(totals.totalStockValue)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Current Stock Report Card */}
      <div className="w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Current Stock Report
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
                aria-label="Search current stock"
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
                  Product
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Cost
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Qty
                </th>
                <th className="py-3 text-left border-r border-slate-200">
                  Sale
                </th>
                <th className="py-3 pr-4 text-right">Stock Value</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs text-slate-400"
                  >
                    No stock records found.
                  </td>
                </tr>
              ) : (
                visibleRows.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2.5 pl-4 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-2.5 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.product}
                    </td>
                    <td className="py-2.5 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.cost)}
                    </td>
                    <td
                      className={`py-2.5 font-semibold tabular-nums whitespace-nowrap border-r border-slate-200 ${
                        item.qty <= 150 ? "text-rose-500" : "text-emerald-600"
                      }`}
                    >
                      {formatQty(item.qty)}
                    </td>
                    <td className="py-2.5 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.sale)}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.stockValue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {visibleRows.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 border-t border-slate-300 text-xs font-bold text-slate-800">
                  <td
                    colSpan={3}
                    className="py-3 pl-4 text-right border-r border-slate-200"
                  >
                    Total Quantity
                  </td>
                  <td
                    style={{ color: "var(--primary)" }}
                    className="py-3 tabular-nums border-r border-slate-200"
                  >
                    {formatQty(totals.totalQuantity)}
                  </td>
                  <td
                    colSpan={2}
                    className="py-3 pr-4 text-right tabular-nums"
                  >
                    Total Stock Value:{" "}
                    <span style={{ color: "var(--primary)" }}>
                      {formatCurrency(totals.totalStockValue)}
                    </span>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Mobile Card List View (< md) */}
        <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
          {visibleRows.length === 0 ? (
            <div className="py-12 px-4 text-center text-xs text-slate-400">
              No stock records found.
            </div>
          ) : (
            visibleRows.map((item, index) => (
              <div key={item.id} className="p-4 bg-white space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.product}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      Cost: {formatCurrency(item.cost)} • Sale:{" "}
                      {formatCurrency(item.sale)}
                    </p>
                  </div>

                  <p
                    className={`font-bold text-xs tabular-nums shrink-0 ${
                      item.qty <= 150 ? "text-rose-500" : "text-emerald-600"
                    }`}
                  >
                    Qty: {formatQty(item.qty)}
                  </p>
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className="text-slate-600">Stock Value:</span>
                  <span
                    style={{ color: "var(--primary)" }}
                    className="font-bold text-xs"
                  >
                    {formatCurrency(item.stockValue)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

       
      </div>
    </motion.div>
  );
}