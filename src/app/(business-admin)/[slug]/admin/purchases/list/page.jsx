"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiPlus,
  FiMoreVertical,
  FiEye,
  FiPrinter,
  FiCheckCircle,
  FiTrash2,
} from "react-icons/fi";

const INITIAL_PURCHASES = [
  {
    id: 6,
    date: "20 Nov, 2026",
    invoiceNo: "6",
    partyName: "Jahirul Alam",
    total: 5386.08,
    discount: 0,
    paid: 0,
    due: 5386.08,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 5,
    date: "05 Nov, 2026",
    invoiceNo: "5",
    partyName: "Jahirul Alam",
    total: 7125,
    discount: 0,
    paid: 0,
    due: 7125,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 4,
    date: "05 Nov, 2026",
    invoiceNo: "4",
    partyName: "Tariqul Islam",
    total: 653977.5,
    discount: 0,
    paid: 0,
    due: 653977.5,
    payment: "Cash",
    status: "Unpaid",
  },
  {
    id: 3,
    date: "13 Aug, 2025",
    invoiceNo: "3",
    partyName: "Sahidul Islam",
    total: 3013.78,
    discount: 120.22,
    paid: 3013.78,
    due: 1513.78,
    payment: "Check",
    status: "Partial Paid",
  },
  {
    id: 2,
    date: "13 Aug, 2025",
    invoiceNo: "2",
    partyName: "Shahriar Kabir",
    total: 3104.75,
    discount: 4,
    paid: 3104.75,
    due: 3104.75,
    payment: "Due",
    status: "Unpaid",
  },
  {
    id: 1,
    date: "13 Aug, 2025",
    invoiceNo: "1",
    partyName: "Kamrul Hasan",
    total: 2115.95,
    discount: 3.75,
    paid: 2115.95,
    due: 0,
    payment: "Cash",
    status: "Paid",
  },
];

const formatCurrency = (num) => {
  const safe = Number.isFinite(num) ? num : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

function PurchaseStatusBadge({ status }) {
  if (status === "Paid") {
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-emerald-500 text-white text-[11px] font-semibold px-3 py-1 min-w-20">
        Paid
      </span>
    );
  }
  if (status === "Partial Paid") {
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-amber-500 text-white text-[11px] font-semibold px-3 py-1 min-w-20">
        Partial Paid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center rounded-md bg-rose-600 text-white text-[11px] font-semibold px-3 py-1 min-w-20">
      Unpaid
    </span>
  );
}

