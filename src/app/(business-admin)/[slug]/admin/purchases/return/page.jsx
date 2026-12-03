"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiPlus, FiRotateCcw, FiX } from "react-icons/fi";

const INITIAL_PURCHASE_RETURNS = [
  {
    id: 1,
    invoiceNo: "3",
    date: "13 Aug, 2025",
    name: "Sahidul Islam",
    total: 3013.78,
    paid: 3013.78,
    returnAmount: 1370.57,
    reason: "Short expiry batch received",
    items: "Norix (Batch A001) — 3 units",
  },
  {
    id: 2,
    invoiceNo: "2",
    date: "13 Aug, 2025",
    name: "Shahriar Kabir",
    total: 3104.75,
    paid: 3104.75,
    returnAmount: 1423,
    reason: "Damaged carton during transit",
    items: "Ostocal D (Batch B012) — 4 bottles",
  },
  {
    id: 3,
    invoiceNo: "1",
    date: "13 Aug, 2025",
    name: "Kamrul Hasan",
    total: 2115.95,
    paid: 2115.95,
    returnAmount: 610.42,
    reason: "Excess quantity supplied",
    items: "Megenox (Batch M321) — 2 bottles",
  },
];

const formatCurrency = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

export default function PurchaseReturnListPage() {
  const params = useParams();
  const slug = params?.slug;
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  const [returnsData] = useState(INITIAL_PURCHASE_RETURNS);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedReturn, setSelectedReturn] = useState(null);

  const filteredReturns = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return returnsData;
    return returnsData.filter(
      (row) =>
        row.invoiceNo.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.date.toLowerCase().includes(q) ||
        String(row.returnAmount).includes(q)
    );
  }, [returnsData, searchText]);

  const visibleReturns = useMemo(
    () => filteredReturns.slice(0, pageSize),
    [filteredReturns, pageSize]
  );

  const totalReturnedAmount = useMemo(
    () =>
      visibleReturns.reduce(
        (sum, row) => sum + Number(row.returnAmount || 0),
        0
      ),
    [visibleReturns]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Purchase Return List
          </h1>
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
          >
            {filteredReturns.length}
          </span>
        </div>

        <Link
          href={`${baseHref}/purchases/new`}
          style={{ backgroundColor: "var(--primary)" }}
          className="btn btn-sm border-0 text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiPlus className="text-sm" />
          <span>New Purchase</span>
        </Link>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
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
              aria-label="Search purchase returns"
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

        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
          }}
          className="inline-flex items-center justify-between sm:justify-start gap-2 px-3 py-1.5 rounded-md text-xs font-semibold shrink-0"
        >
          <span className="inline-flex items-center gap-1.5">
            <FiRotateCcw className="text-xs" />
            <span>Total Return:</span>
          </span>
          <span className="font-extrabold tabular-nums">
            {formatCurrency(totalReturnedAmount)}
          </span>
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-200">
        <table className="table table-sm w-full text-center">
          <thead>
            <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 text-xs font-semibold">
              <th className="py-3 w-16">SL.</th>
              <th className="py-3">Invoice No</th>
              <th className="py-3">Date</th>
              <th className="py-3">Name</th>
              <th className="py-3">Total</th>
              <th className="py-3">Paid</th>
              <th className="py-3">Return Amount</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {visibleReturns.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No purchase return records found.
                </td>
              </tr>
            ) : (
              visibleReturns.map((row, index) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 font-medium text-slate-600 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="py-3.5 tabular-nums">
                    <button
                      type="button"
                      onClick={() => setSelectedReturn(row)}
                      style={{ color: "var(--primary)" }}
                      className="font-semibold hover:underline cursor-pointer"
                    >
                      {row.invoiceNo}
                    </button>
                  </td>
                  <td className="py-3.5 whitespace-nowrap text-slate-700">
                    {row.date}
                  </td>
                  <td className="py-3.5 font-medium text-slate-800">
                    {row.name}
                  </td>
                  <td className="py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.total)}
                  </td>
                  <td className="py-3.5 text-slate-700 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.paid)}
                  </td>
                  <td
                    style={{ color: "var(--primary)" }}
                    className="py-3.5 font-bold tabular-nums whitespace-nowrap"
                  >
                    {formatCurrency(row.returnAmount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
        {visibleReturns.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No purchase return records found.
          </div>
        ) : (
          visibleReturns.map((row, index) => (
            <div key={row.id} className="p-4 space-y-2.5 bg-white text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-800">
                    #{index + 1} •{" "}
                    <button
                      type="button"
                      onClick={() => setSelectedReturn(row)}
                      style={{ color: "var(--primary)" }}
                      className="underline font-bold cursor-pointer"
                    >
                      Invoice #{row.invoiceNo}
                    </button>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {row.date} • {row.name}
                  </p>
                </div>

                <span
                  style={{
                    backgroundColor: "var(--light)",
                    color: "var(--primary)",
                  }}
                  className="px-2.5 py-1 rounded-md font-extrabold tabular-nums shrink-0"
                >
                  {formatCurrency(row.returnAmount)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-500 block">
                    Total Bill
                  </span>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    {formatCurrency(row.total)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Paid</span>
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {formatCurrency(row.paid)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleReturns.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredReturns.length}</strong>{" "}
          entries
        </span>
        <span className="text-[11px] text-slate-500">
          Click any Invoice No to view purchase return details
        </span>
      </div>

      {/* Purchase Return Details Modal */}
      <AnimatePresence>
        {selectedReturn && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReturn(null)}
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
                <h2 className="text-sm font-bold">
                  Purchase Return — Invoice #{selectedReturn.invoiceNo}
                </h2>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelectedReturn(null)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-2.5 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Supplier Name:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedReturn.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date:</span>
                  <span className="font-medium">{selectedReturn.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Returned Items:</span>
                  <span className="font-medium text-right">
                    {selectedReturn.items}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Reason:</span>
                  <span className="font-medium text-right">
                    {selectedReturn.reason}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between">
                  <span className="text-slate-500">Original Total:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedReturn.total)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paid Amount:</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(selectedReturn.paid)}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-1">
                  <span className="font-bold text-slate-900">
                    Return Amount:
                  </span>
                  <span
                    style={{ color: "var(--primary)" }}
                    className="font-extrabold tabular-nums"
                  >
                    {formatCurrency(selectedReturn.returnAmount)}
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