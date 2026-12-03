"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiX,
} from "react-icons/fi";

const INITIAL_PAYMENT_TYPES = [
  { id: 1, name: "Cash", active: true },
  { id: 2, name: "Card", active: true },
  { id: 3, name: "Check", active: true },
  { id: 4, name: "Mobile Pay", active: true },
  { id: 5, name: "Due", active: true },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

function StatusSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      onClick={onChange}
      style={{
        backgroundColor: checked ? "var(--primary)" : "#cbd5e1",
      }}
      className="relative inline-flex items-center w-9 h-5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer shrink-0 align-middle focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[var(--primary)]"
    >
      <span
        className={`inline-block w-4 h-4 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function PaymentTypeListPage() {
  const [paymentTypes, setPaymentTypes] = useState(INITIAL_PAYMENT_TYPES);
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [notice, setNotice] = useState("");

  // Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [typeName, setTypeName] = useState("");
  const [typeStatus, setTypeStatus] = useState("Active");

  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return paymentTypes;
    return paymentTypes.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.active ? "active" : "inactive").includes(q)
    );
  }, [paymentTypes, searchText]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const allVisibleSelected = useMemo(() => {
    if (visibleRows.length === 0) return false;
    return visibleRows.every((row) => selectedIds.includes(row.id));
  }, [visibleRows, selectedIds]);

  const activeCount = useMemo(
    () => paymentTypes.filter((item) => item.active).length,
    [paymentTypes]
  );

  const handleToggleSelectAll = (checked) => {
    if (checked) {
      const merged = new Set([
        ...selectedIds,
        ...visibleRows.map((row) => row.id),
      ]);
      setSelectedIds(Array.from(merged));
    } else {
      const visibleSet = new Set(visibleRows.map((row) => row.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    }
  };

  const handleToggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleStatus = (id) => {
    setPaymentTypes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      )
    );
  };

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setTypeName("");
    setTypeStatus("Active");
    setIsModalOpen(true);
    setOpenMenuId(null);
    setNotice("");
  };

  const handleOpenEditModal = (row) => {
    setEditingId(row.id);
    setTypeName(row.name);
    setTypeStatus(row.active ? "Active" : "Inactive");
    setIsModalOpen(true);
    setOpenMenuId(null);
    setNotice("");
  };

  const handleResetModalForm = () => {
    if (editingId !== null) {
      const target = paymentTypes.find((item) => item.id === editingId);
      setTypeName(target?.name || "");
      setTypeStatus(target?.active ? "Active" : "Inactive");
    } else {
      setTypeName("");
      setTypeStatus("Active");
    }
  };

  const handleSavePaymentType = (e) => {
    e.preventDefault();
    const cleanName = typeName.trim();
    if (!cleanName) {
      setNotice("Please enter a payment type name.");
      setIsModalOpen(false);
      return;
    }

    const isActive = typeStatus === "Active";

    if (editingId !== null) {
      setPaymentTypes((prev) =>
        prev.map((row) =>
          row.id === editingId
            ? { ...row, name: cleanName, active: isActive }
            : row
        )
      );
      setNotice(`Payment type "${cleanName}" updated.`);
    } else {
      const nextId =
        paymentTypes.length > 0
          ? Math.max(...paymentTypes.map((p) => p.id)) + 1
          : 1;
      setPaymentTypes((prev) => [
        ...prev,
        { id: nextId, name: cleanName, active: isActive },
      ]);
      setNotice(`Payment type "${cleanName}" created.`);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setTypeName("");
    setTypeStatus("Active");
  };

  const handleDeleteRow = (id) => {
    setPaymentTypes((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setOpenMenuId(null);
    setNotice("Payment type deleted.");
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    setPaymentTypes((prev) =>
      prev.filter((item) => !selectedIds.includes(item.id))
    );
    setSelectedIds([]);
    setNotice("Selected payment types deleted.");
  };

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-white border-b border-slate-300 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h1 className="text-sm sm:text-base font-bold text-slate-900">
            Payment Type List
          </h1>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="btn btn-xs h-7 min-h-7 px-2.5 rounded-md border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-600 gap-1"
            >
              <FiTrash2 className="text-xs" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleOpenCreateModal}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm h-8 min-h-8 px-3.5 rounded-md border text-white text-xs font-semibold gap-1.5 shadow-2xs hover:opacity-95"
        >
          <FiPlus className="text-sm" />
          <span>Add new Payment Type</span>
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

      {/* Filter Toolbar */}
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
              aria-label="Search payment types"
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
              <th className="py-3 pl-4 w-12 text-center border-r border-slate-200">
                <input
                  type="checkbox"
                  aria-label="Select all visible payment types"
                  checked={allVisibleSelected}
                  onChange={(e) => handleToggleSelectAll(e.target.checked)}
                  className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                />
              </th>
              <th className="py-3 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Name
              </th>
              <th className="py-3 text-center border-r border-slate-200">
                Status
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No payment types found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, index) => {
                const isChecked = selectedIds.includes(item.id);
                const isMenuOpen = openMenuId === item.id;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 pl-4 text-center border-r border-slate-200">
                      <input
                        type="checkbox"
                        aria-label={`Select ${item.name}`}
                        checked={isChecked}
                        onChange={() => handleToggleRowSelect(item.id)}
                        className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white]"
                      />
                    </td>
                    <td className="py-3.5 text-center font-medium text-slate-700 tabular-nums border-r border-slate-200">
                      {index + 1}
                    </td>
                    <td className="py-3.5 text-center font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                      {item.name}
                    </td>
                    <td className="py-3.5 text-center whitespace-nowrap border-r border-slate-200">
                      <StatusSwitch
                        checked={Boolean(item.active)}
                        onChange={() => handleToggleStatus(item.id)}
                        label={`Toggle status for ${item.name}`}
                      />
                    </td>
                    <td className="py-3.5 pr-4 text-center relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${item.name}`}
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
                        <div className="absolute right-6 top-10 z-30 w-32 rounded-lg border border-slate-300 bg-white shadow-lg py-1 text-left">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(item)}
                            className="w-full px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FiEdit2 className="text-xs text-slate-500" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(item.id)}
                            className="w-full px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                          >
                            <FiTrash2 className="text-xs" />
                            <span>Delete</span>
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
            No payment types found.
          </div>
        ) : (
          visibleRows.map((item, index) => {
            const isChecked = selectedIds.includes(item.id);
            return (
              <div key={item.id} className="p-4 bg-white space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.name}`}
                      checked={isChecked}
                      onChange={() => handleToggleRowSelect(item.id)}
                      className="checkbox checkbox-xs rounded-[3px] border-slate-400 [--chkbg:var(--primary)] [--chkfg:white] mt-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-800 truncate">
                        #{index + 1} • {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Status: {item.active ? "Active" : "Inactive"}
                      </p>
                    </div>
                  </div>

                  <StatusSwitch
                    checked={Boolean(item.active)}
                    onChange={() => handleToggleStatus(item.id)}
                    label={`Toggle status for ${item.name}`}
                  />
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(item)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                  >
                    <FiEdit2 className="text-xs" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRow(item.id)}
                    className="btn btn-xs border border-rose-300 bg-rose-50 text-rose-600 rounded-md gap-1"
                  >
                    <FiTrash2 className="text-xs" />
                    <span>Delete</span>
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
        <span className="font-semibold text-slate-800 tabular-nums">
          Active:{" "}
          <span style={{ color: "var(--primary)" }}>{activeCount}</span> /{" "}
          {paymentTypes.length}
        </span>
      </div>

      {/* Create / Edit Payment Type Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              {/* Modal Header */}
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-200 bg-white">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  {editingId !== null
                    ? "Update Payment Type"
                    : "Create Payment Type"}
                </h2>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setIsModalOpen(false)}
                  className="w-7 h-7 rounded-md border border-sky-200 bg-sky-50/70 hover:bg-rose-50 hover:border-rose-200 text-rose-500 flex items-center justify-center transition cursor-pointer"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              {/* Modal Body */}
              <form
                onSubmit={handleSavePaymentType}
                className="p-4 sm:p-5 space-y-4 bg-white"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Name
                  </label>
                  <input
                    type="text"
                    value={typeName}
                    onChange={(e) => setTypeName(e.target.value)}
                    placeholder="Enter Name"
                    className="input input-bordered h-10 w-full rounded-lg border border-slate-300 focus:border-[var(--primary)] focus:outline-none bg-white text-xs text-slate-800 placeholder:text-slate-400 px-3.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Status
                  </label>
                  <select
                    value={typeStatus}
                    onChange={(e) => setTypeStatus(e.target.value)}
                    className="select select-bordered select-sm h-10 min-h-10 w-full rounded-lg border border-slate-300 focus:border-[var(--primary)] focus:outline-none bg-white text-xs text-slate-800 font-normal px-3.5"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetModalForm}
                    className="btn btn-sm h-9 min-h-9 px-6 rounded-lg border border-rose-500 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold"
                  >
                    Reset
                  </button>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: "var(--primary)",
                      borderColor: "var(--primary)",
                    }}
                    className="btn btn-sm h-9 min-h-9 px-7 rounded-lg border text-white text-xs font-semibold shadow-2xs hover:opacity-95"
                  >
                    {editingId !== null ? "Update" : "Save"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}