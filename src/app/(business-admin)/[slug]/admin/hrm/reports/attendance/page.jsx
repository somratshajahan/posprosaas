"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiRotateCcw } from "react-icons/fi";

const EMPLOYEE_OPTIONS = [
  "Mahmudul Hasan",
  "Farhana Akter",
  "Tanvir Ahmed",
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

const INITIAL_REPORT_ROWS = [
  {
    id: 1,
    employee: "Mahmudul Hasan",
    date: "01 Dec, 2026",
    month: "December",
    shift: "Morning Shift",
    timeIn: "09:00 AM",
    timeOut: "05:05 PM",
    duration: "8h 5m",
    minutes: 485,
  },
  {
    id: 2,
    employee: "Farhana Akter",
    date: "01 Dec, 2026",
    month: "December",
    shift: "Morning Shift",
    timeIn: "09:10 AM",
    timeOut: "05:00 PM",
    duration: "7h 50m",
    minutes: 470,
  },
  {
    id: 3,
    employee: "Tanvir Ahmed",
    date: "30 Nov, 2026",
    month: "November",
    shift: "Evening Shift",
    timeIn: "02:00 PM",
    timeOut: "10:15 PM",
    duration: "8h 15m",
    minutes: 495,
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

function formatTotalMinutes(totalMins) {
  const safe = Number.isFinite(totalMins) && totalMins > 0 ? totalMins : 0;
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hrs}h ${mins}m`;
}

export default function AttendanceReportPage() {
  const [reportRows] = useState(INITIAL_REPORT_ROWS);
  const [searchText, setSearchText] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All Months");
  const [pageSize, setPageSize] = useState(20);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return reportRows.filter((item) => {
      if (
        selectedEmployee &&
        item.employee.toLowerCase() !== selectedEmployee.toLowerCase()
      ) {
        return false;
      }

      if (
        selectedMonth !== "All Months" &&
        item.month.toLowerCase() !== selectedMonth.toLowerCase()
      ) {
        return false;
      }

      if (!q) return true;
      return (
        item.employee.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.month.toLowerCase().includes(q) ||
        item.shift.toLowerCase().includes(q) ||
        item.timeIn.toLowerCase().includes(q) ||
        item.timeOut.toLowerCase().includes(q) ||
        item.duration.toLowerCase().includes(q)
      );
    });
  }, [reportRows, searchText, selectedEmployee, selectedMonth]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const totalMinutes = useMemo(
    () =>
      visibleRows.reduce((sum, item) => sum + (Number(item.minutes) || 0), 0),
    [visibleRows]
  );

  const hasActiveFilter =
    Boolean(searchText.trim()) ||
    Boolean(selectedEmployee) ||
    selectedMonth !== "All Months";

  const handleResetFilters = () => {
    setSearchText("");
    setSelectedEmployee("");
    setSelectedMonth("All Months");
    setPageSize(20);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Attendance Report
        </h1>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="btn btn-xs h-8 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 gap-1 font-medium"
          >
            <FiRotateCcw className="text-xs" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 sm:p-5 flex flex-wrap items-center gap-2.5">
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
            aria-label="Search attendance report"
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
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(e.target.value)}
          className={`select select-bordered select-sm h-9 min-h-9 w-full sm:w-40 rounded-md bg-white text-xs text-slate-700 font-medium ${INPUT_BORDER}`}
        >
          <option value="">Select Employee</option>
          {EMPLOYEE_OPTIONS.map((emp) => (
            <option key={emp} value={emp}>
              {emp}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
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

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-300">
        <table className="table table-sm w-full border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-300 text-xs font-semibold">
              <th className="py-3 pl-4 w-16 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Employee
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Date
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Month
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Shift
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Time In
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Time Out
              </th>
              <th className="py-3 pr-4 text-left">Duration</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No attendance report records found.
                </td>
              </tr>
            ) : (
              visibleRows.map((item, index) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                    {item.employee}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.date}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.month}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.shift}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.timeIn}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.timeOut}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                    {item.duration}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< md) */}
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-300">
        {visibleRows.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No attendance report records found.
          </div>
        ) : (
          visibleRows.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-800 truncate">
                    #{index + 1} • {item.employee}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {item.shift} • {item.date} ({item.month})
                  </p>
                </div>

                <span
                  style={{ color: "var(--primary)" }}
                  className="font-bold text-xs tabular-nums shrink-0"
                >
                  {item.duration}
                </span>
              </div>

              <div className="pt-1.5 border-t border-slate-100 text-[11px] text-slate-600 tabular-nums">
                In: {item.timeIn} • Out: {item.timeOut}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/80 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visibleRows.length}</strong> of{" "}
          <strong className="text-slate-800">{filteredRows.length}</strong>{" "}
          entries
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          Total Duration:{" "}
          <span style={{ color: "var(--primary)" }}>
            {formatTotalMinutes(totalMinutes)}
          </span>
        </span>
      </div>
    </motion.div>
  );
}