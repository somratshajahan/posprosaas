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
  FiBriefcase,
} from "react-icons/fi";

const INITIAL_DEPARTMENTS = [
  {
    id: 1,
    name: "Sales & Marketing",
    description: "Handles retail/wholesale sales, promotions, and customer care.",
    status: true,
  },
  {
    id: 2,
    name: "Inventory & Pharmacy",
    description: "Manages stock levels, batch expiry, and supplier deliveries.",
    status: true,
  },
  {
    id: 3,
    name: "Accounts & Finance",
    description: "Oversees income, expenses, tax records, and due collection.",
    status: true,
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function DepartmentListPage() {
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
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

  const filteredDepartments = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (dept) =>
        dept.name.toLowerCase().includes(q) ||
        dept.description.toLowerCase().includes(q)
    );
  }, [departments, searchText]);

  const visibleDepartments = useMemo(
    () => filteredDepartments.slice(0, pageSize),
    [filteredDepartments, pageSize]
  );

  const allVisibleSelected =
    visibleDepartments.length > 0 &&
    visibleDepartments.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleDepartments.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleStatus = (id) => {
    setDepartments((prev) =>
      prev.map((dept) => {
        if (dept.id !== id) return dept;
        const nextStatus = !dept.status;
        setNotice(
          `Department "${dept.name}" set to ${
            nextStatus ? "Active" : "Inactive"
          }.`
        );
        return { ...dept, status: nextStatus };
      })
    );
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ name: "", description: "", status: true });
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingId(dept.id);
    setFormData({
      name: dept.name,
      description: dept.description,
      status: dept.status,
    });
    setModalOpen(true);
  };

  const handleResetForm = () => {
    setFormData({ name: "", description: "", status: true });
  };

  const handleSaveDepartment = (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      setNotice("Please enter a department name.");
      return;
    }

    if (editingId !== null) {
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.id === editingId
            ? {
                ...dept,
                name: trimmedName,
                description: formData.description.trim(),
                status: formData.status,
              }
            : dept
        )
      );
      setNotice(`Department "${trimmedName}" updated.`);
    } else {
      const nextId =
        departments.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setDepartments((prev) => [
        {
          id: nextId,
          name: trimmedName,
          description: formData.description.trim(),
          status: formData.status,
        },
        ...prev,
      ]);
      setNotice(`Department "${trimmedName}" created.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, name) => {
    setDepartments((prev) => prev.filter((dept) => dept.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Department "${name}" deleted.`);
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
          Department List
        </h1>

        <button
          type="button"
          onClick={openCreateModal}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiPlus className="text-sm stroke-[2.5]" />
          <span>Add Department</span>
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
              aria-label="Search departments"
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
                  aria-label="Select all departments"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Name
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Description
              </th>
              <th className="py-3 w-36 text-center border-r border-slate-200">
                Status
              </th>
              <th className="py-3 pr-4 w-24 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleDepartments.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No departments found.
                </td>
              </tr>
            ) : (
              visibleDepartments.map((dept, index) => (
                <tr
                  key={dept.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select ${dept.name}`}
                      checked={selectedIds.includes(dept.id)}
                      onChange={() => toggleRowSelect(dept.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                    {dept.name}
                  </td>
                  <td className="py-3 text-slate-600 border-r border-slate-200">
                    {dept.description}
                  </td>
                  <td className="py-3 text-center border-r border-slate-200">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={dept.status}
                      aria-label={`Toggle status for ${dept.name}`}
                      onClick={() => handleToggleStatus(dept.id)}
                      style={{
                        backgroundColor: dept.status
                          ? "var(--primary)"
                          : "#CBD5E1",
                      }}
                      className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                          dept.status ? "translate-x-4.5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${dept.name}`}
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
                            onClick={() => openEditModal(dept)}
                            className="rounded-lg py-1.5"
                          >
                            <FiEdit2 className="text-xs" />
                            <span>Edit</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(dept.id, dept.name)}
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
        {visibleDepartments.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No departments found.
          </div>
        ) : (
          visibleDepartments.map((dept, index) => (
            <div key={dept.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${dept.name}`}
                    checked={selectedIds.includes(dept.id)}
                    onChange={() => toggleRowSelect(dept.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {dept.name}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      {dept.description || "No description"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={dept.status}
                  aria-label={`Toggle status for ${dept.name}`}
                  onClick={() => handleToggleStatus(dept.id)}
                  style={{
                    backgroundColor: dept.status ? "var(--primary)" : "#CBD5E1",
                  }}
                  className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                      dept.status ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEditModal(dept)}
                  className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                >
                  <FiEdit2 className="text-[11px]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(dept.id, dept.name)}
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
          <strong className="text-slate-800">
            {visibleDepartments.length}
          </strong>{" "}
          of{" "}
          <strong className="text-slate-800">
            {filteredDepartments.length}
          </strong>{" "}
          entries
        </span>
      </div>

      {/* Create / Edit Department Modal */}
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
              onSubmit={handleSaveDepartment}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div className="px-4 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white">
                <div className="flex items-center gap-2">
                  <FiBriefcase
                    style={{ color: "var(--primary)" }}
                    className="text-sm"
                  />
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {editingId !== null
                      ? "Edit Department"
                      : "Create Department"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-ghost btn-xs btn-square text-rose-500 hover:bg-rose-50"
                >
                  <FiX className="text-base" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-4 text-slate-700">
                <div>
                  <label
                    htmlFor="department-name"
                    className="block text-xs font-medium text-slate-800 mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="department-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Enter Department Name"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="department-description"
                    className="block text-xs font-medium text-slate-800 mb-1.5"
                  >
                    Description
                  </label>
                  <textarea
                    id="department-description"
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Enter Description"
                    className={`textarea textarea-bordered w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 resize-y ${INPUT_BORDER}`}
                  />
                </div>

                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="btn btn-sm h-9 px-5 rounded-md border border-rose-400 bg-white hover:bg-rose-50 text-rose-600 font-medium"
                  >
                    Reset
                  </button>

                  <button
                    type="submit"
                    style={{
                      backgroundColor: "var(--primary)",
                      borderColor: "var(--primary)",
                    }}
                    className="btn btn-sm h-9 px-6 rounded-md border text-white font-semibold"
                  >
                    Save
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