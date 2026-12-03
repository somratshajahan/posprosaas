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
  FiCalendar,
} from "react-icons/fi";

const INITIAL_HOLIDAYS = [
  {
    id: 1,
    name: "Victory Day",
    startDate: "16 Dec, 2026",
    endDate: "16 Dec, 2026",
    duration: "1 days",
    description: "National holiday celebrating Victory Day.",
  },
  {
    id: 2,
    name: "Winter Break",
    startDate: "25 Dec, 2026",
    endDate: "26 Dec, 2026",
    duration: "2 days",
    description: "Year-end holiday schedule.",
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

function calculateDurationText(startStr, endStr) {
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "1 days";
  }
  const diffDays =
    Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return `${diffDays > 0 ? diffDays : 1} days`;
}

const DEFAULT_HOLIDAY_FORM = {
  name: "",
  startDate: "2026-12-01",
  endDate: "2026-12-01",
  duration: "1 days",
  description: "",
};

export default function HolidayListPage() {
  const [holidays, setHolidays] = useState(INITIAL_HOLIDAYS);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_HOLIDAY_FORM);

  const filteredHolidays = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return holidays;
    return holidays.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.startDate.toLowerCase().includes(q) ||
        item.endDate.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.duration.toLowerCase().includes(q)
    );
  }, [holidays, searchText]);

  const visibleHolidays = useMemo(
    () => filteredHolidays.slice(0, pageSize),
    [filteredHolidays, pageSize]
  );

  const allVisibleSelected =
    visibleHolidays.length > 0 &&
    visibleHolidays.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleHolidays.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(DEFAULT_HOLIDAY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      startDate: toInputDate(item.startDate),
      endDate: toInputDate(item.endDate),
      duration:
        item.duration || calculateDurationText(item.startDate, item.endDate),
      description: item.description || "",
    });
    setModalOpen(true);
  };

  const handleResetForm = () => {
    setFormData(DEFAULT_HOLIDAY_FORM);
  };

  const handleStartDateChange = (nextStart) => {
    setFormData((prev) => ({
      ...prev,
      startDate: nextStart,
      duration: calculateDurationText(nextStart, prev.endDate),
    }));
  };

  const handleEndDateChange = (nextEnd) => {
    setFormData((prev) => ({
      ...prev,
      endDate: nextEnd,
      duration: calculateDurationText(prev.startDate, nextEnd),
    }));
  };

  const handleSaveHoliday = (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      setNotice("Please enter a holiday name.");
      return;
    }

    const payload = {
      name: trimmedName,
      startDate: formatDisplayDate(formData.startDate),
      endDate: formatDisplayDate(formData.endDate),
      duration:
        formData.duration.trim() ||
        calculateDurationText(formData.startDate, formData.endDate),
      description: formData.description.trim(),
    };

    if (editingId !== null) {
      setHolidays((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
      );
      setNotice(`Holiday "${trimmedName}" updated.`);
    } else {
      const nextId =
        holidays.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      setHolidays((prev) => [{ id: nextId, ...payload }, ...prev]);
      setNotice(`Holiday "${trimmedName}" created.`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, name) => {
    setHolidays((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Holiday "${name}" deleted.`);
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
          Holiday List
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
          <span>Add New Holiday</span>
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
              aria-label="Search holidays"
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
                  aria-label="Select all holidays"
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
                Start Date
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                End Date
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Description
              </th>
              <th className="py-3 pr-4 w-24 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleHolidays.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No holidays found.
                </td>
              </tr>
            ) : (
              visibleHolidays.map((item, index) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.name}`}
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleRowSelect(item.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                    {item.name}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.startDate}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.endDate}
                  </td>
                  <td className="py-3 text-slate-600 border-r border-slate-200">
                    {item.description}
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${item.name}`}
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
                            onClick={() => handleDelete(item.id, item.name)}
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
        {visibleHolidays.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No holidays found.
          </div>
        ) : (
          visibleHolidays.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${item.name}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleRowSelect(item.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.name}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {item.startDate} - {item.endDate} ({item.duration})
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {item.description || "No description"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="btn btn-xs border border-slate-300 bg-white rounded-md gap-1"
                >
                  <FiEdit2 className="text-[11px]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.name)}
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
          <strong className="text-slate-800">{visibleHolidays.length}</strong>{" "}
          of{" "}
          <strong className="text-slate-800">{filteredHolidays.length}</strong>{" "}
          entries
        </span>
      </div>

      {/* Create / Edit Holiday Modal */}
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
              onSubmit={handleSaveHoliday}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-2xl rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white">
                <div className="flex items-center gap-2">
                  <FiCalendar
                    style={{ color: "var(--primary)" }}
                    className="text-sm"
                  />
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {editingId !== null ? "Edit Holiday" : "Create Holiday"}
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
                  {/* Name */}
                  <div>
                    <label
                      htmlFor="holiday-name"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Name
                    </label>
                    <input
                      id="holiday-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Enter Name"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Start Date */}
                  <div>
                    <label
                      htmlFor="holiday-start-date"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Start Date
                    </label>
                    <input
                      id="holiday-start-date"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label
                      htmlFor="holiday-end-date"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      End Date
                    </label>
                    <input
                      id="holiday-end-date"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label
                      htmlFor="holiday-duration"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Duration
                    </label>
                    <input
                      id="holiday-duration"
                      type="text"
                      value={formData.duration}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          duration: e.target.value,
                        }))
                      }
                      placeholder="1 days"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="holiday-description"
                    className="block text-xs font-medium text-slate-800 mb-1.5"
                  >
                    Description
                  </label>
                  <textarea
                    id="holiday-description"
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