"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiPrinter,
  FiMoreVertical,
  FiEye,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";
import { FaFileCsv, FaFileExcel } from "react-icons/fa";
import Link from "next/link";

const initialStores = [
  { id: 1, name: "mutyrvvwhf", category: "Pharmacy Store", phone: "2623", package: "Free", lastEnroll: "28 Nov, 2026", expiredDate: "05 Dec, 2026" },
  { id: 2, name: "dedpslsttm", category: "Pharmacy Store", phone: "1301", package: "Free", lastEnroll: "28 Nov, 2026", expiredDate: "05 Dec, 2026" },
  { id: 3, name: "qswqvlhfmw", category: "Pharmacy Store", phone: "5769", package: "Free", lastEnroll: "28 Nov, 2026", expiredDate: "05 Dec, 2026" },
  { id: 4, name: "lxquovhnuj", category: "Pharmacy Store", phone: "2628", package: "Free", lastEnroll: "28 Nov, 2026", expiredDate: "05 Dec, 2026" },
  { id: 5, name: "fumyzdljgn", category: "Pharmacy Store", phone: "1764", package: "Free", lastEnroll: "27 Nov, 2026", expiredDate: "04 Dec, 2026" },
  { id: 6, name: "toyyxptymv", category: "Pharmacy Store", phone: "9230", package: "Free", lastEnroll: "27 Nov, 2026", expiredDate: "04 Dec, 2026" },
  { id: 7, name: "vedjtkuyxz", category: "Pharmacy Store", phone: "325", package: "Free", lastEnroll: "27 Nov, 2026", expiredDate: "04 Dec, 2026" },
  { id: 8, name: "kywdeyhogw", category: "Pharmacy Store", phone: "4818", package: "Free", lastEnroll: "26 Nov, 2026", expiredDate: "03 Dec, 2026" },
  { id: 9, name: "qxveqwvvem", category: "Pharmacy Store", phone: "5834", package: "Free", lastEnroll: "26 Nov, 2026", expiredDate: "03 Dec, 2026" },
  { id: 10, name: "zpiynmpwjy", category: "Pharmacy Store", phone: "6027", package: "Free", lastEnroll: "26 Nov, 2026", expiredDate: "03 Dec, 2026" },
  { id: 11, name: "wyxrwtvzxq", category: "Pharmacy Store", phone: "3183", package: "Free", lastEnroll: "25 Nov, 2026", expiredDate: "02 Dec, 2026" },
  { id: 12, name: "enzhuprokl", category: "Pharmacy Store", phone: "8606", package: "Free", lastEnroll: "25 Nov, 2026", expiredDate: "02 Dec, 2026" },
  { id: 13, name: "qevezmygqx", category: "Pharmacy Store", phone: "5647", package: "Free", lastEnroll: "24 Nov, 2026", expiredDate: "01 Dec, 2026" },
  { id: 14, name: "trkzgposqo", category: "Pharmacy Store", phone: "6283", package: "Free", lastEnroll: "24 Nov, 2026", expiredDate: "01 Dec, 2026" },
  { id: 15, name: "ggtktrxovy", category: "Pharmacy Store", phone: "5076", package: "Free", lastEnroll: "24 Nov, 2026", expiredDate: "01 Dec, 2026" },
  { id: 16, name: "kvoummiwvg", category: "Pharmacy Store", phone: "3372", package: "Free", lastEnroll: "24 Nov, 2026", expiredDate: "01 Dec, 2026" },
  { id: 17, name: "wysqkdnfsn", category: "Pharmacy Store", phone: "3290", package: "Free", lastEnroll: "23 Nov, 2026", expiredDate: "30 Nov, 2026" },
  { id: 18, name: "lgwpvezymx", category: "Pharmacy Store", phone: "1914", package: "Free", lastEnroll: "23 Nov, 2026", expiredDate: "30 Nov, 2026" },
  { id: 19, name: "tlsehntgfy", category: "Pharmacy Store", phone: "6465", package: "Free", lastEnroll: "21 Nov, 2026", expiredDate: "28 Nov, 2026" },
  { id: 20, name: "qxzxrsttes", category: "Pharmacy Store", phone: "9380", package: "Free", lastEnroll: "21 Nov, 2026", expiredDate: "28 Nov, 2026" },
  ...Array.from({ length: 54 }, (_, idx) => ({
    id: idx + 21,
    name: `pharma_store_${idx + 21}`,
    category: "Pharmacy Store",
    phone: `${1000 + idx}`,
    package: idx % 5 === 0 ? "Premium" : "Free",
    lastEnroll: "20 Nov, 2026",
    expiredDate: "27 Nov, 2026",
  })),
];

