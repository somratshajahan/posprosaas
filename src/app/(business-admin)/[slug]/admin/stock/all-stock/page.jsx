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
  FiPackage,
} from "react-icons/fi";
import { RiFileExcel2Line } from "react-icons/ri";

const INITIAL_STOCK = [
  {
    id: 1,
    product: "Velkin",
    batch: "VK101",
    cost: 472.5,
    qty: 1018,
    sale: 427.14,
  },
  {
    id: 2,
    product: "Vitalzin",
    batch: "VZ204",
    cost: 490.35,
    qty: 898,
    sale: 529.5,
  },
  {
    id: 3,
    product: "Bizoran",
    batch: "BZ901",
    cost: 645000,
    qty: 799,
    sale: 684000,
  },
  {
    id: 4,
    product: "Elvive",
    batch: "OZ452",
    cost: 375,
    qty: 699,
    sale: 345,
  },
  {
    id: 5,
    product: "Coralcal DX",
    batch: "CC510",
    cost: 590,
    qty: 592,
    sale: 625.4,
  },
  {
    id: 6,
    product: "Precare",
    batch: "NSP55",
    cost: 157.5,
    qty: 380,
    sale: 270,
  },
  {
    id: 7,
    product: "Paracetamol",
    batch: "PL454",
    cost: 712.5,
    qty: 440,
    sale: 1638.75,
  },
  {
    id: 8,
    product: "Curafin",
    batch: "AX453",
    cost: 509.6,
    qty: 337,
    sale: 942.76,
  },
  {
    id: 9,
    product: "Avaxpray",
    batch: "LC873",
    cost: 434.7,
    qty: 424,
    sale: 831.6,
  },
  {
    id: 10,
    product: "Dupabaston",
    batch: "COL877",
    cost: 534.54,
    qty: 280,
    sale: 847.11,
  },
  {
    id: 11,
    product: "Omeprazole",
    batch: "OZ456",
    cost: 480.9,
    qty: 498,
    sale: 1007.6,
  },
  {
    id: 12,
    product: "Floriz",
    batch: "C110",
    cost: 224,
    qty: 100,
    sale: 400,
  },
  {
    id: 13,
    product: "Megenox",
    batch: "M321",
    cost: 322,
    qty: 220,
    sale: 420,
  },
  {
    id: 14,
    product: "Ostocal D",
    batch: "B012",
    cost: 400,
    qty: 500,
    sale: 512,
  },
  {
    id: 15,
    product: "Norix",
    batch: "A001",
    cost: 537.5,
    qty: 131,
    sale: 950,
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

export default function StockListPage() {
  const params = useParams();
  const slug = params?.slug;

  const [stockItems] = useState(INITIAL_STOCK);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(50);
  const [selectedItem, setSelectedItem] = useState(null);
  const [notice, setNotice] = useState("");

  const enrichedItems = useMemo(
    () =>
      stockItems.map((item) => ({
        ...item,
        stockValue: Number(item.cost || 0) * Number(item.qty || 0),
      })),
    [stockItems]
  );

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return enrichedItems;
    return enrichedItems.filter(
      (item) =>
        item.product.toLowerCase().includes(q) ||
        item.batch.toLowerCase().includes(q) ||
        String(item.cost).includes(q) ||
        String(item.qty).includes(q) ||
        String(item.sale).includes(q)
    );
  }, [enrichedItems, searchText]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, pageSize),
    [filteredItems, pageSize]
  );

  const totalQuantity = useMemo(
    () =>
      visibleItems.reduce((sum, item) => sum + Number(item.qty || 0), 0),
    [visibleItems]
  );

  const totalStockValue = useMemo(
    () =>
      visibleItems.reduce((sum, item) => sum + Number(item.stockValue || 0), 0),
    [visibleItems]
  );

  const handleExportCsv = () => {
    const headers = ["SL", "Product", "Cost", "Qty", "Sale", "Stock Value"];
    const rows = visibleItems.map((item, idx) => [
      idx + 1,
      `"${item.product}"`,
      item.cost,
      item.qty,
      item.sale,
      item.stockValue.toFixed(2),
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
    setNotice("Preparing stock report for print...");
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full space-y-3"
    >
      {/* Top Summary Badges Matching Screenshot */}
      <div className="flex flex-wrap items-center gap-3">
        <div
          style={{
            backgroundColor: "var(--light)",
            borderColor: "var(--secondary)",
          }}
          className="border rounded-md px-3.5 py-2 min-w-36"
        >
          <p
            style={{ color: "var(--primary)" }}
            className="text-xs font-bold leading-tight"
          >
            Total Quantity
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-0.5 tabular-nums">
            {formatQty(totalQuantity)}
          </p>
        </div>

        <div className="bg-sky-100/80 border border-sky-200 rounded-md px-3.5 py-2 min-w-44">
          <p className="text-xs font-bold text-sky-900 leading-tight">
            Stock Value
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-0.5 tabular-nums">
            {formatCurrency(totalStockValue)}
          </p>
        </div>
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
          }}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2"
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

      {/* Main Stock List Card */}
      <div className="w-full max-w-full bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden">
        {/* Card Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Stock List
          </h1>
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
          >
            {filteredItems.length} Items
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
                className="select select-bordered select-sm h-9 min-h-9 w-20 rounded-md bg-white border border-slate-300 text-xs text-slate-700 font-medium focus:outline-none focus:border-[var(--primary)]"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <div className="flex items-stretch flex-1 sm:w-72 min-w-0">
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search..."
                aria-label="Search stock products"
                className="input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border border-slate-300 border-r-0 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)]"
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

          {/* Right Action Icons (CSV, Excel, Print) */}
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

        {/* Tablet & Desktop Stock Table View */}
        <div className="hidden md:block overflow-x-auto border-t border-slate-200">
          <table className="table table-sm w-full">
            <thead>
              <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 text-xs font-semibold">
                <th className="py-3 pl-4 w-14">SL.</th>
                <th className="py-3">Product</th>
                <th className="py-3">Cost</th>
                <th className="py-3 text-center">Qty</th>
                <th className="py-3">Sale</th>
                <th className="py-3 pr-4 text-right">Stock Value</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {visibleItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs text-slate-400"
                  >
                    No stock items found.
                  </td>
                </tr>
              ) : (
                visibleItems.map((item, index) => {
                  const isLowStock = item.qty < 150;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 pl-4 font-medium text-slate-600 tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3 font-medium">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          style={{ color: "var(--primary)" }}
                          className="hover:underline font-semibold cursor-pointer text-left"
                        >
                          {item.product}
                        </button>
                      </td>
                      <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.cost)}
                      </td>
                      <td
                        className={`py-3 text-center font-bold tabular-nums ${
                          isLowStock ? "text-rose-600" : "text-emerald-600"
                        }`}
                      >
                        {formatQty(item.qty)}
                      </td>
                      <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.sale)}
                      </td>
                      <td className="py-3 pr-4 text-right font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.stockValue)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 text-xs font-bold text-slate-800">
                <td colSpan={5} className="py-3 text-right pr-4">
                  Total Stock Value :
                </td>
                <td className="py-3 pr-4 text-right tabular-nums whitespace-nowrap">
                  {formatCurrency(totalStockValue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Mobile Card List View (< md) */}
        <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
          {visibleItems.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-slate-400">
              No stock items found.
            </div>
          ) : (
            visibleItems.map((item, index) => {
              const isLowStock = item.qty < 150;
              return (
                <div key={item.id} className="p-4 space-y-2.5 bg-white text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        style={{ color: "var(--primary)" }}
                        className="font-bold text-sm hover:underline cursor-pointer text-left truncate block"
                      >
                        #{index + 1} • {item.product}
                      </button>
                      <p className="text-[11px] text-slate-500">
                        Batch: {item.batch}
                      </p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold tabular-nums shrink-0 ${
                        isLowStock
                          ? "bg-rose-50 text-rose-600 border border-rose-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      }`}
                    >
                      Qty: {formatQty(item.qty)}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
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
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        Stock Value
                      </span>
                      <span
                        style={{ color: "var(--primary)" }}
                        className="font-bold tabular-nums"
                      >
                        {formatCurrency(item.stockValue)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Mobile Total Stock Value Footer */}
          <div className="p-4 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-900">
            <span>Total Stock Value :</span>
            <span className="tabular-nums">
              {formatCurrency(totalStockValue)}
            </span>
          </div>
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
                  <FiPackage className="text-sm" />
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
                  <span className="text-slate-500">Product Name:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedItem.product}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Batch Code:</span>
                  <span className="font-medium">{selectedItem.batch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Unit Cost:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedItem.cost)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Unit Sale Price:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedItem.sale)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Available Quantity:</span>
                  <span
                    className={`font-bold tabular-nums ${
                      selectedItem.qty < 150
                        ? "text-rose-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {formatQty(selectedItem.qty)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm">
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