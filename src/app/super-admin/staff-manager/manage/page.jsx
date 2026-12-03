"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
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
import { staffApi } from "@/lib/api";

export default function StaffListPage() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [perPage, setPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const data = await staffApi.list({ page: 1, limit: 1000 });
      setStaffList(data.staff || []);
    } catch (err) {
      console.error("Failed to fetch staff:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return staffList;
    return staffList.filter(
      (staff) =>
        staff.name?.toLowerCase().includes(q) ||
        staff.email?.toLowerCase().includes(q) ||
        staff.phone?.toLowerCase().includes(q) ||
        staff.role?.toLowerCase().includes(q)
    );
  }, [staffList, searchQuery]);

  const totalResults = filteredStaff.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * perPage;
  const paginatedStaff = filteredStaff.slice(startIndex, startIndex + perPage);

  const allCurrentSelected =
    paginatedStaff.length > 0 &&
    paginatedStaff.every((item) => selectedIds.includes(item._id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      const pageIds = new Set(paginatedStaff.map((s) => s._id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...paginatedStaff.map((s) => s._id),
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
    const staff = staffList.find((s) => s._id === id);
    if (!staff) return;
    
    const newStatus = !staff.isActive;
    try {
      await staffApi.update(id, { isActive: newStatus });
      setStaffList((prev) =>
        prev.map((s) => (s._id === id ? { ...s, isActive: newStatus } : s))
      );
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this staff member?")) return;
    
    setDeletingId(id);
    try {
      await staffApi.delete(id);
      setStaffList((prev) => prev.filter((staff) => staff._id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    } catch (err) {
      console.error("Failed to delete staff:", err);
      alert("Failed to delete staff member");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "SL",
      "Join Date",
      "Name",
      "Phone",
      "Email",
      "User Role",
      "Status",
    ];
    const rows = filteredStaff.map((staff, idx) => [
      idx + 1,
      `"${staff.createdAt ? new Date(staff.createdAt).toLocaleDateString("en-GB") : ""}"`,
      `"${staff.name || ""}"`,
      `"${staff.phone || ""}"`,
      `"${staff.email || ""}"`,
      `"${staff.role || ""}"`,
      staff.isActive ? "Active" : "Inactive",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "staff_list.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        style={{ borderColor: "var(--light)" }}
        className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
      >
        <div className="flex items-center justify-center py-10">
          <span className="loading loading-spinner loading-lg text-[var(--primary)]" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      style={{ borderColor: "var(--light)" }}
      className="bg-white rounded-2xl border shadow-xs p-4 sm:p-6"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
            Staff List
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
            href="/super-admin/staff-manager/create"
            style={{
              background:
                "linear-gradient(90deg, var(--primary), var(--secondary))",
            }}
            className="btn btn-sm border-0 text-white rounded-lg px-4 font-semibold gap-1.5 shadow-sm hover:opacity-95"
          >
            <FiPlus className="text-base" />
            <span>Add New Staff</span>
          </Link>
        </motion.div>
      </div>

      {/* Controls Bar: Show & Search Flexed Side-by-Side + Export Icons */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-65">
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={{ borderColor: "var(--light)" }}
            className="select select-bordered select-sm w-28 shrink-0 rounded-lg bg-white text-slate-700 text-xs font-medium focus:outline-none focus:border-primary"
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
              className="input input-bordered input-sm w-full rounded-r-none rounded-l-lg bg-white text-xs focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              style={{ backgroundColor: "var(--primary)" }}
              className="btn btn-sm rounded-l-none rounded-r-lg border-0 text-white px-3 shrink-0 hover:opacity-90"
              aria-label="Search staff"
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
            className="btn btn-sm btn-square border-0 rounded-lg bg-indigo-50 text-secondary hover:bg-indigo-100"
          >
            <FaFileExcel className="text-base" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => window.print()}
            title="Print Staff List"
            className="btn btn-sm btn-square border-0 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <FiPrinter className="text-base" />
          </motion.button>
        </div>
      </div>

      {/* Staff Data Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="table w-full text-center [&_tr]:border-b-0 [&_th]:border-b-0 [&_td]:border-b-0">
          <thead>
            <tr
              style={{ backgroundColor: "var(--light)" }}
              className="text-slate-800 text-xs font-bold"
            >
              <th className="w-12 py-3.5">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-400 checked:bg-primary"
                  aria-label="Select all staff"
                />
              </th>
              <th className="w-16 py-3.5">SL.</th>
              <th className="py-3.5">Join Date</th>
              <th className="py-3.5">Name</th>
              <th className="py-3.5">Phone</th>
              <th className="py-3.5">Email</th>
              <th className="py-3.5">User Role</th>
              <th className="w-28 py-3.5">Status</th>
              <th className="w-20 py-3.5">Action</th>
            </tr>
          </thead>

          <tbody className="text-xs sm:text-sm text-slate-700">
            {paginatedStaff.length > 0 ? (
              paginatedStaff.map((staff, idx) => {
                const isSelected = selectedIds.includes(staff._id);

                return (
                  <motion.tr
                    key={staff._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.025 }}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-light/50"
                        : "hover:bg-light/30"
                    }`}
                  >
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRowSelect(staff._id)}
                        className="checkbox checkbox-xs rounded border-slate-300 checked:bg-primary"
                        aria-label={`Select ${staff.name}`}
                      />
                    </td>

                    <td className="font-medium text-slate-600">
                      {startIndex + idx + 1}
                    </td>

                    <td className="text-slate-700 whitespace-nowrap">
                      {staff.createdAt
                        ? new Date(staff.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : ""}
                    </td>

                    <td className="font-medium text-slate-800 whitespace-nowrap">
                      {staff.name}
                    </td>

                    <td className="text-slate-700 whitespace-nowrap">
                      {staff.phone || ""}
                    </td>

                    <td className="text-slate-700 whitespace-nowrap">
                      {staff.email}
                    </td>

                    <td className="text-slate-700 whitespace-nowrap">
                      {staff.role}
                    </td>

                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={staff.isActive}
                        aria-label={`Toggle status for ${staff.name}`}
                        onClick={() => handleStatusToggle(staff._id)}
                        style={{
                          backgroundColor: staff.isActive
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
                            staff.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>

                    <td>
                      <div className="dropdown dropdown-end">
                        <div
                          tabIndex={0}
                          role="button"
                          className="btn btn-ghost btn-xs btn-circle text-slate-600 hover:bg-light hover:text-primary"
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
                              href={`/super-admin/staff/${staff._id}`}
                              className="hover:bg-light/60 hover:text-primary rounded-lg"
                            >
                              <FiEye /> View
                            </Link>
                          </li>
                          <li>
                            <Link
                              href={`/super-admin/staff/edit/${staff._id}`}
                              className="hover:bg-light/60 hover:text-primary rounded-lg"
                            >
                              <FiEdit2 /> Edit
                            </Link>
                          </li>
                          <li>
                            <button
                              type="button"
                              onClick={() => handleDelete(staff._id)}
                              disabled={deletingId === staff._id}
                              className="text-error hover:bg-error/10 rounded-lg"
                            >
                              {deletingId === staff._id ? (
                                <span className="loading loading-spinner loading-xs" />
                              ) : (
                                <>
                                  <FiTrash2 /> Delete
                                </>
                              )}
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
                  No staff members found.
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
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-light/50 disabled:bg-slate-50"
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
                    : "bg-white text-slate-700 hover:bg-light/50"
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
            className="join-item btn btn-xs sm:btn-sm bg-white text-slate-700 hover:bg-light/50 disabled:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>
    </motion.div>
  );
}