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
    month: "December",
    department: "Sales & Marketing",
    startDate: "01 Dec, 2026",
    endDate: "02 Dec, 2026",
    leaveType: "Casual Leave",
    leaveDuration: "2 Days",
    days: 2,
    status: "Approved",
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
    days: 1,
    status: "Approved",
  },
  {
    id: 3,
    employee: "Tanvir Ahmed",
    month: "December",
    department: "Accounts & Finance",
    startDate: "10 Dec, 2026",
    endDate: "12 Dec, 2026",
    leaveType: "Annual Leave",
    leaveDuration: "3 Days",
    days: 3,
    status: "Pending",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

function getStatusTextClass(status) {
  if (status === "Approved") return "text-emerald-600";
  if (status === "Rejected") return "text-rose-500";
  return "text-amber-600";
}

export default function LeaveReportPage() {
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
        item.month.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.startDate.toLowerCase().includes(q) ||
        item.endDate.toLowerCase().includes(q) ||
        item.leaveType.toLowerCase().includes(q) ||
        item.leaveDuration.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    });
  }, [reportRows, searchText, selectedEmployee, selectedMonth]);

  const visibleRows = useMemo(
    () => filteredRows.slice(0, pageSize),
    [filteredRows, pageSize]
  );

  const totalDays = useMemo(
    () => visibleRows.reduce((sum, item) => sum + (Number(item.days) || 0), 0),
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
          Leave Report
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
            aria-label="Search leave report"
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
              <th className="py-3 pr-4 text-left">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No leave report records found.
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
                    className={`py-3 pr-4 font-semibold whitespace-nowrap ${getStatusTextClass(
                      item.status
                    )}`}
                  >
                    {item.status}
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
            No leave report records found.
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
                    {item.leaveType} • {item.leaveDuration} ({item.month})
                  </p>
                </div>

                <span
                  className={`font-bold text-xs shrink-0 ${getStatusTextClass(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="pt-1.5 border-t border-slate-100 text-[11px] text-slate-600">
                {item.department} • {item.startDate} - {item.endDate}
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
          Total Leave Duration:{" "}
          <span style={{ color: "var(--primary)" }}>
            {totalDays} {totalDays === 1 ? "Day" : "Days"}
          </span>
        </span>
      </div>
    </motion.div>
  );
}