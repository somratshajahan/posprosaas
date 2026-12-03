"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiPrinter,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";
import { superAdminApi } from "@/lib/api";

export default function CategoryListPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [perPage, setPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    let active = true;

    superAdminApi.categories.list()
      .then(({ categories: apiCategories = [] }) => {
        if (!active) return;
        setCategories(apiCategories.map((category) => ({
          id: String(category._id),
          name: String(category.name || "Unnamed category"),
          description: String(category.description || ""),
          status: Boolean(category.isActive ?? category.status ?? true),
          storeCount: Number(category.storeCount || 0),
          isDerived: Boolean(category.isDerived),
        })));
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load categories.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  const totalResults = filteredCategories.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * perPage;
  const paginatedCategories = filteredCategories.slice(
    startIndex,
    startIndex + perPage
  );

  const allCurrentSelected =
    paginatedCategories.length > 0 &&
    paginatedCategories.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      const pageIds = new Set(paginatedCategories.map((c) => c.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...paginatedCategories.map((c) => c.id),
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
    const category = categories.find((item) => item.id === id);
    if (!category) return;

    const status = !category.status;
    try {
      await superAdminApi.categories.updateCategory(id, { isActive: status });
      setCategories((prev) =>
        prev.map((item) => item.id === id ? { ...item, status } : item)
      );
      setError("");
    } catch (err) {
      setError(err.message || "Unable to update category status.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await superAdminApi.categories.deleteCategory(id);
      setCategories((prev) => prev.filter((category) => category.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setError("");
    } catch (err) {
      setError(err.message || "Unable to delete category.");
    }
  };

  const handleExportCSV = () => {
    const headers = ["SL", "Category", "Description", "Status"];
    const rows = filteredCategories.map((cat, idx) => [
      idx + 1,
      `"${cat.name}"`,
      `"${cat.description}"`,
      cat.status ? "Active" : "Inactive",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "category_list.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            Category List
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

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/super-admin/category-list/create"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiPlus className="text-base" />
            <span>Add Category</span>
          </Link>
        </motion.div>
      </div>

      {/* Controls Bar: Show & Search Flexed Side-by-Side */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-2.5 flex-1 min-w-[260px]">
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
              aria-label="Search categories"
            >
              <FiSearch className="text-sm" />
            </button>
          </form>
        </div>

        {/* Export Action Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={handleExportCSV}
            title="Export CSV"
            style={{
              backgroundColor: "var(--light)",
              color: "var(--primary)",
            }}
            className="btn btn-sm btn-square border-0 rounded-lg hover:opacity-85"
          >
            <FaFileCsv className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={handleExportCSV}
            title="Export Excel"
            className="btn btn-sm btn-square border-0 rounded-lg bg-indigo-50 text-[var(--secondary)] hover:bg-indigo-100"
          >
            <FaFileExcel className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => window.print()}
            title="Print Category List"
            className="btn btn-sm btn-square border-0 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <FiPrinter className="text-base" />
          </motion.button>
        </div>
      </div>

      {/* Category Table */}
      {error && (
        <p role="alert" className="mb-3 text-sm text-error">
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="table w-full text-left">
          <thead>
            <tr
              style={{ backgroundColor: "var(--light)" }}
              className="text-slate-800 text-xs font-bold border-b border-slate-200/60"
            >
              <th className="w-12 text-center py-3.5">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-400 checked:bg-[var(--primary)]"
                  aria-label="Select all categories"
                />
              </th>
              <th className="w-16 text-center py-3.5">SL.</th>
              <th className="py-3.5">Category</th>
              <th className="py-3.5">Description</th>
              <th className="w-28 text-center py-3.5">Status</th>
              <th className="w-24 text-center py-3.5">Action</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700 divide-y divide-slate-100">
            {paginatedCategories.length > 0 ? (
              paginatedCategories.map((cat, idx) => {
                const isSelected = selectedIds.includes(cat.id);

                return (
                  <motion.tr
                    key={cat.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.02 }}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-[var(--light)]/50"
                        : "hover:bg-[var(--light)]/30"
                    }`}
                  >
                    <td className="text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRowSelect(cat.id)}
                        className="checkbox checkbox-xs rounded border-slate-300 checked:bg-[var(--primary)]"
                        aria-label={`Select ${cat.name}`}
                      />
                    </td>

                    <td className="text-center font-medium text-slate-600">
                      {startIndex + idx + 1}
                    </td>

                    <td className="font-semibold text-slate-800 whitespace-nowrap">
                      {cat.name}
                      {cat.storeCount > 0 && (
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {cat.storeCount} {cat.storeCount === 1 ? "store" : "stores"}
                        </span>
                      )}
                    </td>

                    <td className="text-slate-500 max-w-md truncate">
                      {cat.description}
                    </td>

                    {/* Pill Status Toggle (Reference Image Style) */}
                    <td className="text-center">
                      {cat.isDerived ? (
                        <span className="text-xs font-medium text-slate-500">
                          In use
                        </span>
                      ) : (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={cat.status}
                          aria-label={`Toggle status for ${cat.name}`}
                          onClick={() => handleStatusToggle(cat.id)}
                          style={{
                            backgroundColor: cat.status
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
                              cat.status ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      )}
                    </td>

                    <td className="text-center">
                      {!cat.isDerived && (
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
                                href={`/super-admin/categories/edit/${cat.id}`}
                                className="hover:bg-[var(--light)]/60 hover:text-[var(--primary)] rounded-lg"
                              >
                                <FiEdit2 /> Edit
                              </Link>
                            </li>
                            <li>
                              <button
                                type="button"
                                onClick={() => handleDelete(cat.id)}
                                disabled={cat.storeCount > 0}
                                title={cat.storeCount > 0 ? "Category is used by stores" : undefined}
                                className="text-error hover:bg-error/10 rounded-lg"
                              >
                                <FiTrash2 /> Delete
                              </button>
                            </li>
                          </ul>
                        </div>
                      )}
                    </td>
                  </motion.tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="py-10 text-center text-xs text-slate-400"
                >
                  {isLoading
                    ? "Loading categories..."
                    : error
                      ? "Categories could not be loaded."
                      : "No categories found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Results Count & Pagination */}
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
    </motion.div>
  );
}