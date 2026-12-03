"use client";

import { formatMoney, getCurrencySymbol } from "@/lib/locale-context";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiMoreVertical,
  FiDollarSign,
  FiEdit2,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { salesApi } from "@/lib/api";

const INITIAL_CASH_DUE_LIST = [
  { id: 1, invoiceNumber: "20", dueAmount: 684942.76 },
  { id: 2, invoiceNumber: "18", dueAmount: 1007.6 },
  { id: 3, invoiceNumber: "17", dueAmount: 491.21 },
  { id: 4, invoiceNumber: "16", dueAmount: 5360.13 },
  { id: 5, invoiceNumber: "14", dueAmount: 2628.95 },
  { id: 6, invoiceNumber: "12", dueAmount: 625.4 },
  { id: 7, invoiceNumber: "11", dueAmount: 6902.82 },
  { id: 8, invoiceNumber: "9", dueAmount: 3090 },
  { id: 9, invoiceNumber: "5", dueAmount: 1242.5 },
  { id: 10, invoiceNumber: "3", dueAmount: 1081.6 },
];

const formatCurrency = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function CashDueListPage() {
  const [cashDues, setCashDues] = useState(() => INITIAL_CASH_DUE_LIST.slice(0, 0));
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  const [activeItem, setActiveItem] = useState(null);
  const [modalMode, setModalMode] = useState("pay"); // "pay" | "edit"
  const [amountInput, setAmountInput] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    salesApi.dues(true)
      .then((result) => {
        if (active) {
          setCashDues((result.sales || []).map((sale) => ({
            id: String(sale._id),
            invoiceNumber: String(sale.invoiceNo),
            dueAmount: Number(sale.dueAmount) || 0,
          })));
        }
      })
      .catch((error) => {
        if (active) setNotice(`Could not load cash dues: ${error.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredDues = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return cashDues;
    return cashDues.filter(
      (item) =>
        String(item.invoiceNumber).toLowerCase().includes(q) ||
        String(item.dueAmount).toLowerCase().includes(q) ||
        formatCurrency(item.dueAmount).toLowerCase().includes(q)
    );
  }, [cashDues, searchText]);

  const visibleDues = useMemo(
    () => filteredDues.slice(0, pageSize),
    [filteredDues, pageSize]
  );

  const totalVisibleDue = useMemo(
    () => filteredDues.reduce((sum, item) => sum + (Number(item.dueAmount) || 0), 0),
    [filteredDues]
  );

  const openActionModal = (item, mode) => {
    setActiveItem(item);
    setModalMode(mode);
    setAmountInput(mode === "edit" ? String(item.dueAmount) : "");
  };

  const handleConfirmAction = async (e) => {
    e.preventDefault();
    if (!activeItem) return;

    const numericValue = Number(amountInput);
    if (!Number.isFinite(numericValue) || numericValue < 0) {
      setNotice("Please enter a valid non-negative amount.");
      return;
    }

    if (modalMode === "pay" && (numericValue <= 0 || numericValue > activeItem.dueAmount)) {
      setNotice("Payment must be greater than zero and cannot exceed the current due.");
      return;
    }

    try {
      if (modalMode === "pay") {
        await salesApi.recordPayment(activeItem.id, {
          amount: numericValue,
          paymentType: "Cash",
        });
        const remaining = Math.max(0, Number((activeItem.dueAmount - numericValue).toFixed(2)));
        setCashDues((prev) => prev
          .map((row) => row.id === activeItem.id ? { ...row, dueAmount: remaining } : row)
          .filter((row) => row.dueAmount > 0));
        setNotice(`Collected ${formatCurrency(numericValue)} for Invoice #${activeItem.invoiceNumber}. Remaining due: ${formatCurrency(remaining)}.`);
      } else {
        await salesApi.updateDue(activeItem.id, numericValue);
        setCashDues((prev) => prev
          .map((row) => row.id === activeItem.id ? { ...row, dueAmount: numericValue } : row)
          .filter((row) => row.dueAmount > 0));
        setNotice(`Updated due amount for Invoice #${activeItem.invoiceNumber} to ${formatCurrency(numericValue)}.`);
      }
      setActiveItem(null);
      setAmountInput("");
    } catch (error) {
      setNotice(`Could not update cash due: ${error.message}`);
    }
  };

  const handleDelete = async (id, invoiceNumber) => {
    try {
      await salesApi.delete(id);
      setCashDues((prev) => prev.filter((row) => row.id !== id));
      setNotice(`Removed Cash Due record for Invoice #${invoiceNumber}. Stock has been restored.`);
    } catch (error) {
      setNotice(`Could not remove cash due: ${error.message}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Cash Due List
        </h1>
        <span
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
          }}
          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
        >
          {visibleDues.length} Invoices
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

      {/* Filter & Search Toolbar */}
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
              aria-label="Search cash due list"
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
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
              <th className="py-3 pl-4 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Invoice Number
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Due Amount
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleDues.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-10 text-center text-xs text-slate-400"
                >
                  {loading ? "Loading cash dues..." : "No cash due records found."}
                </td>
              </tr>
            ) : (
              visibleDues.map((item, index) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 text-center text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.invoiceNumber}
                  </td>
                  <td className="py-3 text-center font-medium text-rose-500 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {formatCurrency(item.dueAmount)}
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for invoice ${item.invoiceNumber}`}
                        className="btn btn-ghost btn-xs btn-square text-slate-600 hover:text-slate-900"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>
                      <ul
                        tabIndex={0}
                        className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-36 p-1.5 z-30 text-slate-700 text-left"
                      >
                        <li>
                          <button
                            type="button"
                            onClick={() => openActionModal(item, "pay")}
                            className="rounded-lg py-1.5"
                          >
                            <FiDollarSign className="text-xs" />
                            <span>Collect Due</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => openActionModal(item, "edit")}
                            className="rounded-lg py-1.5"
                          >
                            <FiEdit2 className="text-xs" />
                            <span>Edit Due</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(item.id, item.invoiceNumber)
                            }
                            className="rounded-lg py-1.5 text-rose-600"
                          >
                            <FiTrash2 className="text-xs" />
                            <span>Delete</span>
                          </button>
                        </li>
                      </ul>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
        {visibleDues.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No cash due records found.
          </div>
        ) : (
          visibleDues.map((item, index) => (
            <div
              key={item.id}
              className="p-4 bg-white flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-800 truncate">
                  #{index + 1} • Invoice #{item.invoiceNumber}
                </p>
                <p className="font-semibold text-rose-500 tabular-nums mt-0.5">
                  Due: {formatCurrency(item.dueAmount)}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openActionModal(item, "pay")}
                  className="btn btn-xs border border-slate-300 bg-white rounded-md"
                >
                  Pay
                </button>
                <button
                  type="button"
                  onClick={() => openActionModal(item, "edit")}
                  className="btn btn-xs border border-slate-300 bg-white rounded-md"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.invoiceNumber)}
                  className="btn btn-xs btn-ghost text-rose-600 rounded-md"
                >
                  Delete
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
          <strong className="text-slate-800">{visibleDues.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredDues.length}</strong>{" "}
          entries
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          Total Cash Due:{" "}
          <span className="text-rose-500 font-bold">
            {formatCurrency(totalVisibleDue)}
          </span>
        </span>
      </div>

      {/* Collect / Edit Cash Due Modal */}
      <AnimatePresence>
        {activeItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveItem(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.form
              onSubmit={handleConfirmAction}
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
                  {modalMode === "pay" ? "Collect Cash Due" : "Edit Due Amount"}{" "}
                  — Invoice #{activeItem.invoiceNumber}
                </h2>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setActiveItem(null)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-3.5 text-slate-700">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                  <span className="text-slate-600">Current Due:</span>
                  <span className="font-bold text-rose-500 tabular-nums">
                    {formatCurrency(activeItem.dueAmount)}
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {modalMode === "pay"
                      ? `Payment Amount (${getCurrencySymbol()})`
                      : `New Due Amount (${getCurrencySymbol()})`}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={modalMode === "pay" ? activeItem.dueAmount : undefined}
                    step="any"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="0.00"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    className="btn btn-sm border border-slate-300 bg-white rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: "var(--primary)" }}
                    className="btn btn-sm border-0 text-white rounded-md px-4 font-semibold"
                  >
                    {modalMode === "pay" ? "Collect" : "Update Due"}
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}