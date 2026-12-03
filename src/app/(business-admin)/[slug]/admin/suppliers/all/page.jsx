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
  FiTruck,
} from "react-icons/fi";

const SUPPLIER_AVATARS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&h=120&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop&crop=faces",
];

const INITIAL_SUPPLIERS = [
  {
    id: 1,
    image: SUPPLIER_AVATARS[0],
    name: "Jahirul Alam",
    email: "jahirul@mail.com",
    type: "Supplier",
    phone: "01633004455",
    due: 12511.08,
  },
  {
    id: 2,
    image: SUPPLIER_AVATARS[1],
    name: "Tariqul Islam",
    email: "tariqul@mail.com",
    type: "Supplier",
    phone: "01811002233",
    due: 656077.5,
  },
  {
    id: 3,
    image: SUPPLIER_AVATARS[2],
    name: "Marzia Rahman",
    email: "marzia@mail.com",
    type: "Supplier",
    phone: "01799001122",
    due: 3300,
  },
  {
    id: 4,
    image: SUPPLIER_AVATARS[3],
    name: "Kamrul Hasan",
    email: "kamrul@mail.com",
    type: "Supplier",
    phone: "01677889900",
    due: 0,
  },
  {
    id: 5,
    image: SUPPLIER_AVATARS[4],
    name: "Shahriar Kabir",
    email: "shahriar@mail.com",
    type: "Supplier",
    phone: "01700011223",
    due: 0,
  },
  {
    id: 6,
    image: SUPPLIER_AVATARS[5],
    name: "Sahidul Islam",
    email: "hasyl@mailinator.com",
    type: "Supplier",
    phone: "01346546132",
    due: 2100,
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

export default function SupplierListPage() {
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    type: "Supplier",
    phone: "",
    due: "",
    image: SUPPLIER_AVATARS[0],
  });

  const filteredSuppliers = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.type.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q)
    );
  }, [suppliers, searchText]);

  const visibleSuppliers = useMemo(
    () => filteredSuppliers.slice(0, pageSize),
    [filteredSuppliers, pageSize]
  );

  const allVisibleSelected =
    visibleSuppliers.length > 0 &&
    visibleSuppliers.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleSuppliers.map((row) => row.id));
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
      name: "",
      email: "",
      type: "Supplier",
      phone: "",
      due: "",
      image: SUPPLIER_AVATARS[0],
    });
    setModalOpen(true);
  };

  const openEditModal = (supplier) => {
    setEditingId(supplier.id);
    setFormData({
      name: supplier.name,
      email: supplier.email,
      type: supplier.type,
      phone: supplier.phone,
      due: String(supplier.due),
      image: supplier.image || SUPPLIER_AVATARS[0],
    });
    setModalOpen(true);
  };

  const handleSaveSupplier = (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    if (!trimmedName || !trimmedPhone) {
      setNotice("Please provide supplier name and phone number.");
      return;
    }

    const parsedDue = Number(formData.due);
    const safeDue = Number.isFinite(parsedDue) && parsedDue >= 0 ? parsedDue : 0;

    if (editingId !== null) {
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? {
                ...s,
                name: trimmedName,
                email: formData.email.trim(),
                type: formData.type,
                phone: trimmedPhone,
                due: safeDue,
                image: formData.image.trim() || SUPPLIER_AVATARS[0],
              }
            : s
        )
      );
      setNotice(`Supplier "${trimmedName}" updated.`);
    } else {
      const nextId =
        suppliers.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setSuppliers((prev) => [
        {
          id: nextId,
          name: trimmedName,
          email: formData.email.trim(),
          type: formData.type,
          phone: trimmedPhone,
          due: safeDue,
          image:
            formData.image.trim() ||
            SUPPLIER_AVATARS[nextId % SUPPLIER_AVATARS.length],
        },
        ...prev,
      ]);
      setNotice(`Supplier "${trimmedName}" added.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, name) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Supplier "${name}" removed.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Supplier List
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
          <span>Add new Supplier</span>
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
              aria-label="Search suppliers"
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
      <div className="hidden md:block overflow-x-auto border-t border-slate-200">
        <table className="table table-sm w-full">
          <thead>
            <tr className="bg-slate-100/80 text-slate-800 border-b border-slate-200 text-xs font-semibold">
              <th className="py-3 pl-4 w-11 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all suppliers"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-14 text-center">SL.</th>
              <th className="py-3 w-20 text-center">Image</th>
              <th className="py-3 text-center">Name</th>
              <th className="py-3 text-center">Email</th>
              <th className="py-3 text-center">Type</th>
              <th className="py-3 text-center">Phone</th>
              <th className="py-3 text-center">Due</th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleSuppliers.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-10 text-center text-xs text-slate-400"
                >
                  No suppliers found.
                </td>
              </tr>
            ) : (
              visibleSuppliers.map((supplier, index) => (
                <tr
                  key={supplier.id}
                  className="hover:bg-slate-50/75 transition-colors"
                >
                  <td className="py-3 pl-4 text-center">
                    <input
                      type="checkbox"
                      aria-label={`Select ${supplier.name}`}
                      checked={selectedIds.includes(supplier.id)}
                      onChange={() => toggleRowSelect(supplier.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="py-3 text-center">
                    <div className="inline-flex items-center justify-center w-8 h-8 rounded-md overflow-hidden border border-slate-200 bg-slate-100 mx-auto">
                      <img
                        src={supplier.image}
                        alt={supplier.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="py-3 text-center font-medium text-slate-800 whitespace-nowrap">
                    {supplier.name}
                  </td>
                  <td className="py-3 text-center text-slate-600 whitespace-nowrap">
                    {supplier.email}
                  </td>
                  <td className="py-3 text-center text-slate-700 whitespace-nowrap">
                    {supplier.type}
                  </td>
                  <td className="py-3 text-center text-slate-700 tabular-nums whitespace-nowrap">
                    {supplier.phone}
                  </td>
                  <td className="py-3 text-center font-medium text-rose-500 tabular-nums whitespace-nowrap">
                    {formatCurrency(supplier.due)}
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${supplier.name}`}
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
                            onClick={() => openEditModal(supplier)}
                            className="rounded-lg py-1.5"
                          >
                            <FiEdit2 className="text-xs" />
                            <span>Edit</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(supplier.id, supplier.name)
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
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
        {visibleSuppliers.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No suppliers found.
          </div>
        ) : (
          visibleSuppliers.map((supplier, index) => (
            <div key={supplier.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${supplier.name}`}
                    checked={selectedIds.includes(supplier.id)}
                    onChange={() => toggleRowSelect(supplier.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 shrink-0"
                  />
                  <img
                    src={supplier.image}
                    alt={supplier.name}
                    className="w-9 h-9 rounded-md object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {supplier.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {supplier.type} • {supplier.phone}
                    </p>
                  </div>
                </div>

                <span className="font-bold text-rose-500 tabular-nums shrink-0">
                  {formatCurrency(supplier.due)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-600">
                <span className="truncate">{supplier.email}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(supplier)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(supplier.id, supplier.name)}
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
      <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleSuppliers.length}</strong>{" "}
          of{" "}
          <strong className="text-slate-800">
            {filteredSuppliers.length}
          </strong>{" "}
          entries
        </span>
      </div>

      {/* Add / Edit Supplier Modal */}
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
              onSubmit={handleSaveSupplier}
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
                  <FiTruck className="text-sm" />
                  <h2 className="text-sm font-bold">
                    {editingId !== null ? "Edit Supplier" : "Add New Supplier"}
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
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Supplier full name"
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Phone <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="017XXXXXXXX"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          type: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    >
                      <option value="Supplier">Supplier</option>
                      <option value="Distributor">Distributor</option>
                      <option value="Manufacturer">Manufacturer</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="supplier@mail.com"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Due Amount ({getCurrencySymbol()})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={formData.due}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          due: e.target.value,
                        }))
                      }
                      placeholder="0"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        image: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                    className={`input input-bordered h-10 w-full rounded-md bg-white text-xs sm:text-sm ${INPUT_BORDER}`}
                  />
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