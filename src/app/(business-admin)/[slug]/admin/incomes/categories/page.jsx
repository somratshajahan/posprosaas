"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiX,
  FiTag,
} from "react-icons/fi";

const INITIAL_INCOME_CATEGORIES = [
  {
    id: 1,
    name: "Product sale",
    description: "Multivitamins, minerals, and health boosters",
    status: true,
  },
  {
    id: 2,
    name: "Delivery Charges",
    description: "Safety and immunity products during pandemic",
    status: true,
  },
  {
    id: 3,
    name: "Medical Device Sales",
    description: "Feminine hygiene and women's specific health products",
    status: true,
  },
  {
    id: 4,
    name: "Diagnostic Test Booking",
    description: "Skincare, oral care, haircare, and hygiene products",
    status: true,
  },
  {
    id: 5,
    name: "Baby Product Sales",
    description: "Multivitamins, minerals, and health boosters",
    status: true,
  },
  {
    id: 6,
    name: "Health Supplement Sales",
    description: "Over-the-counter drugs without prescription",
    status: true,
  },
  {
    id: 7,
    name: "Medicine Sales",
    description: "Doctor-prescribed drugs for various health conditions",
    status: true,
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function IncomeCategoryListPage() {
  const [categories, setCategories] = useState(INITIAL_INCOME_CATEGORIES);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: true,
  });

  const filteredCategories = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
    );
  }, [categories, searchText]);

  const visibleCategories = useMemo(
    () => filteredCategories.slice(0, pageSize),
    [filteredCategories, pageSize]
  );

  const allVisibleSelected =
    visibleCategories.length > 0 &&
    visibleCategories.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleCategories.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleStatus = (id) => {
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id !== id) return cat;
        const nextStatus = !cat.status;
        setNotice(
          `Income category "${cat.name}" set to ${
            nextStatus ? "Active" : "Inactive"
          }.`
        );
        return { ...cat, status: nextStatus };
      })
    );
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ name: "", description: "", status: true });
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingId(cat.id);
    setFormData({
      name: cat.name,
      description: cat.description,
      status: cat.status,
    });
    setModalOpen(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      setNotice("Please enter an income category name.");
      return;
    }

    if (editingId !== null) {
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === editingId
            ? {
                ...cat,
                name: trimmedName,
                description: formData.description.trim(),
                status: formData.status,
              }
            : cat
        )
      );
      setNotice(`Income category "${trimmedName}" updated.`);
    } else {
      const nextId =
        categories.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setCategories((prev) => [
        {
          id: nextId,
          name: trimmedName,
          description: formData.description.trim(),
          status: formData.status,
        },
        ...prev,
      ]);
      setNotice(`Income category "${trimmedName}" added.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, name) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Income category "${name}" deleted.`);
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
          Income Category List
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
              aria-label="Search income categories"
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
                  aria-label="Select all income categories"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Category Name
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Description
              </th>
              <th className="py-3 w-32 text-center border-r border-slate-200">
                Status
              </th>
              <th className="py-3 pr-4 w-24 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleCategories.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-xs text-slate-400"
                >
                  No income categories found.
                </td>
              </tr>
            ) : (
              visibleCategories.map((cat, index) => (
                <tr
                  key={cat.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select ${cat.name}`}
                      checked={selectedIds.includes(cat.id)}
                      onChange={() => toggleRowSelect(cat.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                    {cat.name}
                  </td>
                  <td className="py-3 text-slate-600 border-r border-slate-200">
                    {cat.description}
                  </td>
                  <td className="py-3 text-center border-r border-slate-200">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={cat.status}
                      aria-label={`Toggle status for ${cat.name}`}
                      onClick={() => handleToggleStatus(cat.id)}
                      style={{
                        backgroundColor: cat.status
                          ? "var(--primary)"
                          : "#CBD5E1",
                      }}
                      className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                          cat.status ? "translate-x-4.5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${cat.name}`}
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
                            onClick={() => openEditModal(cat)}
                            className="rounded-lg py-1.5"
                          >
                            <FiEdit2 className="text-xs" />
                            <span>Edit</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(cat.id, cat.name)}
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
        {visibleCategories.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No income categories found.
          </div>
        ) : (
          visibleCategories.map((cat, index) => (
            <div key={cat.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${cat.name}`}
                    checked={selectedIds.includes(cat.id)}
                    onChange={() => toggleRowSelect(cat.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {cat.name}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      {cat.description || "No description"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={cat.status}
                  aria-label={`Toggle status for ${cat.name}`}
                  onClick={() => handleToggleStatus(cat.id)}
                  style={{
                    backgroundColor: cat.status ? "var(--primary)" : "#CBD5E1",
                  }}
                  className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                      cat.status ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEditModal(cat)}
                  className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                >
                  <FiEdit2 className="text-[11px]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat.id, cat.name)}
                  className="btn btn-xs btn-ghost text-rose-600 rounded-md gap-1"
                >
                  <FiTrash2 className="text-[11px]" />
                  <span>Delete</span>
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
          <strong className="text-slate-800">{visibleCategories.length}</strong>{" "}
          of{" "}
          <strong className="text-slate-800">
            {filteredCategories.length}
          </strong>{" "}
          entries
        </span>
      </div>

      {/* Add / Edit Income Category Modal */}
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
              onSubmit={handleSaveCategory}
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
                  <FiTag className="text-sm" />
                  <h2 className="text-sm font-bold">
                    {editingId !== null
                      ? "Edit Income Category"
                      : "Add New Income Category"}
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

              <div className="p-4 space-y-3.5 text-slate-700">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Enter income category name"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Enter category description"
                    className={`textarea textarea-bordered w-full rounded-md bg-white text-xs sm:text-sm resize-y ${INPUT_BORDER}`}
                  />
                </div>

                <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.status}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        status: e.target.checked,
                      }))
                    }
                    className="checkbox checkbox-xs rounded border-slate-400"
                  />
                  <span>Active Status</span>
                </label>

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