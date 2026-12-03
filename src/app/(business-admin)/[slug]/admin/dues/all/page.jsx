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

const INITIAL_DUE_LIST = [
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
    name: "Abdul Kader",
    email: "abdul@mail.com",
    phone: "01899887766",
    type: "Wholesaler",
    dueAmount: 2300,
  },
  {
    id: 5,
    name: "Samiul Haque",
    email: "samiul@mail.com",
    phone: "01755667788",
    type: "Retailer",
    dueAmount: 2000,
  },
  {
    id: 6,
    name: "Nipa Islam",
    email: "nipa@mail.com",
    phone: "01911223344",
    type: "Wholesaler",
    dueAmount: 2500,
  },
  {
    id: 7,
    name: "Rakib Hasan",
    email: "rakibhasan@mail.com",
    phone: "01333334444",
    type: "Retailer",
    dueAmount: 2200,
  },
  {
    id: 8,
    name: "Karim Uddin",
    email: "karim@mail.com",
    phone: "01987654321",
    type: "Wholesaler",
    dueAmount: 2000,
  },
  {
    id: 9,
    name: "Sahidul Islam",
    email: "hasyl@mailinator.com",
    phone: "01346546132",
    type: "Supplier",
    dueAmount: 2100,
  },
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

export default function DueListPage() {
  const [dueItems, setDueItems] = useState(() => INITIAL_DUE_LIST.slice(0, 0));
  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL"); // ALL | SUPPLIER | CUSTOMER
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");

  // Modal state for payment collection or due adjustment
  const [activeDueItem, setActiveDueItem] = useState(null);
  const [modalMode, setModalMode] = useState("pay"); // "pay" | "edit"
  const [amountInput, setAmountInput] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    salesApi.dues()
      .then((result) => {
        if (active) {
          setDueItems((result.sales || []).map((sale) => ({
            id: String(sale._id),
            name: sale.customerName || "Customer",
            email: sale.customerEmail || "",
            phone: sale.customerPhone || "",
            type: "Customer",
            dueAmount: Number(sale.dueAmount) || 0,
          })));
        }
      })
      .catch((error) => {
        if (active) setNotice(`Could not load due records: ${error.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totals = useMemo(() => {
    const supplierDue = dueItems
      .filter((item) => item.type.toLowerCase() === "supplier")
      .reduce((sum, item) => sum + (Number(item.dueAmount) || 0), 0);

    const customerDue = dueItems
      .filter((item) => item.type.toLowerCase() !== "supplier")
      .reduce((sum, item) => sum + (Number(item.dueAmount) || 0), 0);

    return { supplierDue, customerDue };
  }, [dueItems]);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return dueItems.filter((item) => {
      const isSupplier = item.type.toLowerCase() === "supplier";
      if (typeFilter === "SUPPLIER" && !isSupplier) return false;
      if (typeFilter === "CUSTOMER" && isSupplier) return false;

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        String(item.dueAmount).toLowerCase().includes(q)
      );
    });
  }, [dueItems, searchText, typeFilter]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, pageSize),
    [filteredItems, pageSize]
  );

  const toggleTypeFilter = (nextType) => {
    setTypeFilter((prev) => (prev === nextType ? "ALL" : nextType));
  };

  const openActionModal = (item, mode) => {
    setActiveDueItem(item);
    setModalMode(mode);
    setAmountInput(mode === "edit" ? String(item.dueAmount) : "");
  };

  const handleConfirmDueAction = async (e) => {
    e.preventDefault();
    if (!activeDueItem) return;

    const numericValue = Number(amountInput);
    if (!Number.isFinite(numericValue) || numericValue < 0) {
      setNotice("Please enter a valid non-negative amount.");
      return;
    }

    if (modalMode === "pay" && (numericValue <= 0 || numericValue > activeDueItem.dueAmount)) {
      setNotice("Payment must be greater than zero and cannot exceed the current due.");
      return;
    }

    try {
      if (modalMode === "pay") {
        await salesApi.recordPayment(activeDueItem.id, {
          amount: numericValue,
          paymentType: "Cash",
        });
        const remainingDue = Math.max(0, Number((activeDueItem.dueAmount - numericValue).toFixed(2)));
        setDueItems((prev) => prev
          .map((row) => row.id === activeDueItem.id ? { ...row, dueAmount: remainingDue } : row)
          .filter((row) => row.dueAmount > 0));
        setNotice(`Collected ${formatCurrency(numericValue)} from ${activeDueItem.name}. Remaining due: ${formatCurrency(remainingDue)}.`);
      } else {
        await salesApi.updateDue(activeDueItem.id, numericValue);
        setDueItems((prev) => prev
          .map((row) => row.id === activeDueItem.id ? { ...row, dueAmount: numericValue } : row)
          .filter((row) => row.dueAmount > 0));
        setNotice(`Updated due amount for ${activeDueItem.name} to ${formatCurrency(numericValue)}.`);
      }
      setActiveDueItem(null);
      setAmountInput("");
    } catch (error) {
      setNotice(`Could not update due: ${error.message}`);
    }
  };

  const handleRemoveDue = async (id, name) => {
    try {
      await salesApi.delete(id);
      setDueItems((prev) => prev.filter((row) => row.id !== id));
      setNotice(`Removed sale due record for ${name}. Stock has been restored.`);
    } catch (error) {
      setNotice(`Could not remove due record: ${error.message}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full space-y-4 text-xs"
    >
      {/* Top Summary Cards Container */}
      <div className="bg-white border border-slate-300 rounded-xl shadow-2xs p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => toggleTypeFilter("SUPPLIER")}
            className={`min-w-36 rounded-xl bg-emerald-100/80 border px-4 py-2.5 text-left transition cursor-pointer ${
              typeFilter === "SUPPLIER"
                ? "border-emerald-500 ring-2 ring-emerald-200"
                : "border-emerald-200/90 hover:border-emerald-300"
            }`}
          >
            <p className="text-xs font-semibold text-slate-800">
              Supplier Due
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
              {formatCurrency(totals.supplierDue)}
            </p>
          </button>

          <button
            type="button"
            onClick={() => toggleTypeFilter("CUSTOMER")}
            style={{
              backgroundColor: "var(--light)",
              borderColor:
                typeFilter === "CUSTOMER"
                  ? "var(--primary)"
                  : "var(--secondary)",
            }}
            className={`min-w-36 rounded-xl border px-4 py-2.5 text-left transition cursor-pointer ${
              typeFilter === "CUSTOMER" ? "ring-2 ring-slate-200" : ""
            }`}
          >
            <p className="text-xs font-semibold text-slate-800">
              Customer Due
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
              {formatCurrency(totals.customerDue)}
            </p>
          </button>

          {typeFilter !== "ALL" && (
            <button
              type="button"
              onClick={() => setTypeFilter("ALL")}
              className="btn btn-xs border border-slate-300 bg-white rounded-md text-slate-700"
            >
              Clear Filter ({typeFilter === "SUPPLIER" ? "Supplier" : "Customer"})
            </button>
          )}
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

      {/* Main Due List Card */}
      <div className="bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden">
        {/* Card Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2">
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            Due List
          </h1>
          <span
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums"
          >
            {visibleItems.length} Entries
          </span>
        </div>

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
                aria-label="Search due list"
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
                  Name
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Email
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Phone
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Type
                </th>
                <th className="py-3 text-center border-r border-slate-200">
                  Due Amount
                </th>
                <th className="py-3 pr-4 w-20 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
              {visibleItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-xs text-slate-400"
                  >
                    {loading ? "Loading due records..." : "No due records found."}
                  </td>
                </tr>
              ) : (
                visibleItems.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-4 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3 text-center text-slate-600 whitespace-nowrap border-r border-slate-200">
                      {item.email}
                    </td>
                    <td className="py-3 text-center text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {item.phone}
                    </td>
                    <td className="py-3 text-center text-slate-700 whitespace-nowrap border-r border-slate-200">
                      {item.type}
                    </td>
                    <td className="py-3 text-center font-medium text-rose-500 tabular-nums whitespace-nowrap border-r border-slate-200">
                      {formatCurrency(item.dueAmount)}
                    </td>
                    <td className="py-3 pr-4 text-center">
                      <div className="dropdown dropdown-end">
                        <button
                          type="button"
                          tabIndex={0}
                          aria-label={`Actions for ${item.name}`}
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
                              onClick={() => handleRemoveDue(item.id, item.name)}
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
          {visibleItems.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-slate-400">
              No due records found.
            </div>
          ) : (
            visibleItems.map((item, index) => (
              <div key={item.id} className="p-4 bg-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.type} • {item.phone}
                    </p>
                  </div>

                  <span className="font-bold text-sm text-rose-500 tabular-nums shrink-0">
                    {formatCurrency(item.dueAmount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1.5 text-[11px] text-slate-600 border-t border-slate-100">
                  <span className="truncate">{item.email}</span>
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
                      onClick={() => handleRemoveDue(item.id, item.name)}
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
            <strong className="text-slate-800">{visibleItems.length}</strong> of{" "}
            <strong className="text-slate-800">{filteredItems.length}</strong>{" "}
            entries
          </span>
        </div>
      </div>

      {/* Collect Due / Edit Due Modal */}
      <AnimatePresence>
        {activeDueItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDueItem(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.form
              onSubmit={handleConfirmDueAction}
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
                  {modalMode === "pay" ? "Collect Due" : "Edit Due Amount"} —{" "}
                  {activeDueItem.name}
                </h2>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setActiveDueItem(null)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-3.5 text-slate-700">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                  <span className="text-slate-600">Current Due:</span>
                  <span className="font-bold text-rose-500 tabular-nums">
                    {formatCurrency(activeDueItem.dueAmount)}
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
                    max={
                      modalMode === "pay" ? activeDueItem.dueAmount : undefined
                    }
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
                    onClick={() => setActiveDueItem(null)}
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