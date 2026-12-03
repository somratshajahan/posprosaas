"use client";

import { formatMoney, getCurrencySymbol } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiX,
  FiCreditCard,
} from "react-icons/fi";

const INITIAL_EXPENSES = [
  {
    id: 1,
    amount: 220,
    category: "Baby Product Purchase",
    expenseFor: "Baby Product Purchase",
    paymentType: "Cash",
    referenceNumber: "BPP9921",
    expenseDate: "18 Jul, 2025",
  },
  {
    id: 2,
    amount: 600,
    category: "Product Purchase",
    expenseFor: "Product Purchase",
    paymentType: "Card",
    referenceNumber: "PPX8832",
    expenseDate: "12 Aug, 2025",
  },
  {
    id: 3,
    amount: 150,
    category: "Delivery Charges",
    expenseFor: "Delivery Charges",
    paymentType: "Check",
    referenceNumber: "DCP4455",
    expenseDate: "15 Aug, 2025",
  },
  {
    id: 4,
    amount: 450,
    category: "Supplement",
    expenseFor: "Supplement Purchase",
    paymentType: "Card",
    referenceNumber: "SPX7845",
    expenseDate: "02 Aug, 2025",
  },
  {
    id: 5,
    amount: 370,
    category: "Purchase",
    expenseFor: "Medicine Purchase",
    paymentType: "Cash",
    referenceNumber: "MPX5634",
    expenseDate: "22 Aug, 2024",
  },
];

const PAYMENT_TYPES = ["Cash", "Card", "Check", "Mobile Pay", "Due"];

const formatAmount = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

