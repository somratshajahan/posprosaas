"use client";

import { formatMoney, formatNumber } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiFileText,
  FiPrinter,
  FiMoreVertical,
  FiEye,
  FiRotateCcw,
  FiTrash2,
  FiX,
  FiAlertTriangle,
} from "react-icons/fi";
import { RiFileExcel2Line } from "react-icons/ri";

const INITIAL_EXPIRED_PRODUCTS = [
  {
    id: 1,
    productName: "Precare",
    genericName: "Azelastine",
    code: "0005",
    category: "Heart Health",
    unit: "Packet",
    purchasePrice: 157.5,
    salePrice: 270,
    stock: 380,
    expiredDate: "01 Mar, 2026",
    tag: "PRECARE",
  },
  {
    id: 2,
    productName: "Dupabaston",
    genericName: "Dupabastonix",
    code: "0009",
    category: "Cold & Flu",
    unit: "Box",
    purchasePrice: 534.54,
    salePrice: 847.11,
    stock: 280,
    expiredDate: "01 Aug, 2026",
    tag: "DUPA",
  },
  {
    id: 3,
    productName: "Floriz",
    genericName: "Florizys",
    code: "0004",
    category: "Heart Health",
    unit: "Box",
    purchasePrice: 224,
    salePrice: 400,
    stock: 100,
    expiredDate: "10 Dec, 2025",
    tag: "FLORIZ",
  },
  {
    id: 4,
    productName: "Megenox",
    genericName: "Megenoxia",
    code: "0003",
    category: "Vitamins & Supplements",
    unit: "Strip",
    purchasePrice: 322,
    salePrice: 420,
    stock: 220,
    expiredDate: "15 Jan, 2026",
    tag: "MEGENOX",
  },
  {
    id: 5,
    productName: "Ostocal D",
    genericName: "Ostocalleyx",
    code: "0002",
    category: "Digestive Health",
    unit: "Box",
    purchasePrice: 400,
    salePrice: 512,
    stock: 500,
    expiredDate: "30 Aug, 2025",
    tag: "OSTOCAL",
  },
  {
    id: 6,
    productName: "Norix",
    genericName: "Norixazin",
    code: "0001",
    category: "First Aid",
    unit: "Strip",
    purchasePrice: 537.5,
    salePrice: 950,
    stock: 131,
    expiredDate: "24 May, 2025",
    tag: "NORIX",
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

function ProductThumb({ tag }) {
  return (
    <span
      style={{
        backgroundColor: "var(--light)",
        color: "var(--primary)",
      }}
      className="inline-flex items-center justify-center w-8 h-7 rounded border border-slate-200 text-[9px] font-extrabold tracking-tight shrink-0"
    >
      {(tag || "EX").slice(0, 4)}
    </span>
  );
}

export default function ExpiredProductListPage() {
  const params = useParams();
  const slug = params?.slug;

  const [expiredItems, setExpiredItems] = useState(INITIAL_EXPIRED_PRODUCTS);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [notice, setNotice] = useState("");

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return expiredItems;
    return expiredItems.filter(
      (item) =>
        item.productName.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q) ||
        item.expiredDate.toLowerCase().includes(q)
    );
  }, [expiredItems, searchText]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, pageSize),
    [filteredItems, pageSize]
  );

  const handleReturnItem = (item) => {
    setExpiredItems((prev) => prev.filter((row) => row.id !== item.id));
    setNotice(`Marked "${item.productName}" for supplier return.`);
  };

  const handleDisposeItem = (item) => {
    setExpiredItems((prev) => prev.filter((row) => row.id !== item.id));
    setNotice(`Removed expired product "${item.productName}" from list.`);
  };

  const handleExportCsv = () => {
    const headers = [
      "SL",
      "Product Name",
      "Generic Name",
      "Code",
      "Category",
      "Unit",
      "Purchase Price",
      "Sale Price",
      "Stock",
      "Expired Date",
    ];
    const rows = visibleItems.map((item, idx) => [
      idx + 1,
      `"${item.productName}"`,
      `"${item.genericName}"`,
      `"${item.code}"`,
      `"${item.category}"`,
      `"${item.unit}"`,
      item.purchasePrice,
      item.salePrice,
      item.stock,
      `"${item.expiredDate}"`,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `${slug || "store"}-expired-products.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setNotice("Expired product list exported successfully.");
  };

  const handlePrint = () => {
    setNotice("Preparing expired product list for print...");
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between gap-2">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Expired Product List
        </h1>
        <span className="rounded-full bg-rose-50 text-rose-600 border border-rose-200 px-2.5 py-0.5 text-[11px] font-bold tabular-nums">
          {filteredItems.length} Expired
        </span>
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

      {/* Filter, Search & Export Toolbar */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-600">Show</span>
            <select
              aria-label="Show entries"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="select select-bordered select-sm h-9 min-h-9 w-20 rounded-md bg-white border border-slate-300 text-xs text-slate-700 font-medium focus:border-[var(--primary)] focus:outline-none"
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
              aria-label="Search expired products"
              className="input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border border-slate-300 border-r-0 text-xs text-slate-700 placeholder:text-slate-400 focus:border-[var(--primary)] focus:outline-none"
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
            title="Print Expired Product List"
            aria-label="Print Expired Product List"
            style={{ color: "var(--primary)" }}
            className="w-8 h-8 rounded-md border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center transition cursor-pointer"
          >
            <FiPrinter className="text-sm" />
          </button>
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-200">
        <table className="table table-sm w-full text-center">
          <thead>
            <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 text-xs font-semibold">
              <th className="py-3 pl-4 w-14">SL.</th>
              <th className="py-3 whitespace-nowrap">Image</th>
              <th className="py-3 whitespace-nowrap">Product Name</th>
              <th className="py-3 whitespace-nowrap">Generic Name</th>
              <th className="py-3 whitespace-nowrap">Code</th>
              <th className="py-3 whitespace-nowrap">Category</th>
              <th className="py-3 whitespace-nowrap">Unit</th>
              <th className="py-3 whitespace-nowrap">Purchase Price</th>
              <th className="py-3 whitespace-nowrap">Sale Price</th>
              <th className="py-3 whitespace-nowrap">Stock</th>
              <th className="py-3 whitespace-nowrap">Expired Date</th>
              <th className="py-3 pr-4 whitespace-nowrap">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {visibleItems.length === 0 ? (
              <tr>
                <td
                  colSpan={12}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No expired products found.
                </td>
              </tr>
            ) : (
              visibleItems.map((item, index) => {
                const isLowStock = Number(item.stock) < 150;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 pl-4 font-medium text-slate-600 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="py-3.5">
                      <ProductThumb tag={item.tag} />
                    </td>
                    <td className="py-3.5 font-medium whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(item)}
                        style={{ color: "var(--primary)" }}
                        className="hover:underline font-semibold cursor-pointer"
                      >
                        {item.productName}
                      </button>
                    </td>
                    <td className="py-3.5 text-slate-600 whitespace-nowrap">
                      {item.genericName}
                    </td>
                    <td className="py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-3.5 text-slate-700 whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="py-3.5 text-slate-700 whitespace-nowrap">
                      {item.unit}
                    </td>
                    <td className="py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.purchasePrice)}
                    </td>
                    <td className="py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                      {formatCurrency(item.salePrice)}
                    </td>
                    <td
                      className={`py-3.5 font-bold tabular-nums whitespace-nowrap ${
                        isLowStock ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {formatQty(item.stock)}
                    </td>
                    <td className="py-3.5 font-semibold text-rose-600 tabular-nums whitespace-nowrap">
                      {item.expiredDate}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="dropdown dropdown-end">
                        <button
                          type="button"
                          tabIndex={0}
                          aria-label={`Actions for ${item.productName}`}
                          className="btn btn-ghost btn-xs btn-square text-slate-500 hover:text-slate-800"
                        >
                          <FiMoreVertical className="text-sm" />
                        </button>
                        <ul
                          tabIndex={0}
                          className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-40 p-1.5 z-30 text-slate-700 text-left"
                        >
                          <li>
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(item)}
                              className="rounded-lg py-1.5"
                            >
                              <FiEye className="text-xs" />
                              <span>View Details</span>
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => handleReturnItem(item)}
                              className="rounded-lg py-1.5"
                            >
                              <FiRotateCcw className="text-xs" />
                              <span>Return Batch</span>
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => handleDisposeItem(item)}
                              className="rounded-lg py-1.5 text-rose-600"
                            >
                              <FiTrash2 className="text-xs" />
                              <span>Remove Item</span>
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
        {visibleItems.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No expired products found.
          </div>
        ) : (
          visibleItems.map((item, index) => {
            const isLowStock = Number(item.stock) < 150;
            return (
              <div key={item.id} className="p-4 space-y-2.5 bg-white text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProductThumb tag={item.tag} />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(item)}
                        style={{ color: "var(--primary)" }}
                        className="font-bold text-sm hover:underline cursor-pointer text-left truncate block"
                      >
                        #{index + 1} • {item.productName}
                      </button>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.genericName} • {item.category}
                      </p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200 tabular-nums shrink-0">
                    Exp: {item.expiredDate}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Purchase
                    </span>
                    <span className="font-semibold text-slate-800 tabular-nums">
                      {formatCurrency(item.purchasePrice)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Sale Price
                    </span>
                    <span className="font-semibold text-slate-800 tabular-nums">
                      {formatCurrency(item.salePrice)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Stock
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        isLowStock ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {formatQty(item.stock)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5 text-[11px] text-slate-500">
                  <span>
                    Code:{" "}
                    <strong className="text-slate-700">{item.code}</strong> •
                    Unit:{" "}
                    <strong className="text-slate-700">{item.unit}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReturnItem(item)}
                      style={{
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                      }}
                      className="btn btn-xs border-0 rounded-md font-semibold"
                    >
                      Return
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDisposeItem(item)}
                      className="btn btn-xs btn-ghost text-rose-600 rounded-md"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleItems.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredItems.length}</strong>{" "}
          entries
        </span>
        <span className="text-[11px] text-rose-600 font-semibold">
          Expired batches require supplier return or stock clearance
        </span>
      </div>

      {/* Expired Product Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div className="bg-rose-50 text-rose-700 px-4 py-3 flex items-center justify-between border-b border-rose-200/70">
                <div className="flex items-center gap-2">
                  <FiAlertTriangle className="text-sm" />
                  <h2 className="text-sm font-bold">
                    {selectedProduct.productName} — Expired Details
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelectedProduct(null)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-2.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Generic Name:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedProduct.genericName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Product Code:</span>
                  <span className="font-medium">{selectedProduct.code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-medium">{selectedProduct.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Unit:</span>
                  <span className="font-medium">{selectedProduct.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Purchase Price:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedProduct.purchasePrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sale Price:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedProduct.salePrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Expired Stock:</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatQty(selectedProduct.stock)}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-1 border-t border-slate-100">
                  <span className="font-bold text-slate-900">Expired Date:</span>
                  <span className="font-extrabold text-rose-600 tabular-nums">
                    {selectedProduct.expiredDate}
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