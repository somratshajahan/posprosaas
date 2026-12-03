"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";

const INITIAL_EMPLOYEES = [
  {
    id: 1,
    name: "Mahmudul Hasan",
    image: "",
    department: "Sales & Marketing",
    designation: "Store Manager",
    shift: "Morning Shift",
    phone: "01711223344",
    salary: 28000,
  },
  {
    id: 2,
    name: "Farhana Akter",
    image: "",
    department: "Inventory & Pharmacy",
    designation: "Senior Pharmacist",
    shift: "Morning Shift",
    phone: "01822334455",
    salary: 25000,
  },
  {
    id: 3,
    name: "Tanvir Ahmed",
    image: "",
    department: "Accounts & Finance",
    designation: "Accountant",
    shift: "Evening Shift",
    phone: "01933445566",
    salary: 22000,
  },
];

const formatSalary = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const INPUT_BORDER =
  "border border-slate-300 focus:border-[var(--primary)] focus:outline-none";

export default function EmployeeListPage() {
  const params = useParams();
  const slug = params?.slug;

  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notice, setNotice] = useState("");

  const basePath = slug ? `/${slug}/admin/hrm/employees` : "/admin/hrm/employees";

  const filteredEmployees = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q) ||
        emp.shift.toLowerCase().includes(q) ||
        emp.phone.toLowerCase().includes(q) ||
        String(emp.salary).toLowerCase().includes(q)
    );
  }, [employees, searchText]);

  const visibleEmployees = useMemo(
    () => filteredEmployees.slice(0, pageSize),
    [filteredEmployees, pageSize]
  );

  const totalVisibleSalary = useMemo(
    () =>
      visibleEmployees.reduce(
        (sum, emp) => sum + (Number(emp.salary) || 0),
        0
      ),
    [visibleEmployees]
  );

  const allVisibleSelected =
    visibleEmployees.length > 0 &&
    visibleEmployees.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleEmployees.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDelete = (id, name) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setNotice(`Employee "${name}" removed.`);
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
          Employee List
        </h1>

        <Link
          href={`${basePath}/create`}
          style={{
            backgroundColor: "var(--primary)",
            borderColor: "var(--primary)",
          }}
          className="btn btn-sm border text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiPlus className="text-sm stroke-[2.5]" />
          <span>Add New Employee</span>
        </Link>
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
              aria-label="Search employees"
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
                  aria-label="Select all employees"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 w-14 text-center border-r border-slate-200">
                SL.
              </th>
              <th className="py-3 w-20 text-center border-r border-slate-200">
                Image.
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Name
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Department
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Designation
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Shift
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Phone
              </th>
              <th className="py-3 text-left border-r border-slate-200">
                Salary
              </th>
              <th className="py-3 pr-4 w-20 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
            {visibleEmployees.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No employees found.
                </td>
              </tr>
            ) : (
              visibleEmployees.map((emp, index) => (
                <tr
                  key={emp.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4 text-center border-r border-slate-200">
                    <input
                      type="checkbox"
                      aria-label={`Select ${emp.name}`}
                      checked={selectedIds.includes(emp.id)}
                      onChange={() => toggleRowSelect(emp.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 text-center font-medium text-slate-600 tabular-nums border-r border-slate-200">
                    {index + 1}
                  </td>
                  <td className="py-3 text-center border-r border-slate-200">
                    {emp.image ? (
                      <Image
                        src={emp.image}
                        alt={emp.name}
                        width={32}
                        height={32}
                        unoptimized
                        className="w-8 h-8 rounded-full object-cover border border-slate-300 mx-auto"
                      />
                    ) : (
                      <div
                        style={{
                          backgroundColor: "var(--light)",
                          color: "var(--primary)",
                        }}
                        className="w-8 h-8 rounded-full border border-slate-300 mx-auto flex items-center justify-center text-[11px] font-bold"
                      >
                        {getInitials(emp.name)}
                      </div>
                    )}
                  </td>
                  <td className="py-3 font-medium text-slate-800 whitespace-nowrap border-r border-slate-200">
                    {emp.name}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {emp.department}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {emp.designation}
                  </td>
                  <td className="py-3 text-slate-700 whitespace-nowrap border-r border-slate-200">
                    {emp.shift}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {emp.phone}
                  </td>
                  <td className="py-3 font-medium text-slate-800 tabular-nums whitespace-nowrap border-r border-slate-200">
                    {formatSalary(emp.salary)}
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for ${emp.name}`}
                        className="btn btn-ghost btn-xs btn-square text-slate-600 hover:text-slate-900"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>
                      <ul
                        tabIndex={0}
                        className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-32 p-1.5 z-30 text-slate-700 text-left"
                      >
                        <li>
                          <Link
                            href={`${basePath}/${emp.id}/edit`}
                            className="rounded-lg py-1.5"
                          >
                            <FiEdit2 className="text-xs" />
                            <span>Edit</span>
                          </Link>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(emp.id, emp.name)}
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
        {visibleEmployees.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No employees found.
          </div>
        ) : (
          visibleEmployees.map((emp, index) => (
            <div key={emp.id} className="p-4 bg-white space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select ${emp.name}`}
                    checked={selectedIds.includes(emp.id)}
                    onChange={() => toggleRowSelect(emp.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 mt-1 shrink-0"
                  />
                  {emp.image ? (
                    <Image
                      src={emp.image}
                      alt={emp.name}
                      width={34}
                      height={34}
                      unoptimized
                      className="w-8 h-8 rounded-full object-cover border border-slate-300 shrink-0"
                    />
                  ) : (
                    <div
                      style={{
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                      }}
                      className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-[11px] font-bold shrink-0"
                    >
                      {getInitials(emp.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">
                      #{index + 1} • {emp.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {emp.designation} • {emp.department}
                    </p>
                  </div>
                </div>

                <span
                  style={{ color: "var(--primary)" }}
                  className="font-bold text-sm tabular-nums shrink-0"
                >
                  {formatSalary(emp.salary)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[11px] text-slate-600">
                <span className="truncate tabular-nums">
                  {emp.shift} • {emp.phone}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href={`${basePath}/${emp.id}/edit`}
                    className="btn btn-xs border border-slate-300 bg-white rounded-md"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(emp.id, emp.name)}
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
          <strong className="text-slate-800">{visibleEmployees.length}</strong>{" "}
          of{" "}
          <strong className="text-slate-800">{filteredEmployees.length}</strong>{" "}
          entries
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          Total Salary:{" "}
          <span style={{ color: "var(--primary)" }}>
            {formatSalary(totalVisibleSalary)}
          </span>
        </span>
      </div>
    </motion.div>
  );
}