export default function StoreListPage() {
  const [stores, setStores] = useState(initialStores);
  const [perPage, setPerPage] = useState(20);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);

  // Search filter
  const filteredStores = useMemo(() => {
    const q = appliedSearch.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.package.toLowerCase().includes(q)
    );
  }, [stores, appliedSearch]);

  const totalResults = filteredStores.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * perPage;
  const paginatedStores = filteredStores.slice(startIndex, startIndex + perPage);

  // Select All / Single Row Checkbox
  const allCurrentSelected =
    paginatedStores.length > 0 &&
    paginatedStores.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      const currentIds = new Set(paginatedStores.map((i) => i.id));
      setSelectedIds((prev) => prev.filter((id) => !currentIds.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...paginatedStores.map((i) => i.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Store Name",
      "Category",
      "Phone",
      "Package",
      "Last Enroll",
      "Expired Date",
    ];
    const rows = filteredStores.map((s, idx) => [
      idx + 1,
      s.name,
      s.category,
      s.phone,
      s.package,
      s.lastEnroll,
      s.expiredDate,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "store_list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteStore = (id) => {
    setStores((prev) => prev.filter((s) => s.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  // Pagination page numbers (1, 2, 3, 4...)
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxVisible = 4;
    let start = Math.max(1, safePage - 1);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
    >
      {/* Top Title & Add Store Link Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Store List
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
            href="/super-admin/stores/create"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiPlus className="text-base" />
            <span>Add Store</span>
          </Link>
        </motion.div>
      </div>

      {/* Controls Bar: Show 20, Search Input & Export Icons */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Show Per Page */}
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{ borderColor: "var(--light)" }}
            className="select select-bordered select-sm rounded-lg bg-white text-slate-700 text-xs font-medium focus:outline-none focus:border-[var(--primary)]"
          >
            <option value={10}>Show 10</option>
            <option value={20}>Show 20</option>
            <option value={50}>Show 50</option>
            <option value={100}>Show 100</option>
          </select>

          {/* Search Box with Attached Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAppliedSearch(searchInput);
              setCurrentPage(1);
            }}
            className="join"
          >
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setAppliedSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search..."
              style={{ borderColor: "var(--light)" }}
              className="input input-bordered input-sm join-item w-44 sm:w-60 bg-white text-xs focus:outline-none focus:border-[var(--primary)]"
            />
            <button
              type="submit"
              style={{ backgroundColor: "var(--primary)" }}
              className="btn btn-sm join-item border-0 text-white px-3 hover:opacity-90"
              aria-label="Search stores"
            >
              <FiSearch className="text-sm" />
            </button>
          </form>
        </div>

        {/* Export Action Icons (CSV, Excel, Print) */}
        <div className="flex items-center gap-1.5">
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
            title="Print Store List"
            className="btn btn-sm btn-square border-0 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <FiPrinter className="text-base" />
          </motion.button>
        </div>
      </div>

      {/* Store List Data Table */}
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
                  style={{ borderColor: "var(--primary)" }}
                  className="checkbox checkbox-xs rounded border-slate-400 checked:bg-[var(--primary)]"
                  aria-label="Select all stores"
                />
              </th>
              <th className="py-3.5">SL.</th>
              <th className="py-3.5">Store Name</th>
              <th className="py-3.5">Category</th>
              <th className="py-3.5">Phone</th>
              <th className="py-3.5">Package</th>
              <th className="py-3.5">Last Enroll</th>
              <th className="py-3.5">Expired Date</th>
              <th className="py-3.5">Action</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700 divide-y divide-slate-100">
            {paginatedStores.length > 0 ? (
              paginatedStores.map((store, idx) => {
                const isSelected = selectedIds.includes(store.id);
                return (
                  <motion.tr
                    key={store.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.015 }}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-[var(--light)]/50"
                        : "hover:bg-[var(--light)]/30"
                    }`}
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRowSelect(store.id)}
                        className="checkbox checkbox-xs rounded border-slate-300 checked:bg-[var(--primary)]"
                        aria-label={`Select ${store.name}`}
                      />
                    </td>
                    <td className="font-medium text-slate-600">
                      {startIndex + idx + 1}
                    </td>
                    <td className="font-medium text-slate-800">{store.name}</td>
                    <td className="text-slate-600">{store.category}</td>
                    <td className="text-slate-600">{store.phone}</td>
                    <td>
                      <span
                        style={
                          store.package === "Premium"
                            ? {
                                backgroundColor: "#EEF2FF",
                                color: "var(--secondary)",
                              }
                            : {
                                backgroundColor: "var(--light)",
                                color: "var(--primary)",
                              }
                        }
                        className="badge border-0 font-semibold px-4 py-2.5 rounded-md text-xs"
                      >
                        {store.package}
                      </span>
                    </td>
                    <td className="text-slate-600 whitespace-nowrap">
                      {store.lastEnroll}
                    </td>
                    <td className="text-slate-600 whitespace-nowrap">
                      {store.expiredDate}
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
                            <button
                              type="button"
                              className="hover:bg-[var(--light)]/60 hover:text-[var(--primary)] rounded-lg"
                            >
                              <FiEye /> View Details
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              className="hover:bg-[var(--light)]/60 hover:text-[var(--primary)] rounded-lg"
                            >
                              <FiEdit2 /> Edit Store
                            </button>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => handleDeleteStore(store.id)}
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
                <td colSpan={9} className="py-10 text-xs text-slate-400">
                  No stores matched your search.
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

          {pageNumbers.map((page) => {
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