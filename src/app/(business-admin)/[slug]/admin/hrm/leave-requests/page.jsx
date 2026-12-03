"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiXCircle,
  FiX,
  FiCalendar,
} from "react-icons/fi";

const EMPLOYEE_OPTIONS = [
  { name: "Mahmudul Hasan", department: "Sales & Marketing" },
  { name: "Farhana Akter", department: "Inventory & Pharmacy" },
  { name: "Tanvir Ahmed", department: "Accounts & Finance" },
];

const DEPARTMENT_OPTIONS = [
  "Sales & Marketing",
  "Inventory & Pharmacy",
  "Accounts & Finance",
  "Operations",
];

const LEAVE_TYPE_OPTIONS = [
  "Casual Leave",
  "Sick Leave",
  "Annual Leave",
  "Emergency Leave",
];

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const STATUS_OPTIONS = ["Pending", "Approved", "Rejected"];

const INITIAL_LEAVES = [
  {
    id: 1,
    employee: "Mahmudul Hasan",
    month: "December",
    department: "Sales & Marketing",
    startDate: "01 Dec, 2026",
    endDate: "02 Dec, 2026",
    leaveType: "Casual Leave",
    leaveDuration: "2 Days",
    description: "Family event attendance.",
    status: "Pending",
  },
  {
    id: 2,
    employee: "Farhana Akter",
    month: "November",
    department: "Inventory & Pharmacy",
    startDate: "18 Nov, 2026",
    endDate: "18 Nov, 2026",
    leaveType: "Sick Leave",
    leaveDuration: "1 Day",
    description: "Fever and doctor consultation.",
    status: "Approved",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

function formatDisplayDate(rawDate) {
  if (!rawDate) return "01 Dec, 2026";
  if (/^\d{2}\s[A-Za-z]{3},\s\d{4}$/.test(rawDate)) return rawDate;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toInputDate(displayDate) {
  const parsed = new Date(displayDate);
  if (Number.isNaN(parsed.getTime())) return "2026-12-01";
  return parsed.toISOString().slice(0, 10);
}

function calculateDaysBetween(startStr, endStr) {
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays > 0 ? diffDays : 1;
}

function formatDurationLabel(rawVal) {
  const trimmed = String(rawVal ?? "").trim();
  if (!trimmed) return "1 Day";
  if (/day/i.test(trimmed)) return trimmed;
  const num = Number(trimmed);
  if (Number.isFinite(num) && num > 0) {
    return `${num} ${num === 1 ? "Day" : "Days"}`;
  }
  return trimmed;
}

const DEFAULT_LEAVE_FORM = {
  employee: "",
  department: "",
  leaveType: "",
  applyMonth: "December",
  startDate: "2026-12-01",
  endDate: "2026-12-01",
  leaveDuration: "1",
  status: "Pending",
  description: "",
};

export default function LeaveListPage() {
  const [leaves, setLeaves] = useState(INITIAL_LEAVES);
  const [searchText, setSearchText] = useState("");
  const [selectedEmployeeFilter, setSelectedEmployeeFilter] = useState("");
  const [selectedMonthFilter, setSelectedMonthFilter] = useState("All Months");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_LEAVE_FORM);

  const filteredLeaves = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return leaves.filter((item) => {
      if (
        selectedEmployeeFilter &&
        item.employee.toLowerCase() !== selectedEmployeeFilter.toLowerCase()
      ) {
        return false;
      }

      if (
        selectedMonthFilter !== "All Months" &&
        item.month.toLowerCase() !== selectedMonthFilter.toLowerCase()
      ) {
        return false;
      }

      if (!q) return true;
      return (
        item.employee.toLowerCase().includes(q) ||
        item.month.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.leaveType.toLowerCase().includes(q) ||
        item.leaveDuration.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q) ||
        item.startDate.toLowerCase().includes(q) ||
        item.endDate.toLowerCase().includes(q)
      );
    });
  }, [leaves, searchText, selectedEmployeeFilter, selectedMonthFilter]);

  const visibleLeaves = useMemo(
    () => filteredLeaves.slice(0, pageSize),
    [filteredLeaves, pageSize]
  );

  const allVisibleSelected =
    visibleLeaves.length > 0 &&
    visibleLeaves.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleLeaves.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(DEFAULT_LEAVE_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    const numericDays = parseInt(item.leaveDuration, 10);
    setEditingId(item.id);
    setFormData({
      employee: item.employee,
      department: item.department,
      leaveType: item.leaveType,
      applyMonth: item.month || "December",
      startDate: toInputDate(item.startDate),
      endDate: toInputDate(item.endDate),
      leaveDuration:
        Number.isFinite(numericDays) && numericDays > 0
          ? String(numericDays)
          : item.leaveDuration,
      status: item.status || "Pending",
      description: item.description || "",
    });
    setModalOpen(true);
  };

  const handleResetForm = () => {
    setFormData(DEFAULT_LEAVE_FORM);
  };

  const handleEmployeeSelect = (empName) => {
    const matched = EMPLOYEE_OPTIONS.find((e) => e.name === empName);
    setFormData((prev) => ({
      ...prev,
      employee: empName,
      department: matched ? matched.department : prev.department,
    }));
  };

  const handleStartDateChange = (nextStart) => {
    setFormData((prev) => {
      const days = calculateDaysBetween(nextStart, prev.endDate);
      return {
        ...prev,
        startDate: nextStart,
        leaveDuration: String(days),
      };
    });
  };

  const handleEndDateChange = (nextEnd) => {
    setFormData((prev) => {
      const days = calculateDaysBetween(prev.startDate, nextEnd);
      return {
        ...prev,
        endDate: nextEnd,
        leaveDuration: String(days),
      };
    });
  };

  const handleSaveLeave = (e) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate) {
      setNotice("Please provide both Start Date and End Date.");
      return;
    }

    const durationLabel = formatDurationLabel(formData.leaveDuration);
    const payload = {
      employee: formData.employee || "General Employee",
      month: formData.applyMonth || "December",
      department: formData.department || "General",
      startDate: formatDisplayDate(formData.startDate),
      endDate: formatDisplayDate(formData.endDate),
      leaveType: formData.leaveType || "Casual Leave",
      leaveDuration: durationLabel,
      description: formData.description.trim(),
      status: formData.status || "Pending",
    };

    if (editingId !== null) {
      setLeaves((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
      );
      setNotice(`Leave record for "${payload.employee}" updated.`);
    } else {
      const nextId = leaves.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setLeaves((prev) => [{ id: nextId, ...payload }, ...prev]);
      setNotice(`Leave record for "${payload.employee}" created.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleStatusChange = (id, nextStatus) => {
    setLeaves((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        setNotice(`Leave status for "${item.employee}" set to ${nextStatus}.`);
        return { ...item, status: nextStatus };
      })
    );
  };

  const handleDelete = (id, empName) => {
    setLeaves((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Leave record for "${empName}" deleted.`);
  };

  const getStatusTextClass = (status) => {
    if (status === "Approved") return "text-emerald-600";
    if (status === "Rejected") return "text-rose-500";
    return "text-amber-600";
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
          Leave List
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
          <span>Add New Leave</span>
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
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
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

          <div className="flex items-stretch w-full sm:w-56 min-w-0">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search..."
              aria-label="Search leaves"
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

          <select
            aria-label="Select Employee"
            value={selectedEmployeeFilter}
            onChange={(e) => setSelectedEmployeeFilter(e.target.value)}
            className={`select select-bordered select-sm h-9 min-h-9 w-full sm:w-40 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
          >
            <option value="">Select Employee</option>
            {EMPLOYEE_OPTIONS.map((emp) => (
              <option key={emp.name} value={emp.name}>
                {emp.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by month"
            value={selectedMonthFilter}
            onChange={(e) => setSelectedMonthFilter(e.target.value)}
            className={`select select-bordered select-sm h-9 min-h-9 w-full sm:w-32 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
          >
            <option value="All Months">All Months</option>
            {MONTH_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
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
                  aria-label="Select all leave records"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-14 text-center border-r border-slate-200">
                SL
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Employee
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Month
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Department
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Start Date
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                End Date
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Leave Type
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Leave Duration
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Status
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleLeaves.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No leave records found.
                </td>
              </tr>
            ) : (
              visibleLeaves.map((item, index) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select leave for ${item.employee}`}
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleRowSelect(item.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                    {item.employee}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.month}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.department}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.startDate}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.endDate}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.leaveType}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.leaveDuration}
                  </td>
                  <td
                    className={`py-3 font-semibold whitespace-nowrap border-r border-slate-200 ${getStatusTextClass(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${item.employee}`}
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
                            onClick={() =>
                              handleStatusChange(item.id, "Approved")
                            }
                            className="rounded-lg py-1.5 text-emerald-600"
                          >
                            <FiCheckCircle className="text-xs" />
                            <span>Approve</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(item.id, "Rejected")
                            }
                            className="rounded-lg py-1.5 text-amber-600"
                          >
                            <FiXCircle className="text-xs" />
                            <span>Reject</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id, item.employee)}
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
        {visibleLeaves.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No leave records found.
          </div>
        ) : (
          visibleLeaves.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select leave for ${item.employee}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleRowSelect(item.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.employee}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.leaveType} • {item.leaveDuration} ({item.month})
                    </p>
                  </div>
                </div>

                <span
                  className={`font-bold text-xs shrink-0 ${getStatusTextClass(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[11px] text-slate-600">
                <span className="truncate">
                  {item.startDate} - {item.endDate}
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
                    onClick={() => handleDelete(item.id, item.employee)}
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
          <strong className="text-slate-800">{visibleLeaves.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredLeaves.length}</strong>{" "}
          entries
        </span>
      </div>

      {/* Create / Edit Leave Modal */}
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
              onSubmit={handleSaveLeave}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-300 shadow-xl text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <FiCalendar
                    style={{ color: "var(--primary)" }}
                    className="text-sm"
                  />
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {editingId !== null ? "Edit Leave" : "Create Leave"}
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Employee */}
                  <div>
                    <label
                      htmlFor="leave-employee"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Employee
                    </label>
                    <select
                      id="leave-employee"
                      value={formData.employee}
                      onChange={(e) => handleEmployeeSelect(e.target.value)}
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      <option value="">Select One</option>
                      {EMPLOYEE_OPTIONS.map((emp) => (
                        <option key={emp.name} value={emp.name}>
                          {emp.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Department */}
                  <div>
                    <label
                      htmlFor="leave-department"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Department
                    </label>
                    <select
                      id="leave-department"
                      value={formData.department}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          department: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      <option value="">Select One</option>
                      {DEPARTMENT_OPTIONS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Leave Type */}
                  <div>
                    <label
                      htmlFor="leave-type"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Leave Type
                    </label>
                    <select
                      id="leave-type"
                      value={formData.leaveType}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          leaveType: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      <option value="">Select One</option>
                      {LEAVE_TYPE_OPTIONS.map((lt) => (
                        <option key={lt} value={lt}>
                          {lt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Apply Month */}
                  <div>
                    <label
                      htmlFor="leave-apply-month"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Apply Month
                    </label>
                    <select
                      id="leave-apply-month"
                      value={formData.applyMonth}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          applyMonth: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      {MONTH_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Start Date * */}
                  <div>
                    <label
                      htmlFor="leave-start-date"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Start Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="leave-start-date"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* End Date * */}
                  <div>
                    <label
                      htmlFor="leave-end-date"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      End Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="leave-end-date"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Leave Duration * */}
                  <div>
                    <label
                      htmlFor="leave-duration"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Leave Duration <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="leave-duration"
                      type="text"
                      value={formData.leaveDuration}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          leaveDuration: e.target.value,
                        }))
                      }
                      placeholder="1"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label
                      htmlFor="leave-status"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Status
                    </label>
                    <select
                      id="leave-status"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          status: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="leave-description"
                    className="block text-xs font-medium text-slate-800 mb-1.5"
                  >
                    Description
                  </label>
                  <textarea
                    id="leave-description"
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