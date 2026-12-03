"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { productMetadataApi } from "@/lib/api";
import {
  FiPlus,
  FiSearch,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiX,
} from "react-icons/fi";

const modalFieldStyle = {
  backgroundColor: "rgba(219, 234, 254, 0.25)",
  borderColor: "var(--light)",
};

export default function ManufacturerListPage() {
  const [manufacturers, setManufacturers] = useState([]);
  const [pageError, setPageError] = useState("");
  const [perPage, setPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  // Add New Manufacturer Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mfgName, setMfgName] = useState("");
  const [mfgDescription, setMfgDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;
    productMetadataApi
      .list("manufacturers")
      .then(({ items }) => {
        if (active) {
          setManufacturers(items.map((item) => ({ ...item, hasCheckbox: true })));
        }
      })
      .catch((error) => {
        if (active) setPageError(error.message || "Could not load manufacturers.");
      });
    return () => {
      active = false;
    };
  }, []);

  const resetModalForm = () => {
    setMfgName("");
    setMfgDescription("");
  };

  const handleCloseModal = () => {
    resetModalForm();
    setFormError("");
    setIsModalOpen(false);
  };

  const handleCreateManufacturer = async (e) => {
    e.preventDefault();
    if (!mfgName.trim()) return;

    setSaving(true);
    try {
      const { item } = await productMetadataApi.create("manufacturers", {
        name: mfgName.trim(),
        description: mfgDescription.trim(),
      });
      setManufacturers((prev) => [{ ...item, hasCheckbox: true }, ...prev]);
      setCurrentPage(1);
      handleCloseModal();
      setPageError("");
    } catch (error) {
      setFormError(error.message || "Could not save this manufacturer.");
    } finally {
      setSaving(false);
    }
  };

  const filteredManufacturers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return manufacturers;
    return manufacturers.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [manufacturers, searchQuery]);

  const totalResults = filteredManufacturers.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * perPage;
  const paginatedManufacturers = filteredManufacturers.slice(
    startIndex,
    startIndex + perPage
  );

  const selectableRows = paginatedManufacturers.filter(
    (item) => item.hasCheckbox
  );
  const allCurrentSelected =
    selectableRows.length > 0 &&
    selectableRows.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      const pageIds = new Set(selectableRows.map((item) => item.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...selectableRows.map((item) => item.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStatusToggle = async (id) => {
    const manufacturer = manufacturers.find((item) => item.id === id);
    if (!manufacturer) return;
    try {
      const { item } = await productMetadataApi.update("manufacturers", id, {
        status: !manufacturer.status,
      });
      setManufacturers((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, status: item.status } : row
        )
      );
      setPageError("");
    } catch (error) {
      setPageError(error.message || "Could not update manufacturer status.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await productMetadataApi.delete("manufacturers", id);
      setManufacturers((prev) => prev.filter((item) => item.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setPageError("");
    } catch (error) {
      setPageError(error.message || "Could not delete this manufacturer.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Manufacturer List
          </h1>
          {selectedIds.length > 0 && (
            <span
              style={{
                backgroundColor: "var(--light)",
                color: "var(--primary)",
              }}
              className="badge border-0 text-xs font-semibold"
            >
              {selectedIds.length} selected
            </span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => setIsModalOpen(true)}
          style={{
            background:
              "linear-gradient(90deg, var(--primary), var(--secondary))",
          }}
          className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
        >
          <FiPlus className="text-base" />
          <span>Add New</span>
        </motion.button>
      </div>

      {pageError && (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {pageError}
        </p>
      )}

      {/* Controls Bar: Show & Search Flexed Side-by-Side */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-2.5 flex-1 min-w-65">
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{ borderColor: "var(--light)" }}
            className="select select-bordered select-sm w-28 shrink-0 rounded-lg bg-white text-slate-700 text-xs font-medium focus:outline-none focus:border-[var(--primary)]"
          >
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
            <option value={100}>Show 100</option>
          </select>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center flex-1 max-w-xs"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search..."
              style={{ borderColor: "var(--light)" }}
              className="input input-bordered input-sm w-full rounded-r-none rounded-l-lg bg-white text-xs focus:outline-none focus:border-[var(--primary)]"
            />
            <button
              type="submit"
              style={{ backgroundColor: "var(--primary)" }}
              className="btn btn-sm rounded-l-none rounded-r-lg border-0 text-white px-3 shrink-0 hover:opacity-90"
              aria-label="Search manufacturers"
            >
              <FiSearch className="text-sm" />
            </button>
          </form>
        </div>
      </div>

      {/* Manufacturer Data Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="table w-full text-center">
          <thead>
            <tr
              style={{ backgroundColor: "var(--light)" }}
              className="text-slate-800 text-xs font-bold border-b border-slate-200/60"
            >
              <th className="w-12 py-3.5">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-400 checked:bg-[var(--primary)]"
                  aria-label="Select all manufacturers"
                />
              </th>
              <th className="w-16 py-3.5">SL.</th>
              <th className="py-3.5">Name</th>
              <th className="py-3.5">Description</th>
              <th className="w-28 py-3.5">Status</th>
              <th className="w-24 py-3.5">Action</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700 divide-y divide-slate-100">
            {paginatedManufacturers.length > 0 ? (
              paginatedManufacturers.map((item, idx) => {
                const isSelected = selectedIds.includes(item.id);

                return (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.025 }}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-[var(--light)]/50"
                        : "hover:bg-[var(--light)]/30"
                    }`}
                  >
                    <td>
                      {item.hasCheckbox && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRowSelect(item.id)}
                          className="checkbox checkbox-xs rounded border-slate-300 checked:bg-[var(--primary)]"
                          aria-label={`Select ${item.name}`}
                        />
                      )}
                    </td>

                    <td className="font-medium text-slate-600">
                      {startIndex + idx + 1}
                    </td>

                    <td className="font-medium text-slate-800 whitespace-nowrap">
                      {item.name}
                    </td>

                    <td className="text-slate-600 whitespace-nowrap">
                      {item.description || ""}
                    </td>

                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.status}
                        aria-label={`Toggle status for ${item.name}`}
                        onClick={() => handleStatusToggle(item.id)}
                        style={{
                          backgroundColor: item.status
                            ? "var(--primary)"
                            : "#CBD5E1",
                        }}
                        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none"
                      >
                        <motion.span
                          layout
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 32,
                          }}
                          className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
                            item.status ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>

                    <td>
                      <div className="dropdown dropdown-end">
                        <div
                          tabIndex={0}
                          role="button"
                          className="btn btn-ghost btn-xs btn-circle text-slate-600 hover:bg-[var(--light)] hover:text-[var(--primary)]"
                        >
                          <FiMoreVertical className="text-base" />
                        </div>

                        <ul
                          tabIndex={0}
                          style={{ borderColor: "var(--light)" }}
                          className="dropdown-content menu menu-xs z-30 w-36 p-1.5 shadow-lg bg-white rounded-xl border text-left"
                        >
                          <li>
                            <Link
                              href={`/super-admin/manufacturers/edit/${item.id}`}
                              className="hover:bg-[var(--light)]/60 hover:text-[var(--primary)] rounded-lg"
                            >
                              <FiEdit2 /> Edit
                            </Link>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="text-error hover:bg-error/10 rounded-lg"
                            >
                              <FiTrash2 /> Delete
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </motion.tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-10 text-xs text-slate-400">
                  No manufacturers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Results Info & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 text-xs text-slate-600">
        <div>
          Showing{" "}
          <strong className="text-slate-900">
            {totalResults === 0 ? 0 : startIndex + 1}
          </strong>{" "}
          to{" "}
          <strong className="text-slate-900">
            {Math.min(startIndex + perPage, totalResults)}
          </strong>{" "}
          of <strong className="text-slate-900">{totalResults}</strong> results
        </div>

        <div className="join">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={{ borderColor: "var(--light)" }}
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-[var(--light)]/50 disabled:bg-slate-50"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
            const isCurrent = page === safePage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                style={
                  isCurrent
                    ? {
                        backgroundColor: "var(--primary)",
                        borderColor: "var(--primary)",
                        color: "#FFFFFF",
                      }
                    : { borderColor: "var(--light)" }
                }
                className={`join-item btn btn-xs sm:btn-sm ${
                  isCurrent
                    ? "font-bold"
                    : "bg-white text-slate-700 hover:bg-[var(--light)]/50"
                }`}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            style={{ borderColor: "var(--light)" }}
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-[var(--light)]/50 disabled:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* Add New Manufacturer Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-new-manufacturer-title"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 14 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              style={{ borderColor: "var(--light)" }}
              className="relative z-10 w-full max-w-md bg-white rounded-2xl border shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h2
                  id="add-new-manufacturer-title"
                  className="text-base sm:text-lg font-extrabold text-slate-900"
                >
                  Add New Manufacturer
                </h2>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close modal"
                  className="btn btn-ghost btn-xs btn-circle text-slate-500 hover:text-error hover:bg-error/10"
                >
                  <FiX className="text-lg" />
                </button>
              </div>

              {/* Modal Form */}
              <form
                onSubmit={handleCreateManufacturer}
                className="p-5 space-y-4"
              >
                {formError && (
                  <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {formError}
                  </p>
                )}
                {/* Name * */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                      Name <span className="text-error font-bold">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    required
                    value={mfgName}
                    onChange={(e) => setMfgName(e.target.value)}
                    placeholder="Enter Name"
                    style={modalFieldStyle}
                    className="input input-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
                  />
                </div>

                {/* Description */}
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs sm:text-sm font-semibold text-slate-800">
                      Description
                    </span>
                  </label>
                  <textarea
                    rows={3}
                    value={mfgDescription}
                    onChange={(e) => setMfgDescription(e.target.value)}
                    placeholder="Enter Description"
                    style={modalFieldStyle}
                    className="textarea textarea-bordered w-full rounded-lg text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--light)] focus:outline-none transition-all"
                  />
                </div>

                {/* Action Buttons: Reset & Save */}
                <div className="flex items-center justify-center gap-3 pt-3">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={resetModalForm}
                    style={{
                      borderColor: "var(--secondary)",
                      color: "var(--secondary)",
                    }}
                    className="btn btn-sm bg-white border rounded-lg px-6 font-semibold hover:bg-indigo-50"
                  >
                    Reset
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    disabled={saving}
                    style={{
                      background:
                        "linear-gradient(90deg, var(--primary), var(--secondary))",
                    }}
                    className="btn btn-sm border-0 text-white rounded-lg px-6 font-semibold shadow-sm hover:opacity-95"
                  >
                    {saving ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      "Save"
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
