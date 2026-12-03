"use client";

import { formatMoney, formatNumber } from "@/lib/locale-context";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiPrinter, FiMoreVertical, FiEye, FiX } from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";

const INITIAL_EXPIRED_PRODUCTS = [
  {
    id: 1,
    image: "",
    productName: "Precare",
    genericName: "",
    code: "0005",
    category: "Heart Health",
    unit: "Packet",
    purchasePrice: 157.5,
    salePrice: 270,
    dealerPrice: 250,
    stock: 380,
    expiredDate: "01 Mar, 2026",
  },
  {
    id: 2,
    image: "",
    productName: "Dupabaston",
    genericName: "",
    code: "0009",
    category: "Cold & Flu",
    unit: "Box",
    purchasePrice: 534.54,
    salePrice: 847.11,
    dealerPrice: 630,
    stock: 280,
    expiredDate: "01 Aug, 2026",
  },
  {
    id: 3,
    image: "",
    productName: "Floriz",
    genericName: "",
    code: "0004",
    category: "Heart Health",
    unit: "Box",
    purchasePrice: 224,
    salePrice: 400,
    dealerPrice: 370,
    stock: 100,
    expiredDate: "10 Dec, 2025",
  },
  {
    id: 4,
    image: "",
    productName: "Megenox",
    genericName: "",
    code: "0003",
    category: "Vitamins & Supplements",
    unit: "Strip",
    purchasePrice: 322,
    salePrice: 420,
    dealerPrice: 390,
    stock: 220,
    expiredDate: "15 Jan, 2026",
  },
  {
    id: 5,
    image: "",
    productName: "Ostocal D",
    genericName: "",
    code: "0002",
    category: "Digestive Health",
    unit: "Box",
    purchasePrice: 400,
    salePrice: 512,
    dealerPrice: 490,
    stock: 500,
    expiredDate: "30 Aug, 2025",
  },
  {
    id: 6,
    image: "",
    productName: "Norix",
    genericName: "",
    code: "0001",
    category: "First Aid",
    unit: "Strip",
    purchasePrice: 537.5,
    salePrice: 950,
    dealerPrice: 750,
    stock: 131,
    expiredDate: "24 May, 2025",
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

const formatQty = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatNumber(safe);
};

export default function ExpiredProductListPage() {
  const [expiredRows] = useState(INITIAL_EXPIRED_PRODUCTS);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const menuContainerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return expiredRows;
    return expiredRows.filter(
      (item) =>
        item.productName.toLowerCase().includes(q) ||
        item.genericName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q) ||
        String(item.purchasePrice).toLowerCase().includes(q) ||
        String(item.salePrice).toLowerCase().includes(q) ||
        String(item.dealerPrice).toLowerCase().includes(q) ||
        String(item.stock).toLowerCase().includes(q) ||
        item.expiredDate.toLowerCase().includes(q)
    );
  }, [expiredRows, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const summaryTotals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        const stock = Number(row.stock) || 0;
        const cost = Number(row.purchasePrice) || 0;
        acc.stock += stock;
        acc.expiredValue = Number(
          (acc.expiredValue + stock * cost).toFixed(2)
        );
        return acc;
      },
      { stock: 0, expiredValue: 0 }
    );
  }, [visibleRows]);

  const handleExportCsv = () => {
    const headers = [
      "SL.",
      "Product Name",
      "Generic Name",
      "Code",
      "Category",
      "Unit",
      "Purchase Price",
      "Sale Price",
      "Dealer Price",
      "Stock",
      "Expired Date",
    ];
    const lines = visibleRows.map((row, idx) =>
      [
        idx + 1,
        row.productName,
        row.genericName,
        row.code,
        row.category,
        row.unit,
        row.purchasePrice,
        row.salePrice,
        row.dealerPrice,
        row.stock,
        row.expiredDate,
      ]
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "expired-product-list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Expired product list exported as CSV.");
  };

  const handleExportExcel = () => {
    const tableHtml = `
      <table border="1">
        <thead>
          <tr>
            <th>SL.</th>
            <th>Product Name</th>
            <th>Generic Name</th>
            <th>Code</th>
            <th>Category</th>
            <th>Unit</th>
            <th>Purchase Price</th>
            <th>Sale Price</th>
            <th>Dealer Price</th>
            <th>Stock</th>
            <th>Expired Date</th>
          </tr>
        </thead>
        <tbody>
          ${visibleRows
            .map(
              (row, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td>${row.productName}</td>
              <td>${row.genericName}</td>
              <td>${row.code}</td>
              <td>${row.category}</td>
              <td>${row.unit}</td>
              <td>${row.purchasePrice}</td>
              <td>${row.salePrice}</td>
              <td>${row.dealerPrice}</td>
              <td>${row.stock}</td>
              <td>${row.expiredDate}</td>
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
    link.setAttribute("download", "expired-product-list.xls");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Expired product list exported as Excel.");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      ref={menuContainerRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Expired Product List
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
              aria-label="Search expired products"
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
              <th className="py-3 pl-4 w-14 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Image
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Product Name
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Generic Name
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Code
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Category
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Unit
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Purchase Price
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Sale Price
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Dealer Price
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Stock
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Expired Date
              </th>
              <th className="py-3 pr-4 w-20 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={13}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No expired products found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, index) => {
                const isMenuOpen = openMenuId === item.id;
                const isLowStock = Number(item.stock) <= 150;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-4 text-center font-medium text-slate-700 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3 text-center border-r border-slate-200">
                      <div className="mx-auto w-9 h-7 rounded border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden text-[10px] font-bold text-slate-500">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>
                            {item.productName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.productName}
                    </td>
                    <td className="py-3 text-center text-slate-600 whitespace-nowrap border-r border-slate-200">
                      {item.genericName || ""}
                    </td>
                    <td className="py-3 text-center text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.code}
                    </td>
                    <td className="py-3 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.category}
                    </td>
                    <td className="py-3 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.unit}
                    </td>
                    <td className="py-3 text-center text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.purchasePrice)}
                    </td>
                    <td className="py-3 text-center text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.salePrice)}
                    </td>
                    <td className="py-3 text-center text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.dealerPrice)}
                    </td>
                    <td
                      className={`py-3 text-center font-semibold tabular-nums whitespace-nowrap border-r border-slate-200 ${
                        isLowStock ? "text-rose-500" : "text-emerald-600"
                      }`}
                    >
                      {formatQty(item.stock)}
                    </td>
                    <td className="py-3 text-center font-medium text-rose-500 whitespace-nowrap border-r border-slate-200">
                      {item.expiredDate}
                    </td>
                    <td className="py-3 pr-4 text-center relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${item.productName}`}
                        onClick={() =>
                          setOpenMenuId((prev) =>
                            prev === item.id ? null : item.id
                          )
                        }
                        className="btn btn-ghost btn-xs btn-square text-slate-700 hover:bg-slate-100"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-6 top-10 z-30 w-28 rounded-lg border border-slate-300 bg-white shadow-lg py-1 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProduct(item);
                              setOpenMenuId(null);
                            }}
                            className="w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FiEye className="text-xs text-slate-500" />
                            <span>View</span>
                          </button>
                        </div>
                      )}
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
            No expired products found.
          </div>
        ) : (
          visibleRows.map((item, index) => {
            const isLowStock = Number(item.stock) <= 150;
            return (
              <div key={item.id} className="p-4 bg-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.productName} ({item.code})
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.category} • {item.unit}
                    </p>
                  </div>

                  <span className="text-[11px] font-semibold text-rose-500 shrink-0">
                    Exp: {item.expiredDate}
                  </span>
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className="text-slate-600">
                    Buy: {formatCurrency(item.purchasePrice)} • Sale:{" "}
                    {formatCurrency(item.salePrice)} • Dealer:{" "}
                    {formatCurrency(item.dealerPrice)}
                  </span>
                  <span
                    className={`font-bold ${
                      isLowStock ? "text-rose-500" : "text-emerald-600"
                    }`}
                  >
                    Stock: {formatQty(item.stock)}
                  </span>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(item)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                  >
                    <FiEye className="text-xs" />
                    <span>View</span>
                  </button>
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
            Expired Stock:{" "}
            <span className="text-rose-600">
              {formatQty(summaryTotals.stock)}
            </span>
          </span>
          <span>
            Expired Cost Value:{" "}
            <span style={{ color: "var(--primary)" }}>
              {formatCurrency(summaryTotals.expiredValue)}
            </span>
          </span>
        </div>
      </div>

      {/* Product Details Modal */}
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
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  {selectedProduct.productName} — Expired Product Details
                </h2>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelectedProduct(null)}
                  className="btn btn-ghost btn-xs btn-square text-rose-500 hover:bg-rose-50"
                >
                  <FiX className="text-base" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-3 text-slate-700">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Code</p>
                    <p className="font-semibold text-slate-800 tabular-nums mt-0.5">
                      {selectedProduct.code}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Expired Date</p>
                    <p className="font-bold text-rose-500 mt-0.5">
                      {selectedProduct.expiredDate}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Category</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {selectedProduct.category}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Unit & Stock</p>
                    <p className="font-semibold text-slate-800 tabular-nums mt-0.5">
                      {selectedProduct.unit} • {formatQty(selectedProduct.stock)}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">Purchase Price</p>
                    <p className="font-semibold text-slate-800 tabular-nums mt-0.5">
                      {formatCurrency(selectedProduct.purchasePrice)}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70">
                    <p className="text-[11px] text-slate-500">
                      Sale / Dealer Price
                    </p>
                    <p className="font-semibold text-slate-800 tabular-nums mt-0.5">
                      {formatCurrency(selectedProduct.salePrice)} /{" "}
                      {formatCurrency(selectedProduct.dealerPrice)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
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