const formatDisplayDate = (rawDate) => {
  if (!rawDate) return "";
  if (/^\d{2}\s[A-Za-z]{3},\s\d{4}$/.test(rawDate)) return rawDate;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const toInputDate = (displayDate) => {
  const parsed = new Date(displayDate);
  if (Number.isNaN(parsed.getTime())) return "2025-08-12";
  return parsed.toISOString().slice(0, 10);
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function ExpenseListPage() {
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    expenseFor: "",
    paymentType: "Cash",
    referenceNumber: "",
    expenseDate: "2025-08-12",
  });

  const filteredExpenses = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter(
      (item) =>
        String(item.amount).toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.expenseFor.toLowerCase().includes(q) ||
        item.paymentType.toLowerCase().includes(q) ||
        item.referenceNumber.toLowerCase().includes(q) ||
        item.expenseDate.toLowerCase().includes(q)
    );
  }, [expenses, searchText]);

  const visibleExpenses = useMemo(
    () => filteredExpenses.slice(0, pageSize),
    [filteredExpenses, pageSize]
  );

  const totalVisibleAmount = useMemo(
    () =>
      visibleExpenses.reduce(
        (sum, item) => sum + (Number(item.amount) || 0),
        0
      ),
    [visibleExpenses]
  );

  const allVisibleSelected =
    visibleExpenses.length > 0 &&
    visibleExpenses.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleExpenses.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      amount: "",
      category: "",
      expenseFor: "",
      paymentType: "Cash",
      referenceNumber: "",
      expenseDate: "2025-08-12",
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setFormData({
      amount: String(item.amount),
      category: item.category,
      expenseFor: item.expenseFor,
      paymentType: item.paymentType,
      referenceNumber: item.referenceNumber,
      expenseDate: toInputDate(item.expenseDate),
    });
    setModalOpen(true);
  };

  const handleSaveExpense = (e) => {
    e.preventDefault();
    const numericAmount = Number(formData.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setNotice("Please enter a valid expense amount.");
      return;
    }
    if (!formData.category.trim()) {
      setNotice("Please enter an expense category.");
      return;
    }

    const formattedDate = formatDisplayDate(formData.expenseDate);

    if (editingId !== null) {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                amount: numericAmount,
                category: formData.category.trim(),
                expenseFor: formData.expenseFor.trim() || "General Expense",
                paymentType: formData.paymentType,
                referenceNumber: formData.referenceNumber.trim() || "REF-000",
                expenseDate: formattedDate,
              }
            : item
        )
      );
      setNotice(`Expense "${formData.category.trim()}" updated.`);
    } else {
      const nextId =
        expenses.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setExpenses((prev) => [
        {
          id: nextId,
          amount: numericAmount,
          category: formData.category.trim(),
          expenseFor: formData.expenseFor.trim() || "General Expense",
          paymentType: formData.paymentType,
          referenceNumber:
            formData.referenceNumber.trim() || `EXP${1000 + nextId}`,
          expenseDate: formattedDate,
        },
        ...prev,
      ]);
      setNotice(`Expense "${formData.category.trim()}" added.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, category) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Expense entry "${category}" deleted.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Expense List
        </h1>

        <button
          type="button"
          onClick={openAddModal}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiPlus className="text-sm stroke-[2.5]" />
          <span>Add New</span>
        </button>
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
              aria-label="Search expenses"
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

        {selectedIds.length > 0 && (
          <span style={{ color: "var(--primary)" }} className="font-semibold">
            {selectedIds.length} selected
          </span>
        )}
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
              <th className="py-3 pl-4 w-11 text-center border-r border-slate-200">
                <input
                  type="checkbox"
                  aria-label="Select all expenses"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-14 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Amount
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Category
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Expense For
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Payment Type
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Reference Number
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Expense Date
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleExpenses.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-10 text-center text-xs text-slate-400"
                >
                  No expense records found.
                </td>
              </tr>
            ) : (
              visibleExpenses.map((item, index) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select expense ${item.referenceNumber}`}
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleRowSelect(item.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 font-medium text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {formatAmount(item.amount)}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.category}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.expenseFor}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.paymentType}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.referenceNumber}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.expenseDate}
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${item.referenceNumber}`}
                        className="btn btn-ghost btn-xs btn-square text-slate-600 hover:text-slate-900"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>
                      <ul
                        tabIndex={0}
                        className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-32 p-1.5 z-30 text-slate-700 text-left"
                      >
                        <li>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-lg py-1.5"
                          >
                            <FiEdit2 className="text-xs" />
                            <span>Edit</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id, item.category)}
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
        {visibleExpenses.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No expense records found.
          </div>
        ) : (
          visibleExpenses.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select expense ${item.referenceNumber}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleRowSelect(item.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-1 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.category}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.expenseFor} • Ref: {item.referenceNumber}
                    </p>
                  </div>
                </div>

                <span
                  style={{ color: "var(--primary)" }}
                  className="font-bold text-sm tabular-nums shrink-0"
                >
                  {formatAmount(item.amount)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-600 border-t border-slate-100">
                <span>
                  {item.paymentType} • {item.expenseDate}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.category)}
                    className="btn btn-xs btn-ghost text-rose-600 rounded-md"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/80 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleExpenses.length}</strong>{" "}
          of{" "}
          <strong className="text-slate-800">{filteredExpenses.length}</strong>{" "}
          entries
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          Total Expense:{" "}
          <span style={{ color: "var(--primary)" }}>
            {formatAmount(totalVisibleAmount)}
          </span>
        </span>
      </div>

      {/* Add / Edit Expense Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.form
              onSubmit={handleSaveExpense}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="px-4 py-3 flex items-center justify-between border-b border-slate-200/70"
              >
                <div className="flex items-center gap-2">
                  <FiCreditCard className="text-sm" />
                  <h2 className="text-sm font-bold">
                    {editingId !== null ? "Edit Expense" : "Add New Expense"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-slate-700">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Amount ({getCurrencySymbol()}) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          amount: e.target.value,
                        }))
                      }
                      placeholder="0.00"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      placeholder="e.g., Product Purchase, Supplement"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Expense For
                    </label>
                    <input
                      type="text"
                      value={formData.expenseFor}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          expenseFor: e.target.value,
                        }))
                      }
                      placeholder="e.g., Medicine Purchase"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Payment Type
                    </label>
                    <select
                      value={formData.paymentType}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          paymentType: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    >
                      {PAYMENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Reference Number
                    </label>
                    <input
                      type="text"
                      value={formData.referenceNumber}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          referenceNumber: e.target.value,
                        }))
                      }
                      placeholder="e.g., PPX8832"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Expense Date
                    </label>
                    <input
                      type="date"
                      value={formData.expenseDate}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          expenseDate: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn btn-sm border border-slate-300 bg-white rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: "var(--primary)" }}
                    className="btn btn-sm border-0 text-white rounded-md px-4 font-semibold"
                  >
                    {editingId !== null ? "Update" : "Save"}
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