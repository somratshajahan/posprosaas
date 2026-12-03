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

const SHIFT_NAMES = [
  "Morning Shift",
  "Day Shift",
  "Evening Shift",
  "Night Shift",
];

const INITIAL_SHIFTS = [
  {
    id: 1,
    name: "Morning Shift",
    startTime: "09:00 AM",
    endTime: "05:00 PM",
    breakStatus: "Yes",
    startBreakTime: "01:00 PM",
    endBreakTime: "02:00 PM",
    breakTime: "01:00 PM - 02:00 PM",
    breakDuration: "1h 0m",
    status: true,
  },
  {
    id: 2,
    name: "Evening Shift",
    startTime: "02:00 PM",
    endTime: "10:00 PM",
    breakStatus: "Yes",
    startBreakTime: "06:00 PM",
    endBreakTime: "06:30 PM",
    breakTime: "06:00 PM - 06:30 PM",
    breakDuration: "30m",
    status: true,
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

function to24HourInput(time12) {
  if (!time12) return "17:42";
  if (/^\d{2}:\d{2}$/.test(time12)) return time12;
  const match = String(time12)
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return "17:42";
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

function to12HourDisplay(time24) {
  if (!time24) return "05:42 PM";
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

function computeBreakDuration(breakStatus, startBreak24, endBreak24) {
  if (breakStatus !== "Yes") return "No Break";
  const [sh, sm] = (startBreak24 || "00:00").split(":").map(Number);
  const [eh, em] = (endBreak24 || "00:00").split(":").map(Number);
  if (
    [sh, sm, eh, em].some((n) => Number.isNaN(n))
  ) {
    return "0m";
  }
  let startMins = sh * 60 + sm;
  let endMins = eh * 60 + em;
  if (endMins < startMins) endMins += 24 * 60;
  const diff = endMins - startMins;
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}

const DEFAULT_SHIFT_FORM = {
  name: "",
  breakStatus: "Yes",
  startTime: "17:42",
  endTime: "17:42",
  startBreakTime: "17:42",
  endBreakTime: "17:42",
  status: true,
};

export default function ShiftListPage() {
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_SHIFT_FORM);

  const filteredShifts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return shifts;
    return shifts.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.startTime.toLowerCase().includes(q) ||
        s.endTime.toLowerCase().includes(q) ||
        s.breakTime.toLowerCase().includes(q) ||
        s.breakDuration.toLowerCase().includes(q)
    );
  }, [shifts, searchText]);

  const visibleShifts = useMemo(
    () => filteredShifts.slice(0, pageSize),
    [filteredShifts, pageSize]
  );

  const allVisibleSelected =
    visibleShifts.length > 0 &&
    visibleShifts.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleShifts.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleStatus = (id) => {
    setShifts((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextStatus = !s.status;
        setNotice(
          `Shift "${s.name}" set to ${nextStatus ? "Active" : "Inactive"}.`
        );
        return { ...s, status: nextStatus };
      })
    );
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(DEFAULT_SHIFT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (shift) => {
    setEditingId(shift.id);
    setFormData({
      name: shift.name,
      breakStatus: shift.breakStatus || "Yes",
      startTime: to24HourInput(shift.startTime),
      endTime: to24HourInput(shift.endTime),
      startBreakTime: to24HourInput(shift.startBreakTime),
      endBreakTime: to24HourInput(shift.endBreakTime),
      status: shift.status,
    });
    setModalOpen(true);
  };

  const handleResetForm = () => {
    setFormData(DEFAULT_SHIFT_FORM);
  };

  const handleSaveShift = (e) => {
    e.preventDefault();
    const chosenName = formData.name.trim();
    if (!chosenName) {
      setNotice("Please select a shift name.");
      return;
    }

    const startDisplay = to12HourDisplay(formData.startTime);
    const endDisplay = to12HourDisplay(formData.endTime);
    const breakStartDisplay = to12HourDisplay(formData.startBreakTime);
    const breakEndDisplay = to12HourDisplay(formData.endBreakTime);
    const breakTimeDisplay =
      formData.breakStatus === "Yes"
        ? `${breakStartDisplay} - ${breakEndDisplay}`
        : "—";
    const durationDisplay = computeBreakDuration(
      formData.breakStatus,
      formData.startBreakTime,
      formData.endBreakTime
    );

    const payload = {
      name: chosenName,
      startTime: startDisplay,
      endTime: endDisplay,
      breakStatus: formData.breakStatus,
      startBreakTime: breakStartDisplay,
      endBreakTime: breakEndDisplay,
      breakTime: breakTimeDisplay,
      breakDuration: durationDisplay,
      status: formData.status,
    };

    if (editingId !== null) {
      setShifts((prev) =>
        prev.map((s) => (s.id === editingId ? { ...s, ...payload } : s))
      );
      setNotice(`Shift "${chosenName}" updated.`);
    } else {
      const nextId = shifts.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setShifts((prev) => [{ id: nextId, ...payload }, ...prev]);
      setNotice(`Shift "${chosenName}" created.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, name) => {
    setShifts((prev) => prev.filter((s) => s.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Shift "${name}" deleted.`);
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
          Shift List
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
          <span>Add New Shift</span>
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
              aria-label="Search shifts"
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
                  aria-label="Select all shifts"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-14 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Name
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Start Time
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                End Time
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Break Time
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Break Duration
              </th>
              <th className="py-3 w-32 text-center border-r border-slate-200">
                Status
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleShifts.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No shifts found.
                </td>
              </tr>
            ) : (
              visibleShifts.map((shift, index) => (
                <tr
                  key={shift.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select ${shift.name}`}
                      checked={selectedIds.includes(shift.id)}
                      onChange={() => toggleRowSelect(shift.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                    {shift.name}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {shift.startTime}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {shift.endTime}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {shift.breakTime}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {shift.breakDuration}
                  </td>
                  <td className="py-3 text-center border-r border-slate-200">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={shift.status}
                      aria-label={`Toggle status for ${shift.name}`}
                      onClick={() => handleToggleStatus(shift.id)}
                      style={{
                        backgroundColor: shift.status
                          ? "var(--primary)"
                          : "#CBD5E1",
                      }}
                      className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                          shift.status ? "translate-x-4.5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${shift.name}`}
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
                            onClick={() => openEditModal(shift)}
                            className="rounded-lg py-1.5"
                          >
                            <FiEdit2 className="text-xs" />
                            <span>Edit</span>
                          </button>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(shift.id, shift.name)}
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
        {visibleShifts.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No shifts found.
          </div>
        ) : (
          visibleShifts.map((shift, index) => (
            <div key={shift.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${shift.name}`}
                    checked={selectedIds.includes(shift.id)}
                    onChange={() => toggleRowSelect(shift.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {shift.name}
                    </p>
                    <p className="text-[11px] text-slate-600 tabular-nums mt-0.5">
                      {shift.startTime} - {shift.endTime}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={shift.status}
                  aria-label={`Toggle status for ${shift.name}`}
                  onClick={() => handleToggleStatus(shift.id)}
                  style={{
                    backgroundColor: shift.status ? "var(--primary)" : "#CBD5E1",
                  }}
                  className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0"
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-2xs transition-transform ${
                      shift.status ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[11px] text-slate-600">
                <span className="tabular-nums">
                  Break: {shift.breakTime} ({shift.breakDuration})
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(shift)}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(shift.id, shift.name)}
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
          <strong className="text-slate-800">{visibleShifts.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredShifts.length}</strong>{" "}
          entries
        </span>
      </div>

      {/* Create / Edit Shift Modal */}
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
              onSubmit={handleSaveShift}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-2xl rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white">
                <div className="flex items-center gap-2">
                  <FiClock
                    style={{ color: "var(--primary)" }}
                    className="text-sm"
                  />
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {editingId !== null ? "Edit Shift" : "Create Shift"}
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
                  {/* Select Name */}
                  <div>
                    <label
                      htmlFor="shift-name"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Select Name
                    </label>
                    <select
                      id="shift-name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      <option value="">Select one</option>
                      {SHIFT_NAMES.map((sName) => (
                        <option key={sName} value={sName}>
                          {sName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Break Status */}
                  <div>
                    <label
                      htmlFor="break-status"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Break Status
                    </label>
                    <select
                      id="break-status"
                      value={formData.breakStatus}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          breakStatus: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  {/* Start Time */}
                  <div>
                    <label
                      htmlFor="shift-start-time"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Start Time
                    </label>
                    <input
                      id="shift-start-time"
                      type="time"
                      value={formData.startTime}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          startTime: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* End Time */}
                  <div>
                    <label
                      htmlFor="shift-end-time"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      End Time
                    </label>
                    <input
                      id="shift-end-time"
                      type="time"
                      value={formData.endTime}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          endTime: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Start Break Time */}
                  <div>
                    <label
                      htmlFor="shift-start-break"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Start Break Time
                    </label>
                    <input
                      id="shift-start-break"
                      type="time"
                      disabled={formData.breakStatus !== "Yes"}
                      value={formData.startBreakTime}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          startBreakTime: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums disabled:bg-slate-100 disabled:text-slate-400 ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* End Break Time */}
                  <div>
                    <label
                      htmlFor="shift-end-break"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      End Break Time
                    </label>
                    <input
                      id="shift-end-break"
                      type="time"
                      disabled={formData.breakStatus !== "Yes"}
                      value={formData.endBreakTime}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          endBreakTime: e.target.value,
                        }))
                      }
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums disabled:bg-slate-100 disabled:text-slate-400 ${INPUT_BORDER}`}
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