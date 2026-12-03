"use client";

import { formatMoney, formatNumber } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiFileText,
  FiPrinter,
  FiX,
  FiLayers,
} from "react-icons/fi";
import { RiFileExcel2Line } from "react-icons/ri";

const INITIAL_STOCK_LIST = [
  {
    id: 1,
    product: "Velkin",
    code: "0015",
    category: "Skin Care",
    cost: 472.5,
    qty: 1018,
    sale: 427.14,
    stockValue: 481005,
  },
  {
    id: 2,
    product: "Floriz",
    code: "0004",
    category: "Heart Health",
    cost: 224,
    qty: 100,
    sale: 400,
    stockValue: 22400,
  },
  {
    id: 3,
    product: "Norix",
    code: "0001",
    category: "First Aid",
    cost: 537.5,
    qty: 131,
    sale: 950,
    stockValue: 70412.5,
  },
];

const formatCurrency = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

const formatQty = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatNumber(safe);
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function StockListPage() {
  const params = useParams();
  const slug = params?.slug;

  const [stockList] = useState(INITIAL_STOCK_LIST);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedItem, setSelectedItem] = useState(null);
  const [notice, setNotice] = useState("");

  const filteredStock = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return stockList;
    return stockList.filter(
      (item) =>
        item.product.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [stockList, searchText]);

  const visibleStock = useMemo(
    () => filteredStock.slice(0, pageSize),
    [filteredStock, pageSize]
  );

  const summary = useMemo(() => {
    const totalQuantity = visibleStock.reduce(
      (sum, item) => sum + (Number(item.qty) || 0),
      0
    );
    const totalStockValue = visibleStock.reduce(
      (sum, item) => sum + (Number(item.stockValue) || 0),
      0
    );
    return { totalQuantity, totalStockValue };
  }, [visibleStock]);

  const handleExportCsv = () => {
    const headers = [
      "SL",
      "Product",
      "Code",
      "Category",
      "Cost",
      "Qty",
      "Sale",
      "Stock Value",
    ];
    const rows = visibleStock.map((item, idx) => [
      idx + 1,
      `"${item.product}"`,
      `"${item.code}"`,
      `"${item.category}"`,
      item.cost,
      item.qty,
      item.sale,
      item.stockValue,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `${slug || "store"}-stock-list.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setNotice("Stock list exported successfully.");
  };

  const handlePrint = () => {
    setNotice("Preparing stock list for print...");
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full space-y-3.5 text-xs"
    >
      {/* Top Summary Cards */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-36 rounded-xl bg-emerald-100/80 border border-emerald-200/80 px-4 py-2.5">
            <p className="text-xs font-semibold text-slate-800">
              Total Quantity
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
              {formatQty(summary.totalQuantity)}
            </p>
          </div>

          <div
            style={{
              backgroundColor: "var(--light)",
              borderColor: "var(--secondary)",
            }}
            className="min-w-40 rounded-xl border px-4 py-2.5"
          >
            <p className="text-xs font-semibold text-slate-800">Stock Value</p>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
              {formatCurrency(summary.totalStockValue)}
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

      {/* Main Stock List Container */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-2">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Stock List
          </h1>
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
          >
            {visibleStock.length} Items
          </span>
        </div>

        {/* Filter, Search & Export Toolbar */}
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

            <div className="flex items-stretch flex-1 sm:w-64 min-w-0">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search..."
                aria-label="Search stock list"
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

          <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              title="Export CSV"
              aria-label="Export CSV"
              className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-emerald-600 transition cursor-pointer"
            >
              <FiFileText className="text-sm" />
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              title="Export Excel"
              aria-label="Export Excel"
              className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-green-700 transition cursor-pointer"
            >
              <RiFileExcel2Line className="text-base" />
            </button>

            <button
              type="button"
              onClick={handlePrint}
              title="Print Stock List"
              aria-label="Print Stock List"
              style={{ color: "var(--primary)" }}
              className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center transition cursor-pointer"
            >
              <FiPrinter className="text-sm" />
            </button>
          </div>
        </div>

        {/* Tablet & Desktop Table */}
        <div className="hidden md:block overflow-x-auto border-t border-slate-200">
          <table className="table table-sm w-full">
            <thead>
              <tr className="bg-slate-100/80 text-slate-800 border-b border-slate-200 text-xs font-semibold">
                <th className="py-3 pl-4 w-14 text-left">SL.</th>
                <th className="py-3 text-center">Product</th>
                <th className="py-3 text-left">Cost</th>
                <th className="py-3 text-center">Qty</th>
                <th className="py-3 text-left">Sale</th>
                <th className="py-3 pr-4 text-right">Stock Value</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {visibleStock.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-xs text-slate-400"
                  >
                    No stock items found.
                  </td>
                </tr>
              ) : (
                visibleStock.map((item, index) => {
                  const isLowQty = Number(item.qty) < 150;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/75 transition-colors"
                    >
                      <td className="py-3.5 pl-4 font-medium text-slate-700 tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3.5 text-center font-medium whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          style={{ color: "var(--primary)" }}
                          className="hover:underline font-medium cursor-pointer"
                        >
                          {item.product}
                        </button>
                      </td>
                      <td className="py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.cost)}
                      </td>
                      <td
                        className={`py-3.5 text-center font-bold tabular-nums whitespace-nowrap ${
                          isLowQty ? "text-rose-600" : "text-emerald-600"
                        }`}
                      >
                        {formatQty(item.qty)}
                      </td>
                      <td className="py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.sale)}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-medium text-slate-800 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.stockValue)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/50 text-xs text-slate-800">
                <td colSpan={4} />
                <td className="py-3 font-bold text-slate-800 whitespace-nowrap">
                  Total Stock Value :
                </td>
                <td className="py-3 pr-4 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                  {formatCurrency(summary.totalStockValue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
          {visibleStock.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-slate-400">
              No stock items found.
            </div>
          ) : (
            visibleStock.map((item, index) => {
              const isLowQty = Number(item.qty) < 150;
              return (
                <div key={item.id} className="p-4 bg-white space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      style={{ color: "var(--primary)" }}
                      className="font-bold text-sm hover:underline cursor-pointer"
                    >
                      #{index + 1} • {item.product}
                    </button>
                    <span
                      className={`font-bold tabular-nums ${
                        isLowQty ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      Qty: {formatQty(item.qty)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-200/80">
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        Cost
                      </span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        {formatCurrency(item.cost)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        Sale
                      </span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        {formatCurrency(item.sale)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 block">
                        Stock Value
                      </span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatCurrency(item.stockValue)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {visibleStock.length > 0 && (
            <div className="px-4 py-3 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-900">
              <span>Total Stock Value :</span>
              <span className="tabular-nums">
                {formatCurrency(summary.totalStockValue)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Product Stock Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="px-4 py-3 flex items-center justify-between border-b border-slate-200/70"
              >
                <div className="flex items-center gap-2">
                  <FiLayers className="text-sm" />
                  <h2 className="text-sm font-bold">
                    {selectedItem.product} — Stock Summary
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelectedItem(null)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-2.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Product Code:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedItem.code}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-medium">{selectedItem.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Unit Cost:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedItem.cost)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sale Price:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedItem.sale)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Available Qty:</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatQty(selectedItem.qty)}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-1 border-t border-slate-100">
                  <span className="font-bold text-slate-900">Stock Value:</span>
                  <span
                    style={{ color: "var(--primary)" }}
                    className="font-extrabold tabular-nums"
                  >
                    {formatCurrency(selectedItem.stockValue)}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
