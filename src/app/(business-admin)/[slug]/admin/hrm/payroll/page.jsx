"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiX,
  FiDollarSign,
} from "react-icons/fi";

const EMPLOYEE_OPTIONS = [
  { name: "Mahmudul Hasan", salary: 28000 },
  { name: "Farhana Akter", salary: 25000 },
  { name: "Tanvir Ahmed", salary: 22000 },
];

const YEAR_OPTIONS = ["2024", "2025", "2026", "2027"];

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

const PAYMENT_TYPE_OPTIONS = [
  "Cash",
  "Bank Transfer",
  "bKash",
  "Nagad",
  "Cheque",
];

const INITIAL_PAYROLLS = [
  {
    id: 1,
    employee: "Mahmudul Hasan",
    paymentYear: "2026",
    month: "December",
    receiptNo: "PR-2026-1001",
    date: "01 Dec, 2026",
    amount: 28000,
    paymentType: "Bank Transfer",
    status: "Paid",
    note: "Monthly salary payout.",
  },
  {
    id: 2,
    employee: "Farhana Akter",
    paymentYear: "2026",
    month: "December",
    receiptNo: "PR-2026-1002",
    date: "01 Dec, 2026",
    amount: 25000,
    paymentType: "bKash",
    status: "Pending",
    note: "",
  },
];

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

const formatAmount = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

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

const DEFAULT_PAYROLL_FORM = {
  employee: "",
  paymentYear: "2026",
  month: "December",
  date: "2026-12-01",
  amount: "",
  paymentType: "",
  note: "",
};

