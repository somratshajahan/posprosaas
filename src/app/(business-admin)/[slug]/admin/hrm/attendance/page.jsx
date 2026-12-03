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
  FiClock,
} from "react-icons/fi";

const EMPLOYEE_OPTIONS = [
  { name: "Mahmudul Hasan", shift: "Morning Shift" },
  { name: "Farhana Akter", shift: "Morning Shift" },
  { name: "Tanvir Ahmed", shift: "Evening Shift" },
];

const SHIFT_OPTIONS = [
  "Morning Shift",
  "Day Shift",
  "Evening Shift",
  "Night Shift",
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

const INITIAL_ATTENDANCES = [
  {
    id: 1,
    employee: "Mahmudul Hasan",
    month: "December",
    shift: "Morning Shift",
    date: "01 Dec, 2026",
    timeIn: "09:00 AM",
    timeOut: "05:00 PM",
    duration: "8h 0m",
    note: "On time",
  },
  {
    id: 2,
    employee: "Tanvir Ahmed",
    month: "December",
    shift: "Evening Shift",
    date: "01 Dec, 2026",
    timeIn: "02:00 PM",
    timeOut: "10:00 PM",
    duration: "8h 0m",
    note: "",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

function to24HourTime(time12) {
  if (!time12) return "18:02";
  if (/^\d{2}:\d{2}$/.test(time12)) return time12;
  const match = String(time12)
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return "18:02";
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

function to12HourTime(time24) {
  if (!time24) return "06:02 PM";
  const match = String(time24)
    .trim()
    .match(/^(\d{1,2}):(\d{2})/);
  if (!match) return time24;
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${period}`;
}

function calculateDuration(timeIn24, timeOut24) {
  const [ih, im] = (timeIn24 || "00:00").split(":").map(Number);
  const [oh, om] = (timeOut24 || "00:00").split(":").map(Number);
  if ([ih, im, oh, om].some((n) => Number.isNaN(n))) return "0h 0m";
  let inMins = ih * 60 + im;
  let outMins = oh * 60 + om;
  if (outMins < inMins) outMins += 24 * 60;
  const diff = outMins - inMins;
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  return `${hrs}h ${mins}m`;
}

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

function getMonthFromDate(dateStr) {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "December";
  return parsed.toLocaleDateString("en-US", { month: "long" });
}

const DEFAULT_ATTENDANCE_FORM = {
  employee: "",
  shift: "",
  date: "2026-12-01",
  timeIn: "18:02",
  timeOut: "18:02",
  note: "",
};

export default function AttendanceListPage() {
  const [attendances, setAttendances] = useState(INITIAL_ATTENDANCES);
  const [searchText, setSearchText] = useState("");
  const [selectedEmployeeFilter, setSelectedEmployeeFilter] = useState("");
  const [selectedMonthFilter, setSelectedMonthFilter] = useState("All Months");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_ATTENDANCE_FORM);

  const filteredAttendances = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return attendances.filter((item) => {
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
        item.shift.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.timeIn.toLowerCase().includes(q) ||
        item.timeOut.toLowerCase().includes(q) ||
        item.duration.toLowerCase().includes(q) ||
        (item.note || "").toLowerCase().includes(q)
      );
    });
  }, [attendances, searchText, selectedEmployeeFilter, selectedMonthFilter]);

  const visibleAttendances = useMemo(
    () => filteredAttendances.slice(0, pageSize),
    [filteredAttendances, pageSize]
  );

  const allVisibleSelected =
    visibleAttendances.length > 0 &&
    visibleAttendances.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleAttendances.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(DEFAULT_ATTENDANCE_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setFormData({
      employee: item.employee,
      shift: item.shift,
      date: toInputDate(item.date),
      timeIn: to24HourTime(item.timeIn),
      timeOut: to24HourTime(item.timeOut),
      note: item.note || "",
    });
    setModalOpen(true);
  };

  const handleResetForm = () => {
    setFormData(DEFAULT_ATTENDANCE_FORM);
  };

  const handleEmployeeSelect = (empName) => {
    const matched = EMPLOYEE_OPTIONS.find((e) => e.name === empName);
    setFormData((prev) => ({
      ...prev,
      employee: empName,
      shift: matched ? matched.shift : prev.shift,
    }));
  };

  const handleSaveAttendance = (e) => {
    e.preventDefault();
    if (!formData.date || !formData.timeIn || !formData.timeOut) {
      setNotice("Please fill in Date, Time In, and Time Out.");
      return;
    }

    const payload = {
      employee: formData.employee || "General Employee",
      month: getMonthFromDate(formData.date),
      shift: formData.shift || "Morning Shift",
      date: formatDisplayDate(formData.date),
      timeIn: to12HourTime(formData.timeIn),
      timeOut: to12HourTime(formData.timeOut),
      duration: calculateDuration(formData.timeIn, formData.timeOut),
      note: formData.note.trim(),
    };

    if (editingId !== null) {
      setAttendances((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...payload } : item
        )
      );
      setNotice(`Attendance for "${payload.employee}" updated.`);
    } else {
      const nextId =
        attendances.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setAttendances((prev) => [{ id: nextId, ...payload }, ...prev]);
      setNotice(`Attendance for "${payload.employee}" recorded.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, empName) => {
    setAttendances((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Attendance record for "${empName}" deleted.`);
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
          Attendance List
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
          <span>Add New Attendance</span>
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
              aria-label="Search attendance"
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
                  aria-label="Select all attendance records"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-14 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Employee
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Month
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Shift
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Date
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Time In
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Time Out
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Duration
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleAttendances.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No attendance records found.
                </td>
              </tr>
            ) : (
              visibleAttendances.map((item, index) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select attendance for ${item.employee}`}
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
                    {item.shift}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.date}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.timeIn}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.timeOut}
                  </td>
                  <td className="py-3 font-medium text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.duration}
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
                        className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-32 p-1.5 z-30 text-slate-700 text-left"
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
        {visibleAttendances.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No attendance records found.
          </div>
        ) : (
          visibleAttendances.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select attendance for ${item.employee}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleRowSelect(item.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.employee}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.shift} • {item.date} ({item.month})
                    </p>
                  </div>
                </div>

                <span
                  style={{ color: "var(--primary)" }}
                  className="font-bold text-xs tabular-nums shrink-0"
                >
                  {item.duration}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[11px] text-slate-600">
                <span className="tabular-nums">
                  In: {item.timeIn} • Out: {item.timeOut}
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
          <strong className="text-slate-800">
            {visibleAttendances.length}
          </strong>{" "}
          of{" "}
          <strong className="text-slate-800">
            {filteredAttendances.length}
          </strong>{" "}
          entries
        </span>
      </div>

      {/* Create / Edit Attendance Modal */}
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
              onSubmit={handleSaveAttendance}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-300 shadow-xl text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <FiClock
                    style={{ color: "var(--primary)" }}
                    className="text-sm"
                  />
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {editingId !== null
                      ? "Edit Attendance"
                      : "Create Attendance"}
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
                      htmlFor="att-employee"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Employee
                    </label>
                    <select
                      id="att-employee"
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

                  {/* Shift */}
                  <div>
                    <label
                      htmlFor="att-shift"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Shift
                    </label>
                    <select
                      id="att-shift"
                      value={formData.shift}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          shift: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      <option value="">Select One</option>
                      {SHIFT_OPTIONS.map((sh) => (
                        <option key={sh} value={sh}>
                          {sh}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date * */}
                  <div>
                    <label
                      htmlFor="att-date"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="att-date"
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          date: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Time In * */}
                  <div>
                    <label
                      htmlFor="att-time-in"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Time In <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="att-time-in"
                      type="time"
                      value={formData.timeIn}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          timeIn: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Time Out * */}
                  <div>
                    <label
                      htmlFor="att-time-out"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Time Out <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="att-time-out"
                      type="time"
                      value={formData.timeOut}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          timeOut: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Note */}
                  <div>
                    <label
                      htmlFor="att-note"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Note
                    </label>
                    <textarea
                      id="att-note"
                      rows={3}
                      value={formData.note}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          note: e.target.value,
                        }))
                      }
                      placeholder="Enter Note"
                      className={`textarea textarea-bordered w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 resize-y ${INPUT_BORDER}`}
                    />
                  </div>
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