export default function PurchaseListPage() {
  const params = useParams();
  const slug = params?.slug;
  const baseHref = slug ? `/${slug}/admin` : "/admin";

  const [purchases, setPurchases] = useState(INITIAL_PURCHASES);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIds, setSelectedIds] = useState([]);
  const [feedback, setFeedback] = useState("");

  const filteredPurchases = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return purchases.filter((item) => {
      const matchStatus =
        statusFilter === "All" || item.status === statusFilter;
      const matchQuery =
        !q ||
        item.invoiceNo.toLowerCase().includes(q) ||
        item.partyName.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.payment.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [purchases, searchText, statusFilter]);

  const visiblePurchases = useMemo(
    () => filteredPurchases.slice(0, pageSize),
    [filteredPurchases, pageSize]
  );

  const allVisibleSelected =
    visiblePurchases.length > 0 &&
    visiblePurchases.every((row) => selectedIds.includes(row.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visiblePurchases.map((row) => row.id));
    }
  };

  const toggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMarkPaid = (id) => {
    setPurchases((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, paid: row.total, due: 0, status: "Paid" } : row
      )
    );
    setFeedback(`Purchase Invoice #${id} marked as Paid.`);
  };

  const handleDelete = (id) => {
    setPurchases((prev) => prev.filter((row) => row.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setFeedback(`Purchase Invoice #${id} removed.`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden"
    >
      {/* Top Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Purchase List
        </h1>

        <Link
          href={`${baseHref}/purchases/new`}
          style={{ backgroundColor: "var(--primary)" }}
          className="btn btn-sm border-0 text-white rounded-md gap-1.5 w-full sm:w-auto font-semibold"
        >
          <FiPlus className="text-sm" />
          <span>New Purchase</span>
        </Link>
      </div>

      {feedback && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
          }}
          className="mx-4 sm:mx-5 mt-3 px-3.5 py-2 rounded-md text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback("")}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-600">Show</span>
            <select
              aria-label="Show entries"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="select select-bordered select-sm h-9 min-h-9 w-20 rounded-md bg-white border border-slate-300 text-xs text-slate-700 font-medium focus:outline-none focus:border-[var(--primary)]"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="flex items-stretch flex-1 sm:w-72 min-w-0">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search..."
              aria-label="Search purchases"
              className="input input-bordered h-9 flex-1 min-w-0 rounded-l-md rounded-r-none bg-white border border-slate-300 border-r-0 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)]"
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

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", "Unpaid", "Partial Paid", "Paid"].map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                style={
                  active
                    ? {
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                        borderColor: "var(--secondary)",
                      }
                    : undefined
                }
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? "font-bold"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop Table View */}
      <div className="hidden md:block overflow-x-auto border-t border-slate-200">
        <table className="table table-sm w-full">
          <thead>
            <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200 text-xs font-semibold">
              <th className="py-3 pl-4 w-10">
                <input
                  type="checkbox"
                  aria-label="Select all purchases"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  className="checkbox checkbox-xs rounded border-slate-300"
                />
              </th>
              <th className="py-3 whitespace-nowrap">SL.</th>
              <th className="py-3 whitespace-nowrap">Date</th>
              <th className="py-3 whitespace-nowrap">Invoice No</th>
              <th className="py-3 whitespace-nowrap">Party Name</th>
              <th className="py-3 whitespace-nowrap">Total</th>
              <th className="py-3 whitespace-nowrap">Discount</th>
              <th className="py-3 whitespace-nowrap">Paid</th>
              <th className="py-3 whitespace-nowrap">Due</th>
              <th className="py-3 whitespace-nowrap">Payment</th>
              <th className="py-3 text-center whitespace-nowrap">Status</th>
              <th className="py-3 pr-4 text-center whitespace-nowrap">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {visiblePurchases.length === 0 ? (
              <tr>
                <td
                  colSpan={12}
                  className="py-12 text-center text-xs text-slate-400"
                >
                  No matching purchase records found.
                </td>
              </tr>
            ) : (
              visiblePurchases.map((row, index) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3 pl-4">
                    <input
                      type="checkbox"
                      aria-label={`Select purchase invoice ${row.invoiceNo}`}
                      checked={selectedIds.includes(row.id)}
                      onChange={() => toggleRowSelect(row.id)}
                      className="checkbox checkbox-xs rounded border-slate-300"
                    />
                  </td>
                  <td className="py-3 font-medium text-slate-600 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="py-3 whitespace-nowrap text-slate-700">
                    {row.date}
                  </td>
                  <td className="py-3 font-semibold text-slate-800 tabular-nums">
                    {row.invoiceNo}
                  </td>
                  <td className="py-3 text-slate-700">{row.partyName}</td>
                  <td className="py-3 font-medium text-slate-800 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.total)}
                  </td>
                  <td className="py-3 text-slate-600 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.discount)}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.paid)}
                  </td>
                  <td className="py-3 text-slate-700 tabular-nums whitespace-nowrap">
                    {formatCurrency(row.due)}
                  </td>
                  <td className="py-3 text-slate-600 whitespace-nowrap">
                    {row.payment}
                  </td>
                  <td className="py-3 text-center whitespace-nowrap">
                    <PurchaseStatusBadge status={row.status} />
                  </td>
                  <td className="py-3 pr-4 text-center">
                    <div className="dropdown dropdown-end">
                      <button
                        type="button"
                        tabIndex={0}
                        aria-label={`Actions for purchase ${row.invoiceNo}`}
                        className="btn btn-ghost btn-xs btn-square text-slate-500 hover:text-slate-800"
                      >
                        <FiMoreVertical className="text-sm" />
                      </button>
                      <ul
                        tabIndex={0}
                        className="dropdown-content menu menu-xs bg-white rounded-xl shadow-lg border border-slate-200 w-40 p-1.5 z-30 text-slate-700"
                      >
                        <li>
                          <Link
                            href={`${baseHref}/purchases/${row.id}`}
                            className="rounded-lg py-1.5"
                          >
                            <FiEye className="text-xs" />
                            <span>View Voucher</span>
                          </Link>
                        </li>
                        <li>
                          <button
                            type="button"
                            onClick={() =>
                              setFeedback(
                                `Printing Purchase #${row.invoiceNo}...`
                              )
                            }
                            className="rounded-lg py-1.5"
                          >
                            <FiPrinter className="text-xs" />
                            <span>Print Voucher</span>
                          </button>
                        </li>
                        {row.status !== "Paid" && (
                          <li>
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(row.id)}
                              className="rounded-lg py-1.5 text-emerald-600 font-semibold"
                            >
                              <FiCheckCircle className="text-xs" />
                              <span>Mark as Paid</span>
                            </button>
                          </li>
                        )}
                        <li>
                          <button
                            type="button"
                            onClick={() => handleDelete(row.id)}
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
      <div className="md:hidden divide-y divide-slate-200 border-t border-slate-200">
        {visiblePurchases.length === 0 ? (
          <div className="py-10 px-4 text-center text-xs text-slate-400">
            No matching purchase records found.
          </div>
        ) : (
          visiblePurchases.map((row, index) => (
            <div key={row.id} className="p-4 space-y-2.5 bg-white text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select purchase invoice ${row.invoiceNo}`}
                    checked={selectedIds.includes(row.id)}
                    onChange={() => toggleRowSelect(row.id)}
                    className="checkbox checkbox-xs rounded border-slate-300 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">
                      #{index + 1} • Invoice #{row.invoiceNo}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {row.date} • {row.partyName}
                    </p>
                  </div>
                </div>

                <PurchaseStatusBadge status={row.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-500 block">Total</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatCurrency(row.total)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Due</span>
                  <span className="font-bold text-rose-600 tabular-nums">
                    {formatCurrency(row.due)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Paid</span>
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {formatCurrency(row.paid)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">
                    Discount / Pay
                  </span>
                  <span className="font-medium text-slate-700 tabular-nums">
                    {formatCurrency(row.discount)} • {row.payment}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-0.5">
                {row.status !== "Paid" && (
                  <button
                    type="button"
                    onClick={() => handleMarkPaid(row.id)}
                    style={{
                      backgroundColor: "var(--light)",
                      color: "var(--primary)",
                    }}
                    className="btn btn-xs border-0 rounded-md font-semibold"
                  >
                    Mark Paid
                  </button>
                )}
                <Link
                  href={`${baseHref}/purchases/${row.id}`}
                  className="btn btn-xs btn-outline rounded-md"
                >
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(row.id)}
                  className="btn btn-xs btn-ghost text-rose-600 rounded-md"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Bottom Summary Footer */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Showing{" "}
          <strong className="text-slate-800">{visiblePurchases.length}</strong>{" "}
          of{" "}
          <strong className="text-slate-800">{filteredPurchases.length}</strong>{" "}
          entries
        </span>
        {selectedIds.length > 0 && (
          <span style={{ color: "var(--primary)" }} className="font-semibold">
            {selectedIds.length} row(s) selected
          </span>
        )}
      </div>
    </motion.div>
  );
}