export default function PayrollListPage() {
  const [payrolls, setPayrolls] = useState(INITIAL_PAYROLLS);
  const [searchText, setSearchText] = useState("");
  const [selectedEmployeeFilter, setSelectedEmployeeFilter] = useState("");
  const [selectedMonthFilter, setSelectedMonthFilter] = useState("All Months");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_PAYROLL_FORM);

  const filteredPayrolls = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return payrolls.filter((item) => {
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
        String(item.paymentYear).toLowerCase().includes(q) ||
        item.month.toLowerCase().includes(q) ||
        item.receiptNo.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        String(item.amount).toLowerCase().includes(q) ||
        item.paymentType.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q) ||
        (item.note || "").toLowerCase().includes(q)
      );
    });
  }, [payrolls, searchText, selectedEmployeeFilter, selectedMonthFilter]);

  const visiblePayrolls = useMemo(
    () => filteredPayrolls.slice(0, pageSize),
    [filteredPayrolls, pageSize]
  );

  const totalVisibleAmount = useMemo(
    () =>
      visiblePayrolls.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [visiblePayrolls]
  );

  const allVisibleSelected =
    visiblePayrolls.length > 0 &&
    visiblePayrolls.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visiblePayrolls.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(DEFAULT_PAYROLL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setFormData({
      employee: item.employee,
      paymentYear: String(item.paymentYear || "2026"),
      month: item.month || "December",
      date: toInputDate(item.date),
      amount: String(item.amount ?? ""),
      paymentType: item.paymentType || "",
      note: item.note || "",
    });
    setModalOpen(true);
  };

  const handleResetForm = () => {
    setFormData(DEFAULT_PAYROLL_FORM);
  };

  const handleEmployeeSelect = (empName) => {
    const matched = EMPLOYEE_OPTIONS.find((e) => e.name === empName);
    setFormData((prev) => ({
      ...prev,
      employee: empName,
      amount: matched ? String(matched.salary) : prev.amount,
    }));
  };

  const handleSavePayroll = (e) => {
    e.preventDefault();
    if (!formData.employee) {
      setNotice("Please select an employee.");
      return;
    }
    const numericAmount = Number(formData.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setNotice("Please enter a valid salary amount.");
      return;
    }
    if (!formData.paymentType) {
      setNotice("Please select a payment type.");
      return;
    }

    const payload = {
      employee: formData.employee,
      paymentYear: formData.paymentYear || "2026",
      month: formData.month || "December",
      date: formatDisplayDate(formData.date),
      amount: numericAmount,
      paymentType: formData.paymentType,
      note: formData.note.trim(),
    };

    if (editingId !== null) {
      setPayrolls((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...payload } : item))
      );
      setNotice(`Payroll for "${payload.employee}" updated.`);
    } else {
      const nextId =
        payrolls.reduce((max, item) => Math.max(max, item.id), 0) + 1;
      const receiptNo = `PR-${payload.paymentYear}-${1000 + nextId}`;
      setPayrolls((prev) => [
        {
          id: nextId,
          receiptNo,
          status: "Paid",
          ...payload,
        },
        ...prev,
      ]);
      setNotice(`Payroll for "${payload.employee}" created (${receiptNo}).`);
    }

    setModalOpen(false);
    setEditingId(null);
  };

  const handleMarkPaid = (id, empName) => {
    setPayrolls((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Paid" } : item
      )
    );
    setNotice(`Payroll for "${empName}" marked as Paid.`);
  };

  const handleDelete = (id, empName) => {
    setPayrolls((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Payroll record for "${empName}" deleted.`);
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
          Payroll List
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
          <span>Add New Payroll</span>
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
              aria-label="Search payroll"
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
                  aria-label="Select all payroll records"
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
                Payment Year
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Month
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Receipt No
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Date
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Amount
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Payment Type
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Status
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visiblePayrolls.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No payroll records found.
                </td>
              </tr>
            ) : (
              visiblePayrolls.map((item, index) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select payroll for ${item.employee}`}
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
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.paymentYear}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.month}
                  </td>
                  <td className="py-3 font-medium text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {item.receiptNo}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.date}
                  </td>
                  <td className="py-3 font-semibold text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {formatAmount(item.amount)}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {item.paymentType}
                  </td>
                  <td
                    className={`py-3 font-semibold whitespace-nowrap border-r border-slate-200 ${
                      item.status === "Paid"
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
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
                        {item.status !== "Paid" && (
                          <li>
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(item.id, item.employee)}
                              className="rounded-lg py-1.5 text-emerald-600"
                            >
                              <FiCheckCircle className="text-xs" />
                              <span>Mark Paid</span>
                            </button>
                          </li>
                        )}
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
        {visiblePayrolls.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No payroll records found.
          </div>
        ) : (
          visiblePayrolls.map((item, index) => (
            <div key={item.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select payroll for ${item.employee}`}
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleRowSelect(item.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {item.employee}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.receiptNo} • {item.month} {item.paymentYear} •{" "}
                      {item.paymentType}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p
                    style={{ color: "var(--primary)" }}
                    className="font-bold text-sm tabular-nums"
                  >
                    {formatAmount(item.amount)}
                  </p>
                  <span
                    className={`text-[11px] font-semibold ${
                      item.status === "Paid"
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[11px] text-slate-600">
                <span>Date: {item.date}</span>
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
          <strong className="text-slate-800">{visiblePayrolls.length}</strong>{" "}
          of <strong className="text-slate-800">{filteredPayrolls.length}</strong>{" "}
          entries
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          Total Amount:{" "}
          <span style={{ color: "var(--primary)" }}>
            {formatAmount(totalVisibleAmount)}
          </span>
        </span>
      </div>

      {/* Create / Edit Payroll Modal */}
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
              onSubmit={handleSavePayroll}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-300 shadow-xl text-xs"
            >
              <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between border-b border-slate-300 bg-white sticky top-0 z-10">
                <div className="flex items-center gap-2">
                  <FiDollarSign
                    style={{ color: "var(--primary)" }}
                    className="text-sm"
                  />
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {editingId !== null ? "Edit Payroll" : "Create Payroll"}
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
                  {/* Employee * */}
                  <div>
                    <label
                      htmlFor="payroll-employee"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Employee <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="payroll-employee"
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

                  {/* Payment Year */}
                  <div>
                    <label
                      htmlFor="payroll-year"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Payment Year
                    </label>
                    <select
                      id="payroll-year"
                      value={formData.paymentYear}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          paymentYear: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 tabular-nums ${INPUT_BORDER}`}
                    >
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Month */}
                  <div>
                    <label
                      htmlFor="payroll-month"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Month
                    </label>
                    <select
                      id="payroll-month"
                      value={formData.month}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          month: e.target.value,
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

                  {/* Date */}
                  <div>
                    <label
                      htmlFor="payroll-date"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Date
                    </label>
                    <input
                      id="payroll-date"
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

                  {/* Amount * */}
                  <div>
                    <label
                      htmlFor="payroll-amount"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Amount <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="payroll-amount"
                      type="number"
                      min="0"
                      step="any"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          amount: e.target.value,
                        }))
                      }
                      placeholder="Enter Amount"
                      className={`input input-bordered h-10 w-full rounded-md bg-white text-xs text-slate-800 placeholder:text-slate-400 tabular-nums ${INPUT_BORDER}`}
                    />
                  </div>

                  {/* Payment Type * */}
                  <div>
                    <label
                      htmlFor="payroll-payment-type"
                      className="block text-xs font-medium text-slate-800 mb-1.5"
                    >
                      Payment Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="payroll-payment-type"
                      value={formData.paymentType}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          paymentType: e.target.value,
                        }))
                      }
                      className={`select select-bordered h-10 min-h-10 w-full rounded-md bg-white text-xs text-slate-800 ${INPUT_BORDER}`}
                    >
                      <option value="">Select One</option>
                      {PAYMENT_TYPE_OPTIONS.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Note */}
                <div>
                  <label
                    htmlFor="payroll-note"
                    className="block text-xs font-medium text-slate-800 mb-1.5"
                  >
                    Note
                  </label>
                  <textarea
                    id="payroll-note"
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